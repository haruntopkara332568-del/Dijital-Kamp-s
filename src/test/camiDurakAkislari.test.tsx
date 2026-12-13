import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { createRef, useState } from 'react';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import {
  getMosqueActivity, getMosquePanelActivity, MOSQUE_NARRATION_TEXT, MOSQUE_PANEL_TEXT, MOSQUE_STOPS, MOSQUE_TILE,
  type MosqueActivity, type MosquePanelActivity,
} from '../data/mosque';
import { MOSQUE_COURTYARD_TEXT, MOSQUE_TEACHER } from '../data/mosqueContent';
import { MosqueCourtyardActivities } from '../features/walkable/components/MosqueCourtyardActivities';
import { MosqueStopActivities } from '../features/walkable/components/MosqueHallActivities';
import { MOSQUE_TILE_PIECES } from '../features/walkable/engine/mosqueTilePattern';
import { useMosqueCourtyardActivities } from '../features/walkable/useMosqueCourtyardActivities';
import type { MosqueNarration } from '../features/walkable/useMosqueNarration';

/**
 * C9: Caminin 11 durağı için kısa akış testleri.
 * Her durak paneli açılır, çocuğun yapacağı gibi düğmelere basılarak sonuna kadar götürülür.
 * Anlatıcı (ses) sahte: her cümleyi hemen bitirmiş sayılır.
 */

