// Vowel Heist word list: every word is a common English word with a short,
// original clue written for this game. Tier 1 words are short (4-5 letters),
// tier 2 medium (6-7), tier 3 long (8+). A round hides only the vowels.
export const WORDS = [
  // Tier 1: 4-5 letters, rounds 1-2
  { word: 'CODE', clue: 'Instructions a computer follows', tier: 1 },
  { word: 'GAME', clue: 'Something you play for fun', tier: 1 },
  { word: 'PLAY', clue: 'What children do at recess', tier: 1 },
  { word: 'WORD', clue: 'A unit of language you are reading now', tier: 1 },
  { word: 'STAR', clue: 'It twinkles in the night sky', tier: 1 },
  { word: 'MOON', clue: 'It lights the night and pulls the tides', tier: 1 },
  { word: 'FISH', clue: 'It swims and breathes through gills', tier: 1 },
  { word: 'BIRD', clue: 'It has feathers and most can fly', tier: 1 },
  { word: 'BOOK', clue: 'Pages bound together that tell a story', tier: 1 },
  { word: 'CAKE', clue: 'A sweet treat with candles on birthdays', tier: 1 },
  { word: 'RAIN', clue: 'Water that falls from clouds', tier: 1 },
  { word: 'FIRE', clue: 'It burns and gives off heat and light', tier: 1 },
  { word: 'KING', clue: 'He wears a crown and rules a kingdom', tier: 1 },
  { word: 'SHIP', clue: 'A large boat that crosses the sea', tier: 1 },
  { word: 'SONG', clue: 'Music you can sing along to', tier: 1 },
  { word: 'SUN', clue: 'It rises in the east and sets in the west', tier: 1 },
  { word: 'BOW', clue: 'A ribbon tied in a loop — or a bow that shoots arrows', tier: 1 },
  { word: 'KEY', clue: 'It unlocks a door', tier: 1 },
  { word: 'BACK', clue: 'The opposite of front', tier: 1 },
  { word: 'PACK', clue: 'A bag — or to fill a suitcase', tier: 1 },
  // Tier 2: 6-7 letters, rounds 3-5
  { word: 'BRIDGE', clue: 'It spans a river so you can cross', tier: 2 },
  { word: 'CASTLE', clue: "A king's stone fortress with towers", tier: 2 },
  { word: 'PUZZLE', clue: 'A game of pieces that fit together', tier: 2 },
  { word: 'ORANGE', clue: 'A round citrus fruit and a colour', tier: 2 },
  { word: 'GUITAR', clue: 'Six strings you strum to make music', tier: 2 },
  { word: 'PLANET', clue: 'Earth is one; it orbits a star', tier: 2 },
  { word: 'MARKET', clue: 'Stalls full of fresh food and goods', tier: 2 },
  { word: 'LETTER', clue: 'A written message sent by post', tier: 2 },
  { word: 'SECRET', clue: 'Something kept hidden from others', tier: 2 },
  { word: 'TRAVEL', clue: 'To journey to faraway places', tier: 2 },
  { word: 'WINDOW', clue: 'Glass in a wall you look through', tier: 2 },
  { word: 'WINTER', clue: 'The coldest season, with snow', tier: 2 },
  { word: 'DRAGON', clue: 'A fire-breathing beast of legend', tier: 2 },
  { word: 'RAINBOW', clue: 'Colours arched across the sky after rain', tier: 2 },
  { word: 'FLOWER', clue: 'A bloom with petals that opens to the sun', tier: 2 },
  { word: 'WORKS', clue: "A factory's output — or it functions", tier: 2 },
  { word: 'BOARD', clue: 'A flat piece of wood — or to get on a train', tier: 2 },
  // Tier 3: 8+ letters, rounds 6-8
  { word: 'COMPUTER', clue: 'A machine that computes', tier: 3 },
  { word: 'ELEPHANT', clue: 'The largest land animal, with a trunk', tier: 3 },
  { word: 'ADVENTURE', clue: 'An exciting journey into the unknown', tier: 3 },
  { word: 'MOUNTAIN', clue: 'A very tall peak you can climb', tier: 3 },
  { word: 'HOSPITAL', clue: 'Where doctors care for the sick', tier: 3 },
  { word: 'CHOCOLATE', clue: 'A sweet treat made from cocoa', tier: 3 },
  { word: 'BUTTERFLY', clue: "A caterpillar's winged second life", tier: 3 },
  { word: 'TREASURE', clue: 'Buried gold that pirates hunt for', tier: 3 },
  { word: 'FIREWORKS', clue: 'They burst in colours over night skies', tier: 3 },
  { word: 'BACKPACK', clue: 'A bag you carry on your shoulders', tier: 3 },
  { word: 'SUNFLOWER', clue: 'A tall yellow bloom that tracks the sun', tier: 3 },
  { word: 'KEYBOARD', clue: 'Its keys you tap to type words', tier: 3 },
];

export const VOWELS = ['A', 'E', 'I', 'O', 'U'];

// The Forge: two rescued words fuse into a compound word. Every part is a
// playable round word (it has vowels), and every compound is a real word.
export const COMPOUNDS = [
  { parts: ['SUN', 'FLOWER'], word: 'SUNFLOWER' },
  { parts: ['RAIN', 'BOW'], word: 'RAINBOW' },
  { parts: ['FIRE', 'WORKS'], word: 'FIREWORKS' },
  { parts: ['KEY', 'BOARD'], word: 'KEYBOARD' },
  { parts: ['BACK', 'PACK'], word: 'BACKPACK' },
  { parts: ['STAR', 'FISH'], word: 'STARFISH' },
];

/** The compound two words fuse into, or null when they do not fuse. */
export function findRecipe(a, b) {
  if (a === b) return null;
  return COMPOUNDS.find((c) =>
    (c.parts[0] === a && c.parts[1] === b) ||
    (c.parts[0] === b && c.parts[1] === a)) ?? null;
}

/** True when the letter is a vowel (the only letters the heist hides). */
export function isVowel(letter) {
  return VOWELS.includes(letter);
}

/** The blank positions of a word: every vowel index, in order. */
export function blankPositions(word) {
  const positions = [];
  for (let i = 0; i < word.length; i++) {
    if (isVowel(word[i])) positions.push(i);
  }
  return positions;
}
