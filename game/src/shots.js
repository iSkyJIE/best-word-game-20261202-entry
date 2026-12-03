// Word Stall: the screenshot scenes behind ?shot=howto|play|served|end. Each
// one plays the real rules forward from a fresh day with a fixed seed, so the
// frame is what a short game really looks like and the same seed always gives
// the same frame. No scene is posed: the word on the tray, the feedback and
// the results all come out of the game's own logic.
import { addLetter, createGame, startDay, submitWord, typeLetter } from './game.js';

/** Spell the first `count` letters of the current order's target word. */
function spellPrefix(game, count) {
  const target = game.order.target;
  for (let i = 0; i < Math.min(count, target.length); i += 1) {
    const letter = target[i];
    const index = game.tray.findIndex((t, j) => t === letter && !game.used[j]);
    if (index === -1) break;
    addLetter(game, index);
  }
}

/** Serve the current customer's target word in full. */
function serveTarget(game) {
  for (const letter of game.order.target) typeLetter(game, letter);
  return submitWord(game);
}

/**
 * Stage the named scene on a fresh game and return the game. Any other name
 * is the title screen.
 */
export function stageShot(name, seed) {
  const game = createGame(seed);
  if (name === 'play') {
    startDay(game);
    spellPrefix(game, 3);
    return game;
  }
  if (name === 'served') {
    startDay(game);
    serveTarget(game);
    return game;
  }
  if (name === 'end') {
    startDay(game);
    // Play the whole day properly: serve every customer's target word.
    for (let i = 0; i < 40 && !game.dayOver; i += 1) {
      if (game.screen !== 'play') break;
      serveTarget(game);
    }
    return game;
  }
  // 'howto' and anything else: the title screen, which teaches the game.
  return game;
}