beforeAll(() => {
  HTMLDialogElement.prototype.showModal ??= function showModal(this: HTMLDialogElement) { this.setAttribute('open', ''); };
  HTMLDialogElement.prototype.close ??= function close(this: HTMLDialogElement) { this.removeAttribute('open'); };
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

function fakeNarration(): MosqueNarration {
  return {
    enabled: true, hasVoice: true, status: null,
    play: vi.fn<MosqueNarration['play']>((_lines, options) => {
      if (options?.onDone) window.setTimeout(() => options.onDone?.(), 0);
      return true;
    }),
    stop: vi.fn(), setQuiet: vi.fn(), toggle: vi.fn(), pauseStory: vi.fn(),
  };
}

/** İlerleten düğmeler önce; geri götüren ya da yalnız sesi değiştirenlere hiç basılmaz. */
const FORWARD = new Set<string>([
  MOSQUE_COURTYARD_TEXT.next, MOSQUE_PANEL_TEXT.lectern.next, MOSQUE_TEACHER.submitCards,
  MOSQUE_PANEL_TEXT.minbar.handoff, MOSQUE_PANEL_TEXT.minaret.send,
]);
const NEVER = new Set<string>([
  MOSQUE_PANEL_TEXT.lectern.previous, MOSQUE_NARRATION_TEXT.slow, MOSQUE_NARRATION_TEXT.normal,
  MOSQUE_NARRATION_TEXT.pause, MOSQUE_NARRATION_TEXT.resume, MOSQUE_NARRATION_TEXT.replay, MOSQUE_TEACHER.replayStory,
  MOSQUE_COURTYARD_TEXT.resetOrder, 'aç',
]);

function usableButtons(root: HTMLElement) {
  return within(root).queryAllByRole('button').filter((button) => {
    const label = (button.textContent ?? '').trim();
    return !(button as HTMLButtonElement).disabled && !button.closest('header') &&
      !button.hasAttribute('aria-expanded') && !NEVER.has(label);
  });
}

/** Çocuk gibi ilerler: önce "devam" düğmeleri, sonra en az denenen seçenek. */
type Script = (root: HTMLElement) => boolean;

/** Doğru sırası olan adımlar: damlanın yolculuğu, minarede üç noktadan dinleme, pusulayı mihraba çevirme. */
const scripts: Script[] = [
  (root) => {
    const cards = MOSQUE_COURTYARD_TEXT.journey.map((label) => within(root).queryByRole('button', { name: label }));
    if (cards.some((card) => !card) || cards.some((card) => card?.getAttribute('aria-pressed') === 'true')) return false;
    for (const card of cards) fireEvent.click(card!);
    return true;
  },
  (root) => {
    const listen = within(root).queryByRole('button', { name: MOSQUE_PANEL_TEXT.minaret.listen });
    if (!listen || within(root).queryByRole('button', { name: MOSQUE_COURTYARD_TEXT.next })) return false;
    const points = (['near', 'middle', 'far'] as const).map((point) =>
      within(root).queryByRole('button', { name: MOSQUE_PANEL_TEXT.minaret[point] }));
    if (points.some((point) => !point)) return false;
    for (const point of points) {
      fireEvent.click(point!);
      fireEvent.click(within(root).getByRole('button', { name: MOSQUE_PANEL_TEXT.minaret.listen }));
    }
    return true;
  },
  (root) => {
    const check = within(root).queryByRole('button', { name: MOSQUE_PANEL_TEXT.compass.check });
    if (!check) return false;
    for (let turn = 0; turn < 72; turn++) {
      fireEvent.click(within(root).getByRole('button', { name: MOSQUE_PANEL_TEXT.compass.check }));
      if (!within(root).queryByRole('button', { name: MOSQUE_PANEL_TEXT.compass.check })) return true;
      if (within(root).queryByText(MOSQUE_PANEL_TEXT.compass.explanation)) return true;
      fireEvent.click(within(root).getByRole('button', { name: MOSQUE_PANEL_TEXT.compass.left }));
    }
    return false;
  },
];

async function playThrough(root: () => HTMLElement | null, finished: () => boolean, maxSteps = 120) {
  const tries = new Map<string, number>();
  const path: string[] = [];
  for (let i = 0; i < maxSteps && !finished(); i++) {
    await act(async () => { await vi.advanceTimersByTimeAsync(2500); });
    if (finished()) break;
    const element = root();
    if (!element) break;
    if (scripts.some((script) => script(element))) { path.push('(sıralı adım)'); continue; }
    const buttons = usableButtons(element);
    if (buttons.length === 0) continue;
    const label = (button: HTMLElement) => (button.textContent ?? '').trim() || button.getAttribute('aria-label') || '';
    const forward = buttons.find((button) => FORWARD.has(label(button)) && (tries.get(label(button)) ?? 0) < 6);
    const choice = forward ?? [...buttons].sort((a, b) => (tries.get(label(a)) ?? 0) - (tries.get(label(b)) ?? 0))[0];
    tries.set(label(choice), (tries.get(label(choice)) ?? 0) + 1);
    path.push(label(choice));
    fireEvent.click(choice);
  }
  return path;
}

function HallHarness({ activity, onComplete, narration }: {
  activity: MosquePanelActivity; onComplete: () => void; narration: MosqueNarration;
}) {
  const [tileCompleted, setTileCompleted] = useState(false);
  return (
    <MosqueStopActivities
      activity={activity} onLeave={vi.fn()} onVisual={vi.fn()} tileCompleted={tileCompleted}
      onTileComplete={() => setTileCompleted(true)} onComplete={onComplete} narration={narration}
      audio={{ enabled: false, listen: vi.fn(async () => true), stopTone: vi.fn(), startListeningAmbience: vi.fn() }}
      anchors={createRef()}
    />
  );
}

function CourtyardHarness({ activity, narration }: { activity: MosqueActivity; narration: MosqueNarration }) {
  const courtyard = useMosqueCourtyardActivities(true, false);
  return (
    <>
      <button type="button" data-testid="ac" onClick={() => courtyard.open(activity)}>aç</button>
      <MosqueCourtyardActivities
        session={courtyard.session} fountainPreview={courtyard.fountainPreview} anchors={createRef()}
        onClose={courtyard.close} onThresholdChoice={courtyard.finishThreshold} onCloseTap={courtyard.closeTap}
        onReplay={courtyard.startFountain} onCount={courtyard.count} narration={narration}
      />
    </>
  );
}

const stopsByActivity = MOSQUE_STOPS.map(({ id }) => ({
  id, courtyard: getMosqueActivity(id), hall: getMosquePanelActivity(id),
}));

describe('Cami durak akışları (11 durak)', () => {
  it('her durak tek bir etkinliğe bağlı', () => {
    expect(stopsByActivity).toHaveLength(11);
    for (const stop of stopsByActivity) expect(Boolean(stop.courtyard) !== Boolean(stop.hall)).toBe(true);
  });

  const courtyardStops = stopsByActivity.filter((stop) => stop.courtyard);
  it.each(courtyardStops)('$id avlu etkinliği açılır ve Birlikte Tekrar ile biter', async ({ courtyard }) => {
    vi.useFakeTimers();
    const narration = fakeNarration();
    render(<CourtyardHarness activity={courtyard!} narration={narration} />);
    fireEvent.click(screen.getByTestId('ac'));
    const finished = () => screen.queryByRole('heading', { name: MOSQUE_TEACHER.repeat }) !== null;
    const path = await playThrough(() => document.body, finished);
    expect(finished(), `takıldı: ${path.slice(-8).join(' | ')}`).toBe(true);
  }, 30000);

  const hallStops = stopsByActivity.filter((stop) => stop.hall);
  it.each(hallStops)('$id harim etkinliği ($hall) baştan sona tamamlanır', async ({ hall }) => {
    vi.useFakeTimers();
    const narration = fakeNarration();
    const onComplete = vi.fn();
    render(<HallHarness activity={hall!} onComplete={onComplete} narration={narration} />);
    const dialog = () => document.querySelector('dialog');
    const finished = () => onComplete.mock.calls.length > 0;

    if (hall === 'tile') {
      // Renk seçimi ve desen: doğru parça seçilip doğru sayıda döndürülür.
      await playThrough(dialog, () => screen.queryByRole('button', { name: MOSQUE_PANEL_TEXT.tile.rotate }) !== null);
      const pieceNumber = MOSQUE_TILE_PIECES.indexOf(MOSQUE_TILE.correctPiece) + 1;
      fireEvent.click(screen.getByRole('button', { name: `${MOSQUE_PANEL_TEXT.tile.piece} ${pieceNumber}` }));
      for (let i = 0; i < MOSQUE_TILE.quarterTurns; i++) {
        fireEvent.click(screen.getByRole('button', { name: MOSQUE_PANEL_TEXT.tile.rotate }));
      }
      fireEvent.click(screen.getByRole('button', { name: MOSQUE_PANEL_TEXT.tile.place }));
    }

    const path = await playThrough(dialog, finished);
    expect(finished(), `takıldı: ${path.slice(-8).join(' | ')}`).toBe(true);
    expect(onComplete).toHaveBeenCalledTimes(1);
  }, 30000);
});
