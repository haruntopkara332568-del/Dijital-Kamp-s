/** Ses dosyası kullanmadan Web Audio ile üretilen kısa, nötr sesler. */

function tone(context: AudioContext, type: OscillatorType, from: number, to: number, delay: number, length: number, loudness: number) {
  const start = context.currentTime + delay;
  const oscillator = context.createOscillator();
  const volume = context.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(from, start);
  oscillator.frequency.exponentialRampToValueAtTime(to, start + length);
  volume.gain.setValueAtTime(0.0005, start);
  volume.gain.linearRampToValueAtTime(loudness, start + 0.012);
  volume.gain.exponentialRampToValueAtTime(0.0005, start + length);
  oscillator.connect(volume).connect(context.destination);
  oscillator.start(start);
  oscillator.stop(start + length + 0.01);
  oscillator.onended = () => { oscillator.disconnect(); volume.disconnect(); };
}

/** Ölçerin ucunu toprağa batırma "tık"ı. */
export function playProbe(context: AudioContext) {
  tone(context, 'triangle', 220, 90, 0, 0.09, 0.12);
}

/** Cihazın ölçüm "bip"i. */
export function playBeep(context: AudioContext) {
  tone(context, 'sine', 1180, 1180, 0.28, 0.16, 0.05);
}

/** Vana çevirme: iki kısa mekanik tık. */
export function playValve(context: AudioContext) {
  tone(context, 'square', 340, 160, 0, 0.06, 0.04);
  tone(context, 'square', 280, 130, 0.1, 0.07, 0.04);
}

/** Süzülmüş gürültüden su akışı. Dönen işlev sesi erken keser. */
export function playWater(context: AudioContext, seconds: number): () => void {
  const length = Math.floor(context.sampleRate * seconds);
  const buffer = context.createBuffer(1, length, context.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i += 1) data[i] = (Math.random() * 2 - 1) * (0.6 + 0.4 * Math.sin(i / 900));

  const source = context.createBufferSource();
  const filter = context.createBiquadFilter();
  const volume = context.createGain();
  const start = context.currentTime;
  source.buffer = buffer;
  filter.type = 'bandpass';
  filter.frequency.value = 1100;
  filter.Q.value = 0.8;
  volume.gain.setValueAtTime(0.0005, start);
  volume.gain.linearRampToValueAtTime(0.06, start + 0.3);
  volume.gain.setValueAtTime(0.06, start + Math.max(0.3, seconds - 0.5));
  volume.gain.linearRampToValueAtTime(0.0005, start + seconds);
  source.connect(filter).connect(volume).connect(context.destination);
  source.start(start);
  source.onended = () => { source.disconnect(); filter.disconnect(); volume.disconnect(); };
  return () => {
    try {
      source.stop();
    } catch {
      // Ses zaten bitmiş.
    }
  };
}
