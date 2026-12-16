import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { CampusProviders } from '@/src/app/CampusProviders';
import { PHONE_UI_TEXT } from '@/src/data/mobileUiContent';
import { phoneActionLabel } from '@/src/features/walkable/phoneActionLabel';
import { WalkableControlsOverlay } from '@/src/features/walkable/components/WalkableControlsOverlay';
import { PHONE_LAYOUT_QUERY, keyHintText, stripKeyHint } from '@/src/features/walkable/phoneLayout';
import type { InteractiveZone } from '@/src/features/walkable/types';

const originalMatchMedia = window.matchMedia;
const setPhone = (phone: boolean) => {
  window.matchMedia = ((query: string) => ({ ...originalMatchMedia(query), matches: phone && query === PHONE_LAYOUT_QUERY })) as typeof window.matchMedia;
};

const zone = (prompt: string, extra: Partial<InteractiveZone> = {}) =>
  ({ id: 'enter-english', name: 'x', prompt, interactionKey: 'e', ...extra }) as InteractiveZone;

function renderOverlay(props: Partial<React.ComponentProps<typeof WalkableControlsOverlay>> = {}) {
  return render(
    <MemoryRouter>
      <CampusProviders>
        <WalkableControlsOverlay
          activeZone={null}
          onTriggerInteraction={() => {}}
          onVirtualDirection={() => {}}
          unreachableMessage={null}
          currentScene="courtyard"
          {...props}
        />
      </CampusProviders>
    </MemoryRouter>,
  );
}

const buttonNames = () => screen.getAllByRole('button').map((button) => button.getAttribute('aria-label') ?? button.textContent);

beforeEach(() => setPhone(true));
afterEach(() => {
  cleanup();
  window.matchMedia = originalMatchMedia;
});

describe('telefon ölçütü', () => {
  it('CSS "phone:" varyantı TypeScript sorgusuyla aynıdır', () => {
    const css = readFileSync('src/styles/globals.css', 'utf8');
    const variant = css.slice(css.indexOf('@custom-variant phone'));
    expect(variant).toContain('@media ' + PHONE_LAYOUT_QUERY + ' {');
  });

  it('klavye ipuçlarını yalnızca telefonda ayıklar', () => {
    expect(stripKeyHint('Güneş Sistemi — Keşfet [E]')).toBe('Güneş Sistemi — Keşfet');
    expect(stripKeyHint('E · Ekranı aç')).toBe('Ekranı aç');
    expect(keyHintText('Avluya Çıkış [E]')).toBe('Avluya Çıkış');
    setPhone(false);
    expect(keyHintText('Avluya Çıkış [E]')).toBe('Avluya Çıkış [E]');
  });
});

describe('etkileşim düğmesi etiketi', () => {
  it.each([
    ['İngilizce Sınıfına Gir', undefined, 'İçeri gir'],
    ['Havuz Başında Dinlen', undefined, 'Dinlen'],
    ['Kampüsten Çık', undefined, 'Çık'],
    ['Sınıfa Dön', undefined, 'Geri dön'],
    ['Stetoskobu Al', undefined, 'Al'],
    ['Gözlüğü Tak', undefined, 'Tak'],
    ['Kapıların hikâyesi neler?', undefined, 'İncele'],
    ['Kızıl Minareli Cami', 'İçeri Gir [E]', 'İçeri Gir'],
    ['Güneş Sistemi — Keşfet [E]', 'Keşfet [E]', 'Keşfet'],
    ['Bilinmeyen istem', 'Çok uzun bir düğme metni', 'Başla'],
  ])('%s → %s / %s', (prompt, buttonText, expected) => {
    const label = phoneActionLabel(zone(prompt), buttonText);
    expect(label).toBe(expected);
    expect(label.split(/\s+/).length).toBeLessThanOrEqual(2);
    expect(label).not.toContain('[E]');
  });
});

