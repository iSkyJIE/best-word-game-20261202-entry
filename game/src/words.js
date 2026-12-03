// Word Stall: the words the stall knows. Every order is drawn from these lists,
// and every word a player offers is checked against them, so the stall only ever
// asks for a word it can also accept. Keep the lists common, concrete words a
// person can actually think of; the tray is always built from a real answer.
export const CATEGORIES = {
  ANIMALS: [
    'cat', 'dog', 'fox', 'wolf', 'bear', 'lion', 'tiger', 'horse', 'mouse',
    'snake', 'eagle', 'shark', 'whale', 'monkey', 'panda', 'koala', 'zebra',
    'goat', 'sheep', 'frog', 'toad', 'crab', 'duck', 'goose', 'swan', 'deer',
    'rabbit', 'hamster', 'turtle', 'penguin', 'dolphin', 'giraffe', 'elephant',
    'leopard', 'cheetah', 'jaguar', 'otter', 'beaver', 'badger', 'falcon',
    'raven', 'cobra', 'viper', 'lizard', 'gecko', 'salmon', 'trout', 'bison',
    'camel', 'donkey', 'llama', 'alpaca', 'kangaroo', 'walrus',
  ],
  FOOD: [
    'bread', 'cheese', 'apple', 'pizza', 'pasta', 'rice', 'beans', 'corn',
    'honey', 'sugar', 'salad', 'soup', 'cake', 'pie', 'egg', 'milk', 'butter',
    'bacon', 'beef', 'pork', 'fish', 'fruit', 'grape', 'lemon', 'melon',
    'mango', 'peach', 'pear', 'plum', 'berry', 'nut', 'oat', 'wheat', 'flour',
    'sauce', 'spice', 'salt', 'curry', 'taco', 'sushi', 'ramen', 'toast',
    'jam', 'jelly', 'cream', 'cookie', 'candy', 'burger', 'fries', 'steak',
    'lamb', 'turkey', 'carrot', 'potato', 'tomato', 'onion', 'garlic',
    'ginger', 'basil', 'mint', 'thyme', 'chicken', 'chocolate',
  ],
  COLORS: [
    'red', 'blue', 'green', 'yellow', 'orange', 'purple', 'pink', 'brown',
    'black', 'white', 'gray', 'gold', 'silver', 'beige', 'ivory', 'coral',
    'teal', 'navy', 'olive', 'maroon', 'crimson', 'violet', 'indigo',
    'magenta', 'lavender', 'salmon', 'khaki', 'amber', 'ruby', 'jade', 'azure',
    'ebony', 'peach', 'lime', 'rose', 'sky', 'sand', 'rust', 'plum', 'wine',
  ],
  PLACES: [
    'beach', 'forest', 'desert', 'island', 'valley', 'river', 'ocean', 'sea',
    'lake', 'park', 'town', 'city', 'village', 'castle', 'bridge', 'market',
    'school', 'church', 'temple', 'garden', 'farm', 'zoo', 'museum',
    'theatre', 'cinema', 'hotel', 'cafe', 'library', 'station', 'airport',
    'port', 'shop', 'bank', 'house', 'home', 'road', 'street', 'square',
    'plaza', 'tower', 'palace', 'cottage', 'cabin', 'barn', 'field', 'meadow',
    'jungle', 'canyon', 'glacier', 'volcano', 'mountain', 'harbour', 'hut',
  ],
  THINGS: [
    'book', 'chair', 'table', 'lamp', 'clock', 'phone', 'key', 'door',
    'window', 'shoe', 'hat', 'coat', 'shirt', 'dress', 'ring', 'bell', 'drum',
    'guitar', 'piano', 'violin', 'ball', 'kite', 'rope', 'box', 'bag', 'cup',
    'plate', 'spoon', 'fork', 'knife', 'pen', 'pencil', 'paper', 'stone',
    'rock', 'shell', 'star', 'moon', 'sun', 'cloud', 'rain', 'snow', 'fire',
    'water', 'earth', 'leaf', 'flower', 'tree', 'wood', 'metal', 'glass',
    'silk', 'wool', 'cotton', 'iron', 'gold', 'silver', 'candle', 'mirror',
  ],
  ACTIONS: [
    'run', 'jump', 'swim', 'sing', 'dance', 'read', 'write', 'cook', 'eat',
    'drink', 'sleep', 'walk', 'talk', 'laugh', 'play', 'work', 'build',
    'paint', 'draw', 'drive', 'fly', 'climb', 'dig', 'fish', 'hunt', 'bake',
    'sew', 'knit', 'sail', 'row', 'hike', 'ski', 'surf', 'dive', 'ride',
    'push', 'pull', 'lift', 'carry', 'throw', 'catch', 'kick', 'hit', 'cut',
    'mix', 'pour', 'wash', 'clean', 'watch', 'listen', 'think', 'learn',
    'teach', 'help', 'love', 'smile', 'cry', 'shout', 'whisper', 'dream',
    'hope', 'wish', 'wait', 'look', 'see', 'hear', 'feel', 'touch', 'smell',
    'taste', 'grow', 'plant', 'water', 'open', 'close', 'give', 'take',
  ],
};

