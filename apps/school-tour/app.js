(() => {
  const { mapRows, rooms, targetAudio } = SchoolTour;
  const { t } = ActivityHubI18n;
  const get = id => document.getElementById(id);
  const campus = get('campus');
  const targetSentence = get('target-sentence');
  const detail = get('detail');
  const modelLines = [...get('model').querySelectorAll('p')];
  const detective = get('detective');
  const next = get('next');
  const activity = document.querySelector('.workspace');
  const map = document.querySelector('.map');
  const side = document.querySelector('.side');
  const heading = document.querySelector('.activity-heading');
  const setListenCollapsed = BuilderListenCollapse(activity, document.querySelector('.listen-heading'), get('listen-text'));
  if (typeof ResizeObserver === 'function') {
    BuilderPanePriority({
      column: side,
      create: document.querySelector('.explore-panel > .panel-heading'),
      options: document.querySelector('.explore-body'),
      actions: get('explore-actions'),
      listen: document.querySelector('.listen-heading'),
      sentence: get('listen-text')
    });
  }
  setListenCollapsed(false);
  const stacked = matchMedia('(max-width: 739px)');
  const quizViewToggle = get('quiz-view-toggle');
  const quizViewLabel = quizViewToggle.querySelector('span');
  const playMode = get('play-mode');
  const routeMap = get('route-map');
  const routeSlots = [...document.querySelectorAll('.route-slot')];
  const routeNodes = SchoolTourRoute.build(mapRows);
  const endpoints = { A: null, B: null };
  let activeSlot = 'A';
  let route = [];
  let learnView = 'learn';
  const audioButtons = document.querySelectorAll('button[data-audio]');
  const roomButtons = new Map();
  const favoriteStar = document.querySelector('#favorite .favorite-filled');
  const attempted = new Set();
  const player = new Audio();

  let mode = 'learn';
  let selected = rooms[0];
  let favorite = null;
  let round = [];
  let questionIndex = 0;
  let solved = false;
  let finished = false;
  let feedback = '';
  let requestedAudio = 0;

  class RoutePronunciation extends BuilderPronunciation {
    recording(text) { return SchoolTourRouteAudio.resolve(text); }
    speak(text, status, browserOnly) {
      player.pause();
      requestedAudio++;
      get('audio-status').textContent = '';
      super.speak(text, status, browserOnly);
    }
  }
  const routeSpeaker = new RoutePronunciation(get('route-directions'));
  get('listen-title').after(routeSpeaker.button);
  routeSpeaker.button.id = 'route-audio';
  const labelRouteAudio = () => {
    routeSpeaker.labels();
    const label = `${t('Listen')}: ${t('Give directions')}`;
    routeSpeaker.button.setAttribute('aria-label', label);
    routeSpeaker.button.title = label;
    routeSpeaker.button.hidden = mode !== 'play';
    routeSpeaker.button.disabled = !route.length;
  };
  document.addEventListener('activityhub:languagechange', labelRouteAudio);

  const currentQuestion = () => round[questionIndex];
  const currentDetail = () => mode === 'learn' ? selected : mode === 'quiz' && solved && !finished ? currentQuestion() : null;

  function mountMap() {
    const floors = campus.querySelectorAll('.campus-floor');
    mapRows.forEach((roomIds, row) => {
      const floor = floors[Math.floor(row / 2)];
      const gridRow = row % 2 === 0 ? 1 : 3;
      roomIds.forEach((id, column) => {
        const room = rooms.find(room => room.id === id);
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'ah-choice room';
        button.dataset.room = room.id;
        button.dataset.door = row % 2 === 0 ? 'bottom' : 'top';
        button.style.gridRow = gridRow;
        button.style.gridColumn = column + (column < 2 ? 1 : 2);
        button.lang = 'en';
        const image = new Image();
        image.width = 480;
        image.height = 220;
        image.src = room.art;
        image.alt = '';
        const label = document.createElement('span');
        label.className = 'room-name';
        label.textContent = room.label;
        const mark = document.createElement('span');
        mark.className = 'room-mark';
        mark.setAttribute('aria-hidden', 'true');
        mark.hidden = true;
        const star = favoriteStar.cloneNode();
        star.className = 'room-favorite';
        if (button.dataset.door === 'top') button.append(label, image, mark);
        else button.append(image, label, mark);
        button.addEventListener('click', () => choose(room));
        floor.append(button);
        roomButtons.set(room.id, { button, mark, star });
      });
    });
  }

  function stopAudio() {
    requestedAudio++;
    player.pause();
    player.onerror = null;
    routeSpeaker.stop();
    get('audio-status').textContent = '';
  }

  function play(clip) {
    if (!clip) return;
    stopAudio();
    const request = requestedAudio;
    player.src = clip;
    const fallback = () => {
      if (request !== requestedAudio) return;
      const room = rooms.find(room => Object.values(room.audio).includes(clip));
      const kind = room && Object.keys(room.audio).find(kind => room.audio[kind] === clip);
      const text = clip === targetAudio ? targetSentence.textContent : kind === 'model' ? room.model.join(' ') : kind === 'name' ? room.label : room?.[kind];
      if (text) routeSpeaker.speak(text, undefined, true);
      else get('audio-status').textContent = t('Audio is unavailable.');
    };
    player.onerror = fallback;
    try { player.play().catch(fallback); } catch { fallback(); }
  }

  function renderMap() {
    for (const room of rooms) {
      const { button, mark, star } = roomButtons.get(room.id);
      const active = mode === 'learn' ? room === selected : mode === 'play' ? Object.values(endpoints).includes(room) : solved && !finished && room === currentQuestion();
      button.setAttribute('aria-pressed', String(active));
      if (mode === 'quiz' && (solved || finished)) button.setAttribute('aria-disabled', 'true');
      else button.removeAttribute('aria-disabled');

      const incorrect = mode === 'quiz' && !solved && attempted.has(room);
      button.dataset.verdict = mode === 'quiz' && active ? 'correct' : incorrect ? 'incorrect' : '';
      const starred = mode === 'learn' && room === favorite;
      if (starred) mark.replaceChildren(star);
      else mark.replaceChildren();
      mark.hidden = !starred;
    }
  }

  function renderVocabulary(line, text, phrase, clip) {
    let button = line.firstElementChild;
    if (line.textContent !== text || !button) {
      const start = text.indexOf(phrase);
      button = document.createElement('button');
      button.type = 'button';
      button.className = 'pronunciation-word';
      button.textContent = phrase;
      button.addEventListener('click', () => play(clip));
      line.replaceChildren(text.slice(0, start), button, text.slice(start + phrase.length));
    }
    button.setAttribute('aria-label', `${t('Listen')}: ${phrase}`);
  }

  function renderDetail() {
    const room = currentDetail();
    detail.hidden = !room;
    if (!room) return;
    get('room-title').textContent = room.label;
    get('scene').src = room.art;
    const learning = mode === 'learn';
    if (learning) {
      renderVocabulary(modelLines[0], room.model[0], room.label, room.audio.name);
      renderVocabulary(modelLines[1], room.model[1], room.phrase, room.audio.phrase);
    }
    const starred = favorite === room;
    get('back-to-room').hidden = !learning;
    get('favorite').hidden = !learning;
    get('favorite').setAttribute('aria-pressed', String(starred));
    get('partner').hidden = !learning || !starred;
    get('partner-answer').textContent = `“This is my favorite place. ${room.model[0]}”`;
  }

  function renderQuiz() {
    detective.hidden = mode !== 'quiz';
    get('quiz-sticker').hidden = mode !== 'quiz' || !finished;
    quizViewToggle.hidden = mode === 'play';
    next.hidden = mode !== 'quiz' || (!solved && !finished);
    const action = mode === 'quiz' ? 'Learn' : 'Quiz';
    quizViewLabel.dataset.i18n = action;
    quizViewLabel.textContent = t(action);
    if (mode !== 'quiz') return;
    const room = currentQuestion();
    get('progress').textContent = `${questionIndex + 1} / ${round.length}`;
    get('clue').textContent = room.clue;
    get('feedback').textContent = t(feedback);
    next.textContent = t(finished ? 'New round' : questionIndex === round.length - 1 ? 'Finish round' : 'Next');
  }

  function svg(tag, attributes, label) {
    const element = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const [key, value] of Object.entries(attributes)) element.setAttribute(key, value);
    if (label) element.textContent = label;
    return element;
  }

  const routeIconPaths = {
    straight: 'M12 20V4 M6 10l6-6 6 6',
    'turn-left': 'M18 20v-5a6 6 0 0 0-6-6H4 M9 4 4 9l5 5',
    'turn-right': 'M6 20v-5a6 6 0 0 1 6-6h8 M15 4l5 5-5 5',
    'stairs-down': 'M3 9h5v5h5v5h8 M9 4l10 10 M14 14h5V9',
    'stairs-up': 'M3 19h5v-5h5V9h8 M4 14 14 4 M9 4h5v5',
    'destination-left': 'M5 5h7v14H5Z M9 12h.1 M21 12h-6 M18 9l-3 3 3 3',
    'destination-right': 'M12 5h7v14h-7Z M15 12h.1 M3 12h6 M6 9l3 3-3 3',
    'destination-ahead': 'M8 3h8v9H8Z M13 8h.1 M12 21v-6 M9 18l3-3 3 3'
  };

  function drawRoute() {
    if (mode !== 'play') return;
    const bounds = routeMap.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;
    const tile = id => roomButtons.get(id).button.getBoundingClientRect();
    const floors = [0, 1].map(floor => {
      const north = mapRows[floor * 2].map(tile);
      const south = tile(mapRows[floor * 2 + 1][0]);
      const middle = (north[1].right + north[2].left) / 2;
      const centerX = rect => (rect.left + rect.right) / 2;
      return {
        x: [centerX(north[0]), centerX(north[1]), middle, centerX(north[2]), centerX(north[3])],
        y: [
          document.querySelector(floor ? '.stairs-up' : '.stairs-down').getBoundingClientRect().bottom + 3,
          north[0].bottom, (north[0].bottom + south.top) / 2, south.top
        ]
      };
    });
    function point(node) {
      const floor = floors[node.floor];
      return [floor.x[node.x] - bounds.left, floor.y[node.y] - bounds.top];
    }
    const marks = [];
    for (const floor of [0, 1]) {
      const nodes = route.filter(node => node.floor === floor);
      if (nodes.length > 1) marks.push(svg('polyline', { points: nodes.map(node => point(node).join(',')).join(' '), class: 'route-line' }));
    }
    for (const node of routeNodes.values()) {
      const [cx, cy] = point(node);
      const slot = Object.keys(endpoints).find(key => endpoints[key]?.id === node.id);
      const active = route.includes(node);
      marks.push(svg('circle', { cx, cy, r: slot ? 8 : active ? 4 : 2.5, class: slot || active ? 'route-node route-node-active' : 'route-node' }));
      if (slot) marks.push(svg('text', { x: cx, y: cy, class: 'route-letter' }, slot));
    }
    routeMap.replaceChildren(...marks);
  }

  function renderRoute() {
    const playing = mode === 'play';
    get('route-controls').hidden = !playing;
    get('clear-route').hidden = !playing || !(endpoints.A || endpoints.B);
    get('explore-actions').hidden = playing && !(endpoints.A || endpoints.B);
    routeMap.toggleAttribute('hidden', !playing);
    get('route-listen').hidden = !playing;
    labelRouteAudio();
    if (!playing) return;
    for (const button of routeSlots) {
      const slot = button.dataset.slot;
      const room = endpoints[slot];
      const art = button.querySelector('.route-card-art');
      button.setAttribute('aria-pressed', String(activeSlot === slot));
      button.toggleAttribute('data-filled', Boolean(room));
      button.querySelector('.route-slot-role').classList.toggle('sr-only', Boolean(room));
      button.querySelector('.route-room').textContent = room?.label || '—';
      art.hidden = !room;
      if (room) art.setAttribute('src', room.art);
      else art.removeAttribute('src');
    }
    route = SchoolTourRoute.pathBetween(routeNodes, endpoints.A?.id, endpoints.B?.id);
    const directions = SchoolTourRoute.directions(route, endpoints.B?.label);
    const status = get('route-status');
    const list = get('route-directions');
    status.hidden = directions.length > 0;
    status.textContent = directions.length ? '' : t('Choose a slot, then tap a room on the map.');
    list.hidden = !directions.length;
    list.replaceChildren(...directions.map(({ icon, text }) => {
      const step = document.createElement('li');
      const content = document.createElement('span');
      content.className = 'route-step';
      const graphic = svg('svg', { class: 'route-step-icon', viewBox: '0 0 24 24', 'aria-hidden': 'true', focusable: 'false' });
      graphic.append(svg('path', { d: routeIconPaths[icon] }));
      const label = document.createElement('span');
      label.textContent = text;
      content.append(graphic, label);
      step.append(content);
      return step;
    }));
    labelRouteAudio();
    drawRoute();
  }

  function updateOrder() {
    const first = mode === 'quiz' ? side : map;
    if (heading.nextElementSibling !== first) heading.after(first);
  }

  function render() {
    targetSentence.setAttribute('aria-label', `${t('Listen')}: ${targetSentence.textContent}`);
    activity.dataset.mode = mode;
    playMode.checked = mode === 'play';
    const instruction = mode === 'play' ? 'Choose a slot, then tap a room on the map.' : mode === 'learn' ? 'Tap a place to explore.' : 'Find the place on the map.';
    get('map-instructions').dataset.i18n = instruction;
    get('map-instructions').textContent = t(instruction);
    updateOrder();
    renderMap();
    renderDetail();
    renderQuiz();
    renderRoute();
    get('clue').hidden = mode !== 'quiz' || finished;
    get('model').hidden = mode !== 'learn';
    for (const button of audioButtons) {
      const model = button.dataset.audio === 'model';
      const room = model ? selected : currentQuestion();
      button.hidden = (model ? mode !== 'learn' : mode !== 'quiz' || finished) || !room?.audio[button.dataset.audio];
    }
  }

  function choose(room) {
    if (mode === 'play') {
      stopAudio();
      const other = activeSlot === 'A' ? 'B' : 'A';
      if (endpoints[other] === room) {
        endpoints[other] = endpoints[activeSlot];
      }
      endpoints[activeSlot] = room;
      if (!endpoints[other]) activeSlot = other;
      renderMap();
      renderRoute();
      return;
    }
    if (mode === 'learn') {
      stopAudio();
      selected = room;
      render();
      if (stacked.matches) get('room-title').focus();
      return;
    }
    if (solved || finished) return;
    if (room === currentQuestion()) {
      stopAudio();
      solved = true;
      feedback = 'That’s right!';
      render();
      get('room-title').focus();
    } else {
      attempted.add(room);
      feedback = 'Try another place.';
      // Keep room focus for another guess while announcing repeated misses.
      get('feedback').textContent = '';
      render();
    }
  }

  function resetQuestion() {
    attempted.clear();
    solved = false;
    feedback = '';
  }

  function startRound() {
    const pool = [...rooms];
    for (let index = pool.length - 1; index > 0; index--) {
      const other = Math.floor(Math.random() * (index + 1));
      [pool[index], pool[other]] = [pool[other], pool[index]];
    }
    round = pool.slice(0, 8);
    questionIndex = 0;
    finished = false;
    resetQuestion();
  }

  playMode.addEventListener('change', () => {
    stopAudio();
    if (playMode.checked) {
      learnView = mode;
      mode = 'play';
      setListenCollapsed(false);
    } else {
      mode = learnView;
    }
    render();
    playMode.focus({ preventScroll: true });
  });
  for (const button of routeSlots) {
    button.addEventListener('click', () => {
      activeSlot = button.dataset.slot;
      renderRoute();
    });
  }
  get('clear-route').addEventListener('click', () => {
    stopAudio();
    endpoints.A = endpoints.B = null;
    activeSlot = 'A';
    renderMap();
    renderRoute();
    routeSlots[0].focus();
  });
  if (typeof ResizeObserver === 'function') new ResizeObserver(drawRoute).observe(campus);
  window.addEventListener('resize', drawRoute);

  quizViewToggle.addEventListener('click', () => {
    const restoreFocus = document.activeElement === quizViewToggle;
    stopAudio();
    mode = mode === 'learn' ? 'quiz' : 'learn';
    if (mode === 'quiz') setListenCollapsed(false);
    if (mode === 'quiz' && !round.length) startRound();
    render();
    if (restoreFocus) quizViewToggle.focus({ preventScroll: true });
  });

  next.addEventListener('click', () => {
    stopAudio();
    if (finished) startRound();
    else if (questionIndex === round.length - 1) {
      finished = true;
      feedback = 'Round complete!';
    } else {
      questionIndex++;
      resetQuestion();
    }
    render();
    get('detective-title').focus();
  });

  audioButtons.forEach(button => button.addEventListener('click', () => {
    const kind = button.dataset.audio;
    const room = kind === 'model' ? currentDetail() : currentQuestion();
    play(room?.audio[kind]);
  }));

  targetSentence.addEventListener('click', () => play(targetAudio));
  get('favorite').addEventListener('click', () => {
    favorite = favorite === selected ? null : selected;
    renderMap();
    renderDetail();
  });
  get('back-to-room').addEventListener('click', () => roomButtons.get(selected.id).button.focus());
  window.addEventListener('pagehide', stopAudio);
  document.addEventListener('activityhub:languagechange', render);
  mountMap();
  render();
})();

window.AppStartup?.ready();
