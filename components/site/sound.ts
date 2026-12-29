/**
 * Every sound on the site is synthesised here, so there are no audio files to
 * download. Nothing plays until the visitor turns sound on.
 */
let ctx: AudioContext | null = null;
let on = false;

export function enableSound(next: boolean) {
  on = next;
  if (!next) return;
  ctx ??= new AudioContext();
  void ctx.resume();
  play('ding');
}

function tone(freq: number, at: number, dur: number, gain: number, type: OscillatorType = 'sine') {
  if (!ctx) return;
  const t = ctx.currentTime + at;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  amp.gain.setValueAtTime(0, t);
  amp.gain.linearRampToValueAtTime(gain, t + 0.004);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(amp).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

function noise(at: number, dur: number, gain: number, freq: number, q = 1) {
  if (!ctx) return;
  const t = ctx.currentTime + at;
  const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * dur), ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const src = ctx.createBufferSource();
  const band = ctx.createBiquadFilter();
  const amp = ctx.createGain();
  src.buffer = buffer;
  band.type = 'bandpass';
  band.frequency.value = freq;
  band.Q.value = q;
  amp.gain.value = gain;
  src.connect(band).connect(amp).connect(ctx.destination);
  src.start(t);
}

export type Sound = 'ding' | 'print' | 'tear' | 'chaching' | 'flap' | 'thud';

export function play(sound: Sound) {
  if (!on || !ctx || document.hidden) return;
  switch (sound) {
    case 'ding':
      tone(1318, 0, 0.28, 0.05);
      tone(1760, 0.07, 0.4, 0.045);
      break;
    case 'flap':
      for (let i = 0; i < 9; i++) noise(i * 0.055, 0.02, 0.09, 2600, 2);
      break;
    case 'print':
      for (let i = 0; i < 20; i++) noise(i * 0.062, 0.035, 0.1, 1500 + (i % 3) * 260, 3);
      break;
    case 'thud':
      tone(72, 0, 0.3, 0.5);
      tone(48, 0.02, 0.42, 0.4);
      noise(0, 0.12, 0.3, 320, 0.8);
      break;
    case 'tear':
      noise(0, 0.26, 0.34, 3400, 0.7);
      break;
    case 'chaching':
      noise(0, 0.05, 0.18, 900, 1.4);
      [2093, 2637, 3136].forEach((f, i) => tone(f, 0.09 + i * 0.012, 0.7, 0.03, 'triangle'));
      tone(4186, 0.17, 0.9, 0.018);
  }
}
