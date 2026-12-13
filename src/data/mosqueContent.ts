// Shared copy and lesson structure from docs/referanslar/cami/CAMI_ICERIK.md.
// Individual lesson content is supplied separately for each stop.
export type MosqueAnswerCard = Readonly<{ id: string; label: string }>;

type MosqueReflectionQuestion = Readonly<{
  kind: 'reflection';
  prompt: string;
  cards: readonly MosqueAnswerCard[];
  selectionCount?: number;
}>;

export type MosqueQuestion = MosqueReflectionQuestion | Readonly<{
  kind: 'story';
  prompt: string;
  cards: readonly MosqueAnswerCard[];
  answerId: string;
}>;

type MosqueLessonStep = Readonly<{
  id: string;
  instruction: string;
  question?: MosqueQuestion;
}>;

export type MosqueStopLesson = Readonly<{
  opening: readonly string[];
  steps: readonly [] | readonly [MosqueLessonStep] | readonly [MosqueLessonStep, MosqueLessonStep]
    | readonly [MosqueLessonStep, MosqueLessonStep, MosqueLessonStep];
  shortQuestion: MosqueReflectionQuestion;
  repeat: string;
}>;

function reflection(prompt: string, labels: readonly string[], selectionCount = 1): MosqueReflectionQuestion {
  return { kind: 'reflection', prompt, cards: labels.map((label) => ({ id: label, label })), selectionCount };
}

function cardStep(id: string, instruction: string, labels: readonly string[]): MosqueLessonStep {
  return { id, instruction, question: reflection(instruction, labels, 3) };
}

export const MOSQUE_COURTYARD_LESSONS = {
  threshold: {
    opening: ['Dışarıda sesin nasıldı? Eşikten geçerken sesini nasıl yapmak istersin?'],
    steps: [
      { id: 'threshold-choice', instruction: '' },
      { id: 'sound-rings', instruction: 'Ses halkalarına dışarıdan içeriye doğru sırayla dokun.' },
      cardStep('first-notices', 'İçeride fark ettiğin ilk üç şeyi seç.', ['Kapı', 'Şadırvan', 'Sütunlar', 'Minare', 'Işık', 'Taş işlemesi']),
    ],
    shortQuestion: reflection('Kapıdan içeri girince neden daha dikkatli ve sakin oluruz?', [
      'Burası herkesin huzur bulduğu bir yer.', 'Burada ibadet eden insanlar var.', 'Dikkatli olunca daha çok şey fark ederim.',
    ]),
    repeat: 'Camiye girerken saygılı olurum, sessiz ve dikkatli davranırım.',
  },
  fountain: {
    opening: ['Şadırvandaki su sana bir şey hatırlatıyor. Önce musluğa bak.'],
    steps: [
      { id: 'close-tap', instruction: 'Musluğu kapat.' },
      { id: 'drop-journey', instruction: 'Su damlasının yolculuğunu sıraya diz.' },
      cardStep('water-tips', 'Suyu boşa harcamamak için üç öneri seç.', [
        'Musluğu açık bırakmamak', 'Gerektiği kadar su kullanmak', 'Temiz suyu kirletmemek',
        'Damlayan musluğu kapatmak', 'Suyu temiz tutmak', 'Suyu arkadaşımla paylaşmak',
      ]),
    ],
    shortQuestion: reflection('Şadırvan bize suyu kullanırken hangi sorumluluğu hatırlatır?', [
      'Suyu boşa akıtmamayı.', 'Temiz tutmayı.', 'Gerektiği kadar kullanmayı.',
    ]),
    repeat: 'Suyu boşa akıtmam, temiz tutarım, gerektiği kadar kullanırım. Su değerlidir.',
  },
  arcade: {
    opening: ['Revak, dışarıyla içeri arasında bir geçit. Yavaş yürü ve sütunlara yaklaş.'],
    steps: [
      { id: 'count-columns', instruction: '' },
      { id: 'observations', instruction: 'Üst örtüye, sütunla kemere ve zemindeki gölgeye bak.' },
    ],
    shortQuestion: reflection('Revak, dışarı ile iç mekân arasında nasıl bir geçiş alanı oluşturuyor?', [
      'Gölge ve koruma sağlar.', 'Bekleme ve dinlenme yeri olur.', 'Dışarıdan içeriye yavaşça geçmemizi sağlar.',
    ]),
    repeat: 'Sabır, dikkat, emanet, saygı.',
  },
} as const satisfies Record<'threshold' | 'fountain' | 'arcade', MosqueStopLesson>;

