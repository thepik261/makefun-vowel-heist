// Vowel Heist entry point: wires the state, renderer and input together,
// switches the three screens, and serves the ?shot= screenshot presets.
import { guessVowel, newGame, nextRound, useHint } from './state.js';
import { buildTiles, grabElements, renderEnd, renderRound, showScreen } from './render.js';
import { bindInput } from './input.js';
import { shotFromQuery } from './shots.js';

const els = grabElements();
buildTiles(els);

let game = null;
let screen = 'start';

/** Re-paint whatever screen is showing from the current game. */
function refresh() {
  if (!game) return;
  if (screen === 'play') renderRound(els, game);
  if (screen === 'end') renderEnd(els, game);
}

/** Advance: Enter on the start screen begins; on a finished round moves on. */
function advance() {
  if (screen === 'start') {
    startGame();
  } else if (screen === 'play' && game && game.round.done) {
    goNext();
  } else if (screen === 'end') {
    startGame();
  }
}

/** Begin a fresh game and show the first round. */
function startGame() {
  game = newGame();
  screen = 'play';
  showScreen(els, 'play');
  refresh();
}

/** After a round ends, move on — or show the end screen after round 8. */
function goNext() {
  if (!game) return;
  if (nextRound(game)) {
    refresh();
  } else {
    screen = 'end';
    showScreen(els, 'end');
    renderEnd(els, game);
  }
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
});

// Screenshot presets (?shot=play / ?shot=end) render a fixed game moment;
// anything else is the normal start screen.
const shot = shotFromQuery();
if (shot) {
  game = shot;
  if (game.over) {
    screen = 'end';
    showScreen(els, 'end');
    renderEnd(els, game);
  } else {
    screen = 'play';
    showScreen(els, 'play');
    renderRound(els, game);
  }
} else {
  showScreen(els, 'start');
}
