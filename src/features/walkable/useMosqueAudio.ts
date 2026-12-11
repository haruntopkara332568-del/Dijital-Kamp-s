import { isReducedMotion, useCalmMode } from '@/src/services/accessibilityRuntime';
import { useCallback, useEffect, useRef, useState } from 'react';

type MosqueOutput = { context: AudioContext; gain: GainNode };
const OUTPUT_LEVEL = 0.65;

// Keep the preference while this page is open, including trips back to the campus.
let mosqueSoundEnabled = true;

function playPulse(output: MosqueOutput, frequency: number, peak: number, duration: number, finalFrequency = frequency) {
  const { context, gain } = output;
  const now = context.currentTime;
  const tone = context.createOscillator();
  const envelope = context.createGain();
  tone.frequency.setValueAtTime(frequency, now);
  tone.frequency.exponentialRampToValueAtTime(finalFrequency, now + duration / 2);
  envelope.gain.setValueAtTime(0, now);
  envelope.gain.linearRampToValueAtTime(peak, now + 0.025);
  envelope.gain.linearRampToValueAtTime(0, now + duration);
  tone.connect(envelope).connect(gain);
  tone.start(now);
  tone.stop(now + duration);
  return tone;
}

function startFountain(output: MosqueOutput, dropInterval: number) {
  const { context, gain } = output;
  const noise = context.createBuffer(1, context.sampleRate * 2, context.sampleRate);
  const samples = noise.getChannelData(0);
  for (let i = 0; i < samples.length; i++) samples[i] = 2 * Math.random() - 1;

  const water = context.createBufferSource();
  water.buffer = noise;
  water.loop = true;
  const filter = context.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = 1250;
  filter.Q.value = 0.65;
  const level = context.createGain();
  level.gain.value = 0;
  water.connect(filter).connect(level).connect(gain);
  water.start();
  level.gain.setTargetAtTime(0.055, context.currentTime, 0.025);

  let drop: OscillatorNode | undefined;
  const timer = window.setInterval(() => {
    if (context.state === 'running') drop = playPulse(output, 760, 0.043, 0.13, 430);
  }, dropInterval);

  return () => {
    window.clearInterval(timer);
    if (context.state === 'closed') return;
    const now = context.currentTime;
    level.gain.setTargetAtTime(0, now, 0.009);
    water.stop(now + 0.04);
    drop?.stop();
  };
}

function startHallAmbience(context: AudioContext) {
  // This quiet bed stays independent of the effects bus, which is muted while listening.
  const gain = context.createGain();
  gain.gain.value = 0.15;
  gain.connect(context.destination);
  const buffer = context.createBuffer(1, context.sampleRate * 3, context.sampleRate);
  const samples = buffer.getChannelData(0);
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;

  const wind = context.createBufferSource();
  wind.buffer = buffer;
  wind.loop = true;
  const filter = context.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = 310;
  filter.Q.value = 0.55;
  const level = context.createGain();
  level.gain.value = 0.025;
  wind.connect(filter).connect(level).connect(gain);
  wind.start();

  const birds = window.setInterval(() => {
    if (context.state !== 'running') return;
    const pitch = 1580 + Math.random() * 190;
    playPulse({ context, gain }, pitch, 0.013, 0.18, pitch * 0.8);
  }, 8100);

  return () => {
    window.clearInterval(birds);
    gain.disconnect();
    if (context.state !== 'closed') wind.stop();
  };
}

function resumeAfterGesture(context: AudioContext) {
  return new Promise<boolean>((resolve) => {
    const timer = window.setTimeout(() => resolve(false), 1200);
    const finish = (running: boolean) => { window.clearTimeout(timer); resolve(running); };
    void context.resume().then(() => finish(context.state === 'running'), () => finish(false));
  });
}

