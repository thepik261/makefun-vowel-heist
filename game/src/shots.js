// Vowel Heist screenshot presets: fixed, readable demo states for the three
// screenshots (?shot=start, ?shot=play, ?shot=end). Each one is a real render
// of the game UI — the same screens a player sees — staged at one moment.
import { WORDS } from './words.js';
import { forge, guessVowel, newGame, startRound } from './state.js';

/**
 * A round in progress, Heist II: COMPUTER half-solved with one wrong guess
 * showing red, the Forge open with the next fusion picked — SUNFLOWER
 * already forged, RAIN + BOW ready to fuse.
 */
export function shotPlay() {
  const game = newGame(1);
  game.deck[3] = WORDS.find((w) => w.word === 'COMPUTER');
  game.roundIndex = 3;
  game.score = 130;
  game.streak = 2;
  game.bestStreak = 2;
  game.combo = 1;
  game.bestCombo = 2;
  game.vault = ['SUN', 'FLOWER', 'RAIN', 'BOW'];
  startRound(game);
  forge(game, 'SUN', 'FLOWER'); // +150 points, +3 tokens, SUNFLOWER forged
  guessVowel(game, 'O'); // correct: fills the first blank, +20 at combo ×2
  guessVowel(game, 'A'); // wrong: shakes red, costs 1 token, combo resets
  game.round.tokens = 9; // stage a mid-round purse for the screenshot
  return {
    game,
    forgeOpen: true,
    forgeSelected: ['RAIN', 'BOW'],
  };
}

/** The end screen after 8 rounds: a strong run, 7 of 8 words, 2 forged. */
export function shotEnd() {
  const game = newGame(1);
  game.score = 740;
  game.solved = 7;
  game.streak = 0;
  game.bestStreak = 4;
  game.combo = 0;
  game.bestCombo = 3;
  game.forged = ['SUNFLOWER', 'RAINBOW'];
  game.over = true;
  return { game, forgeOpen: false, forgeSelected: [] };
}

/** Pick a preset from the ?shot= query, or null for normal play. */
export function shotFromQuery() {
  const shot = new URLSearchParams(window.location.search).get('shot');
  if (shot === 'play') return shotPlay();
  if (shot === 'end') return shotEnd();
  return null;
}
