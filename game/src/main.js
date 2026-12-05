// Vowel Heist entry point: wires the state, renderer and input together,
// switches the three screens, and serves the ?shot= screenshot presets.
import { forge, guessVowel, newGame, nextRound, useHint } from './state.js';
import { buildTiles, grabElements, renderEnd, renderRound, showScreen } from './render.js';
import { bindInput } from './input.js';
import { shotFromQuery } from './shots.js';

const els = grabElements();
buildTiles(els);

let game = null;
let screen = 'start';
let forgeOpen = false;
let forgeSelected = [];

/** Re-paint whatever screen is showing from the current game. */
function refresh() {
  if (!game) return;
  if (screen === 'play') renderRound(els, game, forgeOpen, forgeSelected);
  if (screen === 'end') renderEnd(els, game);
}

/** Advance: Enter on the start screen begins; on a finished round moves on. */
function advance() {
  if (screen === 'start') {
    startGame();
  } else if (screen === 'play' && forgeOpen && forgeSelected.length === 2) {
    fuse();
  } else if (screen === 'play' && game && game.round.done) {
    goNext();
  } else if (screen === 'end') {
    startGame();
  }
}

/** Begin a fresh game and show the first round. */
function startGame() {
  const seedParam = new URLSearchParams(window.location.search).get('seed');
  const seed = seedParam === null ? undefined : Number(seedParam) || 1;
  game = newGame(seed);
  forgeOpen = false;
  forgeSelected = [];
  screen = 'play';
  showScreen(els, 'play');
  refresh();
}

/** After a round ends, move on — or show the end screen after round 8. */
function goNext() {
  if (!game) return;
  forgeOpen = false;
  forgeSelected = [];
  if (nextRound(game)) {
    refresh();
  } else {
    screen = 'end';
    showScreen(els, 'end');
    renderEnd(els, game);
  }
}

/** Open or close the Forge panel (only when the vault holds two words). */
function toggleForge() {
  if (screen !== 'play' || !game) return;
  if (!forgeOpen && game.vault.length < 2) return;
  forgeOpen = !forgeOpen;
  if (!forgeOpen) forgeSelected = [];
  refresh();
}

/** Toggle a vault word in the Forge selection (at most two). */
function pickVault(word) {
  if (screen !== 'play' || !game || !game.vault.includes(word)) return;
  if (!forgeOpen) toggleForge();
  const at = forgeSelected.indexOf(word);
  if (at !== -1) forgeSelected.splice(at, 1);
  else if (forgeSelected.length < 2) forgeSelected.push(word);
  refresh();
}

/** Pick a vault word by its position (keyboard 1-9). */
function pickVaultIndex(index) {
  if (screen !== 'play' || !game || index >= game.vault.length) return;
  pickVault(game.vault[index]);
}

/** Fuse the two selected vault words, if two are picked. */
function fuse() {
  if (screen !== 'play' || !game || forgeSelected.length !== 2) return;
  const [a, b] = forgeSelected;
  const result = forge(game, a, b);
  if (result.kind === 'forged') forgeSelected = [];
  refresh();
}

bindInput(els, {
  guess(letter) {
    if (screen !== 'play' || !game) return;
    guessVowel(game, letter);
    refresh();
  },
  hint() {
    if (screen !== 'play' || !game) return;
    useHint(game);
    refresh();
  },
  next() { goNext(); },
  start() { startGame(); },
  again() { startGame(); },
  advance() { advance(); },
  toggleForge() { toggleForge(); },
  pickVault(word) { pickVault(word); },
  pickVaultIndex(index) { pickVaultIndex(index); },
  fuse() { fuse(); },
});

// Screenshot presets (?shot=play / ?shot=end) render a fixed game moment;
// anything else is the normal start screen.
const shot = shotFromQuery();
if (shot) {
  game = shot.game;
  forgeOpen = shot.forgeOpen;
  forgeSelected = shot.forgeSelected;
  if (game.over) {
    screen = 'end';
    showScreen(els, 'end');
    renderEnd(els, game);
  } else {
    screen = 'play';
    showScreen(els, 'play');
    renderRound(els, game, forgeOpen, forgeSelected);
  }
} else {
  showScreen(els, 'start');
}
