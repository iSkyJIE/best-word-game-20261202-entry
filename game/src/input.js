// Word Stall: keyboard and mouse. One delegated click handler on the app and
// one key handler on the window; both call the same game actions, so a round
// is playable with either hand.
import {
  addLetter, clearWord, currentWord, removeLetter, startDay, submitWord,
  typeLetter, useHint, SCREEN_END, SCREEN_PLAY, SCREEN_TITLE,
} from './game.js';
import { render } from './render.js';
import {
  setMuted, soundCoins, soundDrop, soundHint, soundLeave, soundNope,
  soundOpen, soundPick,
} from './audio.js';

export function createInput(game) {
  const app = document.getElementById('app');

  function afterSubmit(result) {
    if (result.ok) soundCoins();
    else if (game.dayOver) soundLeave();
    else soundNope();
    render(game);
  }

  app.addEventListener('click', (event) => {
    const target = event.target.closest('[data-action], [data-tile], [data-word-pos]');
    if (!target) return;
    if (target.dataset.tile !== undefined) {
      const index = Number(target.dataset.tile);
      if (addLetter(game, index)) {
        soundPick();
        render(game);
      }
      return;
    }
    if (target.dataset.wordPos !== undefined) {
      if (removeLetter(game, Number(target.dataset.wordPos))) {
        soundDrop();
        render(game);
      }
      return;
    }
    const action = target.dataset.action;
    if (action === 'play') {
      soundOpen();
      startDay(game);
      render(game);
    } else if (action === 'again') {
      soundOpen();
      startDay(game);
      render(game);
    } else if (action === 'serve') {
      if (game.screen === SCREEN_PLAY && currentWord(game).length > 0) afterSubmit(submitWord(game));
    } else if (action === 'clear') {
      clearWord(game);
      render(game);
    } else if (action === 'hint') {
      const letter = useHint(game);
      if (letter) soundHint();
      else soundNope();
      render(game);
    } else if (action === 'sound') {
      game.muted = !game.muted;
      setMuted(game.muted);
      render(game);
    } else if (action === 'help') {
      game.helpOpen = true;
      render(game);
    } else if (action === 'close-help') {
      game.helpOpen = false;
      render(game);
    }
  });

  window.addEventListener('keydown', (event) => {
    if (game.screen === SCREEN_TITLE) {
      if (event.key === 'Enter') {
        soundOpen();
        startDay(game);
        render(game);
      }
      return;
    }
    if (game.screen === SCREEN_END) {
      if (event.key === 'Enter' || event.key.toLowerCase() === 'r') {
        soundOpen();
        startDay(game);
        render(game);
      }
      return;
    }
    if (game.screen !== SCREEN_PLAY) return;
    if (game.helpOpen) {
      if (event.key === 'Escape') {
        game.helpOpen = false;
        render(game);
      }
      return;
    }
    const key = event.key;
    if (/^[a-zA-Z]$/.test(key)) {
      if (typeLetter(game, key.toLowerCase())) {
        soundPick();
        render(game);
      }
    } else if (key === 'Enter') {
      if (currentWord(game).length > 0) afterSubmit(submitWord(game));
    } else if (key === 'Backspace') {
      const word = game.word;
      if (word.length > 0) {
        removeLetter(game, word.length - 1);
        soundDrop();
        render(game);
      }
    } else if (key === 'Escape') {
      clearWord(game);
      render(game);
    }
    // Note: no single-letter hotkeys here — every letter key is a tile to type,
    // so H for hint and M for mute would be swallowed by the word. Hint and
    // mute live on their buttons instead.
  });
}
