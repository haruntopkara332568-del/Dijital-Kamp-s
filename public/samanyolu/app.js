(() => {
  'use strict';

  const lesson = globalThis.galaxyLesson;
  const view = document.querySelector('#station');
  const nav = document.querySelector('#station-nav');
  const progress = document.querySelector('#progress');
  const progressText = document.querySelector('#progress-text');
  const resetDialog = document.querySelector('#restart-dialog');

  const freshState = () => ({
    station: 0, observation: '', warmup: [-1, -1], firstPairs: [], explored: [], hotspot: -1,
    zoom: 0, address: 0, scale: ['', '', '', ''], scaleDone: false,
    palette: 0, arms: 3, density: 3, galaxyName: '', designDone: false,
    quizIndex: 0, quizChoice: -1, quizPairs: [], reflection: '', quizDone: false, reflectionDone: false,
    selected: '', feedback: '',
  });
  let state = freshState();
  let drag;
  let droppedItem;

  function escape(value) {
    return String(value).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  }

  function button(label, action, attrs = '', kind = 'quiet') {
    return `<button type="button" class="button ${kind}" data-action="${action}" ${attrs}>${label}</button>`;
  }

  const done = () => [
    lesson.warmup.every((question, i) => state.warmup[i] === question.correct)
      && state.firstPairs.length === lesson.first.match.length,
    state.explored.length === lesson.hotspots.length,
    state.address === lesson.address.length, state.scaleDone, state.designDone, state.quizDone,
  ];

  function renderChrome() {
    const completed = done();
    const count = completed.filter(Boolean).length;
    progress.value = count;
    progressText.textContent = `${count} / ${lesson.stations.length} tamamlandı`;
    nav.querySelectorAll('button').forEach((tab, index) => {
      if (index === state.station) tab.setAttribute('aria-current', 'step');
      else tab.removeAttribute('aria-current');
      tab.querySelector('.station-number').textContent = completed[index] ? '✓' : index + 1;
      tab.setAttribute('aria-label', `${index + 1}. ${lesson.stations[index][0]}${completed[index] ? ', tamamlandı' : ''}`);
    });
  }

  function stationHeading() {
    const [title, icon, time, intro] = lesson.stations[state.station];
    const description = intro ? `<p>${intro}</p>` : '';
    return `<header class="station-heading">
      <div class="station-meta"><span aria-hidden="true">${icon}</span> İstasyon ${state.station + 1} <span class="time">${time}</span></div>
      <h2 id="station-title" tabindex="-1">${title}</h2>${description}
    </header>`;
  }

  function image(dots = '') {
    return `<figure class="galaxy-figure">
      <div class="image-field"><img src="${escape(lesson.image)}" alt="${escape(lesson.imageAlt)}" width="1720" height="960">${dots}</div>
      <figcaption>${lesson.imageNote}</figcaption>
    </figure>`;
  }

  function status() {
    return `<p class="feedback" id="station-feedback" role="status" tabindex="-1">${escape(state.feedback)}</p>`;
  }

  function choice(question, selected, action) {
    const solved = selected === question.correct;
    return `<div class="choices">
      ${question.options.map((option, i) => button(
        `<span aria-hidden="true" class="choice-symbol">${i === selected && solved ? '✓' : String.fromCharCode(65 + i)}</span>${option}`,
        action, `data-index="${i}" aria-pressed="${i === selected}" ${solved ? 'aria-disabled="true"' : ''}`,
      )).join('')}
    </div>${selected < 0 ? '' : `<p class="choice-note" role="status">${solved ? 'Doğru. ' + question.note : 'Hadi bir daha bakalım! ' + question.note}</p>`}`;
  }

  function matching(pairs, completed) {
    const reordered = [...pairs.slice(1), pairs[0]].reverse();
    return `<div class="pair-board" data-board="pairs">
      <div class="card-tray" aria-label="Eşleştirme kartları">
        ${pairs.map(([id, name]) => button(name, 'select', `data-item="${id}" aria-pressed="${state.selected === id}" ${completed.includes(id) ? 'disabled' : ''}`, 'tile')).join('')}
      </div>
      <div class="targets">
        ${reordered.map(([id, name, description]) => button(
          `<span>${description}</span>${completed.includes(id) ? `<strong>✓ ${name}</strong>` : '<small>Kartı buraya bırak</small>'}`, 'drop',
          `data-slot="${id}" ${completed.includes(id) ? 'disabled' : ''}`, 'target',
        )).join('')}
      </div>
    </div>${status()}`;
  }

  function firstStation() {
    return `<div class="scene-grid first-scene">
      ${image()}
      <section class="panel question-panel" aria-labelledby="first-question">
        <h3 id="first-question">${lesson.first.question}</h3>
        <p>${lesson.first.prompt}</p>
        <label for="observation">${lesson.first.observationLabel}</label>
        <textarea id="observation" rows="3" maxlength="200" autocomplete="off" aria-describedby="private-note" placeholder="Örneğin ışıklı bir kıvrım görüyorum.">${escape(state.observation)}</textarea>
        <small id="private-note">Kişisel bilgi yazma. Yazdıkların bu oturumda kalır.</small>
        <a class="button primary section-link" href="#warmup">Hatırlamaya başla <span aria-hidden="true">↓</span></a>
      </section>
    </div>
    <section class="panel section-panel" id="warmup" aria-labelledby="warmup-title">
      <h3 id="warmup-title">Dünya ve Ay’ı hatırla</h3>
      <div class="columns">
        ${lesson.warmup.map((question, i) => `<div class="warmup-question"><h4>${question.q}</h4>${choice(question, state.warmup[i], 'warmup-' + i)}</div>`).join('')}
      </div>
      <p class="callout">${lesson.first.bridge}</p>
    </section>
    <section class="panel section-panel" aria-labelledby="first-match">
      <h3 id="first-match">İlk fikirlerini eşleştir</h3>
      <div class="columns"><div>${lesson.first.science.map((line) => `<p>${line}</p>`).join('')}</div>
      <div><p>Kartı sürükle veya önce karta, sonra kutuya dokun.</p>${matching(lesson.first.match, state.firstPairs)}</div></div>
    </section>`;
  }

  function partsStation() {
    const current = lesson.hotspots[state.hotspot];
    const pins = lesson.hotspots.map(({ name, icon, x, y, color }, i) => `<button
      type="button" class="pin" data-action="hotspot" data-index="${i}" data-color="${color}"
      aria-label="${escape(name)}" aria-pressed="${state.hotspot === i}" style="--x:${x}%;--y:${y}%"><span aria-hidden="true">${icon}</span></button>`).join('');
    return `<div class="scene-grid">${image(pins)}
      <section class="panel detail-panel" aria-label="Galaksi parçası">
        <div class="part-detail" aria-live="polite">${current ? `<span class="part-icon" aria-hidden="true">${current.icon}</span><h3>${current.name}</h3>
          <p>${current.text}</p><aside class="callout"><strong>Biliyor muydun?</strong><p>${current.fact}</p></aside>`
          : '<h3>Bir işaret seç</h3><p>Her simge galaksinin farklı bir parçasını gösterir.</p>'}</div>
        <div class="part-controls">
          ${lesson.hotspots.map(({ name, icon }, i) => button(
            `<span aria-hidden="true">${state.explored.includes(i) ? '✓' : icon}</span> ${name}`, 'hotspot',
            `data-index="${i}" aria-pressed="${state.hotspot === i}"`,
          )).join('')}
        </div>
      </section>
    </div>`;
  }

  function zoomPicture(name, kind) {
    const details = kind === 'galaxy' ? `<img src="${escape(lesson.image)}" alt="${escape(lesson.imageAlt)}">
      <span class="sun-marker"><span aria-hidden="true">✦</span> Orion Kolu</span>`
      : kind === 'universe' ? '<i aria-hidden="true">✦</i><i aria-hidden="true">✦</i><i aria-hidden="true">✧</i><i aria-hidden="true">✺</i><i aria-hidden="true">✦</i>'
        : kind === 'orion' ? '<span class="orion-guide"><span aria-hidden="true">✦</span> Güneş</span>'
          : kind === 'solar' ? '<div class="solar-sun"></div><div class="orbit orbit-one"></div><div class="orbit orbit-two"></div><div class="orbit orbit-three"></div>'
            : '<div class="earth-sphere"></div>';
    return `<div class="zoom-picture ${kind}" role="img" aria-label="${escape(name + ', temsili görünüm')}">${details}</div>`;
  }

  function zoomScene() {
    const [name, kind] = lesson.address[state.zoom];
    return `${zoomPicture(name, kind)}<p class="figure-note">Temsili gösterim. Konumlar ve boyutlar ölçekli değildir.</p>`;
  }

  function addressDetails() {
    const [name, , description] = lesson.address[state.zoom];
    const allAdded = state.address === lesson.address.length;
    const next = allAdded ? '' : lesson.address[state.address][0];
    const label = allAdded || state.zoom < state.address ? '✓ Adrese eklendi' : 'Adresime ekle';
    return `<h3>${name}</h3><p>${description}</p>
      ${button(label, 'add-address', `${state.zoom !== state.address ? 'disabled' : ''}`, 'primary')}
      ${state.zoom > state.address && !allAdded ? `<p>Önce “${next}” durağını ekle.</p>` : ''}`;
  }

  function addressStation() {
    return `<div class="scene-grid">
      <div class="panel zoom-panel">
        <div id="zoom-art">${zoomScene()}</div>
        <label for="zoom-level">Uzaklaş</label>
        <input type="range" id="zoom-level" min="0" max="4" step="1" value="${state.zoom}" aria-valuetext="${lesson.address[state.zoom][0]}">
        <div class="zoom-stops" aria-label="Adres durakları">
          ${lesson.address.map(([name], i) => button(name, 'zoom', `data-index="${i}" aria-pressed="${state.zoom === i}"`)).join('')}
        </div>
      </div>
      <section class="panel detail-panel">
        <div id="address-detail" aria-live="polite">${addressDetails()}</div>
        <h3 class="address-title">Adresim</h3>
        <ol class="address-list">${lesson.address.map(([name], i) => `<li class="${i < state.address ? 'collected' : ''}">${i < state.address ? '✓ ' + name : 'Henüz eklenmedi'}</li>`).join('')}</ol>
        ${status()}
      </section>
    </div>`;
  }

  function scaleStation() {
    const pick = (id) => lesson.scale.find((item) => item[0] === id);
    const order = [2, 0, 3, 1];
    return `<div class="scene-grid">
      <section class="panel card-panel">
        <h3>Küçükten büyüğe</h3><p>Kartı sürükle veya kartı seçip boş yere dokun.</p>
        <div class="pair-board" data-board="scale">
          <div class="card-tray">${order.map((i) => {
            const [id, name, symbol] = lesson.scale[i];
            return button(`<span aria-hidden="true">${symbol}</span> ${name}`, 'select',
              `data-item="${id}" aria-pressed="${state.selected === id}" ${state.scale.includes(id) ? 'disabled' : ''}`, 'tile');
          }).join('')}</div>
          <ol class="scale-slots">${state.scale.map((id, index) => `<li>${button(
            `<span class="choice-symbol">${index + 1}</span> ${pick(id)?.[1] ?? 'Kartı yerleştir'}`,
            'drop', `data-slot="${index}" aria-label="${index + 1}. sıra: ${pick(id)?.[1] ?? 'Boş'}"`, 'target',
          )}</li>`).join('')}</ol>
        </div>
        ${button('Sırayı kontrol et', 'check-scale', state.scale.every(Boolean) ? '' : 'disabled', 'primary')}
        ${status()}
      </section>
      <aside class="panel detail-panel"><span class="part-icon" aria-hidden="true">↗</span><h3>Işık yılı nedir?</h3>
        ${lesson.scaleFacts.map((line) => `<p>${line}</p>`).join('')}
      </aside>
    </div>`;
  }

  function workshopStation() {
    return `<div class="scene-grid">
      <section class="panel workshop-art" aria-label="Galaksi tuvali">
        <div class="canvas-wrap">
          <canvas id="galaxy-canvas" width="780" height="490" role="img" aria-label="Seçtiğin renk ve kollardan oluşan sarmal galaksi."></canvas>
        </div>
        <p class="figure-note" id="design-name">${escape(state.galaxyName.trim() || 'Benim galaksim')}</p>
      </section>
      <section class="panel detail-panel">
        <h3>Galaksini tasarla</h3>
        <fieldset><legend>Merkez rengi</legend>
          <div class="card-tray">${lesson.palettes.map(([name, color], i) => button(
            `<span class="swatch" aria-hidden="true" style="--swatch:${color}"></span>${name}`,
            'palette', `data-index="${i}" aria-pressed="${state.palette === i}"`,
          )).join('')}</div>
        </fieldset>
        <label for="design-arms">Kol sayısı <output id="design-arms-value" for="design-arms">${state.arms}</output></label>
        <input id="design-arms" type="range" min="2" max="6" step="1" value="${state.arms}">
        <label for="design-density">Yıldız yoğunluğu <output id="design-density-value" for="design-density">${state.density}</output></label>
        <input id="design-density" type="range" min="1" max="6" step="1" value="${state.density}">
        <label for="galaxy-name">Galaksinin adı</label>
        <input id="galaxy-name" type="text" maxlength="36" value="${escape(state.galaxyName)}" placeholder="Örneğin Mavi Sarmal" autocomplete="off" aria-describedby="galaxy-private">
        <small id="galaxy-private">Uydurduğun bir galaksi adı yaz.</small>
        ${button(state.designDone ? '✓ Galaksin hazır' : 'Galaksim hazır', 'finish-design', state.designDone ? 'disabled' : '', 'primary')}
        ${status()}
      </section>
    </div>`;
  }

  function conceptMap() {
    return `<section class="panel section-panel"><h3>Kavram haritası</h3>
      <ol class="concept-map">${lesson.conceptMap.map((entry) => `<li>${entry}</li>`).join('')}</ol>
      <p>Ay Dünya’nın çevresinde dolanır. Dünya, Güneş Sistemi’ndedir.</p><p>Güneş Sistemi, Samanyolu’ndadır.</p></section>`;
  }

  function quizStation() {
    if (state.quizDone) {
      return `<section class="panel celebration">
        <span aria-hidden="true" class="badge-star">✦</span><h3>Genç Galaksi Kâşifi</h3>
        <p>Galaktik adresini keşfettin. Şimdi bir arkadaşına anlat!</p>
        <p><strong>Adresim:</strong> ${lesson.address.map(([name]) => name).join(' → ')}</p>
      </section>${conceptMap()}`;
    }
    const question = lesson.quiz[state.quizIndex];
    const open = question.type === 'reflection';
    const match = question.type === 'match';
    const solved = open ? state.reflectionDone : match ? state.quizPairs.length === question.pairs.length : state.quizChoice === question.correct;
    const answer = open ? `<label for="reflection">Bir cümle yaz</label>
      <textarea id="reflection" rows="3" maxlength="200" autocomplete="off" ${state.reflectionDone ? 'readonly' : ''} placeholder="Galaksi…">${escape(state.reflection)}</textarea>
      ${button('Cümlemi tamamladım', 'reflect', `id="reflect-button" ${state.reflectionDone || !state.reflection.trim() ? 'disabled' : ''}`)}
      ${status()}` : match ? matching(question.pairs, state.quizPairs) : choice(question, state.quizChoice, 'quiz-choice');
    return `<section class="panel quiz-panel">
      <div class="quiz-count">Soru ${state.quizIndex + 1} / ${lesson.quiz.length}</div>
      <progress value="${state.quizIndex + Number(solved)}" max="${lesson.quiz.length}" aria-label="Tamamlanan soru sayısı"></progress>
      <h3 id="quiz-question" tabindex="-1">${question.q}</h3>
      ${answer}
      ${solved && (open || match) ? `<p class="callout">${question.note}</p>` : ''}
      <div class="actions">${button(open ? 'Rozetimi gör' : 'Sonraki soru →', 'next-question', solved ? '' : 'disabled', 'primary')}</div>
    </section>`;
  }

  function render() {
    renderChrome();
    const content = [firstStation, partsStation, addressStation, scaleStation, workshopStation, quizStation][state.station]();
    const footer = `<nav class="step-footer" aria-label="İstasyonlar arası geçiş">
      ${button('← Geri', 'previous', state.station === 0 ? 'disabled' : '')}
      ${button('İleri →', 'next', state.station === lesson.stations.length - 1 ? 'disabled' : '', 'primary')}
    </nav>`;
    view.innerHTML = stationHeading() + content + footer;
    if (state.station === 4) drawGalaxy();
  }

  function updateZoom(value) {
    state.zoom = value;
    state.feedback = '';
    const range = document.querySelector('#zoom-level');
    range.value = value;
    range.setAttribute('aria-valuetext', lesson.address[value][0]);
    document.querySelector('#zoom-art').innerHTML = zoomScene();
    document.querySelector('#address-detail').innerHTML = addressDetails();
    document.querySelector('#station-feedback').textContent = '';
    view.querySelectorAll('[data-action="zoom"]').forEach((item) => item.setAttribute('aria-pressed', Number(item.dataset.index) === value));
  }

  function goTo(index) {
    if (!lesson.stations[index]) return;
    state.station = index;
    state.selected = '';
    state.feedback = '';
    render();
    nav.querySelector('[aria-current]')?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    document.querySelector('#station-title').focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  function applyDrop(target, id) {
    if (state.station === 3) {
      const index = Number(target);
      const old = state.scale.indexOf(id);
      if (!id && !state.scale[index]) {
        state.feedback = 'Önce bir kart seç.';
      } else {
        if (old >= 0) state.scale[old] = '';
        state.scale[index] = id;
        state.scaleDone = false;
        state.feedback = id ? 'Kart yerleşti.' : 'Kart seçime geri döndü.';
      }
    } else {
      const selectedPairs = state.station === 0 ? state.firstPairs : state.quizPairs;
      const pairData = state.station === 0 ? lesson.first.match : lesson.quiz[state.quizIndex].pairs;
      if (!pairData || selectedPairs.includes(target)) return;
      if (!id) state.feedback = 'Önce bir kart seç.';
      else if (id === target) {
        selectedPairs.push(id);
        const note = pairData.find(([key]) => key === id)[2];
        state.feedback = 'Eşleşti! ' + note;
      } else {
        state.feedback = 'Hadi bir daha bakalım! Kartın anlamını düşün.';
      }
    }
    state.selected = '';
    render();
    document.querySelector('#station-feedback').focus({ preventScroll: true });
  }

  function drawGalaxy() {
    const canvas = document.querySelector('#galaxy-canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const { width, height } = canvas;
    const [title, center, outer, stars] = lesson.palettes[state.palette];
    canvas.setAttribute('aria-label', `${title} merkezli, ${state.arms} kollu sarmal galaksi. Yıldız yoğunluğu ${state.density}.`);
    let seed = 90481;
    const random = () => {
      seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = '#090b1b';
    ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = '#a3b3f2';
    for (let i = 0; i < 140; i++) {
      ctx.globalAlpha = random() * .75;
      ctx.fillRect(random() * width, random() * height, 1.6, 1.6);
    }
    ctx.globalAlpha = 1;
    ctx.save();
    ctx.translate(width / 2, height / 2);
    ctx.rotate(-.15);
    ctx.scale(1, .68);
    const glow = ctx.createRadialGradient(0, 0, 8, 0, 0, 190);
    glow.addColorStop(0, center + 'b0');
    glow.addColorStop(.32, outer + '55');
    glow.addColorStop(1, outer + '00');
    ctx.fillStyle = glow;
    ctx.fillRect(-190, -190, 380, 380);
    const count = 330 + state.density * 300;
    for (let i = 0; i < count; i++) {
      const radius = 22 + Math.pow(random(), .78) * 294;
      const angle = (i % state.arms) * Math.PI * 2 / state.arms + 1.28 * Math.log(radius / 38) + (random() - .5) * .48;
      const size = .8 + random() ** 4 * 4;
      ctx.fillStyle = radius < 94 ? center : i % 4 === 0 ? outer : stars;
      ctx.globalAlpha = .2 + random() * .59;
      ctx.beginPath();
      ctx.arc(Math.cos(angle) * radius, Math.sin(angle) * radius, size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  nav.innerHTML = lesson.stations.map(([name], index) => button(
    `<span class="station-number" aria-hidden="true">${index + 1}</span><span>${name}</span>`, 'station', `data-index="${index}"`, 'station-tab',
  )).join('');
  nav.addEventListener('click', (event) => {
    const tab = event.target.closest('button');
    if (tab) goTo(Number(tab.dataset.index));
  });

  view.addEventListener('click', (event) => {
    const control = event.target.closest('button[data-action]');
    if (!control || control.getAttribute('aria-disabled') === 'true') return;
    if (event.detail && droppedItem && droppedItem.id === control.dataset.item && performance.now() < droppedItem.until) return;
    const { action, index, item, slot } = control.dataset;
    const next = Number(index);

    if (action === 'previous' || action === 'next') {
      goTo(state.station + (action === 'next' ? 1 : -1));
      return;
    }
    if (action === 'zoom') { updateZoom(next); return; }
    if (action === 'palette') {
      state.palette = next;
      view.querySelectorAll('[data-action="palette"]').forEach((option) => option.setAttribute('aria-pressed', option === control));
      drawGalaxy();
      return;
    }
    if (action === 'drop') { applyDrop(slot, state.selected); return; }

    if (action === 'select') {
      state.selected = state.selected === item ? '' : item;
      state.feedback = '';
    } else if (action.startsWith('warmup-')) {
      state.warmup[Number(action.at(-1))] = next;
    } else if (action === 'hotspot') {
      state.hotspot = next;
      if (!state.explored.includes(next)) state.explored.push(next);
    } else if (action === 'add-address' && state.address === state.zoom) {
      state.address++;
      state.feedback = state.address === lesson.address.length ? 'Galaktik adresin tamamlandı!' : 'Adresine eklendi. Sonraki durağa geç.';
    } else if (action === 'check-scale') {
      state.scaleDone = lesson.scale.every(([id], i) => state.scale[i] === id);
      state.feedback = state.scaleDone ? 'Sıra doğru: Ay, Dünya, Güneş, Samanyolu.' : 'Hadi bir daha bakalım! Bir kutuyu seçip kartı çıkarabilirsin.';
    } else if (action === 'finish-design') {
      state.designDone = true;
      state.feedback = 'Galaksin hazır. Bir arkadaşına tasarımını anlat.';
    } else if (action === 'quiz-choice') {
      state.quizChoice = next;
    } else if (action === 'reflect') {
      state.reflectionDone = Boolean(state.reflection.trim());
      state.feedback = state.reflectionDone ? 'Kendi cümleni kurdun. Şimdi ipucuyla karşılaştır.' : '';
    } else if (action === 'next-question') {
      state.feedback = '';
      state.selected = '';
      if (state.quizIndex === lesson.quiz.length - 1) state.quizDone = true;
      else {
        state.quizIndex++;
        state.quizChoice = -1;
        state.quizPairs = [];
      }
    }
    render();
    const equivalent = [...view.querySelectorAll('button[data-action]')].find((node) =>
      node.dataset.action === action && node.dataset.index === index && node.dataset.item === item && !node.disabled);
    if (action === 'next-question') {
      (document.querySelector('#quiz-question') ?? document.querySelector('#station-title')).focus({ preventScroll: true });
    } else if (equivalent) {
      equivalent.focus({ preventScroll: true });
    } else {
      (document.querySelector('#station-feedback') ?? document.querySelector('#station-title')).focus({ preventScroll: true });
    }
  });

  view.addEventListener('input', ({ target }) => {
    if (target.id === 'zoom-level') updateZoom(Number(target.value));
    if (target.id === 'observation') state.observation = target.value;
    if (target.id === 'reflection') {
      state.reflection = target.value;
      state.reflectionDone = false;
      document.querySelector('#reflect-button').disabled = !state.reflection.trim();
      const forward = view.querySelector('[data-action="next-question"]');
      if (forward) forward.disabled = true;
    }
    if (target.id === 'galaxy-name') {
      state.galaxyName = target.value;
      document.querySelector('#design-name').textContent = state.galaxyName.trim() || 'Benim galaksim';
    }
    if (target.id === 'design-arms' || target.id === 'design-density') {
      const key = target.id === 'design-arms' ? 'arms' : 'density';
      state[key] = Number(target.value);
      document.getElementById(target.id + '-value').value = state[key];
      drawGalaxy();
    }
  });

  function clearDrag() {
    drag?.ghost?.remove();
    drag?.target?.classList.remove('drop-hover');
    drag = undefined;
  }

  view.addEventListener('pointerdown', (event) => {
    const item = event.target.closest('button[data-item]:enabled');
    if (!item || !event.isPrimary || event.button !== 0) return;
    drag = { item, id: event.pointerId, x: event.clientX, y: event.clientY };
    item.setPointerCapture(event.pointerId);
  });
  view.addEventListener('pointermove', (event) => {
    if (drag?.id !== event.pointerId) return;
    if (!drag.ghost && Math.hypot(drag.x - event.clientX, drag.y - event.clientY) < 8) return;
    if (!drag.ghost) {
      drag.ghost = document.createElement('span');
      drag.ghost.className = 'drag-ghost';
      drag.ghost.textContent = drag.item.textContent;
      drag.ghost.setAttribute('aria-hidden', 'true');
      document.body.append(drag.ghost);
    }
    drag.ghost.style.transform = `translate(${event.clientX + 12}px, ${event.clientY + 12}px)`;
    drag.target?.classList.remove('drop-hover');
    drag.target = document.elementFromPoint(event.clientX, event.clientY)?.closest('button[data-slot]:enabled');
    drag.target?.classList.add('drop-hover');
  });
  view.addEventListener('pointerup', (event) => {
    if (drag?.id !== event.pointerId) return;
    if (!drag.ghost) { clearDrag(); return; }
    const slot = document.elementFromPoint(event.clientX, event.clientY)?.closest('button[data-slot]:enabled')?.dataset.slot;
    const { item } = drag.item.dataset;
    clearDrag();
    droppedItem = { id: item, until: performance.now() + 320 };
    if (slot !== undefined) applyDrop(slot, item);
  });
  view.addEventListener('pointercancel', clearDrag);
  view.addEventListener('lostpointercapture', clearDrag);

  document.querySelector('#restart').addEventListener('click', () => {
    resetDialog.returnValue = 'cancel';
    resetDialog.showModal();
  });
  resetDialog.addEventListener('close', () => {
    if (resetDialog.returnValue !== 'restart') return;
    state = freshState();
    goTo(0);
  });

  render();

  // The worker caches only this activity. Direct file access works without it.
  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    void navigator.serviceWorker.register('./sw.js').catch(() => {});
  }
})();