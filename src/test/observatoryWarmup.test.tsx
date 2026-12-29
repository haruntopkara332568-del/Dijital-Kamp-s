import fs from 'node:fs';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  extractActivityAssetUrls,
  resetObservatoryWarmupForTests,
  shouldSkipWarmup,
  startObservatoryWarmup,
  type ObservatoryWarmupDeps,
} from '@/src/features/walkable/engine/observatoryWarmup';

const SOLAR_HTML = fs.readFileSync(path.resolve(__dirname, '../../public/gunes-sistemi/index.html'), 'utf8');

function response(body: string, ok = true) {
  return {
    ok,
    status: ok ? 200 : 500,
    text: () => Promise.resolve(body),
    arrayBuffer: () => Promise.resolve(new ArrayBuffer(body.length)),
  } as unknown as Response;
}

/** Ağ ve boş zaman tamamen taklit edilir; her çağrı kaydedilir. */
function fakeDeps(overrides: Partial<ObservatoryWarmupDeps> = {}) {
  const fetched: string[] = [];
  const signals: AbortSignal[] = [];
  const startMoonTextures = vi.fn(() => Promise.resolve());
  const deps: Partial<ObservatoryWarmupDeps> = {
    fetch: vi.fn((url: string, init: RequestInit) => {
      fetched.push(url);
      signals.push(init.signal!);
      return Promise.resolve(response(url.endsWith('.html') ? SOLAR_HTML : 'x'));
    }),
    whenIdle: (signal) => (signal.aborted ? Promise.reject(signal.reason) : Promise.resolve()),
    startMoonTextures,
    sceneReady: () => Promise.resolve(),
    connection: () => ({ effectiveType: '4g', saveData: false }),
    origin: 'http://localhost',
    ...overrides,
  };
  return { deps, fetched, signals, startMoonTextures };
}

const settle = () => new Promise((resolve) => setTimeout(resolve, 0));

