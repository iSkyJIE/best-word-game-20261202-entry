// Word Stall: every tuneable number in one place.
export const CONFIG = {
  customersPerDay: 8,
  hearts: 3,
  patiencePerCustomer: 3,
  traySize: 12,
  hintCost: 5,
  hintLetters: 1,
  // Order lengths the stall asks for.
  orderLengths: [4, 5, 6],
  // Star thresholds on customers served, out of customersPerDay.
  starsFor: { 3: 8, 2: 6, 1: 1 },
};

// Scrabble-style letter values, used for coins and shown on each tile.
export const LETTER_VALUES = {
  a: 1, b: 3, c: 3, d: 2, e: 1, f: 4, g: 2, h: 4, i: 1, j: 8, k: 5, l: 1, m: 3,
  n: 1, o: 1, p: 3, q: 10, r: 1, s: 1, t: 1, u: 1, v: 4, w: 4, x: 8, y: 4, z: 10,
};

export function letterValue(letter) {
  return LETTER_VALUES[letter] ?? 1;
}

/** Coins a word earns: letter values plus a length bonus. */
export function wordCoins(word) {
  let sum = 0;
  for (const letter of word) sum += letterValue(letter);
  return sum + word.length * 2;
}

/** Coin value of a word when it also meets the customer's fussy rule. */
export function fussyCoins(word) {
  return Math.ceil(wordCoins(word) * 1.5);
}
