import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { EXTERNAL_FRAME_TIMEOUT_MS, useExternalFrame, type ExternalFrameCheck } from '@/src/hooks/useExternalFrame';

const ORIGIN = 'https://etkinlik.example';
const READY = { source: 'etkinlik', type: 'hazir' };
const WITH_MESSAGE: ExternalFrameCheck = { url: `${ORIGIN}/`, readyMessage: { ...READY, origins: [window.location.origin] } };
const OTHER_HOST: ExternalFrameCheck = { url: `${ORIGIN}/`, readyMessage: { ...READY, origins: ['https://canli.example'] } };
const WITH_IMAGES: ExternalFrameCheck = { url: `${ORIGIN}/`, probeImages: ['/a.png', '/b.png'] };

function Harness({ check }: { check: ExternalFrameCheck }) {
  const { frameRef, status, attempt, handleLoad, retry } = useExternalFrame(check);
  return (
    <>
      <iframe key={attempt} ref={frameRef} title="etkinlik" onLoad={handleLoad} />
      <output>{status}</output>
      <button type="button" onClick={retry}>Tekrar dene</button>
    </>
  );
}

const status = () => screen.getByRole('status').textContent;
const load = () => fireEvent.load(screen.getByTitle('etkinlik'));
const flush = (ms = 0) => act(async () => { await vi.advanceTimersByTimeAsync(ms); });
const send = (data: unknown, origin = ORIGIN, source: Window | null = (screen.getByTitle('etkinlik') as HTMLIFrameElement).contentWindow) =>
  act(() => { window.dispatchEvent(new MessageEvent('message', { data, origin, source })); });

/** Yalnız `working` içindeki görsel yolları yüklenir; istenen adresler döner. */
function stubImages(working: string[]) {
  const requested: string[] = [];
  vi.stubGlobal('Image', class {
    onload?: () => void;
    onerror?: () => void;
    referrerPolicy = '';
    set src(value: string) {
      requested.push(value);
      queueMicrotask(() => (working.includes(new URL(value).pathname) ? this.onload?.() : this.onerror?.()));
    }
  });
  return requested;
}

describe('useExternalFrame', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response()));
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it('adres engelliyse `load` gelse de beklemeden hata gösterir', async () => {
    vi.mocked(fetch).mockRejectedValue(new TypeError('Failed to fetch'));
    render(<Harness check={OTHER_HOST} />);
    load();
    await flush();
    expect(status()).toBe('failed');
  });

  it('"hazır" iletisi beklenirken `load` yetmez; süre dolunca hata, geç gelen iletide hazır olur', async () => {
    render(<Harness check={WITH_MESSAGE} />);
    load();
    await flush(EXTERNAL_FRAME_TIMEOUT_MS - 1);
    expect(status()).toBe('loading');
    await flush(1);
    expect(status()).toBe('failed');
    send(READY);
    expect(status()).toBe('ready');
    await flush(EXTERNAL_FRAME_TIMEOUT_MS);
    expect(status()).toBe('ready');
  });

  it('başka kökenden, başka pencereden veya başka içerikle gelen iletiyi saymaz', async () => {
    render(<Harness check={WITH_MESSAGE} />);
    await flush();
    send(READY, 'https://baska.example');
    send(READY, ORIGIN, window);
    send({ ...READY, type: 'seviye-bitti' });
    send(null);
    expect(status()).toBe('loading');
  });

  it('kampüs iletinin gönderildiği adreste değilse erişim ve `load` birlikte yeter', async () => {
    render(<Harness check={OTHER_HOST} />);
    await flush();
    expect(status()).toBe('loading');
    load();
    expect(status()).toBe('ready');
  });

  it('filtre "engellendi" sayfası gösterirse (görsel yok) hata verir; Tekrar dene yeniden yoklar', async () => {
    const requested = stubImages([]);
    render(<Harness check={WITH_IMAGES} />);
    load();
    await flush();
    expect(status()).toBe('failed');
    expect(requested).toHaveLength(2);

    stubImages(['/a.png']);
    fireEvent.click(screen.getByRole('button', { name: 'Tekrar dene' }));
    expect(status()).toBe('loading');
    load();
    await flush();
    expect(status()).toBe('ready');
  });

  it('ilk görsel kaldırılmışsa ikincisi yeter', async () => {
    stubImages(['/b.png']);
    render(<Harness check={WITH_IMAGES} />);
    load();
    await flush();
    expect(status()).toBe('ready');
  });
});
