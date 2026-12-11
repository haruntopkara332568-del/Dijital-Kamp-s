import { describe, expect, it } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { CampusProviders } from '@/src/app/CampusProviders';
import { campusRouter } from '@/src/app/router';
import { ACCESSIBILITY_TEXT } from '@/src/data/accessibilityContent';
import { TEACHER_GUIDE, type GuideBlock } from '@/src/data/ogretmenKilavuzu';
import { TeacherGuideView } from '@/src/features/teacher-guide/TeacherGuideView';

const renderGuide = () =>
  render(
    <CampusProviders>
      <MemoryRouter>
        <TeacherGuideView />
      </MemoryRouter>
    </CampusProviders>,
  );

const allBlocks: GuideBlock[] = TEACHER_GUIDE.sections.flatMap((section) => [...section.blocks]);
const sceneRows = allBlocks.flatMap((block) => (block.type === 'scenes' ? [...block.rows] : []));

describe('Öğretmen ve veliler kılavuzu', () => {
  it('sayfa başlığı h1, kampüse dönüş bağlantısı ve yeni sekme bağlantısının hedefi doğru', () => {
    renderGuide();
    expect(screen.getByRole('heading', { level: 1, name: 'Öğretmenler ve Veliler İçin Kılavuz' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Kampüse dön' })).toHaveAttribute('href', '/');
    expect(ACCESSIBILITY_TEXT.teacherLink.href).toBe('/ogretmen');
    expect(campusRouter.routes.map((route) => route.path)).toContain(ACCESSIBILITY_TEXT.teacherLink.href);
  });

  it('veri dosyasındaki her bölüm h2 olarak çizilir; içindekiler her bölüme sayfa içi bağlantı verir', () => {
    renderGuide();
    const toc = screen.getByRole('navigation', { name: 'İçindekiler' });
    expect(TEACHER_GUIDE.sections.length).toBeGreaterThanOrEqual(7);
    for (const section of TEACHER_GUIDE.sections) {
      const heading = screen.getByRole('heading', { level: 2, name: section.title });
      const region = document.getElementById(section.id);
      expect(region).not.toBeNull();
      expect(region).toContainElement(heading);
      const link = within(toc).getByRole('link', { name: section.title });
      expect(link).toHaveAttribute('href', `#${section.id}`);
    }
    const ids = TEACHER_GUIDE.sections.map((section) => section.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('bölümlerin tüm blokları (liste, adım, not, tablo) sayfada bulunur', () => {
    renderGuide();
    for (const section of TEACHER_GUIDE.sections) {
      const region = document.getElementById(section.id)!;
      for (const block of section.blocks) {
        const texts =
          block.type === 'list' || block.type === 'steps'
            ? block.items
            : block.type === 'scenes'
              ? block.rows.flatMap((row) => [row.scene, row.subjects])
              : [block.text];
        for (const text of texts) expect(region.textContent).toContain(text);
      }
    }
    expect(sceneRows.length).toBe(8);
    expect(screen.getAllByRole('row').length).toBe(sceneRows.length + 1);
    expect(screen.getByRole('table', { name: 'Sahneler ve dersle ilişkisi' })).toBeInTheDocument();
  });

  it('verilen metin aynen yer alır; iç not, doğrulama veya kontrol listesi içermez', () => {
    renderGuide();
    const page = document.body.textContent ?? '';
    for (const text of [
      'En kolayı tek bir sahneyi tahtada ortak açmak.',
      'Etkinlikler yazı yazdırmadığı için okuma-yazma bilmeyen öğrenciler de katılabilir.',
      'Bu öneriler genel niteliktedir, uzman görüşü yerine geçmez.',
      'Keşif ve Üretim Merkezi şu an "Yakında"dır; yeni bölüm açılınca eklenecek.',
      'mola sayacı hiçbir yere kaydedilmez',
    ]) {
      expect(page).toContain(text);
    }
    expect(page).not.toMatch(/doğrulanacak|kontrol listesi|iç not|TODO|kazanım kodları/i);
  });

  it('Yardım düğmesi bu sayfada da bulunur (ayarlar buradan değiştirilebilir)', () => {
    renderGuide();
    expect(screen.getByRole('button', { name: 'Yardım ve erişilebilirlik ayarları' })).toBeInTheDocument();
  });
});
