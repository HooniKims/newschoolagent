(() => {
  const byId = id => document.getElementById(id);
  const lessons = window.EVENT_LESSONS;
  const loading = byId('loading');

  if (!Array.isArray(lessons) || !lessons.length) {
    loading.textContent = '강의 원고를 불러오지 못했습니다. 새로고침해 주세요.';
    return;
  }

  // Background plates stay mounted across the input and result clicks of a lesson.
  const scenes = [
    ['cover', 'foundation-cover', 'sun', 'cover'],
    ['flow', 'agent-studio', 'desk', 'signal'],
    ['split', 'foundation-cloud', 'window', 'pages'],
    ['review', 'unchecked-notice', 'desk', 'review'],
    ['split', 'reuse-kit', 'desk', 'pages'],
    ['paper', 'foundation-worksheet', 'sun', 'review'],
    ['paper', 'reuse-kit', 'desk', 'pages'],
    ['paper', 'approval-tray', 'sun', 'pages'],
    ['chat', 'new-colleague', 'window', 'signal'],
    ['chat', 'cardnews/photo-library', 'window', 'signal'],
    ['poster', 'cardnews/photo-gate', 'garden', 'garden'],
    ['paper', 'agent-studio', 'desk', 'pages'],
    ['review', 'meme-date-conflict', 'window', 'review'],
    ['flow', 'approval-tray', 'sun', 'signal'],
    ['break', 'cardnews/photo-library', 'sun', 'garden'],
    ['practice', 'new-colleague', 'desk', 'pages'],
    ['chat', 'cardnews/photo-reading', 'sun', 'review'],
    ['paper', 'reuse-kit', 'desk', 'pages'],
    ['review', 'unchecked-notice', 'window', 'review'],
    ['flow', 'cardnews/photo-gate', 'garden', 'garden']
  ];
  // Illustrations and movements from the classroom deck, paired with each task.
  const deskActions = [
    null,
    ['open', 'folder', 'clipboard'],
    ['search', 'folder', 'lens'],
    ['check', 'clipboard', 'stamp'],
    ['file', 'folder', 'handouts'],
    ['inspect', 'handouts', 'lens'],
    ['draft', 'clipboard', 'handouts'],
    ['flip', 'handouts', 'clipboard'],
    ['exchange', 'folder', 'handouts'],
    ['write', 'clipboard', 'handouts'],
    ['flip', 'clipboard', 'handouts'],
    ['bind', 'folder', 'clipboard'],
    ['compare', 'clipboard', 'lens'],
    ['approve', 'handouts', 'stamp'],
    ['rest', 'clock'],
    ['open', 'folder', 'handouts'],
    ['inspect', 'clipboard', 'lens'],
    ['file', 'folder', 'clipboard'],
    ['compare', 'handouts', 'lens'],
    ['exchange', 'folder', 'clipboard']
  ];
  const examples = {
    7: ['./workbook.html#examples', '행사 계획서 예시 보기'],
    8: ['./workbook.html#examples', '가정통신문 예시 보기'],
    9: ['./workbook.html#examples', '교직원 메신저 예시 보기'],
    10: ['./workbook.html#examples', '학부모 메시지 예시 보기'],
    11: ['./examples/poster.html', '행사 포스터 예시 보기'],
    13: ['./examples/poster-revised.html', '장소를 바꾼 포스터 보기'],
  };
  const stage = byId('stage');
  const slide = byId('slide');
  const motion = byId('motion');
  const art = byId('art');
  const panel = byId('panel');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const pad = value => String(value).padStart(2, '0');
  let page = -1;
  let beat = 0;
  let phase = 0;
  let panelMode;

  function element(tag, content, className) {
    const node = document.createElement(tag);
    node.textContent = content;
    if (className) node.className = className;
    return node;
  }

  function stepCount(index) {
    return Math.max(1, lessons[index].steps.length);
  }

  function renderSlide() {
    const lesson = lessons[page];
    const [layout, asset, light, motif] = scenes[page];
    const previous = art.lastElementChild;
    const layer = document.createElement('div');
    layer.className = 'landscape';
    layer.dataset.light = light;
    layer.dataset.motif = motif;
    layer.style.setProperty('--pan', page % 2 ? '2.8%' : '-2.8%');
    layer.style.setProperty('--period', (17 + page % 5) + 's');
    const picture = document.createElement('div');
    picture.className = 'landscape-picture';
    const image = new Image();
    image.src = '/art/' + asset + '.webp';
    image.alt = '';
    picture.append(image);
    layer.append(picture);
    const rays = document.createElement('div');
    rays.className = 'window-light';
    layer.append(rays);
    if (page > 0) {
      const props = element('div', '', 'ambient-props');
      for (let i = 0; i < 3; i++) props.append(document.createElement('i'));
      layer.append(props);
      const [action, ...objects] = deskActions[page];
      const desk = element('div', '', 'applied-ambient-motion event-desk');
      desk.dataset.action = action;
      const group = element('div', '', 'applied-still-life');
      objects.forEach((name, index) => {
        const prop = new Image();
        prop.alt = '';
        prop.src = '/art/classroom/' + name + '.webp';
        prop.className = 'applied-prop ' + (index ? 'applied-second' : 'applied-main');
        group.append(prop);
      });
      if (action === 'rest') group.append(element('i', '', 'applied-tick'));
      if (action === 'write') group.append(element('i', '', 'applied-pencil'));
      desk.append(group);
      layer.append(desk);
    }
    art.replaceChildren(...(previous && !reducedMotion.matches ? [previous, layer] : [layer]));
    if (previous && !reducedMotion.matches) {
      const fade = layer.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 850, easing: 'ease-in-out' });
      fade.finished.then(() => previous.remove()).catch(() => {});
    }
    updateCover();

    slide.dataset.layout = layout;
    motion.dataset.entrance = ({
      paper: 'fold', poster: 'iris', review: 'focus', flow: 'slide'
    })[layout] || 'lift';
    byId('section').textContent = lesson.section;
    byId('title').textContent = lesson.title;
    byId('lead').textContent = lesson.lead;
    slide.scrollTop = 0;
  }

  function updateExampleLink() {
    const example = byId('example');
    let link = examples[page + 1];
    if ((page === 10 && beat >= 3) || (page === 18 && beat === 0)) {
      link = ['./examples/presentation.html', '총회 발표 슬라이드 열기'];
    } else if (page === 19 && beat >= 1) {
      link = ['./examples/second-semester.html', '2학기 총회 발표 슬라이드 열기'];
    } else if (page === 18 && beat === 2) {
      link = ['./examples/presentation-revised.html', '장소를 고친 발표 슬라이드 열기'];
    }
    const [href, label] = link || [];
    example.hidden = !href;
    if (href) {
      example.href = href;
      example.textContent = label;
    }
  }

  function updateCover() {
    const video = art.lastElementChild?.querySelector('video');
    if (page !== 0 || reducedMotion.matches) {
      video?.remove();
      return;
    }
    if (video) return;

    const loop = document.createElement('video');
    loop.muted = true;
    loop.defaultMuted = true;
    loop.loop = true;
    loop.playsInline = true;
    loop.src = '/art/foundation-cover-loop.mp4';
    art.lastElementChild.querySelector('.landscape-picture').append(loop);
    loop.play().catch(() => loop.remove());
  }

  function move(index, part = 0, writeHash = true, requestedPhase = -1) {
    const target = Math.min(lessons.length - 1, Math.max(0, index));
    const changedPage = page !== target;
    page = target;
    beat = Math.min(stepCount(page) - 1, Math.max(0, part));

    const step = lessons[page].steps[beat];
    const turns = step.turns || [];
    const wasOpening = stage.classList.contains('scene-opening');
    phase = Math.max(beat === 0 ? -1 : 0, Math.min(requestedPhase, turns.length));
    const opening = phase === -1;
    stage.classList.toggle('scene-opening', opening);
    stage.classList.toggle('robot-opening', opening && page === 0);
    updateExampleLink();
    if (changedPage) {
      renderSlide();
    }
    if (!opening && (wasOpening || changedPage) && !reducedMotion.matches) {
      const entrances = {
        fold: { transform: 'perspective(1100px) rotateY(-11deg)', transformOrigin: 'left' },
        iris: { clipPath: 'circle(8% at 65% 54%)' },
        focus: { transform: 'scale(1.07)' },
        slide: { transform: 'translateX(4%)' },
        lift: { transform: 'translateY(3%)' }
      };
      motion.animate([
        { opacity: 0, ...entrances[motion.dataset.entrance] },
        { opacity: 1, transform: 'none', clipPath: 'circle(145% at 65% 54%)' }
      ], { duration: 520, easing: 'cubic-bezier(.22,.78,.25,1)' });
      byId('title').animate([
        { opacity: 0, transform: 'translateY(.2em)' },
        { opacity: 1, transform: 'translateY(0)' }
      ], { duration: 380, easing: 'ease-out' });
    }
    const turn = turns[phase];
    byId('action').textContent = turn ? step.label + ' · 입력' : step.label;
    byId('caption').textContent = turn ? turn.request : step.text;
    playScene();
    byId('position').textContent = pad(page + 1) + ' / ' + pad(lessons.length) +
      ' · ' + (beat + 1) + '/' + stepCount(page) +
      (turn ? ' · 입력 ' + (phase + 1) + '/' + turns.length : '');
    byId('previous').disabled = opening && page === 0;
    byId('next').disabled = page === lessons.length - 1 && beat === stepCount(page) - 1 && !turn;
    byId('next').textContent = turn ? (phase + 1 < turns.length ? '다음 입력 →' : '결과 보기 →') : '→';

    if (panel.open) renderPanel(panelMode);
    if (opening) byId('next').textContent = '다음 →';
    const hash = '#' + (page + 1) + (opening ? '' : turns.length ? '.' + (beat + 1) +
      (turn ? '.p' + (phase + 1) : '.result') : '.' + (beat + 1));
    if (writeHash && location.hash !== hash) history.pushState(null, '', hash);
  }

  function playScene() {
    window.stopEventPrompt();
    if (phase === -1) {
      motion.replaceChildren();
      return;
    }
    const turn = lessons[page].steps[beat].turns?.[phase];
    if (turn) window.eventPromptMotion(motion, page + 1, beat, turn);
    else motion.innerHTML = window.EVENT_MOTION[page + 1](beat);
  }

  function fromHash() {
    const match = /^#(\d+)(?:\.(\d+)(?:\.(?:p(\d+)|(result)))?)?$/.exec(location.hash);
    const position = match?.[4] ? Infinity : match?.[3] ? Number(match[3]) - 1 : match?.[2] ? 0 : -1;
    move(Number(match?.[1] || 1) - 1, Number(match?.[2] || 1) - 1, false, position);
  }

  function advance(direction) {
    const count = lessons[page].steps[beat].turns?.length || 0;
    if (direction > 0) {
      if (phase < count) move(page, beat, true, phase + 1);
      else if (beat + 1 < stepCount(page)) move(page, beat + 1);
      else if (page + 1 < lessons.length) move(page + 1);
    } else if (phase > 0 || (beat === 0 && phase === 0)) move(page, beat, true, phase - 1);
    else if (beat > 0) move(page, beat - 1, true, Infinity);
    else if (page > 0) move(page - 1, stepCount(page - 1) - 1, true, Infinity);
  }

  function renderPanel(mode) {
    const lesson = lessons[page];
    const content = byId('panel-content');
    content.replaceChildren();

    if (mode === 'list') {
      byId('panel-title').textContent = '장 목록';
      const list = element('ol', '', 'lesson-list');
      let section;
      lessons.forEach((entry, index) => {
        const item = element('li', '');
        if (entry.section !== section) {
          section = entry.section;
          item.append(element('p', section, 'list-section'));
        }
        const link = element('a', pad(index + 1) + '  ' + entry.title);
        link.href = '#' + (index + 1);
        if (index === page) link.setAttribute('aria-current', 'page');
        link.addEventListener('click', event => {
          if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
          event.preventDefault();
          panel.close();
          move(index);
        });
        item.append(link);
        list.append(item);
      });
      content.append(list);
      return;
    }

    byId('panel-title').textContent = (mode === 'note' ? '강사 노트' : '입력할 말과 확인할 것') +
      ' · ' + (page + 1) + '장';
    content.append(element('h3', lesson.title));
    const fields = mode === 'note'
      ? [['', lesson.note]]
      : [...lesson.steps.flatMap(step => (step.turns || []).map(turn => [step.label, turn.request])), ['확인할 것', lesson.check]];
    for (const [label, value] of fields) {
      if (!value) continue;
      if (label) content.append(element('h4', label));
      content.append(element('p', value));
    }
  }

  function togglePanel(mode) {
    if (panel.open && mode === panelMode) {
      panel.close();
      return;
    }
    panelMode = mode;
    renderPanel(mode);
    if (!panel.open) panel.showModal();
  }

  async function toggleFullscreen() {
    if (stage.classList.contains('fullscreen')) {
      stage.classList.remove('fullscreen');
      return;
    }
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else if (document.webkitFullscreenElement) document.webkitExitFullscreen();
      else if (stage.requestFullscreen) await stage.requestFullscreen();
      else if (stage.webkitRequestFullscreen) stage.webkitRequestFullscreen();
      else stage.classList.add('fullscreen');
    } catch {
      stage.classList.add('fullscreen');
    }
  }

  byId('replay').addEventListener('click', playScene);
  byId('previous').addEventListener('click', () => advance(-1));
  byId('next').addEventListener('click', () => advance(1));
  byId('open-list').addEventListener('click', () => togglePanel('list'));
  byId('open-notes').addEventListener('click', () => togglePanel('note'));
  byId('open-material').addEventListener('click', () => togglePanel('material'));
  byId('fullscreen').addEventListener('click', toggleFullscreen);

  slide.addEventListener('click', event => {
    if (phase !== -1 && !event.target.closest('a') && !getSelection()?.toString()) advance(1);
  });
  document.addEventListener('keydown', event => {
    if (event.isComposing || event.altKey || event.ctrlKey || event.metaKey ||
      event.target.closest('input, textarea, select, [contenteditable]')) return;

    const key = event.code;
    const modes = { KeyO: 'list', KeyN: 'note' };
    if (modes[key]) {
      if (!event.repeat) togglePanel(modes[key]);
      event.preventDefault();
      return;
    }
    if (panel.open || event.repeat) return;

    if (key === 'Escape') stage.classList.remove('fullscreen');
    else if (key === 'KeyR') playScene();
    else if (key === 'KeyF') {
      if (!event.repeat) toggleFullscreen();
    } else if (key === 'Home') move(0);
    else if (key === 'End') move(lessons.length - 1);
    else if (['ArrowLeft', 'ArrowUp', 'PageUp'].includes(key)) advance(-1);
    else if (['ArrowRight', 'ArrowDown', 'PageDown'].includes(key) ||
      (key === 'Space' && !event.target.closest('button, a'))) advance(1);
    else return;
    event.preventDefault();
  });

  reducedMotion.addEventListener('change', () => {
    if (reducedMotion.matches) {
      for (const layer of [...art.children].slice(0, -1)) layer.remove();
      art.lastElementChild?.getAnimations().forEach(animation => animation.finish());
      for (const element of [motion, byId('title')]) {
        element.getAnimations().forEach(animation => animation.cancel());
      }
    }
    updateCover();
    playScene();
  });
  window.addEventListener('hashchange', fromHash);
  loading.hidden = true;
  byId('controls').hidden = false;
  // Reopening a presentation starts at the artwork even with yesterday's input URL.
  const entryPage = Number(/^#(\d+)/.exec(location.hash)?.[1] || 1);
  move(entryPage - 1, 0, false);
  history.replaceState(null, '', '#' + (page + 1));
})();
