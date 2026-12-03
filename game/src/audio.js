// Word Stall: every sound is synthesized with WebAudio — no audio files, no
// network. A tiny synth: short tones with a decay envelope, one per event.
let ctx = null;
let muted = false;

export function setMuted(value) {
  muted = value;
}

function audio() {
  if (!ctx) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      ctx = new AC();
    } catch {
      return null;
    }
  }
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

function tone(freq, at, dur, type = 'sine', vol = 0.12) {
  const ac = audio();
  if (!ac || muted) return;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0.0001, ac.currentTime + at);
  gain.gain.exponentialRampToValueAtTime(vol, ac.currentTime + at + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + at + dur);
  osc.connect(gain).connect(ac.destination);
  osc.start(ac.currentTime + at);
  osc.stop(ac.currentTime + at + dur + 0.05);
}

/** A tile clicks into the word. */
export function soundPick() {
  tone(620, 0, 0.08, 'triangle', 0.1);
}

/** A tile is taken back out. */
export function soundDrop() {
  tone(420, 0, 0.07, 'triangle', 0.08);
}

/** A word was accepted: a little coin arpeggio. */
export function soundCoins() {
  tone(880, 0, 0.12, 'sine', 0.12);
  tone(1174, 0.09, 0.12, 'sine', 0.12);
  tone(1568, 0.18, 0.2, 'sine', 0.12);
}

/** A word was refused: a low buzz. */
export function soundNope() {
  tone(160, 0, 0.18, 'sawtooth', 0.07);
  tone(120, 0.12, 0.22, 'sawtooth', 0.07);
}

/** A customer stormed off: a falling sigh. */
export function soundLeave() {
  tone(392, 0, 0.15, 'triangle', 0.1);
  tone(311, 0.14, 0.15, 'triangle', 0.1);
  tone(233, 0.28, 0.3, 'triangle', 0.1);
}

/** A hint is bought: a soft chime. */
export function soundHint() {
  tone(1046, 0, 0.15, 'sine', 0.09);
  tone(1318, 0.1, 0.2, 'sine', 0.09);
}

/** The day is done: a short fanfare. */
export function soundFanfare() {
  [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.12, 0.25, 'triangle', 0.11));
}

/** The stall opens: two warm notes. */
export function soundOpen() {
  tone(523, 0, 0.15, 'triangle', 0.1);
  tone(784, 0.1, 0.2, 'triangle', 0.1);
}
