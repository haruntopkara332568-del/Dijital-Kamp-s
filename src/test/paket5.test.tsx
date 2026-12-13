import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router';
import { pickEnglishFemaleVoice } from '@/src/features/walkable/engine/sultanhaniSpeechRunner';
import { CampusProviders } from '@/src/app/CampusProviders';
import { JourneyRoutePage, LearningAreaRoutePage, MissionRoutePage } from '@/src/app/CampusPages';
import { isLowMemoryDevice } from '@/src/features/walkable/engine/observatoryWarmup';

function voice(name: string, lang: string): SpeechSynthesisVoice {
  return { name, lang, default: false, localService: true, voiceURI: name } as SpeechSynthesisVoice;
}

describe('Paket 5', () => {
  it('İngilizce masaları erkek en-US sesi yerine kadın İngilizce sesini seçer', () => {
    const voices = [voice('Google Deutsch', 'de-DE'), voice('Microsoft David - English (United States)', 'en-US'), voice('Microsoft Zira - English (United States)', 'en-US')];
    expect(pickEnglishFemaleVoice(voices)?.name).toContain('Zira');
  });

  it('İngilizce ses yoksa ses seçilmez', () => {
    expect(pickEnglishFemaleVoice([voice('Yelda', 'tr-TR')])).toBeUndefined();
  });

  it.each([
    ['/gorev/kapilarin-anlattigi-hikaye', '/gorev/:id', <MissionRoutePage />],
    ['/yolculugum', '/yolculugum', <JourneyRoutePage />],
    ['/alan/gorev-panosu', '/alan/:id', <LearningAreaRoutePage />],
    ['/alan/gezi-ve-kesif', '/alan/:id', <LearningAreaRoutePage />],
  ])('eski sayfa %s kampüs avlusuna yönlenir', (url, path, element) => {
    render(
      <MemoryRouter initialEntries={[url]}>
        <CampusProviders>
          <Routes>
            <Route path={path} element={element} />
            <Route path="/" element={<p>Kampüs avlusu</p>} />
          </Routes>
        </CampusProviders>
      </MemoryRouter>,
    );
    expect(screen.getByText('Kampüs avlusu')).toBeInTheDocument();
  });

  it('bellek bilgisi yoksa cihaz zayıf sayılmaz', () => {
    expect(isLowMemoryDevice()).toBe(false);
  });
});