export const MOSQUE_HALL_LESSONS = {
  listen: {
    opening: ['Burası harim, caminin ana mekânı. Bir dakika boyunca sadece dinleyelim.'],
    steps: [
      { id: 'quiet', instruction: 'Bir dakika boyunca çevrende duyduklarına dikkat et.' },
      { id: 'observe', instruction: 'Beş şeyi bul' },
      { id: 'heard', instruction: 'Neler duydun?', question: reflection('Neler duydun?', ['Sessizlik', 'Adım', 'Kuş', 'Rüzgâr', 'Uzak ses']) },
    ],
    shortQuestion: reflection('Harimde neden koşmuyor, yüksek sesle konuşmuyoruz?', [
      'Burada ibadet edenler var.', 'Sessizlikte daha iyi dinleriz.', 'Mekâna saygı gösteririz.',
    ]),
    repeat: 'Harimde sakin ve alçak sesle konuşurum.',
  },
  compass: {
    opening: ['Bu duvarda mihrap var. Yönünü bulabilir misin?'],
    steps: [
      { id: 'south', instruction: 'Oku güneye çevir.' },
      { id: 'goal', instruction: 'İyi bir hedef seç' },
    ],
    shortQuestion: reflection('Mihrap bize yönümüzü ve hedefimizi nasıl hatırlatıyor?', [
      'Bir yöne yönelmek, hedefe kararlı yürümeyi hatırlatır.', 'Doğru yönü bulunca yolumuza devam ederiz.',
    ]),
    repeat: 'Yönümü bilirim, hedefime sabırla yürürüm.',
  },
  minbar: {
    opening: ['Minber, güzel sözlerin paylaşıldığı yer. Sırayla konuşalım.'],
    steps: [
      { id: 'turns', instruction: 'Söz hakkını paylaş' },
      { id: 'bridge', instruction: 'Söz köprüsü' },
      { id: 'kind-word', instruction: 'İyi söz seç', question: reflection('İyi söz seç', [
        'Arkadaşımı dinlerim.', 'Sıraya uyarım.', 'Emanetimi korurum.', 'Adil davranırım.',
      ]) },
    ],
    shortQuestion: reflection('Sözümüz nasıl olmalı?', ['Doğru.', 'Nazik.', 'Adil.']),
    repeat: 'Sözüm doğru, nazik ve adil olsun.',
  },
  lectern: {
    opening: ['Sana kısa bir hikâye anlatayım. Dinlerken söz kesmeyelim, sonra birlikte düşünelim.'],
    steps: [
      { id: 'story', instruction: '' },
      { id: 'story-questions', instruction: '' },
      { id: 'story-symbol', instruction: 'Hikâyeden bir kelimeyi simgeyle eşleştir.' },
    ],
    shortQuestion: reflection('İyi dinlemek, öğrenmemize nasıl yardım eder?', [
      'Neyin önemli olduğunu fark ederiz.', 'Arkadaşımızı anlarız.', 'Daha çok hatırlarız.',
    ]),
    repeat: 'İyi dinleyici dikkat eder ve söz kesmez.',
  },
  light: {
    opening: ['Yukarı bak. Kubbede hangi şekilleri görüyorsun?'],
    steps: [
      { id: 'dome-shapes', instruction: 'Şekilleri bul' },
      { id: 'dome-rhythm', instruction: 'Ritme katıl' },
      { id: 'dome-shadow', instruction: 'Işığın izini sür' },
    ],
    shortQuestion: reflection('Kubbe mekânı daha yüksek ve geniş hissettiriyor mu? Neden?', [
      'Yukarıya doğru açıldığı için.', 'Işık içeriyi genişletiyor.', 'Sakin hissettiriyor.',
    ]),
    repeat: 'Şekil, düzen, ışık, güzellik.',
  },
  tile: {
    opening: ['Duvardaki çinilere bak. Hangi renkleri görüyorsun?'],
    steps: [
      { id: 'tile-colors', instruction: 'Panoda gördüğün renklerden üçünü seç.' },
      { id: 'tile-pattern', instruction: 'Deseni tamamla' },
    ],
    shortQuestion: reflection('Bir desen tekrar edince nasıl bir düzen ve güzellik oluşuyor?', [
      'Gözümüz ritmi fark eder.', 'Parçalar birbirine uyar.', 'Emek ve düzen görünür.',
    ]),
    repeat: 'Renkleri görürüm, deseni fark ederim, emeğe saygı duyarım.',
  },
} as const satisfies Record<'listen' | 'compass' | 'minbar' | 'lectern' | 'light' | 'tile', MosqueStopLesson>;

