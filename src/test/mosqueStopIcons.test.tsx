import { describe, expect, it } from 'vitest';
import { render } from '@testing-library/react';
import { MOSQUE_STOPS, MOSQUE_TEXT } from '@/src/data/mosque';
import { MOSQUE_MAP_CONTENT } from '@/src/data/mosqueContent';
import { MosqueMinaretIcon } from '@/src/features/walkable/components/MosqueTeachingPanel';
import { MOSQUE_STOP_ICONS } from '@/src/features/walkable/components/mosqueStopIcons';
import { renderMosqueStops } from '@/src/features/walkable/engine/mosqueSceneRenderer';

describe('Cami durak simgeleri ve ziyaret işareti (Paket 4)', () => {
  it('her durağın simgesi tek tablodan gelir; minareye özel simge kullanılır', () => {
    for (const stop of MOSQUE_STOPS) expect(MOSQUE_STOP_ICONS[stop.icon]).toBeDefined();
    const minaret = MOSQUE_STOPS.find((stop) => stop.number === 11)!;
    expect(MOSQUE_STOP_ICONS[minaret.icon]).toBe(MosqueMinaretIcon);
    const { container } = render(<MosqueMinaretIcon />);
    expect(container.querySelector('svg')).not.toBeNull();
  });

  it('harita etiketleri durak içerikleriyle uyuşur', () => {
    expect(MOSQUE_MAP_CONTENT.symbolLabels[4]).toBe('Kulak');
    expect(MOSQUE_MAP_CONTENT.symbolLabels[7]).toBe('Kürsüdeki kitap');
    expect(MOSQUE_MAP_CONTENT.symbolLabels[11]).toBe('Minare');
  });

  it('avlu notu temsilî olduğunu söyler', () => {
    expect(MOSQUE_TEXT.representative).toContain('temsilî');
  });

  it('ziyaret edilen durakta ek bir işaret çizilir', () => {
    const calls: string[] = [];
    const ctx = new Proxy({}, {
      get: (_t, key) => {
        if (key === 'measureText') return () => ({ width: 40 });
        return () => { calls.push(String(key)); };
      },
      set: () => true,
    }) as unknown as CanvasRenderingContext2D;
    renderMosqueStops(ctx, 'cami_avlusu');
    const plainArcs = calls.filter((call) => call === 'arc').length;
    calls.length = 0;
    renderMosqueStops(ctx, 'cami_avlusu', new Set([MOSQUE_STOPS[0].id]));
    expect(calls.filter((call) => call === 'arc').length).toBe(plainArcs + 1);
  });
});
