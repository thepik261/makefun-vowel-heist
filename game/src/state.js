// Vowel Heist game state: pure logic, no DOM. A game is 8 rounds in 3
// heists (short words, then medium, then long). Each round shows one word
// with its consonants revealed and its vowels hidden as blanks. The player
// spends vowel tokens to buy the vowels back, one blank at a time. Solved
// words go to the Vault, where two of them can be forged into a compound
// word (SUN + FLOWER = SUNFLOWER) for a big bonus. Clean solves — no wrong
// guess, no hint — raise the combo, which multiplies vowel points.
import { COMPOUNDS, WORDS, blankPositions, findRecipe } from './words.js';

export const TOTAL_ROUNDS = 8;
export const TOKENS_PER_ROUND = 12;
export const TOKEN_CAP = 16;
export const POINTS_PER_VOWEL = 10;
export const HINT_COST = 2;
export const WRONG_COST = 1;
export const FORGE_POINTS = 150;
export const FORGE_TOKENS = 3;
export const FIZZLE_COST = 10;
export const MAX_MULTIPLIER = 3;

// The three heists: name and which rounds (0-based) each one covers.
export const HEISTS = [
  { name: 'Heist I — The Petty Cash', rounds: [0, 1] },
  { name: 'Heist II — The Word Bank', rounds: [2, 3, 4] },
  { name: 'Heist III — The Grand Vault', rounds: [5, 6, 7] },
];

/** The heist a round belongs to. */
export function heistFor(roundIndex) {
  return HEISTS.find((h) => h.rounds.includes(roundIndex)) ?? HEISTS[0];
}

/** Small seeded RNG (mulberry32): same seed, same deck, same game. */
export function makeRng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Pick the 8 words for one game: rounds 1-2 tier 1, rounds 3-5 tier 2,
 * rounds 6-8 tier 3, shuffled within each tier — and always carrying both
 * parts of one forge recipe, so the Forge is reachable every game.
 */
export function buildDeck(rng) {
  const recipe = COMPOUNDS[Math.floor(rng() * COMPOUNDS.length)];
  const tiers = [1, 1, 2, 2, 2, 3, 3, 3];
  const byTier = (tier) => WORDS.filter((w) => w.tier === tier);
  const entryOf = (word) => WORDS.find((w) => w.word === word);
  // Seat each recipe part in a round of its own tier, then fill the rest.
  const deck = new Array(TOTAL_ROUNDS).fill(null);
  for (const part of recipe.parts) {
    const tier = entryOf(part).tier;
    const slots = tiers.map((t, i) => (t === tier ? i : -1)).filter((i) => i >= 0 && deck[i] === null);
    deck[slots[Math.floor(rng() * slots.length)]] = entryOf(part);
  }
  for (let i = 0; i < TOTAL_ROUNDS; i++) {
    if (deck[i] !== null) continue;
    const pool = byTier(tiers[i]).filter((w) => !deck.includes(w));
    deck[i] = pool.splice(Math.floor(rng() * pool.length), 1)[0];
  }
  // Shuffle within each tier group so the recipe parts are not predictable.
  for (const heist of HEISTS) {
    const group = heist.rounds.map((i) => deck[i]);
    for (let i = group.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [group[i], group[j]] = [group[j], group[i]];
    }
    heist.rounds.forEach((roundIndex, k) => { deck[roundIndex] = group[k]; });
  }
  return deck;
}

/** A fresh game: score, streak, combo, vault, and the first round ready. */
export function newGame(seed) {
  const rngSeed = (seed ?? ((Date.now() % 2147483647) >>> 0)) || 1;
  const game = {
    deck: buildDeck(makeRng(rngSeed)),
    roundIndex: 0,
    score: 0,
    solved: 0,
    streak: 0,
    bestStreak: 0,
    combo: 0,
    bestCombo: 0,
    vault: [],
    forged: [],
    forgeAttempts: 0,
    tokensCarried: 0,
    round: null,
    forgeBanner: null,
    over: false,
  };
  startRound(game);
  return game;
}