function storyQuestion(prompt: string, correct: string, other: string, correctFirst: boolean): MosqueQuestion {
  const answer = { id: 'answer', label: correct };
  const alternative = { id: 'alternative', label: other };
  return { kind: 'story', prompt, cards: correctFirst ? [answer, alternative] : [alternative, answer], answerId: answer.id };
}

export const MOSQUE_LECTERN_CONTENT = {
  story: [
    'Bir köyde yeni bir cami yapılıyormuş.',
    'Taş ustası, genç çırağına küçük bir iş vermiş: temelin yanındaki taşları düzgün dizmek.',
    'Çırak taşları tek tek temizlemiş, yan yana özenle koymuş.',
    'Akşam usta gelmiş, işi görünce gülümsemiş.',
    "'Bu cami uzun yıllar ayakta kalacak,' demiş, 'çünkü küçük işleri de güzel yapıyoruz.'",
  ],
  questions: [
    storyQuestion('Kim vardı?', 'Bir usta ve bir çırak', 'Bir çoban ve koyunları', true),
    storyQuestion('Ne oldu?', 'Çırak taşları özenle dizdi', 'Çırak işi yarım bıraktı', false),
    storyQuestion('Hangi güzel davranışı duyduk?', 'Küçük işleri de güzel yapmak', 'Acele edip bırakmak', true),
  ],
  words: [
    { id: 'stone', label: 'taş', symbol: 'Kaya simgesi' },
    { id: 'mosque', label: 'cami', symbol: 'Kubbeli yapı simgesi' },
    { id: 'craft', label: 'usta', symbol: 'Çekiç simgesi' },
    { id: 'effort', label: 'emek', symbol: 'Kalp tutan el simgesi' },
  ],
  retryMatch: 'Bu simgenin hangi kelimeyi anlattığına yeniden bak.',
} as const;

export const MOSQUE_DOME_CONTENT = {
  // Original positions in the 2400 × 1792 harim photograph.
  observations: [
    { id: 'dome-round', label: 'Yuvarlak', photo: [1125, 399] },
    { id: 'dome-arch', label: 'Kemer', photo: [1252, 630] },
    { id: 'dome-repeat', label: 'Tekrar', photo: [1083, 290] },
    { id: 'dome-center', label: 'Merkez', photo: [1253, 365] },
    { id: 'dome-light', label: 'Işık', photo: [954, 748] },
  ],
  rhythm: [
    { cue: 'Şekil!', reply: 'Düzen!' },
    { cue: 'Işık!', reply: 'Güzellik!' },
  ],
} as const;

// Color samples from the tile and its border in the harim photograph.
export const MOSQUE_TILE_COLORS = [
  { label: 'Turkuaz', color: '#2d585e' },
  { label: 'Koyu mavi', color: '#1f373f' },
  { label: 'Altın sarısı', color: '#a4885f' },
  { label: 'Kahverengi', color: '#573e2d' },
] as const;

export const MOSQUE_INSCRIPTION_CONTENT = {
  notice: 'Bu panodaki yazı süs amaçlıdır; gerçek bir kitabenin okuması değildir.',
  design: 'Harf tasarımım',
  addWord: 'Kelimeyi ekle',
  letters: [
    { letter: 'A', word: 'adalet' },
    { letter: 'S', word: 'sabır' },
    { letter: 'M', word: 'merhamet' },
    { letter: 'E', word: 'emek' },
    { letter: 'H', word: 'hoşgörü' },
    { letter: 'Y', word: 'yardım' },
  ],
  frames: [
    { id: 'stone', label: 'Taş çerçeve' },
    { id: 'tile', label: 'Çini çerçeve' },
    { id: 'arch', label: 'Kemerli çerçeve' },
  ],
} as const;

export const MOSQUE_MINARET_LEARNING = {
  followUp: reflection('Ezanı duyduğumuzda nasıl davranırız?', ['Dinler, saygılı oluruz.']),
} as const;