describe('Gözlemevi önceden ısıtma', () => {
  beforeEach(() => resetObservatoryWarmupForTests());
  afterEach(() => vi.restoreAllMocks());

  it('Güneş Sistemi sayfasındaki karma adlı JS ve CSS dosyalarını bulur', () => {
    const urls = extractActivityAssetUrls(SOLAR_HTML, 'http://localhost/gunes-sistemi/index.html');
    // Paketin JS ve CSS'i, kampüsün erişilebilirlik eki (D-016) ve akıllı tahta ses köprüsü.
    expect(urls).toHaveLength(4);
    expect(urls).toContain('/gunes-sistemi/ses-koprusu-v1.js');
    expect(urls.some((url) => /^\/gunes-sistemi\/assets\/index-.+\.js$/.test(url))).toBe(true);
    expect(urls.some((url) => /^\/gunes-sistemi\/assets\/index-.+\.css$/.test(url))).toBe(true);
    expect(urls).toContain('/gunes-sistemi/assets/erisilebilirlik-v1.css');
    // favicon ve başka kökenden adresler alınmaz.
    expect(extractActivityAssetUrls('<link rel="icon" href="./favicon.svg"><script src="https://cdn.example/x.js"></script>',
      'http://localhost/gunes-sistemi/index.html')).toEqual([]);
  });

  it('veri tasarrufu ya da 2g/3g bağlantıda hiçbir şey başlamaz', async () => {
    expect(shouldSkipWarmup({ saveData: true, effectiveType: '4g' })).toBe(true);
    expect(shouldSkipWarmup({ effectiveType: '3g' })).toBe(true);
    expect(shouldSkipWarmup({ effectiveType: '2g' })).toBe(true);
    expect(shouldSkipWarmup({ effectiveType: 'slow-2g' })).toBe(true);
    expect(shouldSkipWarmup({ effectiveType: '4g' })).toBe(false);
    expect(shouldSkipWarmup(undefined)).toBe(false);

    for (const connection of [{ saveData: true, effectiveType: '4g' }, { effectiveType: '3g' }]) {
      const { deps, fetched, startMoonTextures } = fakeDeps({ connection: () => connection });
      startObservatoryWarmup(deps);
      await settle();
      expect(fetched).toEqual([]);
      expect(startMoonTextures).not.toHaveBeenCalled();
    }
  });

  it('sırayla önce Güneş Sistemi, sonra Ay dokularını ısıtır ve Ay dokularını başlatır; ikinci kez indirmez', async () => {
    const first = fakeDeps();
    startObservatoryWarmup(first.deps);
    await vi.waitFor(() => expect(first.startMoonTextures).toHaveBeenCalledTimes(1));
    expect(first.fetched[0]).toBe('/gunes-sistemi/index.html');
    expect(first.fetched.slice(1, 5).every((url) => url.startsWith('/gunes-sistemi/'))).toBe(true);
    expect(first.fetched.slice(1, 5)).toContain('/gunes-sistemi/ses-koprusu-v1.js');
    expect(first.fetched.slice(5)).toEqual([
      '/assets/walkable/moon/surface.webp',
      '/assets/walkable/moon/elevation.webp',
      '/assets/walkable/earth/surface.webp',
    ]);

    const second = fakeDeps();
    startObservatoryWarmup(second.deps);
    await settle();
    await settle();
    expect(second.fetched).toEqual([]);
    expect(second.startMoonTextures).not.toHaveBeenCalled();
  });

  it('sahne hazır olmadan başlamaz', async () => {
    let ready!: () => void;
    const { deps, fetched } = fakeDeps({ sceneReady: () => new Promise<void>((resolve) => { ready = resolve; }) });
    startObservatoryWarmup(deps);
    await settle();
    expect(fetched).toEqual([]);
    ready();
    await vi.waitFor(() => expect(fetched.length).toBeGreaterThan(0));
  });

  it('sahneden çıkınca bekleyen iş iptal olur ve Ay dokuları başlamaz', async () => {
    // Boş zaman hiç gelmezse fetch başlamaz; iptal edilince bekleyen iş sonlanır.
    let idleCalls = 0;
    const blocked = fakeDeps({
      whenIdle: (signal) => {
        idleCalls++;
        return new Promise((_, reject) => signal.addEventListener('abort', () => reject(signal.reason)));
      },
    });
    const cancel = startObservatoryWarmup(blocked.deps);
    await settle();
    expect(idleCalls).toBe(1);
    cancel();
    await settle();
    expect(blocked.fetched).toEqual([]);
    expect(blocked.startMoonTextures).not.toHaveBeenCalled();

    // İndirme sürerken iptal: fetch'e verilen sinyal iptal edilir.
    const pending = fakeDeps({
      fetch: vi.fn((url: string, init: RequestInit) => {
        pending.fetched.push(url);
        pending.signals.push(init.signal!);
        return new Promise<Response>(() => {});
      }),
    });
    const stop = startObservatoryWarmup(pending.deps);
    await vi.waitFor(() => expect(pending.signals).toHaveLength(1));
    expect(pending.signals[0].aborted).toBe(false);
    stop();
    expect(pending.signals[0].aborted).toBe(true);
    expect(pending.startMoonTextures).not.toHaveBeenCalled();
  });

  it('iptal edilen indirme tamamlanmış sayılmaz; sonraki girişte kaldığı yerden sürer', async () => {
    const blocked = fakeDeps({ fetch: vi.fn(() => new Promise<Response>(() => {})) });
    const stop = startObservatoryWarmup(blocked.deps);
    await settle();
    stop();
    const again = fakeDeps();
    startObservatoryWarmup(again.deps);
    await vi.waitFor(() => expect(again.startMoonTextures).toHaveBeenCalledTimes(1));
    expect(again.fetched[0]).toBe('/gunes-sistemi/index.html');
  });
});