export function useMosqueAudio(active: boolean, fountainFlowing: boolean, dropInterval: number) {
  const [enabled, setEnabled] = useState(() => mosqueSoundEnabled);
  const [running, setRunning] = useState(false);
  // Sakin modda sürekli ortam sesleri ve tamamlama çınlaması susar; etkinlik tonu çalmaya devam eder.
  const calm = useCalmMode();
  const [blocked, setBlocked] = useState(false);
  const output = useRef<MosqueOutput | null>(null);
  const narrationBlocked = useRef(false);
  const pendingResume = useRef<Promise<boolean> | null>(null);
  const activeTone = useRef<OscillatorNode | null>(null);
  const toneRequest = useRef(0);
  const deferredTone = useRef<{ play: () => void; cancel?: () => void } | null>(null);

  const stopTone = useCallback(() => {
    toneRequest.current++;
    deferredTone.current?.cancel?.();
    deferredTone.current = null;
    const tone = activeTone.current;
    activeTone.current = null;
    if (tone && tone.context.state !== 'closed') tone.stop();
  }, []);

  const setNarrationBlocked = useCallback((value: boolean) => {
    if (narrationBlocked.current === value) return;
    narrationBlocked.current = value;
    setBlocked(value);
    const current = output.current;
    if (current) current.gain.gain.setValueAtTime(value || !mosqueSoundEnabled ? 0 : OUTPUT_LEVEL, current.context.currentTime);
    if (value) {
      stopTone();
    } else {
      const pending = deferredTone.current;
      deferredTone.current = null;
      pending?.play();
    }
  }, [stopTone]);

  const unlock = useCallback(async () => {
    if (!mosqueSoundEnabled || typeof AudioContext === 'undefined') return null;
    try {
      if (!output.current) {
        const context = new AudioContext();
        const gain = context.createGain();
        gain.gain.value = narrationBlocked.current ? 0 : OUTPUT_LEVEL;
        gain.connect(context.destination);
        output.current = { context, gain };
        context.onstatechange = () => {
          if (output.current?.context === context) setRunning(context.state === 'running');
        };
      }
      const current = output.current;
      if (current.context.state !== 'running') {
        const pending = pendingResume.current ?? resumeAfterGesture(current.context);
        pendingResume.current = pending;
        const ready = await pending;
        if (pendingResume.current === pending) pendingResume.current = null;
        if (!ready) return null;
      }
      if (output.current !== current || !mosqueSoundEnabled) return null;
      setRunning(true);
      return current;
    } catch {
      return null;
    }
  }, []);

  useEffect(() => {
    if (!active) return;
    const onGesture = (event: Event) => {
      if (event.isTrusted && navigator.userActivation?.isActive !== false && output.current?.context.state !== 'running') {
        void unlock();
      }
    };
    window.addEventListener('pointerup', onGesture, true);
    window.addEventListener('click', onGesture, true);
    window.addEventListener('keydown', onGesture, true);
    return () => {
      window.removeEventListener('pointerup', onGesture, true);
      window.removeEventListener('click', onGesture, true);
      window.removeEventListener('keydown', onGesture, true);
      stopTone();
      const current = output.current;
      output.current = null;
      pendingResume.current = null;
      setRunning(false);
      if (!current) return;
      current.context.onstatechange = null;
      void current.context.close().catch(() => {});
    };
  }, [active, stopTone, unlock]);

  useEffect(() => {
    const current = output.current;
    if (!active || !enabled || calm || blocked || !running || !fountainFlowing || !current || current.context.state !== 'running') return;
    return startFountain(current, dropInterval);
  }, [active, blocked, calm, dropInterval, enabled, fountainFlowing, running]);

  const toggle = useCallback(() => {
    mosqueSoundEnabled = !mosqueSoundEnabled;
    setEnabled(mosqueSoundEnabled);
    const current = output.current;
    if (current) current.gain.gain.setValueAtTime(mosqueSoundEnabled && !narrationBlocked.current ? OUTPUT_LEVEL : 0, current.context.currentTime);
    if (mosqueSoundEnabled) void unlock();
    else stopTone();
  }, [stopTone, unlock]);

  const listen = useCallback(async (strength: number) => {
    stopTone();
    const request = toneRequest.current;
    const current = await unlock();
    if (toneRequest.current !== request) return undefined;
    if (!current || current.context.state !== 'running') return false;
    const play = () => {
      if (output.current !== current || !mosqueSoundEnabled || current.context.state !== 'running') return false;
      try {
        activeTone.current = playPulse(current, 440, 0.11 * strength, 0.28);
        return true;
      } catch {
        return false;
      }
    };
    return narrationBlocked.current
      ? new Promise<boolean | undefined>((resolve) => {
        deferredTone.current = { play: () => resolve(play()), cancel: () => resolve(undefined) };
      })
      : play();
  }, [stopTone, unlock]);

  const complete = useCallback(() => {
    const current = output.current;
    if (!mosqueSoundEnabled || !current || isReducedMotion()) return;
    stopTone();
    const request = toneRequest.current;
    const play = () => {
      if (toneRequest.current !== request || output.current !== current || current.context.state !== 'running' || !mosqueSoundEnabled) return;
      if (narrationBlocked.current) {
        deferredTone.current = { play };
      } else {
        activeTone.current = playPulse(current, 570, 0.036, 0.28);
      }
    };
    if (current.context.state === 'running') play();
    else void pendingResume.current?.then(play);
  }, [stopTone]);

  const startListeningAmbience = useCallback(() => {
    let canceled = false;
    let cleanup: (() => void) | undefined;
    void unlock().then((current) => {
      if (!canceled && !isReducedMotion() && current?.context.state === 'running' && narrationBlocked.current) {
        cleanup = startHallAmbience(current.context);
      }
    }).catch(() => {});
    return () => {
      canceled = true;
      cleanup?.();
    };
  }, [unlock]);

  return { enabled, toggle, listen, stopTone, complete, setNarrationBlocked, startListeningAmbience };
}

export type MosqueAudio = ReturnType<typeof useMosqueAudio>;
