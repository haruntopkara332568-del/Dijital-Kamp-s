/**
 * Deniz Biyoloğu etkinliği için sıfır ek ses dosyalı Web Audio ses motoru:
 * - Çok kısık su altı ortam sesi (kullanıcı etkileşimi sonrası, açma/kapama kontrollü)
 * - Deklanşör "klik" sesi
 * - Haritaya yerleştirme "pıt" sesi
 */

interface AmbientNodes {
  source: AudioBufferSourceNode;
  lfo: OscillatorNode;
  gain: GainNode;
}

export interface MarineAudioController {
  unlock: () => void;
  setAmbientEnabled: (enabled: boolean) => void;
  playConsoleSwitch: () => void;
  playShutterClick: () => void;
  playMapPlop: () => void;
  dispose: () => void;
}

function getAudioContextConstructor(): typeof AudioContext | null {
  if (typeof window === 'undefined') return null;
  const win = window as Window &
    typeof globalThis & { webkitAudioContext?: typeof AudioContext };
  return win.AudioContext ?? win.webkitAudioContext ?? null;
}

export function createMarineAudioController(): MarineAudioController {
  let ctx: AudioContext | null = null;
  let ambient: AmbientNodes | null = null;
  let ambientDesired = false;
  let disposed = false;

  const ensureContext = (): AudioContext | null => {
    if (disposed) return null;
    if (!ctx) {
      const AudioCtor = getAudioContextConstructor();
      if (!AudioCtor) return null;
      try {
        ctx = new AudioCtor();
      } catch {
        return null;
      }
    }
    if (ctx.state === 'suspended') {
      void ctx.resume().catch(() => {});
    }
    return ctx;
  };

  const stopAmbientNodes = () => {
    if (!ambient) return;
    try {
      ambient.source.stop();
      ambient.lfo.stop();
      ambient.source.disconnect();
      ambient.lfo.disconnect();
      ambient.gain.disconnect();
    } catch {
      // Sessiz temizlik
    }
    ambient = null;
  };

  const startAmbientNodes = (audioCtx: AudioContext) => {
    if (ambient || disposed) return;
    try {
      // 2 saniyelik yumuşak filtrelenmiş beyaz gürültü tamponu (su altı akıntı fısıltısı)
      const length = Math.max(1, Math.floor(audioCtx.sampleRate * 2));
      const buffer = audioCtx.createBuffer(1, length, audioCtx.sampleRate);
      const data = buffer.getChannelData(0);
      let last = 0;
      for (let i = 0; i < length; i += 1) {
        const white = Math.random() * 2 - 1;
        last = (last + 0.03 * white) / 1.03;
        data[i] = last * 2.2;
      }

      const source = audioCtx.createBufferSource();
      source.buffer = buffer;
      source.loop = true;

      const filter = audioCtx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 340;
      filter.Q.value = 0.8;

      const lfo = audioCtx.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.value = 0.22;
      const lfoGain = audioCtx.createGain();
      lfoGain.gain.value = 85;
      lfo.connect(lfoGain);
      lfoGain.connect(filter.frequency);

      const gain = audioCtx.createGain();
      gain.gain.value = 0.028;

      source.connect(filter);
      filter.connect(gain);
      gain.connect(audioCtx.destination);

      source.start();
      lfo.start();
      ambient = { source, lfo, gain };
    } catch {
      stopAmbientNodes();
    }
  };

  return {
    unlock() {
      const audioCtx = ensureContext();
      if (audioCtx && ambientDesired) {
        startAmbientNodes(audioCtx);
      }
    },

    setAmbientEnabled(enabled: boolean) {
      ambientDesired = enabled;
      if (!enabled) {
        stopAmbientNodes();
        return;
      }
      const audioCtx = ensureContext();
      if (audioCtx) {
        startAmbientNodes(audioCtx);
      }
    },

    playConsoleSwitch() {
      const audioCtx = ensureContext();
      if (!audioCtx) return;
      try {
        const now = audioCtx.currentTime;
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(520, now);
        osc.frequency.exponentialRampToValueAtTime(880, now + 0.055);

        gain.gain.setValueAtTime(0.1, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);

        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now);
        osc.stop(now + 0.075);
      } catch {
        // Sessiz devam
      }
    },

    playShutterClick() {
      const audioCtx = ensureContext();
      if (!audioCtx) return;
      try {
        const now = audioCtx.currentTime;
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(1450, now);
        osc.frequency.exponentialRampToValueAtTime(320, now + 0.032);

        gain.gain.setValueAtTime(0.11, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.038);

        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now);
        osc.stop(now + 0.042);
      } catch {
        // Tarayıcı ses motoru hatasında sessiz devam
      }
    },

    playMapPlop() {
      const audioCtx = ensureContext();
      if (!audioCtx) return;
      try {
        const now = audioCtx.currentTime;
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(380, now);
        osc.frequency.exponentialRampToValueAtTime(640, now + 0.085);

        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);

        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now);
        osc.stop(now + 0.12);
      } catch {
        // Sessiz devam
      }
    },

    dispose() {
      disposed = true;
      stopAmbientNodes();
      if (ctx) {
        void ctx.close().catch(() => {});
        ctx = null;
      }
    },
  };
}
