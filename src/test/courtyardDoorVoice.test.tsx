import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, render } from '@testing-library/react';
import { useCourtyardDoorVoice } from '@/src/features/walkable/useCourtyardDoorVoice';
import type { InteractiveZone } from '@/src/features/walkable/types';

type Spoken = { text: string; lang: string; onend: (() => void) | null };

function mockSpeech() {
  const spoken: Spoken[] = [];
  const synth = {
    getVoices: () => [{ lang: 'tr-TR', name: 'Türkçe', voiceURI: 'tr', localService: true }],
    speak: vi.fn((utterance: Spoken) => spoken.push(utterance)),
    cancel: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  };
  vi.stubGlobal('speechSynthesis', synth);
  vi.stubGlobal('SpeechSynthesisUtterance', class {
    onend = null;
    onerror = null;
    constructor(public text: string) {}
  });
  return { synth, spoken };
}

const door = (name: string, walkTarget = true) => ({
  id: `door-${name}`, name, prompt: name, x: 0, y: 0, radius: 0, action: () => {},
  ...(walkTarget ? { walkTarget: { x: 0, y: 0 } } : {}),
}) as InteractiveZone;

function Probe({ zone, enabled }: { zone: InteractiveZone | null; enabled: boolean }) {
  useCourtyardDoorVoice(zone, enabled);
  return null;
}

describe('G4: avlu kapı adının sesli okunması', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('ses açıkken kapı halkasına gelince binanın adı bir kez okunur', async () => {
    const { spoken } = mockSpeech();
    const view = render(<Probe zone={door('Keşif Merkezi')} enabled />);
    await act(async () => {});
    expect(spoken.map((u) => [u.lang, u.text])).toEqual([['tr-TR', 'Burası Keşif Merkezi.']]);

    // Aynı kapıda kalmak yeniden okutmaz; başka kapıya geçmek okutur.
    view.rerender(<Probe zone={door('Keşif Merkezi')} enabled />);
    await act(async () => {});
    expect(spoken).toHaveLength(1);
    view.rerender(<Probe zone={door('Yerden Göklere')} enabled />);
    await act(async () => {});
    expect(spoken.at(-1)?.text).toBe('Burası Yerden Göklere.');
  });

  it('ses kapalıyken veya kapı olmayan bir noktada okunmaz', async () => {
    const { synth } = mockSpeech();
    const view = render(<Probe zone={door('Keşif Merkezi')} enabled={false} />);
    await act(async () => {});
    view.rerender(<Probe zone={door('Havuz', false)} enabled />);
    await act(async () => {});
    expect(synth.speak).not.toHaveBeenCalled();
  });
});