/** The combo multiplier: clean solves raise it, a wrong guess resets it. */
export function multiplier(game) {
  return Math.min(1 + game.combo, MAX_MULTIPLIER);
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
    clean: true,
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
    const points = POINTS_PER_VOWEL * multiplier(game);
    game.score += points;
    round.message = `Yes! "${letter}" fits — +${points} points` +
      (multiplier(game) > 1 ? ` (combo ×${multiplier(game)})` : '') + '.';
    if (nextBlankIndex(round) === -1) completeRound(game, true);
    return { kind: 'correct', slot };
  }
  round.tokens -= WRONG_COST;
  round.wrongTile = letter;
  round.clean = false;
  game.combo = 0;
  round.message = `No — "${letter}" is not that vowel. −${WRONG_COST} token, combo reset.`;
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
  round.clean = false;
  game.combo = 0;
  round.filled[slot] = round.entry.word[round.blanks[slot]];
  round.justFilled = slot;
  round.wrongTile = null;
  round.message = `Hint: the next vowel is "${round.filled[slot]}" (−${HINT_COST} tokens, combo reset).`;
  if (nextBlankIndex(round) === -1) completeRound(game, true);
  else if (round.tokens <= 0) completeRound(game, false);
  return { kind: 'hint', slot };
}

/**
 * Fuse two vault words. A matching recipe forges a compound: +150 points
 * and +3 tokens, the parts leave the vault. Anything else fizzles: −10
 * points, and the words stay in the vault.
 */
export function forge(game, wordA, wordB) {
  if (game.over || !game.vault.includes(wordA) || !game.vault.includes(wordB)) {
    return { kind: 'ignored' };
  }
  game.forgeAttempts += 1;
  const recipe = findRecipe(wordA, wordB);
  if (!recipe) {
    game.score = Math.max(0, game.score - FIZZLE_COST);
    game.forgeBanner = {
      ok: false,
      text: `Fizzle! ${wordA} + ${wordB} fuse into nothing. −${FIZZLE_COST} points — the words stay in the vault.`,
    };
    return { kind: 'fizzle', wordA, wordB };
  }
  game.vault = game.vault.filter((w) => w !== wordA && w !== wordB);
  game.forged.push(recipe.word);
  game.score += FORGE_POINTS;
  if (game.round && !game.round.done) {
    game.round.tokens = Math.min(TOKEN_CAP, game.round.tokens + FORGE_TOKENS);
  } else {
    game.tokensCarried = Math.min(TOKEN_CAP, game.tokensCarried + FORGE_TOKENS);
  }
  game.forgeBanner = {
    ok: true,
    text: `FORGED! ${wordA} + ${wordB} = ${recipe.word} — +${FORGE_POINTS} points, +${FORGE_TOKENS} tokens!`,
  };
  return { kind: 'forged', compound: recipe.word };
}

/** Close a round: score the bonus on a solve, or reveal the word on a loss. */
function completeRound(game, solved) {
  const round = game.round;
  round.done = true;
  if (solved) {
    game.solved += 1;
    game.streak += 1;
    game.bestStreak = Math.max(game.bestStreak, game.streak);
    if (round.clean) {
      game.combo += 1;
      game.bestCombo = Math.max(game.bestCombo, multiplier(game));
    } else {
      game.combo = 0;
    }
    const streakBonus = game.streak * 5;
    round.bonus = round.tokens * 10 + streakBonus;
    game.score += round.bonus;
    game.tokensCarried = round.tokens;
    game.vault.push(round.entry.word);
    round.message =
      `Word cracked! ${round.entry.word} joins the Vault. Bonus ${round.bonus} ` +
      `(${round.tokens} tokens × 10 + streak ${game.streak} × 5)` +
      (round.clean ? ` — clean solve, combo now ×${multiplier(game)}!` : '.');
  } else {
    game.streak = 0;
    game.combo = 0;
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
