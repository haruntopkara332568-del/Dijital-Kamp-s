import { afterEach, describe, expect, it } from 'vitest';
import { FIREFIGHTER_DRILL } from '@/src/data/firefighterStationContent';
import { canToggleTouchPad, isTouchPadVisible, keyHintText } from '@/src/features/walkable/touchPadVisibility';
import { completeGrade3StageFourTable, loadGrade3StageFourProgress } from '@/src/services/grade3Stage4Progress';
import { hasStartedLaterGrade3Stage } from '@/src/services/grade3LaterStageProgress';

describe('Yön tuşları görünürlüğü', () => {
  const base = { narrow: false, enabled: false, coarse: false, needsPad: false };

  it('dar ekranda varsayılan gizli, tercih açılınca görünür', () => {
    expect(isTouchPadVisible({ ...base, narrow: true })).toBe(false);
    expect(isTouchPadVisible({ ...base, narrow: true, enabled: true })).toBe(true);
  });

  it('dar ekranda sahne ve işaretçi türü sonucu değiştirmez', () => {
    expect(isTouchPadVisible({ narrow: true, enabled: false, coarse: true, needsPad: true })).toBe(false);
    expect(isTouchPadVisible({ narrow: true, enabled: true, coarse: false, needsPad: false })).toBe(true);
  });

  it('fareli geniş ekranda panel yoktur', () => {
    expect(isTouchPadVisible({ ...base, enabled: true })).toBe(false);
    expect(isTouchPadVisible({ ...base, needsPad: true })).toBe(false);
  });

  it('geniş dokunmatik ekranda (yatay telefon, tablet) öğrenci açabilir; basın/asansör odasında kendiliğinden görünür', () => {
    expect(isTouchPadVisible({ ...base, coarse: true })).toBe(false);
    expect(isTouchPadVisible({ ...base, coarse: true, enabled: true })).toBe(true);
    expect(isTouchPadVisible({ ...base, coarse: true, needsPad: true })).toBe(true);
  });

  it('"Yön tuşları" anahtarı dar ekranda ve her dokunmatik ekranda sunulur', () => {
    expect(canToggleTouchPad({ narrow: true, coarse: false })).toBe(true);
    expect(canToggleTouchPad({ narrow: false, coarse: true })).toBe(true);
    expect(canToggleTouchPad({ narrow: false, coarse: false })).toBe(false);
  });
});

describe('Dokunmatikte klavye ipuçları', () => {
  it('klavyeli cihazda metin aynen kalır', () => {
    expect(keyHintText('Etkileşimi Başlat [E]', false)).toBe('Etkileşimi Başlat [E]');
  });

  it('dokunmatikte [E] ve tuş cümleleri kalkar', () => {
    expect(keyHintText('Etkileşimi Başlat [E]', true)).toBe('Etkileşimi Başlat');
    expect(keyHintText('Dünya, Güneş ve Ay — Keşfet [E]', true)).toBe('Dünya, Güneş ve Ay — Keşfet');
    expect(keyHintText('BAŞLATMAK İÇİN [E] TUŞUNA BAS', true)).toBe('BAŞLATMAK İÇİN DOKUN');
    expect(keyHintText('Yaklaş ve [E] ile aç', true)).toBe('Yaklaş ve dokunarak aç');
    expect(keyHintText('Stetoskobu işarete sürükle ya da işareti veya E tuşunu basılı tut.', true))
      .toBe('Stetoskobu işarete sürükle ya da işareti basılı tut.');
    expect(keyHintText('↑ veya W ile yüksel · E ile kalk', true)).not.toMatch(/\bW\b|\bE ile/);
    expect(keyHintText('Boşluk · Basamağa çık', true)).toBe('Basamağa çık');
    expect(keyHintText('E · Ekranı aç', true)).toBe('Ekranı aç');
    expect(keyHintText(FIREFIGHTER_DRILL.walk.text, true)).toBe('Şimdi sakince yeşil halkadaki toplanma alanına yürü ve çıkan düğmeye dokun.');
  });
});

describe('İngilizce sınıfında ileri aşama masa kilidi', () => {
  afterEach(() => localStorage.clear());

  it('yeni öğrencide 1. aşama masa sırası korunur', () => {
    expect(hasStartedLaterGrade3Stage('yeni-ogrenci')).toBe(false);
    expect(hasStartedLaterGrade3Stage(null)).toBe(false);
  });

  it('4. aşamada bir masa bitiren öğrencinin önü açılır', () => {
    completeGrade3StageFourTable('ogrenci-4', loadGrade3StageFourProgress('ogrenci-4'), 'kesfet');
    expect(hasStartedLaterGrade3Stage('ogrenci-4')).toBe(true);
    expect(hasStartedLaterGrade3Stage('baska-ogrenci')).toBe(false);
  });
});
