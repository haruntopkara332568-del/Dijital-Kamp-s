import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { CampusProviders } from '@/src/app/CampusProviders';
import { campusRouter } from '@/src/app/router';
import { ACCESSIBILITY_TEXT } from '@/src/data/accessibilityContent';
import { TEACHER_GUIDE, type GuideBlock } from '@/src/data/ogretmenKilavuzu';
import { OGRENME_CIKTILARI_TABLOLARI, UYGULAMA_DEGERLENDIRMELERI } from '@/src/data/ogrenmeCiktilari';
import { TeacherGuideView, YAZDIRILAN_BOLUM_ATTR } from '@/src/features/teacher-guide/TeacherGuideView';

const renderGuide = () =>
  render(
    <CampusProviders>
      <MemoryRouter>
        <TeacherGuideView />
      </MemoryRouter>
    </CampusProviders>,
  );

const allBlocks: GuideBlock[] = TEACHER_GUIDE.sections.flatMap((section) => [...section.blocks]);
const tables = allBlocks.flatMap((block) => (block.type === 'table' ? [block] : []));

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
    expect(TEACHER_GUIDE.sections.map((section) => section.title)).toEqual([
      'Kampüs kısaca',
      'Nasıl oynanır',
      'Türkiye Yüzyılı Maarif Modeli ile ilişkilendirme',
      'Keşif Merkezi',
      'Cami: Konuşan Cami ve değer alanları',
      'Sınıfta kullanım',
      'Erişilebilirlik ve ayarlar ("Yardım" panelinden)',
      'Dijital esenlik (genel öneriler)',
      'Gizlilik ve ilkeler',
    ]);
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
            : block.type === 'table'
              ? block.rows.flat()
              : [block.text];
        for (const text of texts) expect(region.textContent).toContain(text);
      }
    }
    expect(tables.map((table) => table.rows.length)).toEqual([3, 6, 4, 13, 10, 7, 12, 8, 7, 4, 12]);
    expect(screen.getAllByRole('row').length).toBe(tables.reduce((sum, table) => sum + table.rows.length + 1, 0));
    for (const table of tables) {
      const element = screen.getByRole('table', { name: table.caption });
      expect(within(element).getAllByRole('columnheader').map((header) => header.textContent)).toEqual(table.columns);
      for (const row of table.rows) expect(row).toHaveLength(table.columns.length);
      const firstCells = table.rows.map((row) => row[0]);
      expect(new Set(firstCells).size).toBe(firstCells.length);
    }
  });

  it('öğrenme çıktıları tablosunda her satır 2–4. sınıf kodu ya da zenginleştirme etkinliği taşır', () => {
    const kod = /\b(HB|FB|MAT|GS|ENG)\.[234]\b|\bT\.(D|K|O|Y)\.\d/;
    const iliski = /^(Doğrudan|Destekleyici|Zenginleştirme)\b/;
    for (const tablo of OGRENME_CIKTILARI_TABLOLARI) {
      for (const [etkinlik, cikti, iliskiDuzeyi] of tablo.satirlar) {
        expect(iliskiDuzeyi, etkinlik).toMatch(iliski);
        if (iliskiDuzeyi === 'Zenginleştirme') expect(cikti, etkinlik).toMatch(/^Zenginleştirme etkinliği: /);
        else expect(cikti, etkinlik).toMatch(kod);
      }
    }
    // Cami duraklarının hepsinde Erdem-Değer-Eylem Çerçevesi'nden bir değer bulunur.
    const cami = OGRENME_CIKTILARI_TABLOLARI.find((tablo) => tablo.baslik === 'Kızıl Minareli Cami')!;
    for (const satir of cami.satirlar) expect(satir[3], satir[0]).toMatch(/\bD\d{1,2}\b/);
    // Eski adlar, 5. sınıf kodları, uyarı notları ve kampüste olmayan etkinlikler yer almaz.
    const tumu = JSON.stringify([OGRENME_CIKTILARI_TABLOLARI, UYGULAMA_DEGERLENDIRMELERI]);
    expect(tumu).not.toMatch(/Keşif ve Üretim Merkezi|Kitap ve Hikâye Dünyası|Kültürel Miras Rotası|ENG\.3\.6/);
    expect(tumu).not.toMatch(/\b(FB|HB|MAT|SB)\.[5-9]\.|5\. sınıf|Eşleşme yok|Kısmi|incelenmedi|Bilmeniz gerekenler/);
  });

  it('"Bu bölümü yazdır" yalnızca öğrenme çıktıları bölümünü yazdırır, sonra işareti kaldırır', () => {
    renderGuide();
    const print = vi.spyOn(window, 'print').mockImplementation(() => {
      expect(document.documentElement.getAttribute(YAZDIRILAN_BOLUM_ATTR)).toBe('ogrenme-ciktilari');
    });
    const region = document.getElementById('ogrenme-ciktilari')!;
    fireEvent.click(within(region).getByRole('button', { name: 'Bu bölümü yazdır' }));
    expect(print).toHaveBeenCalledTimes(1);
    window.dispatchEvent(new Event('afterprint'));
    expect(document.documentElement.hasAttribute(YAZDIRILAN_BOLUM_ATTR)).toBe(false);
    expect(screen.getAllByRole('button', { name: 'Bu bölümü yazdır' })).toHaveLength(1);
    print.mockRestore();
  });

  it('verilen metin aynen yer alır; iç not, doğrulama veya kontrol listesi içermez', () => {
    renderGuide();
    const page = document.body.textContent ?? '';
    for (const text of [
      'En kolayı tek bir sahneyi tahtada ortak açmak.',
      'Etkinlikler yazı yazdırmadığı için okuma-yazma bilmeyen öğrenciler de katılabilir.',
      'Bu öneriler genel niteliktedir, uzman görüşü yerine geçmez.',
      'Merkez "Keşfet, Öğren, Üret, Paylaş" ilkesiyle kurulmuş üç odadan oluşur; üç oda da çalışır.',
      'Namaz vakti veya ibadet sırasında etkinliği durdurun.',
      'mola sayacı hiçbir yere kaydedilmez',
    ]) {
      expect(page).toContain(text);
    }
    // Açılamayan görev ve okulda olmayan araç önerilmez (D-027).
    expect(page).not.toMatch(/Kültürel Miras Rotası|tablette ikili/);
    expect(page).not.toMatch(/doğrulanacak|kontrol listesi|iç not|TODO|Yakında/i);
  });

  it('Yardım düğmesi bu sayfada da bulunur (ayarlar buradan değiştirilebilir)', () => {
    renderGuide();
    expect(screen.getByRole('button', { name: 'Yardım ve erişilebilirlik ayarları' })).toBeInTheDocument();
  });
});