/** Every word the stall knows, in one set, for structural orders and checks. */
export const ALL_WORDS = (() => {
  const set = new Set();
  for (const list of Object.values(CATEGORIES)) for (const word of list) set.add(word);
  return set;
})();

/** Words of one category at one length, for picking a target. */
export function wordsOf(category, length) {
  return CATEGORIES[category].filter((w) => w.length === length);
}

/** Words of any category at one length. */
export function wordsOfLength(length) {
  const out = [];
  for (const word of ALL_WORDS) if (word.length === length) out.push(word);
  return out;
}

/** Words starting with a letter. */
export function wordsStarting(letter) {
  const out = [];
  for (const word of ALL_WORDS) if (word.startsWith(letter)) out.push(word);
  return out;
}

/** Words ending with a suffix. */
export function wordsEnding(suffix) {
  const out = [];
  for (const word of ALL_WORDS) if (word.endsWith(suffix)) out.push(word);
  return out;
}

/** Words with at least `count` vowels. */
export function wordsWithVowels(count) {
  const out = [];
  for (const word of ALL_WORDS) {
    let vowels = 0;
    for (const ch of word) if ('aeiou'.includes(ch)) vowels += 1;
    if (vowels >= count) out.push(word);
  }
  return out;
}

/** Words with no letter used twice. */
export function wordsNoRepeats() {
  return [...ALL_WORDS].filter((w) => new Set(w).size === w.length);
}

export function isKnown(word) {
  return ALL_WORDS.has(word);
}

export function isInCategory(word, category) {
  return CATEGORIES[category].includes(word);
}

/** The stall's regulars, one per customer slot, with a look to match. */
export const CUSTOMERS = [
  { name: 'Mira', skin: '#f2c29b', hair: '#5b3a1e', hairStyle: 'bun', shirt: '#e2574c' },
  { name: 'Bram', skin: '#d9a06b', hair: '#2b2b2b', hairStyle: 'flat', shirt: '#3a7d5d' },
  { name: 'Suki', skin: '#f7d7b0', hair: '#1e1e1e', hairStyle: 'bob', shirt: '#e8a13c' },
  { name: 'Otto', skin: '#e8b48a', hair: '#8a8a8a', hairStyle: 'bald', shirt: '#4a6fa5' },
  { name: 'Lila', skin: '#f2c29b', hair: '#7a2e2e', hairStyle: 'curls', shirt: '#8e5aa8' },
  { name: 'Gus', skin: '#c98d5f', hair: '#3a2a1a', hairStyle: 'cap', shirt: '#b8452f' },
  { name: 'Fern', skin: '#f7d7b0', hair: '#c98a2b', hairStyle: 'bun', shirt: '#2f8f7a' },
  { name: 'Milo', skin: '#e8b48a', hair: '#4a2f16', hairStyle: 'flat', shirt: '#d96c9a' },
];