export const MOSQUE_COURTYARD_FINISH_LESSONS = {
  inscription: {
    opening: ['Bu taş pano bir kitabe yeri. Kitabedeki yazı hem söz hem süs olur. Sen de kendi harfini tasarla.'],
    steps: [
      { id: 'letter-and-word', instruction: 'Harf seç, ona güzel bir kelime ekle.' },
      { id: 'letter-frame', instruction: 'Bir harf çerçevesi seç.' },
    ],
    shortQuestion: reflection('Bir yazı neden taş üzerine yazılıp uzun süre korunmak istenir?', [
      'Bilgi ve hatıra gelecek nesillere ulaşsın diye.', 'Taş uzun yıllar dayanır.',
    ]),
    repeat: 'Güzel sözler hatıra olur.',
  },
  minaret: {
    opening: ['Minare, caminin uzaktan görünen bölümü.', 'Ezan çağrısıyla ilişkilidir.', 'Sesin uzağa nasıl gittiğine bak.'],
    steps: [
      { id: 'listen-at-three-distances', instruction: 'Üç noktada da aynı sesi dinle.' },
      { id: 'send-message', instruction: 'Uzak noktaya hangi mesajı gönderirsin?' },
      cardStep('kind-communication', 'Üç nazik iletişim yöntemi seç.', [
        'Güler yüzle selam vermek', 'Sakin sesle konuşmak', 'Not bırakmak', 'Karşıdakini dinlemek',
      ]),
    ],
    shortQuestion: reflection('Minare, camiyi uzaktan tanımamıza ve bir çağrıyı duymamıza nasıl yardımcı olur?', [
      'Yüksekte olduğu için uzaktan görünür.', 'Çağrı daha uzağa ulaşır.',
    ]),
    repeat: 'Yakın, biraz uzak, uzak; sesim nazik olsun.',
  },
} as const satisfies Record<'inscription' | 'minaret', MosqueStopLesson>;

export const MOSQUE_MAP_CONTENT = {
  title: 'Cami haritası',
  opening: 'Beni gezdin. Şimdi bildiklerini haritaya yerleştirelim.',
  arrangement: 'Sembolleri durak sırasına diz.',
  route: 'Haritadaki sıra',
  symbols: 'Semboller',
  reference: 'Durak sırasına bak',
  earlier: 'Öne al',
  later: 'Arkaya al',
  remove: 'Haritadan çıkar',
  reflection: 'Bugün beni gezerken en çok neyi fark ettin?',
  selectEnding: 'Cümleyi tamamla.',
  sentence: 'Cümlem',
  farewell: 'Cami; öğrenme, ibadet, huzur ve güzel davranış yeridir.',
  sentences: [
    { start: 'Camiye girerken', endings: ['sessiz olurum', 'saygılı davranırım', 'çevremi fark ederim'] },
    { start: 'Şadırvanda', endings: ['suyu boşa akıtmam', 'suyu temiz tutarım', 'gerektiği kadar kullanırım'] },
    { start: 'Harimde', endings: ['sakin konuşurum', 'dikkatle dinlerim', 'koşmam'] },
    { start: 'Mihrabın gösterdiği yön', endings: ['hedefimi hatırlatır', 'kıble yönüdür', 'kararlılığı düşündürür'] },
    { start: 'Minberde güzel söz', endings: ['doğru olur', 'nazik olur', 'adil olur'] },
    { start: 'Çinilerde gördüğüm', endings: ['renkler ve desenlerdir', 'tekrar eden şekillerdir', 'emeğin güzelliğidir'] },
    { start: 'Minare bana', endings: ['sesin uzağa gittiğini hatırlatır', 'camiyi uzaktan tanıtır', 'nazik iletişimi düşündürür'] },
  ],
  // The keyed symbols follow the existing stop numbers.
  symbolLabels: {
    1: 'Kapı', 2: 'Su damlası', 3: 'Revak kemeri', 4: 'Kulak', 5: 'Mihrap nişi',
    6: 'Minber', 7: 'Kürsüdeki kitap', 8: 'Kubbe', 9: 'Çini deseni', 10: 'Yazı', 11: 'Minare',
  } satisfies Record<MosqueStopNumber, string>,
} as const;

