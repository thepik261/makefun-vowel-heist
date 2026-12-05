// Vowel Heist rendering: turns the game state into DOM, one screen at a time.
// Every function here only touches the page; the rules live in state.js.
import { COMPOUNDS, VOWELS } from './words.js';
import { TOTAL_ROUNDS, heistFor, multiplier, visibleWord } from './state.js';

/** Grab every element the renderer updates, once. */
export function grabElements() {
  const byId = (id) => document.getElementById(id);
  return {
    start: byId('screen-start'),
    play: byId('screen-play'),
    end: byId('screen-end'),
    hudRound: byId('hud-round'),
    hudScore: byId('hud-score'),
    hudTokens: byId('hud-tokens'),
    hudCombo: byId('hud-combo'),
    hudVault: byId('hud-vault'),
    heistLabel: byId('heist-label'),
    clue: byId('clue'),
    word: byId('word'),
    message: byId('message'),
    tiles: byId('tiles'),
    hint: byId('btn-hint'),
    next: byId('btn-next'),
    forgeBtn: byId('btn-forge'),
    forgePanel: byId('forge-panel'),
    forgeVault: byId('forge-vault'),
    fuseBtn: byId('btn-fuse'),
    forgeClose: byId('btn-forge-close'),
    forgeBanner: byId('forge-banner'),
    vaultRow: byId('vault-row'),
    startBtn: byId('btn-start'),
    againBtn: byId('btn-again'),
    endTitle: byId('end-title'),
    endLine: byId('end-line'),
    endScore: byId('end-score'),
    endSolved: byId('end-solved'),
    endForged: byId('end-forged'),
    endCombo: byId('end-combo'),
    endForgeList: byId('end-forge-list'),
    status: byId('status'),
  };
}

/** Show exactly one of the three screens. */
export function showScreen(els, which) {
  els.start.hidden = which !== 'start';
  els.play.hidden = which !== 'play';
  els.end.hidden = which !== 'end';
}

/** Build the five vowel tiles once; input.js wires their clicks. */
export function buildTiles(els) {
  els.tiles.innerHTML = '';
  for (const letter of VOWELS) {
    const tile = document.createElement('button');
    tile.type = 'button';
    tile.className = 'tile';
    tile.dataset.vowel = letter;
    tile.textContent = letter;
    tile.setAttribute('aria-label', `Guess vowel ${letter}`);
    els.tiles.appendChild(tile);
  }
}

/** Paint the HUD: round, score, token purse, combo multiplier, vault size. */
export function renderHud(els, game) {
  els.hudRound.textContent = `${game.roundIndex + 1} / ${TOTAL_ROUNDS}`;
  els.hudScore.textContent = String(game.score);
  els.hudTokens.textContent = `● ${game.round.tokens}`;
  els.hudCombo.textContent = `×${multiplier(game)}`;
  els.hudVault.textContent = String(game.vault.length);
}

/** Paint the vault chips under the play panel (click to pick for the Forge). */
export function renderVault(els, game, selected) {
  els.vaultRow.innerHTML = '';
  if (game.vault.length === 0) {
    const empty = document.createElement('span');
    empty.className = 'vault-empty';
    empty.textContent = 'Empty — crack words to fill it.';
    els.vaultRow.appendChild(empty);
  }
  for (const word of game.vault) {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'vault-chip' + (selected.includes(word) ? ' picked' : '');
    chip.dataset.word = word;
    chip.textContent = word;
    chip.setAttribute('aria-label', `Pick ${word} for the Forge`);
    els.vaultRow.appendChild(chip);
  }
  els.forgeBtn.disabled = game.vault.length < 2;
}

/** Paint the Forge panel: pick two vault words, fuse them, see the result. */
export function renderForge(els, game, forgeOpen, selected) {
  els.forgePanel.hidden = !forgeOpen;
  if (!forgeOpen) return;
  els.forgeVault.innerHTML = '';
  for (const word of game.vault) {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'vault-chip' + (selected.includes(word) ? ' picked' : '');
    chip.dataset.word = word;
    chip.textContent = word;
    els.forgeVault.appendChild(chip);
  }
  els.fuseBtn.disabled = selected.length !== 2;
  els.fuseBtn.textContent = selected.length === 2
    ? `Fuse ${selected[0]} + ${selected[1]}`
    : 'Pick two words to fuse';
  const banner = game.forgeBanner;
  els.forgeBanner.hidden = !banner;
  if (banner) {
    els.forgeBanner.textContent = banner.text;
    els.forgeBanner.className = 'forge-banner' + (banner.ok ? ' good' : ' bad');
  }
}

/** Paint the current round: heist, clue, word skeleton, feedback, tiles. */
export function renderRound(els, game, forgeOpen, selected) {
  const round = game.round;
  els.heistLabel.textContent = heistFor(game.roundIndex).name;
  els.clue.textContent = round.entry.clue;
  const letters = visibleWord(round);
  els.word.innerHTML = '';
  letters.forEach((letter, pos) => {
    const slot = document.createElement('span');
    const blankSlot = round.blanks.indexOf(pos);
    if (blankSlot === -1) {
      slot.className = 'slot';
      slot.textContent = letter;
    } else if (round.filled[blankSlot] !== null) {
      slot.className = 'slot filled' + (round.justFilled === blankSlot ? ' just' : '');
      slot.textContent = round.filled[blankSlot];
    } else {
      slot.className = 'slot blank' + (round.lost ? ' lost' : '');
      slot.textContent = round.lost ? round.entry.word[pos] : '_';
    }
    els.word.appendChild(slot);
  });
  els.message.textContent = round.message;
  els.message.className = 'message' + (round.wrongTile ? ' bad' : round.done && !round.lost ? ' good' : '');
  for (const tile of els.tiles.children) {
    const letter = tile.dataset.vowel;
    tile.classList.toggle('wrong', round.wrongTile === letter);
    tile.disabled = round.done;
  }
  els.hint.disabled = round.done || round.tokens < 2;
  els.next.hidden = !round.done;
  els.status.textContent = round.message;
  renderHud(els, game);
  renderVault(els, game, selected);
  renderForge(els, game, forgeOpen, selected);
}

/** Paint the end screen: final score, words solved, compounds forged, combo. */
export function renderEnd(els, game) {
  const solved = game.solved;
  els.endTitle.textContent =
    solved === TOTAL_ROUNDS ? 'A Clean Getaway!' :
    solved >= 6 ? 'The Vault Is Cracked' :
    solved >= 4 ? 'A Decent Haul' : 'The Vowels Got Away';
  els.endLine.textContent =
    `You cracked ${solved} of ${TOTAL_ROUNDS} words` +
    (game.forged.length > 0
      ? ` and forged ${game.forged.length} compound${game.forged.length > 1 ? 's' : ''} in the Forge`
      : ' and forged nothing — the Forge stays cold') +
    (solved === TOTAL_ROUNDS ? ' — every vowel recovered!' : '.');
  els.endScore.textContent = String(game.score);
  els.endSolved.textContent = `${solved} / ${TOTAL_ROUNDS}`;
  els.endForged.textContent = String(game.forged.length);
  els.endCombo.textContent = `×${Math.max(1, game.bestCombo)}`;
  els.endForgeList.textContent = game.forged.length > 0
    ? `Forged: ${game.forged.join(' · ')} — each worth +150.`
    : 'Known fusions went unforged: ' +
      COMPOUNDS.map((c) => `${c.parts[0]}+${c.parts[1]}=${c.word}`).join(' · ') + '.';
}
