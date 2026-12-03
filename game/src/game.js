// Word Stall: the game itself — a market day of customers, orders, coins and
// hearts. Pure state and rules; render.js paints it, input.js drives it.
import { CONFIG, fussyCoins, wordCoins } from './config.js';
import { makeOrder } from './orders.js';
import { CUSTOMERS, isInCategory, isKnown } from './words.js';

/** A small seeded random generator, so screenshots replay the same day. */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function rng() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_END = 'end';

export function createGame(seed) {
  const rng = mulberry32(seed);
  return {
    rng,
    screen: SCREEN_TITLE,
    muted: false,
    coins: 0,
    hearts: CONFIG.hearts,
    served: 0,
    customerIndex: 0,
    customer: null,
    order: null,
    tray: [],
    used: [],
    word: [],
    patience: CONFIG.patiencePerCustomer,
    hintUsed: false,
    hintLetter: null,
    feedback: null,
    bestWord: null,
    bestCoins: 0,
    dayOver: false,
    dayOverReason: null,
    newBest: false,
    helpOpen: false,
  };
}

/** Begin a market day: first customer walks up. */
export function startDay(game) {
  game.screen = SCREEN_PLAY;
  game.coins = 0;
  game.hearts = CONFIG.hearts;
  game.served = 0;
  game.customerIndex = 0;
  game.bestWord = null;
  game.bestCoins = 0;
  game.dayOver = false;
  game.dayOverReason = null;
  nextCustomer(game);
}

/** Bring the next customer to the stall, or end the day. */
export function nextCustomer(game) {
  if (game.customerIndex >= CONFIG.customersPerDay || game.hearts <= 0) {
    endDay(game, game.hearts <= 0 ? 'out-of-hearts' : 'day-done');
    return;
  }
  game.customer = CUSTOMERS[game.customerIndex % CUSTOMERS.length];
  game.order = makeOrder(game.rng);
  game.tray = game.order.tray.slice();
  game.used = game.tray.map(() => false);
  game.word = [];
  game.patience = CONFIG.patiencePerCustomer;
  game.hintUsed = false;
  game.hintLetter = null;
  game.feedback = null;
}

/** The word spelled so far, as a string. */
export function currentWord(game) {
  return game.word.map((i) => game.tray[i]).join('');
}

/** Add a tray tile to the word; returns false when the tile is spent. */
export function addLetter(game, trayIndex) {
  if (game.screen !== SCREEN_PLAY || game.dayOver) return false;
  if (game.used[trayIndex]) return false;
  game.used[trayIndex] = true;
  game.word.push(trayIndex);
  game.feedback = null;
  return true;
}

/** Take a letter out of the word again. */
export function removeLetter(game, wordPos) {
  if (game.screen !== SCREEN_PLAY || game.dayOver) return false;
  const trayIndex = game.word[wordPos];
  if (trayIndex === undefined) return false;
  game.used[trayIndex] = false;
  game.word.splice(wordPos, 1);
  return true;
}

/** Empty the word and free its tiles. */
export function clearWord(game) {
  for (const i of game.word) game.used[i] = false;
  game.word = [];
}

/** Type a letter from the keyboard: first free tile holding it. */
export function typeLetter(game, letter) {
  const index = game.tray.findIndex((t, i) => t === letter && !game.used[i]);
  if (index === -1) return false;
  return addLetter(game, index);
}

const SINGULAR = {
  ANIMALS: 'animal', FOOD: 'food', COLORS: 'colour', PLACES: 'place',
  THINGS: 'thing', ACTIONS: 'action',
};

/** Why a word was refused, in the customer's own words. */
function refusalReason(game, word) {
  const order = game.order;
  if (word.length < 2) return 'Too short — spell a real word!';
  if (!isKnown(word)) return `"${word.toUpperCase()}" is not in my book — try another!`;
  if (order.kind === 'category' && !isInCategory(word, order.category)) {
    return `That's not a ${SINGULAR[order.category]} — I asked for ${order.category.toLowerCase()}!`;
  }
  if (!order.test(word)) return `That doesn't fit my order — I asked for ${order.text}!`;
  return null;
}

/**
 * Hand the word over. A word that fits earns coins (a bonus when it also meets
 * the fussy rule); a word that does not costs one patience. Returns what
 * happened, for the renderer and the sounds.
 */
export function submitWord(game) {
  const word = currentWord(game);
  const reason = refusalReason(game, word);
  if (reason) {
    game.patience -= 1;
    game.feedback = { kind: 'bad', text: reason };
    clearWord(game);
    if (game.patience <= 0) {
      const leaver = game.customer.name;
      game.hearts -= 1;
      game.customerIndex += 1;
      if (game.hearts <= 0 || game.customerIndex >= CONFIG.customersPerDay) {
        endDay(game, game.hearts <= 0 ? 'out-of-hearts' : 'day-done');
      } else {
        nextCustomer(game);
      }
      // Keep the "stormed off" note visible over the new customer (or the end).
      game.feedback = { kind: 'left', text: `${leaver} stormed off! You lost a heart.` };
    }
    return { ok: false, reason };
  }
  const fussy = game.order.fussyMet(word);
  const coins = fussy ? fussyCoins(word) : wordCoins(word);
  game.coins += coins;
  game.served += 1;
  if (coins > game.bestCoins) {
    game.bestCoins = coins;
    game.bestWord = word;
    game.newBest = true;
  } else {
    game.newBest = false;
  }
  const servedWord = word;
  game.customerIndex += 1;
  if (game.customerIndex >= CONFIG.customersPerDay) {
    endDay(game, 'day-done');
  } else {
    nextCustomer(game);
  }
  // Keep the happy note visible over the next customer (or the end screen).
  game.feedback = {
    kind: 'good',
    text: fussy
      ? `“${word.toUpperCase()}” — perfect, fussy rule too! +${coins} coins`
      : `“${word.toUpperCase()}” — lovely word! +${coins} coins`,
    coins,
    fussy,
  };
  return { ok: true, word: servedWord, coins, fussy };
}

/** Reveal the target word's first letter, for a few coins. */
export function useHint(game) {
  if (game.screen !== SCREEN_PLAY || game.dayOver || game.hintUsed) return null;
  if (game.coins < CONFIG.hintCost) {
    game.feedback = { kind: 'bad', text: `A hint costs ${CONFIG.hintCost} coins — you have ${game.coins}.` };
    return null;
  }
  game.coins -= CONFIG.hintCost;
  game.hintUsed = true;
  game.hintLetter = game.order.target[0].toUpperCase();
  game.feedback = { kind: 'hint', text: `Psst — the word starts with ${game.hintLetter}.` };
  return game.hintLetter;
}

export function starsEarned(game) {
  if (game.served >= CONFIG.starsFor[3]) return 3;
  if (game.served >= CONFIG.starsFor[2]) return 2;
  if (game.served >= CONFIG.starsFor[1]) return 1;
  return 0;
}

function endDay(game, reason) {
  game.dayOver = true;
  game.dayOverReason = reason;
  game.screen = SCREEN_END;
}
