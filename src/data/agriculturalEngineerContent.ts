/** "Toprak Nemi ve Sulama Kararı" etkinliğinin metinleri ve basitleştirilmiş parsel modeli. */

export type ParcelId = 1 | 2 | 3;
export type MoistureZone = 'dry' | 'ok' | 'wet';
export type AgriculturalSpeaker = 'engineer' | 'farmer';

export interface AgriculturalLine {
  speaker: AgriculturalSpeaker;
  text: string;
  /** Sayılı ve ekli sözcükler yanlış okunmasın diye ses motoruna verilen yazılış. */
  say?: string;
}

/** Gösterge bölgelerinin üst sınırları (%). Sayılar örnek değerdir. */
export const MOISTURE_LIMITS = { dry: 30, ok: 60 } as const;

export const AGRICULTURAL_PARCELS = [
  { id: 1, name: 'Parsel 1', moisture: 15 },
  { id: 2, name: 'Parsel 2', moisture: 45 },
  { id: 3, name: 'Parsel 3', moisture: 80 },
] as const satisfies readonly { id: ParcelId; name: string; moisture: number }[];

/** Sulanan parsel ve sulamadan sonra ölçülen örnek nem. */
export const WATERED_PARCEL: ParcelId = 1;
export const WATERED_MOISTURE = 45;
export const WATERING_MS = 4500;

export const MOISTURE_ZONES: Record<MoistureZone, { label: string }> = {
  dry: { label: 'Kuru' },
  ok: { label: 'Uygun' },
  wet: { label: 'Çok ıslak' },
};

const engineer = (text: string, say?: string): AgriculturalLine => ({ speaker: 'engineer', text, say });
const farmer = (text: string, say?: string): AgriculturalLine => ({ speaker: 'farmer', text, say });

export const AGRICULTURAL_LINES = {
  introEngineer: engineer('Merhaba, ben ziraat mühendisiyim. Seninle birlikte toprağın nemini ölçüp bitkilerin susayıp susamadığını bulma etkinliği yapacağız.'),
  introFarmer: farmer('Hoş geldin! Ben bu bahçenin çiftçisiyim. Domateslerim bugün biraz yorgun görünüyor, bakalım toprak ne diyor.'),
  introTool: engineer('Bu aletin adı toprak nem ölçer. Ucunu toprağa batırınca toprağın ne kadar ıslak olduğunu gösterir. Bir parsel seç, birlikte ölçelim.'),
  parcel1: engineer("Parsel 1'de toprak kuru görünüyor. Bitkiler su bekliyor olabilir.", 'Parsel birde toprak kuru görünüyor. Bitkiler su bekliyor olabilir.'),
  parcel1Farmer: farmer('Yapraklar da biraz sarkmış, bak.'),
  parcel2: engineer("Parsel 2'de nem tam yerinde. Bitkiler rahat.", 'Parsel ikide nem tam yerinde. Bitkiler rahat.'),
  parcel3: engineer("Parsel 3'te toprak çok ıslak. Fazla su da köklere iyi gelmez; kökler de nefes almak ister.", 'Parsel üçte toprak çok ıslak. Fazla su da köklere iyi gelmez; kökler de nefes almak ister.'),
  recapDry: engineer('Kuru'),
  recapOk: engineer('Uygun'),
  recapWet: engineer('Çok ıslak'),
  question: engineer('Sence hangi parselin şimdi suya ihtiyacı var?'),
  chosen1: engineer("Evet! Parsel 1'in toprağı kuru, sulama zamanı.", 'Evet! Parsel birin toprağı kuru, sulama zamanı.'),
  chosen2: engineer("Parsel 2'nin nemi daha uygundu; şimdi su vermeyelim. Birlikte tekrar bakalım.", 'Parsel ikinin nemi daha uygundu; şimdi su vermeyelim. Birlikte tekrar bakalım.'),
  chosen3: engineer("Parsel 3'ün nemi daha fazlaydı; şimdi su vermeyelim. Birlikte tekrar bakalım.", 'Parsel üçün nemi daha fazlaydı; şimdi su vermeyelim. Birlikte tekrar bakalım.'),
  valveOffer: farmer('Kırmızı vanayı açalım mı? Borunun içinden damla damla su gidecek.'),
  drip: farmer('Damla sulama suyu tam köke götürür, boşa harcamaz.'),
  remeasure: engineer('Biraz bekleyip yeniden ölçelim.'),
  nowGood: engineer('Şimdi toprak uygun. Bitkiler su içti! Vanayı kapatalım.'),
  closingEngineer: engineer('Bugün toprağı ölçtük, bitkinin neye ihtiyacı olduğunu anladık ve suyu doğru yere verdik. Ziraat mühendisleri toprağı, suyu ve bitkiyi birlikte düşünür.'),
  closingFarmer: farmer('Sağ ol evladım, domateslerim sana teşekkür eder!'),
  job1: engineer('Toprağı inceler.'),
  job2: engineer('Ürün için en uygun zamanı seçer.'),
  job3: engineer('Sulama ve gübreyi planlar.'),
  job4: engineer('Çiftçilere öneri verir.'),
} as const satisfies Record<string, AgriculturalLine>;

export type AgriculturalLineId = keyof typeof AGRICULTURAL_LINES;

export const AGRICULTURAL_ENGINEER = {
  title: 'Ziraat Mühendisi · Toprak Nemi ve Sulama Kararı',
  loading: 'Deneme bahçesi hazırlanıyor…',
  transitionMessage: 'Deneme bahçesine gidiyorsun…',
  gardenName: 'Aksaray Deneme Bahçesi',
  speakers: { engineer: 'Ziraat Mühendisi', farmer: 'Hasan Amca' },
  /** Çiftçi biraz daha kalın ve yavaş konuşur; ses motoru desteklemezse fark duyulmaz. */
  voice: { engineer: { rate: 0.97, pitch: 1.05 }, farmer: { rate: 0.88, pitch: 0.85 } },
  next: 'Devam',
  listen: 'Dinle',
  recapTitle: 'Birlikte tekrar',
  device: 'Toprak nem ölçer',
  deviceIdle: 'Bir parsel seç',
  moisture: 'Nem',
  measure: 'ölç',
  openValve: 'Vanayı aç',
  closeValve: 'Vanayı kapat',
  openValveOf: 'Parsel 1 vanasını aç',
  closeValveOf: 'Parsel 1 vanasını kapat',
  waterFlowing: 'Su akıyor',
  answerLabel: 'Parsel seçenekleri',
  jobsTitle: 'Gerçek hayatta ziraat mühendisleri',
  retry: 'Tekrar ölç',
  exit: 'Kampüse dön',
} as const;
