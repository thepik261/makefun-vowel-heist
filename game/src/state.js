// Vowel Heist game state: pure logic, no DOM. A game is 8 rounds. Each round
// shows one word with its consonants revealed and its vowels hidden as blanks.
// The player spends vowel tokens to buy the vowels back, one blank at a time.
import { WORDS, blankPositions } from './words.js';

export const TOTAL_ROUNDS = 8;
export const TOKENS_PER_ROUND = 12;
export const TOKEN_CAP = 16;
export const POINTS_PER_VOWEL = 10;
export const HINT_COST = 2;
export const WRONG_COST = 1;

/** Pick the 8 words for one game: 2 short, 3 medium, 3 long, shuffled. */
export function buildDeck() {
  const byTier = (tier) => WORDS.filter((w) => w.tier === tier);
  const pick = (list, count) => {
    const pool = [...list];
    const chosen = [];
    while (chosen.length < count && pool.length > 0) {
      chosen.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
    }
    return chosen;
  };
  const deck = [
    ...pick(byTier(1), 2),
    ...pick(byTier(2), 3),
    ...pick(byTier(3), 3),
  ];
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

/** A fresh game: score, streak, and the first round ready to play. */
export function newGame() {
  const game = {
    deck: buildDeck(),
    roundIndex: 0,
    score: 0,
    solved: 0,
    streak: 0,
    bestStreak: 0,
    tokensCarried: 0,
    round: null,
    over: false,
  };
  startRound(game);
  return game;
}

/** Set up the current round: blanks empty, purse topped up from leftovers. */
export function startRound(game) {
  const entry = game.deck[game.roundIndex];
  const blanks = blankPositions(entry.word);
  game.round = {
    entry,
    blanks,
    filled: new Array(blanks.length).fill(null),
    tokens: Math.min(TOKEN_CAP, TOKENS_PER_ROUND + game.tokensCarried),
    wrongTile: null,
    justFilled: -1,
    message: 'Buy the vowels back — click a vowel tile or press its key.',
    done: false,
    lost: false,
    bonus: 0,
  };
  game.tokensCarried = 0;
}

/** The next blank still waiting for its vowel, or -1 when the word is full. */
export function nextBlankIndex(round) {
  return round.filled.findIndex((slot) => slot === null);
}

/** Guess a vowel for the next empty blank. Returns what happened. */
export function guessVowel(game, letter) {
  const round = game.round;
  if (!round || round.done || game.over) return { kind: 'ignored' };
  const slot = nextBlankIndex(round);
  if (slot === -1) return { kind: 'ignored' };
  const wanted = round.entry.word[round.blanks[slot]];
  round.wrongTile = null;
  round.justFilled = -1;
  if (letter === wanted) {
    round.filled[slot] = letter;
    round.justFilled = slot;
    game.score += POINTS_PER_VOWEL;
    round.message = `Yes! "${letter}" fits — +${POINTS_PER_VOWEL} points.`;
    if (nextBlankIndex(round) === -1) completeRound(game, true);
    return { kind: 'correct', slot };
  }
  round.tokens -= WRONG_COST;
  round.wrongTile = letter;
  round.message = `No — "${letter}" is not that vowel. −${WRONG_COST} token.`;
  if (round.tokens <= 0) completeRound(game, false);
  return { kind: 'wrong', letter };
}

/** Spend tokens to reveal the next blank's vowel for free (no points). */
export function useHint(game) {
  const round = game.round;
  if (!round || round.done || game.over) return { kind: 'ignored' };
  const slot = nextBlankIndex(round);
  if (slot === -1) return { kind: 'ignored' };
  if (round.tokens < HINT_COST) {
    round.message = `A hint costs ${HINT_COST} tokens — you only have ${round.tokens}.`;
    return { kind: 'too-poor' };
  }
  round.tokens -= HINT_COST;
  round.filled[slot] = round.entry.word[round.blanks[slot]];
  round.justFilled = slot;
  round.wrongTile = null;
  round.message = `Hint: the next vowel is "${round.filled[slot]}" (−${HINT_COST} tokens).`;
  if (nextBlankIndex(round) === -1) completeRound(game, true);
  else if (round.tokens <= 0) completeRound(game, false);
  return { kind: 'hint', slot };
}

/** Close a round: score the bonus on a solve, or reveal the word on a loss. */
function completeRound(game, solved) {
  const round = game.round;
  round.done = true;
  if (solved) {
    game.solved += 1;
    game.streak += 1;
    game.bestStreak = Math.max(game.bestStreak, game.streak);
    const streakBonus = game.streak * 5;
    round.bonus = round.tokens * 10 + streakBonus;
    game.score += round.bonus;
    game.tokensCarried = round.tokens;
    round.message =
      `Word cracked! Bonus ${round.bonus} ` +
      `(${round.tokens} tokens × 10 + streak ${game.streak} × 5).`;
  } else {
    game.streak = 0;
    game.tokensCarried = 0;
    round.lost = true;
    round.message = `Out of tokens! The word was "${round.entry.word}".`;
  }
}

/** Move to the next round, or end the game after round 8. */
export function nextRound(game) {
  if (game.roundIndex + 1 >= TOTAL_ROUNDS) {
    game.over = true;
    return false;
  }
  game.roundIndex += 1;
  startRound(game);
  return true;
}

/** The word as the player sees it: consonants shown, vowels blank or filled. */
export function visibleWord(round) {
  const letters = round.entry.word.split('');
  round.blanks.forEach((pos, slot) => {
    letters[pos] = round.filled[slot] ?? '_';
  });
  return letters;
}