export const MOSQUE_HALL_LEARNING = {
  observeHint: 'Sahnedeki işaretlere dokun veya aşağıdan bir ayrıntı seç.',
  ambience: 'Çok hafif rüzgâr ve uzaktan kuş sesi',
  explanation: "Mihrap, namaz kılanların yöneldiği Kâbe yönünü gösterir. Türkiye'den bakınca bu yön yaklaşık güneydir.",
  goals: ['Kitap okumak', 'Yardım etmek', 'Düzenli olmak', 'Doğayı korumak', 'Arkadaşını dinlemek'],
  bridgeHint: 'Bir söz seç, ardından ona uyan davranışı bul.',
  bridgeRetry: 'Bu sözün hangi davranışı anlattığını yeniden düşün.',
  bridge: [
    { word: 'Adalet', action: 'Sıraya uymak' },
    { word: 'Paylaşmak', action: 'Eşyalarımızı paylaşmak' },
    { word: 'Dinlemek', action: 'Arkadaşını sonuna kadar dinlemek' },
    { word: 'Nezaket', action: 'Güzel konuşmak' },
  ],
  // Details on the left side of the original 2400 × 1792 harim photograph.
  observations: [
    { id: 'hall-arch', label: 'Kemer', photo: [807, 309] },
    { id: 'hall-window', label: 'Pencere', photo: [505, 374] },
    { id: 'hall-carpet', label: 'Halı', photo: [823, 1170] },
    { id: 'hall-column', label: 'Sütun', photo: [634, 744] },
    { id: 'hall-detail', label: 'Yukarıdaki bir ayrıntı', photo: [824, 575] },
  ],
} as const;

export const MOSQUE_COURTYARD_TEXT = {
  next: 'Devam et',
  observe: 'Gözlemle',
  journeyHint: 'Bulutla başla. Sonra suyun nerelere gittiğini düşün.',
  resetOrder: 'Sırayı yeniden kur',
  soundLevel: 'Ses göstergesi',
  soundRings: [
    { label: 'Dışarı', description: 'Yüksek ses', level: 3 },
    { label: 'Eşik', description: 'Fısıltı', level: 1 },
    { label: 'İçeri', description: 'Sessiz gözlem', level: 0 },
  ],
  journey: ['Bulut', 'Yağmur', 'Şadırvan', 'Temizlik'],
  columnWords: ['Sabır', 'Dikkat', 'Emanet', 'Saygı'],
  // Parts measured against the original 1452 × 1083 courtyard photograph.
  observations: [
    { id: 'arcade-roof', label: 'Üst örtü', line: 'Seni yağmurdan ve güneşten korur.', photo: [208, 187] },
    { id: 'arcade-arch', label: 'Sütun ve kemer', line: 'Örtüyü taşır.', photo: [320, 277] },
    { id: 'arcade-shadow', label: 'Gölge', line: 'Sıcakta dinlenme yeri olur.', photo: [268, 590] },
  ],
} as const;

export const MOSQUE_TEACHER = {
  speaker: 'Cami:',
  response: 'Bunu fark etmen güzel.',
  replayStory: 'Hikâyeyi bir daha dinleyelim mi?',
  submitCards: 'Seçimi tamamla',
  repeat: 'Birlikte tekrar',
  valueAreas: 'Değer alanları',
  welcome: {
    cami_avlusu: 'Hoş geldin. Burada acele etmeden gezebilirsin. Parlayan halkalarda sana küçük şeyler göstereceğim.',
    harim: 'Harime girdin. Burada sesimizi alçaltırız. Halkalara yaklaşınca birlikte bakarız.',
  },
  notesTitle: 'Sınıf öğretmeni için notlar',
  notes: 'Etkinlikleri ibadet alanının huzurunu bozmayacak ses düzeyinde uygulayın. Eşyalara, çinilere ve hatlara dokundurmadan gözlem yaptırın. "Doğru cevap" aramak yerine çocukların gördüklerini tarif etmelerine fırsat verin. Namaz vakti veya ibadet sırasında etkinliği durdurun. Küçük yaş gruplarında yazıdan çok seçme, eşleştirme ve dinleme kullanın. Sınıfta akıllı tahtada ortak yürüyüş için uygundur.',
} as const;

export const MOSQUE_VALUE_AREAS = {
  person: { label: 'İnsan', color: '#0b616b', light: '#abf1f2' },
  social: { label: 'Aile ve sosyal çevre', color: '#784625', light: '#ffdbba' },
  environment: { label: 'Fiziksel çevre', color: '#386334', light: '#d6f4b9' },
} as const;

type MosqueValueArea = keyof typeof MOSQUE_VALUE_AREAS;
type MosqueStopNumber = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11;

export const MOSQUE_VALUE_AREA_BY_STOP = {
  1: 'social', 2: 'environment', 3: 'social', 4: 'person', 5: 'social',
  6: 'social', 7: 'social', 8: 'person', 9: 'environment', 10: 'environment', 11: 'environment',
} as const satisfies Record<MosqueStopNumber, MosqueValueArea>;
