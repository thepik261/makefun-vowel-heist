// Vowel Heist rendering: turns the game state into DOM, one screen at a time.
// Every function here only touches the page; the rules live in state.js.
import { VOWELS } from './words.js';
import { TOTAL_ROUNDS, visibleWord } from './state.js';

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
    hudStreak: byId('hud-streak'),
    clue: byId('clue'),
    word: byId('word'),
    message: byId('message'),
    tiles: byId('tiles'),
    hint: byId('btn-hint'),
    next: byId('btn-next'),
    startBtn: byId('btn-start'),
    againBtn: byId('btn-again'),
    endTitle: byId('end-title'),
    endLine: byId('end-line'),
    endScore: byId('end-score'),
    endSolved: byId('end-solved'),
    endStreak: byId('end-streak'),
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

/** Paint the HUD: round, score, token purse, streak. */
export function renderHud(els, game) {
  els.hudRound.textContent = `${game.roundIndex + 1} / ${TOTAL_ROUNDS}`;
  els.hudScore.textContent = String(game.score);
  els.hudTokens.textContent = `● ${game.round.tokens}`;
  els.hudStreak.textContent = `🔥 ${game.streak}`;
}

/** Paint the current round: clue, word skeleton, feedback, tiles, buttons. */
export function renderRound(els, game) {
  const round = game.round;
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
}

/** Paint the end screen: final score, words solved, best streak. */
export function renderEnd(els, game) {
  const solved = game.solved;
  els.endTitle.textContent =
    solved === TOTAL_ROUNDS ? 'A Clean Getaway!' :
    solved >= 6 ? 'The Vault Is Cracked' :
    solved >= 4 ? 'A Decent Haul' : 'The Vowels Got Away';
  els.endLine.textContent =
    `You cracked ${solved} of ${TOTAL_ROUNDS} words` +
    (solved === TOTAL_ROUNDS ? ' — every vowel recovered!' : '.');
  els.endScore.textContent = String(game.score);
  els.endSolved.textContent = `${solved} / ${TOTAL_ROUNDS}`;
  els.endStreak.textContent = String(game.bestStreak);
}
