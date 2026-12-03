// Word Stall: everything the player sees, as DOM. The game state lives in
// game.js; this module only paints it. Every screen is readable at a glance:
// the title screen teaches the game, the play screen shows the customer, the
// order and the tray, and the end screen shows the day's results.
import { CONFIG, letterValue } from './config.js';
import { currentWord, starsEarned } from './game.js';

const app = document.getElementById('app');

/** A customer's face, drawn as inline SVG: skin, hair, eyes and a mood. */
export function faceSVG(customer, mood) {
  const { skin, hair, hairStyle, shirt } = customer;
  const mouth =
    mood === 'happy'
      ? '<path d="M 48 92 Q 60 102 72 92" stroke="#7a3b1e" stroke-width="3" fill="none" stroke-linecap="round"/>'
      : mood === 'angry'
        ? '<path d="M 48 96 Q 60 86 72 96" stroke="#7a3b1e" stroke-width="3" fill="none" stroke-linecap="round"/>'
        : '<path d="M 50 94 L 70 94" stroke="#7a3b1e" stroke-width="3" stroke-linecap="round"/>';
  const brows =
    mood === 'angry'
      ? '<path d="M 42 58 L 52 62 M 78 58 L 68 62" stroke="#3a2a1a" stroke-width="3" stroke-linecap="round"/>'
      : '';
  const hairPaths = {
    bun: `<circle cx="60" cy="26" r="12" fill="${hair}"/><path d="M 34 52 Q 34 24 60 24 Q 86 24 86 52 L 82 52 Q 82 32 60 32 Q 38 32 38 52 Z" fill="${hair}"/>`,
    flat: `<path d="M 36 50 Q 34 26 60 26 Q 86 26 84 50 L 78 50 Q 80 34 60 34 Q 40 34 42 50 Z" fill="${hair}"/>`,
    bob: `<path d="M 32 66 Q 30 24 60 24 Q 90 24 88 66 L 80 66 Q 82 34 60 34 Q 38 34 40 66 Z" fill="${hair}"/>`,
    bald: '',
    curls: `<circle cx="40" cy="38" r="10" fill="${hair}"/><circle cx="60" cy="30" r="11" fill="${hair}"/><circle cx="80" cy="38" r="10" fill="${hair}"/><circle cx="48" cy="28" r="9" fill="${hair}"/><circle cx="72" cy="28" r="9" fill="${hair}"/>`,
    cap: `<path d="M 36 52 Q 34 28 60 28 Q 86 28 84 52 L 78 48 Q 80 36 60 36 Q 40 36 42 48 Z" fill="#c0392b"/><rect x="34" y="46" width="52" height="7" rx="3" fill="#c0392b"/>`,
  };
  return `<svg viewBox="0 0 120 150" width="132" height="165" role="img" aria-label="${customer.name}">
    <rect x="18" y="118" width="84" height="32" rx="14" fill="${shirt}"/>
    <circle cx="60" cy="66" r="32" fill="${skin}"/>
    ${hairPaths[hairStyle] ?? ''}
    <circle cx="49" cy="64" r="4" fill="#2b1c10"/>
    <circle cx="71" cy="64" r="4" fill="#2b1c10"/>
    ${brows}${mouth}
  </svg>`;
}

function heartsHTML(hearts) {
  let out = '';
  for (let i = 0; i < CONFIG.hearts; i += 1) {
    out += `<span class="heart ${i < hearts ? 'full' : 'empty'}" aria-hidden="true">${i < hearts ? '♥' : '♡'}</span>`;
  }
  return out;
}

function topbarHTML(game) {
  return `<header class="topbar">
    <div class="brand">WORD STALL</div>
    <div class="stats">
      <span class="stat" title="Coins">🪙 <b id="coins">${game.coins}</b></span>
      <span class="stat" title="Hearts">${heartsHTML(game.hearts)}</span>
      <span class="stat">Customer <b>${Math.min(game.customerIndex + 1, CONFIG.customersPerDay)}/${CONFIG.customersPerDay}</b></span>
    </div>
    <div class="topbtns">
      <button class="iconbtn" data-action="sound" aria-label="Toggle sound">${game.muted ? '🔇' : '🔊'}</button>
      <button class="iconbtn" data-action="help" aria-label="How to play">?</button>
    </div>
  </header>`;
}

function customerHTML(game) {
  const { customer, order, patience } = game;
  const mood = game.feedback?.kind === 'bad' || game.feedback?.kind === 'left' ? 'angry' : game.feedback?.kind === 'good' ? 'happy' : 'neutral';
  let dots = '';
  for (let i = 0; i < CONFIG.patiencePerCustomer; i += 1) {
    dots += `<span class="pip ${i < patience ? 'on' : 'off'}"></span>`;
  }
  return `<section class="customer" aria-label="Customer">
    <div class="face">${faceSVG(customer, mood)}</div>
    <div class="bubble">
      <div class="cust-name">${customer.name} wants…</div>
      <div class="order-text">“${order.text}”</div>
      ${order.fussy ? `<div class="fussy">★ Fussy: ${order.fussy.text} <span class="bonus">+50% coins</span></div>` : ''}
      <div class="patience">Patience ${dots}</div>
    </div>
  </section>`;
}

function wordBarHTML(game) {
  const letters = game.word.map((trayIndex, pos) => {
    const letter = game.tray[trayIndex];
    return `<button class="wtile" data-word-pos="${pos}" aria-label="Remove ${letter}">${letter.toUpperCase()}<span class="val">${letterValue(letter)}</span></button>`;
  });
  const hint = game.hintLetter && game.word.length === 0 ? `<span class="hint-letter">Starts with ${game.hintLetter}</span>` : '';
  const shake = game.feedback?.kind === 'bad' || game.feedback?.kind === 'left' ? ' shake' : '';
  return `<div class="wordbar${shake}" aria-live="polite">
    <div class="word">${letters.join('') || '<span class="word-empty">Click tiles or type to spell…</span>'}</div>
    ${hint}
  </div>`;
}

