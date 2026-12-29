/*
 * Güneş Sistemi ses köprüsü (Dijital Öğrenme Kampüsü). Derlenmiş paketten AYRI bir dosyadır; paket elle düzenlenmez.
 * Akıllı tahtalarda (Pardus) Türkçe konuşma motoru yok; paketin "Dinle" düğmesi bu yüzden kapalı kalıyordu.
 * Bu dosya paketten önce yüklenir ve tarayıcının konuşma arayüzünü sarar:
 *  - Bilgi kartı metninin kayıtlı sesi varsa (ElevenLabs, ücretsiz plan) kayıt çalar; çalarken sol altta
 *    "Ses: elevenlabs.io" yazar.
 *  - Kayıt yoksa ya da açılmazsa metin cihazın Türkçe sesiyle okunur; o da yoksa sessiz geçilir.
 * Metin listesi: src/data/solarSystemVoiceLines.ts; eşleşme src/test/gunesSistemiSesKoprusu.test.ts ile denetlenir.
 */
(function () {
  'use strict';
  var BASE = '/assets/walkable/kayitli-ses/';
  var FILES = {
      "Güneş. Güneş Sistemi'nin merkezindeki yıldızdır; ışık ve ısı verir.": "gunes-87152c6e",
      "Merkür. Güneş'e en yakın ve en küçük gezegendir; bir yılı yaklaşık 88 gün sürer.": "gunes-057eae72",
      "Venüs. Güneş'e en yakın değildir ama en sıcak gezegendir; kalın atmosferi ısıyı hapseder.": "gunes-2192fb2d",
      "Dünya. Üzerinde yaşam olduğu bilinen tek gezegendir.": "gunes-2303f332",
      "Mars. Yüzeyindeki demir oksit nedeniyle kızıl görünür; 'Kızıl Gezegen' denir.": "gunes-1bf71002",
      "Jüpiter. Güneş Sistemi'nin en büyük gezegenidir; Büyük Kırmızı Leke yüzyıldan uzun süredir gözlenen dev bir fırtınadır.": "gunes-3bed1543",
      "Satürn. Belirgin halkaları buz ve kaya parçalarından oluşur.": "gunes-0ad50f3c",
      "Uranüs. Yan yatmış gibi döner; ekseni yaklaşık 98 derece eğiktir.": "gunes-50152a7e",
      "Neptün. Güneş'e en uzak gezegendir; Güneş'in çevresindeki bir turu yaklaşık 165 yıl sürer.": "gunes-5c97acff",
      "Ay. Dünya'nın doğal uydusudur ve Dünya'nın çevresinde dolanır.": "gunes-cb859672"
  };
  var real = window.speechSynthesis || null;
  var RealUtterance = window.SpeechSynthesisUtterance || null;
  var FAKE_VOICE = { name: 'Kayıtlı ses', lang: 'tr-TR', localService: true, default: false, voiceURI: 'kayitli-ses' };
  var current = null;
  var credit = null;

  function turkishVoices() {
    try {
      return (real ? real.getVoices() : []).filter(function (v) { return /^tr([-_]|$)/i.test(v.lang); });
    } catch (e) {
      return [];
    }
  }

  function showCredit(on) {
    if (on && !credit && document.body) {
      credit = document.createElement('p');
      credit.textContent = 'Ses: elevenlabs.io';
      credit.setAttribute('style', 'position:fixed;left:6px;bottom:2px;z-index:2147483000;margin:0;font:9px/1.2 system-ui,sans-serif;' +
        'color:rgba(255,255,255,.55);text-shadow:0 0 2px rgba(0,0,0,.6);pointer-events:none;user-select:none');
      document.body.appendChild(credit);
    } else if (!on && credit) {
      credit.remove();
      credit = null;
    }
  }

  function finish(u, error) {
    var callback = error ? (u.onerror || u.onend) : u.onend;
    if (typeof callback === 'function') callback.call(u, { type: error ? 'error' : 'end', utterance: u });
  }

  function stopAudio() {
    if (!current) return;
    var audio = current;
    current = null;
    audio.onended = null;
    audio.onerror = null;
    try { audio.pause(); } catch (e) { /* çalmıyor olabilir */ }
    showCredit(false);
  }

  function speakNative(u) {
    var voices = turkishVoices();
    if (!real || !RealUtterance || !voices.length) { finish(u, false); return; }
    var native = new RealUtterance(u.text);
    var chosen = u.voice && u.voice !== FAKE_VOICE ? u.voice : (voices.filter(function (v) { return v.localService; })[0] || voices[0]);
    try { native.voice = chosen; } catch (e) { /* ses atanamadıysa dil yeter */ }
    native.lang = u.lang || 'tr-TR';
    if (typeof u.rate === 'number') native.rate = u.rate;
    native.onend = function () { finish(u, false); };
    native.onerror = function () { finish(u, true); };
    real.speak(native);
  }

  function playRecording(u, file) {
    stopAudio();
    var audio = new Audio(BASE + file + '.mp3');
    current = audio;
    var fallback = function () {
      if (current !== audio) return;
      current = null;
      showCredit(false);
      speakNative(u);
    };
    audio.onended = function () {
      if (current !== audio) return;
      current = null;
      showCredit(false);
      finish(u, false);
    };
    audio.onerror = fallback;
    showCredit(true);
    try {
      var started = audio.play();
      if (started && typeof started.catch === 'function') started.catch(fallback);
    } catch (e) {
      fallback();
    }
  }

  function Utterance(text) {
    this.text = text == null ? '' : String(text);
    this.lang = '';
    this.voice = null;
    this.rate = 1;
    this.pitch = 1;
    this.volume = 1;
    this.onstart = null;
    this.onend = null;
    this.onerror = null;
  }

  var bridge = {
    get speaking() { return !!current || !!(real && real.speaking); },
    get pending() { return !!(real && real.pending); },
    get paused() { return !!(real && real.paused); },
    getVoices: function () {
      var voices = [];
      try { voices = real ? real.getVoices() : []; } catch (e) { voices = []; }
      return turkishVoices().length ? voices : voices.concat([FAKE_VOICE]);
    },
    speak: function (u) {
      var file = Object.prototype.hasOwnProperty.call(FILES, u.text) ? FILES[u.text] : null;
      if (file) playRecording(u, file); else speakNative(u);
    },
    cancel: function () {
      stopAudio();
      if (real) real.cancel();
    },
    pause: function () { if (current) current.pause(); else if (real) real.pause(); },
    resume: function () { if (current) current.play(); else if (real) real.resume(); },
    addEventListener: function (type, listener) { if (real && real.addEventListener) real.addEventListener(type, listener); },
    removeEventListener: function (type, listener) { if (real && real.removeEventListener) real.removeEventListener(type, listener); },
  };

  try {
    Object.defineProperty(window, 'speechSynthesis', { configurable: true, get: function () { return bridge; } });
    window.SpeechSynthesisUtterance = Utterance;
  } catch (e) {
    /* Tarayıcı izin vermezse paket eskisi gibi çalışır. */
  }
})();
