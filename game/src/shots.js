// Vowel Heist screenshot presets: fixed, readable demo states for the three
// screenshots (?shot=start, ?shot=play, ?shot=end). Each one is a real render
// of the game UI — the same screens a player sees — staged at one moment.
import { WORDS } from './words.js';
import { guessVowel, newGame, startRound } from './state.js';

/** A round in progress: COMPUTER half-solved, one wrong guess showing red. */
export function shotPlay() {
  const game = newGame();
  game.deck[2] = WORDS.find((w) => w.word === 'COMPUTER');
  game.roundIndex = 2;
  game.score = 120;
  game.streak = 2;
  game.bestStreak = 2;
  startRound(game);
  guessVowel(game, 'O'); // correct: fills the first blank, +10 (score 120 → 130)
  guessVowel(game, 'A'); // wrong: shakes red, costs 1 token
  game.round.tokens = 9; // stage a mid-round purse for the screenshot
  return game;
}

/** The end screen after 8 rounds: a solid run, 6 of 8 words cracked. */
export function shotEnd() {
  const game = newGame();
  game.score = 540;
  game.solved = 6;
  game.streak = 0;
  game.bestStreak = 4;
  game.over = true;
  return game;
}

/** Pick a preset from the ?shot= query, or null for normal play. */
export function shotFromQuery() {
  const shot = new URLSearchParams(window.location.search).get('shot');
  if (shot === 'play') return shotPlay();
  if (shot === 'end') return shotEnd();
  return null;
}
