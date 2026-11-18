/**
 * Generates the UI sound effects as small WAV files in assets/sounds/.
 *
 * The recipes are ported from the Lumo prototype (shared/js/fx.js), which
 * synthesised them live with Web Audio. Pre-rendering them keeps the app on
 * expo-audio with no native synth dependency.
 *
 * Run: node scripts/generate-sounds.js
 */
const fs = require("fs");
const path = require("path");

const SAMPLE_RATE = 22050;
const OUT_DIR = path.join(__dirname, "..", "assets", "sounds");
// Web Audio gains are tiny (~0.15) because the browser mixes at full scale;
// boost so the files play at a sensible level on a phone speaker
const MASTER_GAIN = 2.6;

const waves = {
  sine: (p) => Math.sin(2 * Math.PI * p),
  square: (p) => (p % 1 < 0.5 ? 1 : -1),
  sawtooth: (p) => 2 * (p % 1) - 1,
  triangle: (p) => 1 - 4 * Math.abs((p % 1) - 0.5),
};

// Matches exponentialRampToValueAtTime between two points
const expRamp = (from, to, t, duration) =>
  from * Math.pow(to / from, Math.min(Math.max(t / duration, 0), 1));

function tone(freq, dur = 0.16, type = "sine", gain = 0.16, delay = 0) {
  return { kind: "tone", freq, dur, type, gain, delay };
}

function glide(from, to, dur, type = "triangle") {
  return { kind: "glide", from, to, dur, type, gain: 0.14, delay: 0 };
}

// Same recipes as Lumo's FX.Sound
const SOUNDS = {
  tap: [tone(660, 0.06, "sine", 0.07)],
  correct: [tone(784, 0.12, "sine", 0.15), tone(1046, 0.18, "sine", 0.13, 0.09)],
  wrong: [tone(220, 0.16, "sawtooth", 0.09), tone(180, 0.2, "sawtooth", 0.07, 0.1)],
  star: [880, 1174, 1568].map((f, i) => tone(f, 0.16, "sine", 0.13, i * 0.1)),
  levelUp: [523, 659, 784, 1046].map((f, i) => tone(f, 0.22, "triangle", 0.14, i * 0.11)),
  coin: [tone(1046, 0.07, "square", 0.07), tone(1568, 0.1, "square", 0.06, 0.05)],
  badge: [659, 831, 988, 1318].map((f, i) => tone(f, 0.26, "sine", 0.13, i * 0.09)),
  whoosh: [glide(600, 180, 0.22, "sine")],
  pop: [glide(300, 900, 0.12, "sine")],
  error: [tone(160, 0.3, "sawtooth", 0.08)],
};

function render(parts) {
  const end = Math.max(...parts.map((p) => p.delay + p.dur)) + 0.03;
  const samples = new Float32Array(Math.ceil(end * SAMPLE_RATE));

  for (const part of parts) {
    const start = Math.floor(part.delay * SAMPLE_RATE);
    const length = Math.floor(part.dur * SAMPLE_RATE);
    const wave = waves[part.type];
    let phase = 0;

    for (let i = 0; i < length; i++) {
      const t = i / SAMPLE_RATE;
      let freq;
      let amp;

      if (part.kind === "tone") {
        freq = part.freq;
        // 12 ms attack, then exponential decay to silence
        amp =
          t < 0.012
            ? expRamp(0.0001, part.gain, t, 0.012)
            : expRamp(part.gain, 0.0001, t - 0.012, part.dur - 0.012);
      } else {
        freq = expRamp(part.from, part.to, t, part.dur);
        amp = expRamp(part.gain, 0.0001, t, part.dur);
      }

      phase += freq / SAMPLE_RATE;
      samples[start + i] += wave(phase) * amp;
    }
  }

  return samples;
}

function toWav(samples) {
  const data = Buffer.alloc(samples.length * 2);
  samples.forEach((s, i) => {
    const v = Math.max(-1, Math.min(1, s * MASTER_GAIN));
    data.writeInt16LE(Math.round(v * 32767), i * 2);
  });

  const header = Buffer.alloc(44);
  header.write("RIFF", 0);
  header.writeUInt32LE(36 + data.length, 4);
  header.write("WAVE", 8);
  header.write("fmt ", 12);
  header.writeUInt32LE(16, 16); // PCM chunk size
  header.writeUInt16LE(1, 20); // PCM
  header.writeUInt16LE(1, 22); // mono
  header.writeUInt32LE(SAMPLE_RATE, 24);
  header.writeUInt32LE(SAMPLE_RATE * 2, 28); // byte rate
  header.writeUInt16LE(2, 32); // block align
  header.writeUInt16LE(16, 34); // bits per sample
  header.write("data", 36);
  header.writeUInt32LE(data.length, 40);

  return Buffer.concat([header, data]);
}

fs.mkdirSync(OUT_DIR, { recursive: true });
for (const [name, parts] of Object.entries(SOUNDS)) {
  const file = path.join(OUT_DIR, `${name}.wav`);
  fs.writeFileSync(file, toWav(render(parts)));
  console.log(`${name}.wav`);
}
