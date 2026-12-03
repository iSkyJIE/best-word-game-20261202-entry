// Word Stall: boot and the one render. ?seed=N fixes the day's customers and
// trays. ?shot=howto|play|served|end (with &seed=N) stages that scene instead
// of running the live game, paints it and sets window.__shotReady for a
// screenshot. The live game exposes window.__game for play tests.
import { createGame } from './game.js';
import { createInput } from './input.js';
import { render } from './render.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

let game;
if (shot) {
  game = stageShot(shot, seed);
} else {
  game = createGame(seed);
  createInput(game);
}
window.__game = game;
render(game);
if (shot) {
  requestAnimationFrame(() => {
    render(game);
    window.__shotReady = true;
  });
}
