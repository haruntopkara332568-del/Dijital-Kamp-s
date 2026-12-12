import { enterEnglishClassroom, finishWalkableEntry, ringStandPoint, setWalkablePosition, expectSceneTitle, zonePrompt, triggerZone, exitScene, usesPhoneLayout, selectPhoneMenuItem } from './walkableEntry';
import { CLASSROOM_POINTS } from '../src/data/interactionPoints';
import { test, expect } from '@playwright/test';

test.describe('Dijital Eğitim Kampüsü Uçtan Uca Yolculuk', () => {
  test('İlk ziyaret: kapı → profil → karakter → avlu → boş üretim engeli → üretim/kaydet/tamamla → yolculuğum → silme', async ({
    page,
  }) => {
    await page.goto('/');

    await expect(page.getByRole('heading', { name: 'Yeni Nesil Külliye' })).toBeVisible();
    await finishWalkableEntry(page);
    await expect(page.getByTestId('walkable-canvas')).toBeVisible();
    await page.goto('/gorev/kapilarin-anlattigi-hikaye');

    // İlkokul Keşfet → Öğren
    await expect(page.getByRole('heading', { name: 'Gördüğün Kapıları Seç' })).toBeVisible();
    await page.getByRole('button', { name: /Öğren Aşamasına Geç/i }).click();

    await expect(page.getByText(/Door.*kelimesinin Türkçe karşılığı hangisidir/i)).toBeVisible();
    await page.getByRole('button').filter({ has: page.getByText('Kapı', { exact: true }) }).click();
    await expect(page.getByText(/Harika! "Door"/i)).toBeVisible();

    await page.getByRole('button', { name: /Üret Aşamasına Geç/i }).click();

    // 7. Boş veya yalnızca noktalama işareti içeren üretim engeli
    await page.getByLabel(/Kapına Kısa Bir Ad Ver/i).fill('Yalnızca İsim Denemesi');
    await page.getByLabel(/İstersen Kısaca Yaz/i).fill('!!!');
    await page.getByRole('button', { name: /Kaydet ve Paylaş Adımına Geç/i }).click();
    await expect(page.getByText(/Yalnızca noktalama işareti yerine anlamlı bir kelime yazabilir/i).first()).toBeVisible();
    await expect(page.getByText(/Çalışman Hazır!/i)).not.toBeVisible();

    // 8. Alan gezintisi görev ilerlemesini silmemeli (Kaydedilmemiş değişiklik uyarısından çıkış)
    await page.getByRole('link', { name: /Görev Panosu/i }).first().click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.getByRole('button', { name: /Kaydetmeden Çık/i }).click();
    await expect(page.getByRole('heading', { name: /Keşif Görevleri Panosu/i })).toBeVisible();
    await page.getByRole('link', { name: /Göreve Başla/i }).first().click();
    // Geri dönüldüğünde Üret adımı ve önceki Öğren eşleştirmesi korunmalı
    await expect(page.getByLabel(/Kapına Kısa Bir Ad Ver/i)).toBeVisible();
    await page.getByRole('button', { name: /2\. Öğren/i }).click();
    const savedVocabulary = await page.evaluate(() => {
      const profileId = localStorage.getItem('dek_campus_active_profile_id_v1');
      const raw = localStorage.getItem(`dek_campus_profile_v1:${profileId}:state`);
      return JSON.parse(raw ?? '{}').missionProgressByKey?.['kapilarin-anlattigi-hikaye::grade-3']?.selections.matchedVocabularyIds;
    });
    expect(savedVocabulary).toEqual(['vocab-door']);
    await page.getByRole('button', { name: /3\. Üret/i }).click();

    // Geçerli özgün üretim: hazır şekil, ad ve kısa anlatım.
    await page.getByRole('button', { name: /\+ Kemer/i }).click();
    await page.getByLabel(/Kapına Kısa Bir Ad Ver/i).fill('Yıldızlı Taş Kapı');
    await page.getByLabel(/İstersen Kısaca Yaz/i).fill(
      'Bu kapıyı taş ve ahşap dokuyu birleştirmek için tasarladım.',
    );

    await page.getByRole('button', { name: /Kaydet ve Paylaş Adımına Geç/i }).click();
    await expect(page.getByText(/Çalışman Hazır!/i)).toBeVisible();

    // Yalnızca kaydetmek görevi tamamlamaz; "Görevi Tamamla" ile tamamlanır (PNG indirmeden!)
    await page.getByRole('button', { name: /Görevi Tamamla/i }).click();
    await expect(page.getByText(/Görevin Tamamlandı!/i)).toBeVisible();

    // 10. Yolculuğum sayfası: Görevlerim, Öğrenme Yolculuğum, Çalışmalarım + Eser İnceleme + Verilerimi Sil
    await page.getByRole('link', { name: /Kampüs Yolculuğumda Gör/i }).click();
    await expect(page.getByRole('heading', { name: 'Görevlerim' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Öğrenme Yolculuğum' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Çalışmalarım' })).toBeVisible();
    await expect(page.getByText('Yıldızlı Taş Kapı').first()).toBeVisible();
    await expect(page.getByText('Cihaza Kayıtlı').first()).toBeVisible();

    await page.getByRole('button', { name: /Çalışmayı İncele/i }).first().click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.getByRole('button', { name: 'Kapat', exact: true }).click();

    await page.getByRole('button', { name: /Verilerimi Sil/i }).first().click();
    await page.getByRole('button', { name: /Devam Et/i }).click();
    await page.getByRole('button', { name: /Evet, hepsini sil/i }).click();

    await expect(page.getByRole('button', { name: /Kapıyı Aç ve İçeri Gir/i })).toBeVisible();
    await page.goto('/yolculugum');
    await expect(page.getByText(/Henüz Başladığın Bir Görev Yok/i)).toBeVisible();
  });

  test('2. sınıf akışı (basit çizim + serbest çizim + isteğe bağlı yazı), klavye erişimi ve 4 ekran boyutunda taşmasızlık', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 360, height: 740 });
    await page.addInitScript(() => {
      localStorage.setItem('dek_campus_v1_state', JSON.stringify({ selectedGrade: 2 }));
    });
    await page.goto('/');
    await finishWalkableEntry(page);
    await page.goto('/gorev/kapilarin-anlattigi-hikaye');

    // 4 ekran boyutunda yatay taşma kontrolü (Kampüs Haritası + dokunmatik hedef boyutu)
    for (const vp of [
      { width: 360, height: 740 },
      { width: 390, height: 844 },
      { width: 768, height: 1024 },
      { width: 1280, height: 840 },
    ]) {
      await page.setViewportSize(vp);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
      );
      expect(overflow).toBe(false);
    }

    // 390px mobil boyutta görünür butonların minimum 44x44 dokunmatik alan kontrolü
    await page.setViewportSize({ width: 390, height: 844 });
    const smallButtons = await page.evaluate(() => {
      const els = Array.from(document.querySelectorAll('main button, main a'));
      return els
        .filter((el) => {
          const r = el.getBoundingClientRect();
          return r.width > 0 && r.height > 0 && (r.width < 44 || r.height < 44);
        })
        .map((el) => ({ text: el.textContent?.trim(), w: el.getBoundingClientRect().width, h: el.getBoundingClientRect().height }));
    });
    expect(smallButtons).toEqual([]);

    await page.setViewportSize({ width: 1280, height: 840 });

    // 2. sınıf Öğren aşamasında doğru soru biçimi
    await page.getByRole('button', { name: /Öğren Aşamasına Geç/i }).click();
    await expect(page.getByText(/[“"]Door[”"] kelimesinin Türkçe karşılığı hangisidir\?/i)).toBeVisible();

    // 2. sınıf Üret aşamasında başlangıçta sade araçlar + genişletilebilir panel
    await page.getByRole('button', { name: /Üret Aşamasına Geç/i }).click();
    await expect(page.getByRole('button', { name: /Daha Fazla Araç ve Şekil/i })).toBeVisible();

    // Serbest çizim yaparak üretim (yazı yazmadan!)
    const canvas = page.getByLabel(/Kapı tasarım ve çizim alanı/i);
    await canvas.scrollIntoViewIfNeeded();
    const box = await canvas.boundingBox();
    expect(box).not.toBeNull();
    if (box) {
      await page.mouse.move(box.x + 80, box.y + 80);
      await page.mouse.down();
      await page.mouse.move(box.x + 180, box.y + 150);
      await page.mouse.up();
    }

    await page.getByRole('button', { name: /Kaydet ve Paylaş Adımına Geç/i }).click();
    await expect(page.getByText(/Çalışman Hazır!/i)).toBeVisible();

    // Klavyeyle şekil hareket ettirme kontrolü
    await page.getByRole('button', { name: /Önceki Adım \(Üret\)/i }).click();
    await page.getByRole('button', { name: /\+ Kemer/i }).click();
    await canvas.focus();
    await page.keyboard.press('ArrowRight');
    await expect(page.getByText(/Seçili şekil:/i)).toBeVisible();
  });

  test('Aşama 2: Aksaray Kültürel Miras Rotası (4 durak, 3. sınıf KEŞFET → ÖĞREN → ÜRET → PAYLAŞ ve taşmasızlık)', async ({
    page,
  }) => {
    await page.goto('/');
    await finishWalkableEntry(page);
    await page.goto('/alan/gezi-ve-kesif');
    await expect(page.getByRole('heading', { name: /Aksaray Kültürel Miras Durakları/i })).toBeVisible();
    await expect(page.locator('p', { hasText: /^Sultanhanı Kervansarayı$/ })).toBeVisible();
    await expect(page.locator('p', { hasText: /^Eğri Minare \(Kızıl Minare\)$/ })).toBeVisible();
    await expect(page.locator('p', { hasText: /^Zinciriye Medresesi$/ })).toBeVisible();
    await expect(page.locator('p', { hasText: /^Ihlara Vadisi ve Melendiz Çayı$/ })).toBeVisible();
    // Aksaray Ulu Cami ilk rotada yer almaz, yalnızca Yakında notunda belirtilir
    await expect(page.getByText(/Aksaray Merkez kültürel miras rotası — Ulu Cami/i)).toBeVisible();

    await page.getByRole('link', { name: /Aksaray Rotasını Başlat/i }).click();

    // Keşfet (Ortaokul): 4 durak ve 4 gözlem boyutu
    await expect(page.getByRole('heading', { name: /Aksaray Kültürel Miras Rotası/i })).toBeVisible();
    await page.getByRole('button', { name: /Öğren Aşamasına Geç/i }).click();

    await expect(page.getByText(/Yeni Kelimemiz: Arch — Kemer/i)).toBeVisible();
    await page.getByRole('button', { name: /^Kemer/i }).click();
    await expect(page.getByText(/Harika! "Arch"/i)).toBeVisible();
    await page.getByRole('button', { name: /Üret Aşamasına Geç/i }).click();

    // Üret: tek geçerli üretim biçimi (yazılı anlatım) ile tamamlama
    await page.getByLabel(/Çalışmana Kısa Bir Ad Ver/i).fill('Aksaray Taş ve Tuğla Rotam');
    await page.getByLabel(/İstersen Kısaca Yaz/i).fill(
      'Eğri Minare kırmızı brick gövdesiyle, Sultanhanı ise taş avlusuyla dikkat çekiyor.',
    );

    // Mobil ve masaüstü yatay taşma kontrolü
    for (const vp of [
      { width: 390, height: 844 },
      { width: 1280, height: 840 },
    ]) {
      await page.setViewportSize(vp);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
      );
      expect(overflow).toBe(false);
    }

    await page.getByRole('button', { name: /Kaydet ve Paylaş Adımına Geç/i }).click();
    await expect(page.getByText(/Çalışman Hazır!/i)).toBeVisible();

    await page.getByRole('button', { name: /Görevi Tamamla/i }).click();
    await expect(page.getByText(/Görevin Tamamlandı!/i)).toBeVisible();

    await page.getByRole('link', { name: /Kampüs Yolculuğumda Gör/i }).click();
    await expect(page.getByText('Aksaray Taş ve Tuğla Rotam').first()).toBeVisible();
  });

  test('Tasarım Sistemi ön izlemesi (/tasarim-sistemi): sınıf uyarlama, motifler ve mobil dokunma/taşma denetimi', async ({
    page,
  }) => {
    await page.goto('/tasarim-sistemi');

    await expect(
      page.getByRole('heading', { name: 'Yeni Nesil Külliye Tasarım Sistemi' }),
    ).toBeVisible();
    await expect(page.getByRole('progressbar', { name: 'Görev Aşama İlerlemesi' })).toBeVisible();

    await page.getByRole('button', { name: /^4\. Sınıf$/ }).click();
    await expect(page.getByText(/En çok 12 sözcüklü yönerge/i)).toBeVisible();

    for (const vp of [
      { width: 390, height: 844 },
      { width: 1280, height: 840 },
    ]) {
      await page.setViewportSize(vp);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
      );
      expect(overflow).toBe(false);
    }

    await page.setViewportSize({ width: 390, height: 844 });
    const smallButtons = await page.evaluate(() => {
      const els = Array.from(document.querySelectorAll('main button, main a'));
      return els
        .filter((el) => {
          const r = el.getBoundingClientRect();
          return r.width > 0 && r.height > 0 && (r.width < 44 || r.height < 44);
        })
        .map((el) => ({ text: el.textContent?.trim(), w: el.getBoundingClientRect().width, h: el.getBoundingClientRect().height }));
    });
    expect(smallButtons).toEqual([]);
  });

  test('Aşama 3: Yürünebilir avlu, İngilizce sınıfı, akıllı tahta ve geri dönüş', async ({ page }) => {
    await page.goto('/yuruyus');
    await finishWalkableEntry(page);
    await expectSceneTitle(page, 'Yürünebilir Kampüs Avlusu');
    await expect(page.getByTestId('walkable-canvas')).toBeVisible();

    await enterEnglishClassroom(page);
    await setWalkablePosition(page, ringStandPoint(CLASSROOM_POINTS.smartBoard));
    await expect(await zonePrompt(page, /Büyük Görev: Kervansaray Macerası/i)).toBeVisible();
    await triggerZone(page, { prompt: /Büyük Görev: Kervansaray Macerası/i });
    await expect(page.locator('[data-scene="sultanhani_square"]')).toBeVisible();
    await exitScene(page, /Sınıfa dön/i);
    await expect(page.locator('[data-scene="classroom"]')).toBeVisible();
    await exitScene(page, /Avluya dön/i);
    await expectSceneTitle(page, 'Yürünebilir Kampüs Avlusu');

    await page.setViewportSize({ width: 390, height: 844 });
    // Dar ekranda yön tuşları varsayılan gizlidir; "Yön tuşları" düğmesiyle açılır.
    await expect(page.getByRole('group', { name: /Dokunmatik yön kontrolleri/i })).toHaveCount(0);
    if (await usesPhoneLayout(page)) await selectPhoneMenuItem(page, 'Yön tuşları');
    else await page.getByRole('button', { name: 'Yön tuşları', exact: true }).click();
    await expect(page.getByRole('group', { name: /Dokunmatik yön kontrolleri/i })).toBeVisible();
  });
});