function trayHTML(game) {
  return `<div class="tray" role="group" aria-label="Letter tiles">
    ${game.tray.map((letter, i) => `<button class="tile ${game.used[i] ? 'used' : ''}" data-tile="${i}" ${game.used[i] ? 'disabled' : ''} aria-label="Letter ${letter.toUpperCase()}, ${letterValue(letter)} points">${letter.toUpperCase()}<span class="val">${letterValue(letter)}</span></button>`).join('')}
  </div>`;
}

function feedbackHTML(game) {
  if (!game.feedback) return '<div class="feedback" aria-live="polite"></div>';
  const cls = game.feedback.kind === 'good' ? 'good' : game.feedback.kind === 'hint' ? 'hint' : 'bad';
  return `<div class="feedback ${cls}" aria-live="polite">${game.feedback.text}</div>`;
}

function playHTML(game) {
  return `${topbarHTML(game)}
  <main class="play">
    ${customerHTML(game)}
    ${wordBarHTML(game)}
    ${trayHTML(game)}
    <div class="actions">
      <button class="btn serve" data-action="serve">SERVE ✓ (Enter)</button>
      <button class="btn" data-action="clear">CLEAR (Esc)</button>
      <button class="btn" data-action="hint" ${game.hintUsed ? 'disabled' : ''}>HINT −${CONFIG.hintCost} 🪙</button>
    </div>
    ${feedbackHTML(game)}
  </main>`;
}

function helpHTML() {
  return `<div class="panel howto">
    <h2>How to play</h2>
    <ol>
      <li><b>Customers come with an order.</b> “A 5-letter ANIMAL”, “a word starting with S” — spell a word that fits, from the letter tiles.</li>
      <li><b>Click tiles or type.</b> Click a tile to add its letter; click a letter in your word to take it back. Enter serves the word, Esc clears it.</li>
      <li><b>The twist: fussy customers.</b> Some add a fussy rule — “no letter twice”, “must have an E”. Meet it too and the word pays <b>+50% coins</b>.</li>
      <li><b>Wrong words cost patience.</b> A customer walks off after 3 wrong words, and you lose a heart. Lose all 3 hearts and the day ends early.</li>
      <li><b>Serve all 8 customers</b> to finish the day. Best word, coins and stars are tallied at the end.</li>
    </ol>
    <p class="controls"><b>Controls:</b> mouse click · type letters · Enter serve · Backspace remove · Esc clear · Hint button (−5 coins) · speaker button mutes</p>
    <p class="tip">Stuck? A hint (−5 coins) reveals the first letter of a word that fits.</p>
  </div>`;
}

function titleHTML(game) {
  return `<div class="screen title-screen">
    <div class="awning" aria-hidden="true"></div>
    <div class="title-wrap">
      <h1>WORD STALL</h1>
      <p class="tagline">A letter market where every customer is fussy.</p>
      ${helpHTML()}
      <button class="btn big play-btn" data-action="play">OPEN THE STALL ▶</button>
      <p class="best-note">No sign-up, no network — just words. Best day: see how many coins you can earn.</p>
    </div>
  </div>`;
}

function endHTML(game) {
  const stars = starsEarned(game);
  let starRow = '';
  for (let i = 0; i < 3; i += 1) starRow += `<span class="bigstar ${i < stars ? 'on' : 'off'}">★</span>`;
  const reason = game.dayOverReason === 'out-of-hearts'
    ? 'The stall lost all its hearts — the day ended early.'
    : 'The market day is done — every customer has come and gone.';
  return `<div class="screen end-screen">
    <div class="awning" aria-hidden="true"></div>
    <div class="panel results">
      <h2>${game.dayOverReason === 'out-of-hearts' ? 'Day cut short!' : 'Day complete!'}</h2>
      <p class="reason">${reason}</p>
      <div class="stars">${starRow}</div>
      <dl class="score-list">
        <div><dt>Coins earned</dt><dd>🪙 ${game.coins}</dd></div>
        <div><dt>Customers served</dt><dd>${game.served} / ${CONFIG.customersPerDay}</dd></div>
        <div><dt>Best word</dt><dd>${game.bestWord ? `${game.bestWord.toUpperCase()} (+${game.bestCoins})` : '—'}</dd></div>
        <div><dt>Hearts left</dt><dd>${'♥'.repeat(game.hearts)}${'♡'.repeat(CONFIG.hearts - game.hearts)}</dd></div>
      </dl>
      <button class="btn big play-btn" data-action="again">PLAY AGAIN ▶</button>
    </div>
  </div>`;
}

/** Paint the whole app from the game state. */
export function render(game) {
  let html = '';
  if (game.screen === 'title') html = titleHTML(game);
  else if (game.screen === 'end') html = endHTML(game);
  else html = playHTML(game);
  if (game.helpOpen && game.screen === 'play') {
    html += `<div class="modal" role="dialog" aria-label="How to play"><div class="modal-back" data-action="close-help"></div>${helpHTML()}<button class="btn" data-action="close-help">BACK TO THE STALL</button></div>`;
  }
  app.innerHTML = html;
  const status = document.getElementById('status');
  if (status) {
    status.textContent =
      game.screen === 'play' && game.order
        ? `${game.customer.name} wants ${game.order.text}. ${game.feedback ? game.feedback.text : ''}`
        : game.screen === 'end'
          ? `Day over. ${game.coins} coins, ${game.served} customers served.`
          : 'Word Stall. Press Enter to open the stall.';
  }
}
