(() => {
  'use strict';

  const icerik = globalThis.samanyoluIcerik;
  const el = (id) => document.getElementById(id);
  const sahne = el('sahne');
  const duzlem = el('duzlem');
  const gorsel = el('galaksi');
  const kart = el('kart');

  if (window.self !== window.top) document.documentElement.classList.add('gomulu');

  // ---------------------------------------------------------------------------
  // Görünüm: olcek = bir kaynak pikselinin kapladığı CSS pikseli; x, y = çizimin sol üst köşesi.
  const durum = { olcek: 0, x: 0, y: 0, en: 0, boy: 0, butun: true };

  const sikistir = (n, alt, ust) => Math.min(ust, Math.max(alt, n));
  const hazir = () => gorsel.naturalWidth > 0 && sahne.clientWidth > 0 && sahne.clientHeight > 0;

  function sinirlar() {
    // Bir kaynak pikseli bir fiziksel ekran pikselinden büyük gösterilmez.
    const azami = 1 / (window.devicePixelRatio || 1);
    const sigan = Math.min(sahne.clientWidth / gorsel.naturalWidth, sahne.clientHeight / gorsel.naturalHeight, azami);
    return { sigan, azami };
  }

  // Bütün yakınlaştırma ve kaydırma işlemleri buradan geçer; sınır tek yerde uygulanır.
  function yerlestir(istenenOlcek, x, y) {
    if (!hazir()) return;
    const { sigan, azami } = sinirlar();
    const olcek = sikistir(istenenOlcek, sigan, azami);
    const butun = olcek <= sigan * 1.0001;
    const en = gorsel.naturalWidth * olcek;
    const boy = gorsel.naturalHeight * olcek;
    const eksen = (konum, uzunluk, cerceve) => (butun
      ? (cerceve - uzunluk) / 2
      : sikistir(konum, Math.min(0, cerceve - uzunluk), Math.max(0, cerceve - uzunluk)));

    Object.assign(durum, {
      olcek,
      butun,
      x: eksen(x, en, sahne.clientWidth),
      y: eksen(y, boy, sahne.clientHeight),
      en: sahne.clientWidth,
      boy: sahne.clientHeight,
    });
    duzlem.style.width = `${en}px`;
    duzlem.style.height = `${boy}px`;
    duzlem.style.transform = `translate(${durum.x}px, ${durum.y}px)`;

    const yakinlas = el('yakinlas');
    const uzaklas = el('uzaklas');
    const odak = document.activeElement;
    yakinlas.disabled = olcek >= azami * 0.9999;
    uzaklas.disabled = butun;
    // Pasifleşen düğme klavye odağını kaybettirmesin.
    if ((odak === yakinlas && yakinlas.disabled) || (odak === uzaklas && uzaklas.disabled)) sahne.focus();
  }

  // (px, py) noktasındaki ayrıntıyı yerinde tutarak yakınlaştırır.
  function yakinlastir(olcek, px = sahne.clientWidth / 2, py = sahne.clientHeight / 2) {
    if (!hazir()) return;
    const { sigan, azami } = sinirlar();
    const yeni = sikistir(olcek, sigan, azami);
    const oran = yeni / durum.olcek;
    yerlestir(yeni, px - (px - durum.x) * oran, py - (py - durum.y) * oran);
  }

  const kaydir = (dx, dy) => yerlestir(durum.olcek, durum.x + dx, durum.y + dy);
  const butunuGor = () => yerlestir(0, 0, 0);

  function ortala(x, y, olcek) {
    yerlestir(
      olcek,
      sahne.clientWidth / 2 - x * gorsel.naturalWidth * olcek,
      sahne.clientHeight / 2 - y * gorsel.naturalHeight * olcek,
    );
  }

  // Pencere, tam ekran, tablet yönü veya kart yüzünden alan değişince aynı yere bakılmaya devam edilir.
  function yenidenOlc() {
    if (!hazir()) return;
    if (durum.butun || !durum.olcek) {
      butunuGor();
      return;
    }
    const ortaX = (durum.en / 2 - durum.x) / (gorsel.naturalWidth * durum.olcek);
    const ortaY = (durum.boy / 2 - durum.y) / (gorsel.naturalHeight * durum.olcek);
    const { sigan, azami } = sinirlar();
    ortala(ortaX, ortaY, sikistir(durum.olcek, sigan, azami));
  }

  new ResizeObserver(yenidenOlc).observe(sahne);
  window.addEventListener('resize', yenidenOlc);

  (function piksel() {
    window.matchMedia(`(resolution: ${window.devicePixelRatio}dppx)`)
      .addEventListener('change', () => { yenidenOlc(); piksel(); }, { once: true });
  })();

  // ---------------------------------------------------------------------------
  // Fare, dokunma ve klavye
  const yerel = (olay) => {
    const kutu = sahne.getBoundingClientRect();
    return [olay.clientX - kutu.left, olay.clientY - kutu.top];
  };

  sahne.addEventListener('wheel', (olay) => {
    olay.preventDefault();
    const birim = olay.deltaMode === 1 ? 16 : olay.deltaMode === 2 ? sahne.clientHeight : 1;
    // Dokunmatik yüzeyde iki parmak hareketi ctrlKey ile ve küçük adımlarla gelir.
    const carpan = Math.exp(-olay.deltaY * birim * (olay.ctrlKey ? 0.01 : 0.0018));
    yakinlastir(durum.olcek * carpan, ...yerel(olay));
  }, { passive: false });

  const parmaklar = new Map();
  let suruklendi = false;

  const hareket = () => {
    const [a, b] = [...parmaklar.values()];
    return b
      ? { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, ara: Math.hypot(a.x - b.x, a.y - b.y) }
      : { x: a.x, y: a.y, ara: 0 };
  };

  const yakala = (kimlik) => {
    try { sahne.setPointerCapture(kimlik); } catch { /* işaretçi artık etkin değil */ }
  };

  sahne.addEventListener('pointerdown', (olay) => {
    if (olay.pointerType === 'mouse' && olay.button !== 0) return;
    if (!parmaklar.size) suruklendi = false;
    const [x, y] = yerel(olay);
    parmaklar.set(olay.pointerId, { x, y, ilkX: x, ilkY: y });
    if (parmaklar.size > 1) {
      suruklendi = true;
      parmaklar.forEach((_, kimlik) => yakala(kimlik));
    }
  });

  sahne.addEventListener('pointermove', (olay) => {
    const parmak = parmaklar.get(olay.pointerId);
    if (!parmak) return;
    const [x, y] = yerel(olay);
    // Küçük titremeler dokunuş sayılır; böylece keşif noktasına basılabilir.
    if (!suruklendi) {
      if (Math.hypot(x - parmak.ilkX, y - parmak.ilkY) < 8) return;
      suruklendi = true;
      yakala(olay.pointerId);
    }
    const once = hareket();
    Object.assign(parmak, { x, y });
    const sonra = hareket();
    if (!hazir()) return;
    const { sigan, azami } = sinirlar();
    const olcek = once.ara && sonra.ara ? sikistir(durum.olcek * (sonra.ara / once.ara), sigan, azami) : durum.olcek;
    const oran = olcek / durum.olcek;
    yerlestir(olcek, sonra.x - (once.x - durum.x) * oran, sonra.y - (once.y - durum.y) * oran);
  });

  const birak = (olay) => parmaklar.delete(olay.pointerId);
  window.addEventListener('pointerup', birak);
  window.addEventListener('pointercancel', birak);

  // Sürükleme bir keşif noktasının üzerinde bittiğinde kart açılmasın.
  sahne.addEventListener('click', (olay) => {
    if (suruklendi && olay.detail !== 0) olay.stopPropagation();
  }, true);

  // ---------------------------------------------------------------------------
  // Keşif noktaları ve kart
  let secili = null;

  const noktalar = icerik.bolgeler.map((bolge) => {
    const nokta = document.createElement('button');
    nokta.type = 'button';
    nokta.className = bolge.etiket ? 'nokta yaklasik' : 'nokta';
    nokta.dataset.bolge = bolge.id;
    nokta.style.left = `${bolge.x * 100}%`;
    nokta.style.top = `${bolge.y * 100}%`;
    nokta.hidden = true;
    nokta.setAttribute('aria-label', `Keşif noktası: ${bolge.ad}`);
    nokta.setAttribute('aria-pressed', 'false');
    if (bolge.etiket) {
      const etiket = document.createElement('span');
      etiket.className = 'etiket';
      etiket.textContent = bolge.etiket;
      nokta.append(etiket);
    }
    nokta.addEventListener('click', () => incele(bolge, nokta));
    // Klavyeyle gezerken ekran dışındaki işaret görünür yere getirilir.
    nokta.addEventListener('focus', () => {
      if (!nokta.matches(':focus-visible') || !hazir()) return;
      const px = durum.x + bolge.x * gorsel.naturalWidth * durum.olcek;
      const py = durum.y + bolge.y * gorsel.naturalHeight * durum.olcek;
      if (px < 24 || py < 24 || px > sahne.clientWidth - 24 || py > sahne.clientHeight - 24) {
        ortala(bolge.x, bolge.y, durum.olcek);
      }
    });
    duzlem.append(nokta);
    return nokta;
  });

  function incele(bolge, nokta) {
    if (!hazir()) return;
    secili = nokta;
    noktalar.forEach((diger) => diger.setAttribute('aria-pressed', String(diger === nokta)));
    el('kart-ad').textContent = bolge.ad;
    el('kart-aciklama').textContent = bolge.aciklama;
    el('kart-soru').textContent = bolge.soru;
    kart.hidden = false;
    ekranlar.kesif.classList.add('kart-acik');
    kart.scrollTop = 0;
    // Kart alan kapladıktan sonra yeni boyuta göre bölgeye yaklaşılır.
    const { sigan, azami } = sinirlar();
    ortala(bolge.x, bolge.y, sikistir(Math.max(durum.olcek, sigan * 2.2), sigan, azami));
    kart.focus({ preventScroll: true });
  }

  function kartiKapat(odakla = true) {
    if (kart.hidden) return;
    kart.hidden = true;
    ekranlar.kesif.classList.remove('kart-acik');
    noktalar.forEach((nokta) => nokta.setAttribute('aria-pressed', 'false'));
    yenidenOlc();
    if (odakla && secili && !secili.hidden) secili.focus({ preventScroll: true });
    secili = null;
  }

  el('kart-kapat').addEventListener('click', () => kartiKapat());
  el('yakinlas').addEventListener('click', () => yakinlastir(durum.olcek * 1.4));
  el('uzaklas').addEventListener('click', () => yakinlastir(durum.olcek / 1.4));
  el('butun').addEventListener('click', () => {
    kartiKapat(false);
    butunuGor();
  });
  el('isaretler').addEventListener('click', (olay) => {
    const dugme = olay.currentTarget;
    const goster = dugme.getAttribute('aria-pressed') !== 'true';
    dugme.setAttribute('aria-pressed', String(goster));
    dugme.textContent = goster ? 'Keşif noktalarını gizle' : 'Keşif noktalarını göster';
    if (!goster) kartiKapat(false);
    noktalar.forEach((nokta) => { nokta.hidden = !goster; });
  });

  // ---------------------------------------------------------------------------
  // Ekranlar arası geçiş
  const ekranlar = { kesif: el('kesif'), hatirla: el('hatirla'), adres: el('adres') };
  let acikEkran = 'kesif';

  function goster(ad) {
    const onceki = acikEkran;
    acikEkran = ad;
    Object.entries(ekranlar).forEach(([anahtar, ekran]) => { ekran.hidden = anahtar !== ad; });
    if (ad === 'kesif') {
      yenidenOlc();
      el(`ac-${onceki}`)?.focus();
    } else {
      el(`${ad}-baslik`).focus();
    }
  }

  el('ac-hatirla').addEventListener('click', () => goster('hatirla'));
  el('ac-adres').addEventListener('click', () => goster('adres'));
  document.querySelectorAll('.geri').forEach((dugme) => dugme.addEventListener('click', () => goster('kesif')));

  document.addEventListener('keydown', (olay) => {
    if (olay.ctrlKey || olay.metaKey || olay.altKey) return;
    // Esc önce etkinliğin içindeki kartı veya ekranı kapatır; sonraki Esc sınıfa döndürür.
    if (olay.key === 'Escape') {
      if (acikEkran !== 'kesif') goster('kesif');
      else if (!kart.hidden) kartiKapat();
      else return;
      olay.preventDefault();
      return;
    }
    if (acikEkran !== 'kesif') return;
    const adim = { ArrowLeft: [60, 0], ArrowRight: [-60, 0], ArrowUp: [0, 60], ArrowDown: [0, -60] }[olay.key];
    if (adim) kaydir(...adim);
    else if (olay.key === '+' || olay.key === '=') yakinlastir(durum.olcek * 1.4);
    else if (olay.key === '-') yakinlastir(durum.olcek / 1.4);
    else if (olay.key === '0') butunuGor();
    else return;
    olay.preventDefault();
  });

  // ---------------------------------------------------------------------------
  // Dünya ve Ay’ı hatırla
  icerik.hatirla.secenekler.forEach((secenek) => {
    const dugme = document.createElement('button');
    dugme.type = 'button';
    dugme.textContent = secenek;
    dugme.setAttribute('aria-pressed', 'false');
    dugme.addEventListener('click', () => {
      [...el('cevaplar').children].forEach((diger) => diger.setAttribute('aria-pressed', String(diger === dugme)));
      el('baglanti').textContent = icerik.hatirla.baglanti;
    });
    el('cevaplar').append(dugme);
  });

  // ---------------------------------------------------------------------------
  // Galaktik adresim
  let adim = 0;

  const kartDugmeleri = icerik.karisik.map((sira) => {
    const dugme = document.createElement('button');
    dugme.type = 'button';
    dugme.textContent = icerik.adres[sira].ad;
    dugme.addEventListener('click', () => {
      if (sira !== adim) {
        el('ipucu').textContent = icerik.adres[adim].ipucu;
        return;
      }
      adim += 1;
      adresiCiz();
      el('ipucu').textContent = adim === icerik.adres.length ? 'Galaktik adresini kurdun!' : '';
      (kartDugmeleri.find((diger) => !diger.disabled) ?? el('geri-al')).focus();
    });
    el('kartlar').append(dugme);
    return dugme;
  });

  function adresiCiz() {
    el('zincir').replaceChildren(...icerik.adres.slice(0, adim).map(({ ad, anlam }) => {
      const satir = document.createElement('li');
      const baslik = document.createElement('strong');
      const aciklama = document.createElement('span');
      baslik.textContent = ad;
      aciklama.textContent = ` — ${anlam}`;
      satir.append(baslik, aciklama);
      return satir;
    }));
    kartDugmeleri.forEach((dugme, i) => { dugme.disabled = icerik.karisik[i] < adim; });
    el('geri-al').disabled = adim === 0;
    el('anlatim').hidden = adim !== icerik.adres.length;
  }

  el('geri-al').addEventListener('click', () => {
    if (!adim) return;
    adim -= 1;
    adresiCiz();
    el('ipucu').textContent = '';
    if (!adim) kartDugmeleri.find((dugme) => !dugme.disabled)?.focus();
  });

  // ---------------------------------------------------------------------------
  // Görsel, sayfanın "load" olayını bekletmeden yüklenir (büyük dosya, kendi bekleme yazısıyla).
  const gorselDurum = el('gorsel-durum');

  function gorseliYukle() {
    gorselDurum.hidden = false;
    gorselDurum.textContent = 'Görsel yükleniyor…';
    gorsel.src = icerik.gorsel;
  }

  gorsel.addEventListener('load', () => {
    gorselDurum.hidden = true;
    butunuGor();
  });
  gorsel.addEventListener('error', () => {
    const tekrar = document.createElement('button');
    tekrar.type = 'button';
    tekrar.textContent = 'Yeniden dene';
    tekrar.addEventListener('click', () => {
      gorsel.removeAttribute('src');
      gorseliYukle();
    });
    gorselDurum.replaceChildren('Görsel yüklenemedi.', tekrar);
  });

  if (document.readyState === 'complete') gorseliYukle();
  else window.addEventListener('load', gorseliYukle, { once: true });

  document.documentElement.dataset.ready = 'true';

  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    void navigator.serviceWorker.register('./sw.js').catch(() => {});
  }
})();
