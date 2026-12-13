import { fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import {
  PRESS_GAZETTE, PRESS_MAGAZINE, PRESS_PUBLICATIONS, articleSpeechText,
} from '@/src/data/pressPublications';
import { TUZ_GOLU_TOUR } from '@/src/data/virtualTours';
import { CAREER_LIST } from '@/src/data/discoveryCareerConfig';
import { STUDENT_CHARACTERS } from '@/src/data/studentCharacters';
import { PressReaderPanel } from '@/src/features/press-club/PressReaderPanel';

describe('Basın ve Yayın Kulübü içerikleri', () => {
  it('iki yayın var; kimlikler benzersiz ve her yazının metni dolu', () => {
    expect(PRESS_PUBLICATIONS.map(({ tabLabel }) => tabLabel)).toEqual(['e-Gazete', 'e-Dergi']);
    for (const publication of PRESS_PUBLICATIONS) {
      const ids = publication.articles.map(({ id }) => id);
      expect(new Set(ids).size).toBe(ids.length);
      for (const article of publication.articles) {
        expect(article.title.trim()).not.toBe('');
        expect(article.summary.trim()).not.toBe('');
        expect(article.paragraphs.length).toBeGreaterThan(0);
        expect(articleSpeechText(article)).toContain(article.title);
      }
    }
  });

  it('manşet Tuz Gölü sanal gezisidir ve durak adları gezi verisiyle birebir aynıdır', () => {
    const lead = PRESS_GAZETTE.articles[0];
    expect(lead.id).toBe('tuz-golu-sanal-gezisi-acildi');
    const body = lead.paragraphs.join(' ');
    for (const stop of TUZ_GOLU_TOUR.stops) expect(body).toContain(stop.title);
    expect(body).toContain(TUZ_GOLU_TOUR.stops[1].task);
  });

  it('görseller yalnız kampüsün kendi dosyalarından gelir', () => {
    for (const publication of PRESS_PUBLICATIONS) {
      for (const { image } of publication.articles) {
        if (!image) continue;
        expect(image.src.startsWith('/')).toBe(true);
        expect(existsSync(resolve(process.cwd(), 'public' + image.src))).toBe(true);
      }
    }
  });

  it('dergideki meslek ve karakter listeleri kampüs verisiyle aynıdır', () => {
    const text = PRESS_MAGAZINE.articles.map(({ paragraphs }) => paragraphs.join(' ')).join(' ');
    for (const { title } of CAREER_LIST) expect(text).toContain(title);
    for (const { label } of STUDENT_CHARACTERS) expect(text).toContain(label);
  });
});

describe('PressReaderPanel', () => {
  const originalShowModal = HTMLDialogElement.prototype.showModal;
  const originalClose = HTMLDialogElement.prototype.close;

  beforeEach(() => {
    HTMLDialogElement.prototype.showModal = function () { this.open = true; };
    HTMLDialogElement.prototype.close = function () { this.open = false; };
  });

  afterEach(() => {
    HTMLDialogElement.prototype.showModal = originalShowModal;
    HTMLDialogElement.prototype.close = originalClose;
  });

  it('gazeteyle açılır, yazıya girer, Esc önce yazıdan çıkar, dergiye geçer ve sınıfa döner', () => {
    const onClose = vi.fn();
    const { unmount } = render(<PressReaderPanel onClose={onClose} />);

    const dialog = screen.getByTestId('press-reader');
    expect(within(dialog).getByRole('heading', { name: PRESS_GAZETTE.name })).toBeVisible();
    expect(within(dialog).getByRole('tab', { name: 'e-Gazete' })).toHaveAttribute('aria-selected', 'true');
    expect(within(dialog).queryByText('İçerik hazırlanıyor.')).not.toBeInTheDocument();

    fireEvent.click(within(dialog).getByRole('button', { name: /Tuz Gölü’ne sanal gezi başladı/ }));
    expect(within(dialog).getByRole('heading', { name: 'Tuz Gölü’ne sanal gezi başladı' })).toBeVisible();
    expect(within(dialog).getByRole('button', { name: /Dinle/ })).toBeInTheDocument();
    expect(within(dialog).getByText('Kampüste nerede?')).toBeVisible();

    fireEvent(dialog, new Event('cancel', { cancelable: true }));
    expect(onClose).not.toHaveBeenCalled();
    expect(within(dialog).getByRole('heading', { name: PRESS_GAZETTE.name })).toBeVisible();

    fireEvent.click(within(dialog).getByRole('tab', { name: 'e-Dergi' }));
    expect(within(dialog).getByRole('heading', { name: PRESS_MAGAZINE.name })).toBeVisible();
    expect(within(dialog).getByText('Yeni Nesil Külliye’ye hoş geldin')).toBeVisible();

    fireEvent.click(within(dialog).getByRole('button', { name: /Kulübe dön/ }));
    expect(onClose).toHaveBeenCalledTimes(1);
    unmount();
  });
});
