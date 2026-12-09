// Samanyolu etkinliğinin metinleri ve keşif noktaları.
// x ve y, ed.webp çiziminin genişliğine ve yüksekliğine oranlıdır (0–1).
globalThis.samanyoluIcerik = {
  gorsel: './ed.webp',
  bolgeler: [
    {
      id: 'merkez', ad: 'Parlak merkez', x: 0.5, y: 0.45,
      aciklama: 'Merkez, galaksinin ortasıdır; burada yıldızlar birbirine çok yakın görünür.',
      soru: 'Merkezin rengi, dıştaki renklerden nasıl ayrılıyor?',
    },
    {
      id: 'kollar', ad: 'Sarmal kollar', x: 0.232, y: 0.405,
      aciklama: 'Sarmal kollar, merkezin çevresinde kıvrılarak uzanır.',
      soru: 'Bir kolu parmağınla izle. Merkeze nasıl yaklaşıyor?',
    },
    {
      id: 'disk', ad: 'Galaksi diski', x: 0.87, y: 0.42,
      aciklama: 'Disk, galaksinin yassı ve geniş bölümüdür; sarmal kollar bu diskin içindedir.',
      soru: 'Diskin dış kenarı sana hangi şekli hatırlatıyor?',
    },
    {
      id: 'mavi', ad: 'Mavi genç yıldızlar', x: 0.713, y: 0.642,
      aciklama: 'Parlak mavi yıldızlar çok sıcak ve genç yıldızlardır.',
      soru: 'Mavi yıldızları daha çok merkezde mi, kollarda mı görüyorsun?',
    },
    {
      id: 'bulut', ad: 'Yıldızların oluştuğu gaz ve toz bulutları', x: 0.13, y: 0.5,
      aciklama: 'Pembe görünen gaz ve toz bulutlarında yeni yıldızlar oluşabilir.',
      soru: 'Çizimde başka pembe bulutlar bulabilir misin?',
    },
    {
      id: 'toz', ad: 'Koyu toz şeritleri', x: 0.575, y: 0.848,
      aciklama: 'Toz, arkasındaki yıldızların ışığının bir bölümünü örter.',
      soru: 'Bu koyu şeridi parmağınla nereye kadar izleyebilirsin?',
    },
    {
      id: 'orion', ad: 'Orion Kolu — Güneş Sistemi’nin yaklaşık konumu', x: 0.34, y: 0.683,
      etiket: 'Yaklaşık konum',
      aciklama: 'Güneş Sistemi, Orion Kolu denen küçük bir kolda bulunur.',
      soru: 'Bu yer parlak merkeze mi, dış kenara mı daha yakın görünüyor?',
    },
  ],
  hatirla: {
    secenekler: ['Güneş', 'Dünya', 'Mars'],
    baglanti: 'Ay, Dünya’nın çevresinde dolanır. İkisi de Güneş Sistemi’ndedir.',
  },
  // Doğru sıra. "ipucu", sıradaki yer yerine başka bir kart seçilince gösterilir.
  adres: [
    { ad: 'Dünya', anlam: 'Üzerinde yaşadığımız gezegen.', ipucu: 'Önce üzerinde yaşadığın gezegeni seç.' },
    { ad: 'Güneş Sistemi', anlam: 'Güneş ve onun çevresinde dolanan gök cisimleri.', ipucu: 'Dünya hangi sistemin içinde?' },
    { ad: 'Orion Kolu', anlam: 'Samanyolu’nun küçük bir kolu.', ipucu: 'Güneş Sistemi hangi kolda bulunur?' },
    { ad: 'Samanyolu Galaksisi', anlam: 'Galaksi; yıldız, gaz ve tozdan oluşan dev bir topluluktur.', ipucu: 'Orion Kolu hangi galaksinin içinde?' },
    { ad: 'Evren', anlam: 'Var olan her şey; bütün galaksiler de onun içindedir.', ipucu: 'Bütün galaksileri içine alan hangisi?' },
  ],
  // Kartların ekrandaki karışık sırası (adres dizisinin sıra numaraları).
  karisik: [3, 0, 4, 2, 1],
};