describe('telefonda avlu arayüzü', () => {
  it('üstte yalnız Menü ve Ses vardır; sahne rozeti, tam ekran ve alt ipucu yoktur', () => {
    renderOverlay();
    expect(buttonNames()).toEqual([PHONE_UI_TEXT.menu, 'Ses Açık. Sesli anlatımı kapat']);
    expect(screen.queryByText('Yürünebilir Kampüs Avlusu')).not.toBeInTheDocument();
    expect(screen.queryByText(/W-A-S-D/)).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Tam ekran/ })).not.toBeInTheDocument();
  });

  it('menü başlığı ve eylemleri gösterir; Esc ve dışarı dokunma kapatır, odak döner', () => {
    renderOverlay();
    const menu = screen.getByRole('button', { name: PHONE_UI_TEXT.menu });
    fireEvent.click(menu);
    expect(menu).toHaveAttribute('aria-expanded', 'true');
    const panel = screen.getByRole('dialog', { name: 'Yürünebilir Kampüs Avlusu' });
    for (const name of [/Öğrenci Seç|Gezgin/, PHONE_UI_TEXT.guide, PHONE_UI_TEXT.help]) {
      expect(screen.getByRole('button', { name })).toBeInTheDocument();
    }
    expect(panel.contains(document.activeElement)).toBe(true);
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByTestId('phone-menu')).not.toBeInTheDocument();
    expect(menu).toHaveFocus();

    fireEvent.click(menu);
    fireEvent.pointerDown(document.body);
    expect(screen.queryByTestId('phone-menu')).not.toBeInTheDocument();
    expect(menu).toHaveAttribute('aria-expanded', 'false');
  });

  it('menüden Yardım penceresi ve rehber açılır; yardımda dokunmatik anlatım vardır', () => {
    renderOverlay();
    const menu = screen.getByRole('button', { name: PHONE_UI_TEXT.menu });
    fireEvent.click(menu);
    fireEvent.click(screen.getByRole('button', { name: PHONE_UI_TEXT.help }));
    expect(screen.queryByTestId('phone-menu')).not.toBeInTheDocument();
    expect(screen.getByRole('dialog', { name: 'Yardım' })).toHaveTextContent(PHONE_UI_TEXT.howTo);
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByRole('dialog', { name: 'Yardım' })).not.toBeInTheDocument();
    expect(menu).toHaveFocus();

    fireEvent.click(menu);
    fireEvent.click(screen.getByRole('button', { name: PHONE_UI_TEXT.guide }));
    expect(screen.getByRole('heading', { name: 'Kampüs Yön Rehberi' })).toBeInTheDocument();
    expect(document.body.textContent).not.toContain('[E]');
  });

  it('sınıfta menü "Avluya Dön" eylemini çalıştırır', () => {
    const onExit = vi.fn();
    renderOverlay({ currentScene: 'observatory_classroom', onExitClassroom: onExit });
    fireEvent.click(screen.getByRole('button', { name: PHONE_UI_TEXT.menu }));
    fireEvent.click(screen.getByRole('button', { name: /Avluya Dön/ }));
    expect(onExit).toHaveBeenCalledTimes(1);
  });

  it('çıkış satırı menünün ilk satırıdır ve panel sahne katmanının dışındadır', () => {
    const { container } = renderOverlay({ currentScene: 'discovery_firefighter', onExitClassroom: () => {} });
    fireEvent.click(screen.getByRole('button', { name: PHONE_UI_TEXT.menu }));
    expect(screen.getAllByTestId('phone-menu-item')[0]).toHaveAccessibleName('Sınıfa Dön');
    expect(container).not.toContainElement(screen.getByTestId('phone-menu'));
  });

  it('cami avlusunda bilgi pencereleri menü satırıdır', () => {
    const onOpen = vi.fn();
    renderOverlay({ currentScene: 'cami_avlusu', onExitClassroom: () => {}, onOpenCourtyardPanel: onOpen });
    for (const [name, panel] of [['Değer alanları', 'value-areas'], ['Cami haritası', 'courtyard-map'], ['Sınıf öğretmeni için notlar', 'teacher-notes']]) {
      fireEvent.click(screen.getByRole('button', { name: PHONE_UI_TEXT.menu }));
      fireEvent.click(screen.getByRole('button', { name }));
      expect(onOpen).toHaveBeenLastCalledWith(panel);
    }
  });

  it('etkileşim kartı yerine tek düğme: kısa etiket, "[E]" yok, aynı eylem', () => {
    const onTrigger = vi.fn();
    renderOverlay({ activeZone: zone('İngilizce Sınıfına Gir'), onTriggerInteraction: onTrigger });
    const action = screen.getByTestId('phone-action');
    expect(action).toHaveAccessibleName('İçeri gir: İngilizce Sınıfına Gir');
    expect(action).toHaveTextContent('İçeri gir');
    expect(document.body.textContent).not.toContain('[E]');
    fireEvent.click(action);
    expect(onTrigger).toHaveBeenCalledTimes(1);
  });

  it('karşılaşma sürerken düğme görünmez', () => {
    renderOverlay({ activeZone: zone('İngilizce Sınıfına Gir'), isEncounterLocked: true });
    expect(screen.queryByTestId('phone-action')).not.toBeInTheDocument();
  });

  it('telefon dışında eski arayüz aynen kalır', () => {
    setPhone(false);
    renderOverlay({ activeZone: zone('İngilizce Sınıfına Gir') });
    expect(screen.queryByTestId('phone-top-bar')).not.toBeInTheDocument();
    expect(screen.queryByTestId('phone-action')).not.toBeInTheDocument();
    expect(screen.getByText('Yürünebilir Kampüs Avlusu')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Etkileşimi Başlat [E]' })).toBeInTheDocument();
    expect(screen.getByText('W-A-S-D')).toBeInTheDocument();
  });
});
