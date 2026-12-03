// Word Stall: the customer's order. An order is a target word (always buildable
// from the tray), a rule the word must meet, and a fussy rule that pays a bonus.
// The tray is the target's letters plus random fillers, shuffled, so every order
// can always be served.
import { CONFIG } from './config.js';
import {
  CATEGORIES, isInCategory, wordsEnding, wordsNoRepeats, wordsOf,
  wordsOfLength, wordsStarting, wordsWithVowels,
} from './words.js';

const CATEGORY_NAMES = Object.keys(CATEGORIES);
const FILLER_LETTERS = 'etaoinsrldcumphgbyfkwvzxjq';

function pick(rng, list) {
  return list[Math.floor(rng() * list.length)];
}

function shuffle(rng, array) {
  for (let i = array.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}

/** Fussy rules a customer may add: a bonus, never a blocker. */
const FUSSY_RULES = [
  {
    id: 'no-repeat',
    text: 'No letter twice, please!',
    test: (word) => new Set(word).size === word.length,
    candidates: () => wordsNoRepeats(),
  },
  {
    id: 'has-e',
    text: 'It must have an E in it.',
    test: (word) => word.includes('e'),
    candidates: () => [...wordsOfLength(4), ...wordsOfLength(5), ...wordsOfLength(6)].filter((w) => w.includes('e')),
  },
  {
    id: 'long',
    text: 'Make it a long one — 6 letters!',
    test: (word) => word.length >= 6,
    candidates: () => wordsOfLength(6),
  },
  {
    id: 'two-vowels',
    text: 'At least two vowels, please.',
    test: (word) => [...word].filter((c) => 'aeiou'.includes(c)).length >= 2,
    candidates: () => wordsWithVowels(2),
  },
];

/** Order kinds: a category, or a shape of word. Each names its rule and its words. */
const ORDER_KINDS = [
  {
    id: 'category',
    describe: (order) => `a ${order.length}-letter ${order.category.toLowerCase()} word`,
    test: (word, order) => word.length === order.length && isInCategory(word, order.category),
    targets: (rng, order) => wordsOf(order.category, order.length),
    fill: (rng, order) => { order.category = pick(rng, CATEGORY_NAMES); },
  },
  {
    id: 'starts',
    describe: (order) => `a word starting with ${order.letter.toUpperCase()}`,
    test: (word, order) => word.startsWith(order.letter),
    targets: (rng, order) => wordsStarting(order.letter),
    fill: (rng, order) => { order.letter = pick(rng, 'abcdefghilmnoprstw'.split('')); },
  },
  {
    id: 'length',
    describe: (order) => `a ${order.length}-letter word, any kind`,
    test: (word, order) => word.length === order.length,
    targets: (rng, order) => wordsOfLength(order.length),
    fill: (rng, order) => { order.length = pick(rng, CONFIG.orderLengths); },
  },
  {
    id: 'vowels',
    describe: () => 'a word with at least two vowels',
    test: (word) => [...word].filter((c) => 'aeiou'.includes(c)).length >= 2,
    targets: () => wordsWithVowels(2),
    fill: () => {},
  },
  {
    id: 'ending',
    describe: (order) => `a word ending in ${order.suffix.toUpperCase()}`,
    test: (word, order) => word.endsWith(order.suffix),
    targets: (rng, order) => wordsEnding(order.suffix),
    // Only suffixes the stall's word lists actually hold: ing (ring, sing),
    // ed (red) and er (tiger, paper, water, river, flower, butter, tower).
    fill: (rng, order) => { order.suffix = pick(rng, ['ing', 'ed', 'er']); },
  },
];

/**
 * Build one customer's order. About half the customers add a fussy rule; the
 * target word is always one that meets the order and the fussy rule together.
 */
export function makeOrder(rng) {
  const kind = pick(rng, ORDER_KINDS);
  const order = { kind: kind.id, length: pick(rng, CONFIG.orderLengths) };
  kind.fill(rng, order);
  // A fussy rule only when a word exists that meets both rules at once.
  let fussy = null;
  if (rng() < 0.5) {
    const rule = pick(rng, FUSSY_RULES);
    const both = kind.targets(rng, order).filter((w) => rule.test(w));
    if (both.length > 0) fussy = rule;
  }
  const pool = kind.targets(rng, order).filter((w) => !fussy || fussy.test(w));
  const fallback = kind.targets(rng, order);
  const target = pick(rng, pool.length > 0 ? pool : fallback.length > 0 ? fallback : wordsOfLength(4));
  const tray = [...target];
  while (tray.length < CONFIG.traySize) tray.push(pick(rng, FILLER_LETTERS.split('')));
  shuffle(rng, tray);
  return {
    kind: kind.id,
    category: order.category ?? null,
    letter: order.letter ?? null,
    suffix: order.suffix ?? null,
    length: order.length,
    text: kind.describe(order),
    fussy: fussy ? { id: fussy.id, text: fussy.text } : null,
    target,
    tray,
    test(word) {
      if (!kind.test(word, order)) return false;
      return true;
    },
    fussyMet(word) {
      return fussy ? fussy.test(word) : false;
    },
  };
}
