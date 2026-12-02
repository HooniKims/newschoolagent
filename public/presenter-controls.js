// Presentation remotes send keyboard events such as PageDown, PageUp and F5.
window.installPresenterControls = function ({ screen, surface, button, panel, move }) {
  const active = () => Boolean(document.fullscreenElement || document.webkitFullscreenElement ||
    screen.classList.contains('presenter-expanded'));
  function updateButton() {
    const label = active() ? '전체 화면 해제' : '전체 화면';
    button.setAttribute('aria-label', label);
    button.setAttribute('aria-pressed', String(active()));
    button.title = label + ' (Enter 또는 F, 해제 Esc)';
    if (button.firstChild?.nodeType === Node.TEXT_NODE && button.textContent.includes('전체 화면')) {
      button.firstChild.nodeValue = label + ' ';
    }
  }
  async function setScreen(expand) {
    if (expand === active()) return;
    if (expand) {
      try {
        const request = screen.requestFullscreen || screen.webkitRequestFullscreen;
        if (request) await request.call(screen);
        else screen.classList.add('presenter-expanded');
      } catch {
        screen.classList.add('presenter-expanded');
      }
    } else {
      screen.classList.remove('presenter-expanded');
      if (document.fullscreenElement) await document.exitFullscreen();
      else if (document.webkitFullscreenElement) document.webkitExitFullscreen();
    }
    updateButton();
  }
  button.addEventListener('click', () => setScreen(!active()));
  document.addEventListener('fullscreenchange', updateButton);
  document.addEventListener('webkitfullscreenchange', updateButton);
  updateButton();
  const rotate = document.getElementById('rotate-view');
  const root = document.documentElement;
  const mobilePortrait = matchMedia('(orientation:portrait) and (max-width:900px), (orientation:portrait) and (pointer:coarse)');
  function rotateView(on) {
    root.classList.toggle('presenter-rotated', on);
    rotate.setAttribute('aria-pressed', String(on));
    rotate.textContent = on ? '세로 보기' : '가로 보기';
  }
  rotate.addEventListener('click', () => rotateView(!root.classList.contains('presenter-rotated')));
  mobilePortrait.addEventListener('change', () => rotateView(false));

  const interactive = 'button,a,input,select,textarea,video[controls],audio[controls],dialog,[contenteditable="true"]';
  const onCanvas = target => !panel.open && !target.closest(interactive);
  let swiped = false;
  surface.addEventListener('pointerdown', () => { swiped = false; });
  surface.addEventListener('click', event => {
    if (swiped) return;
    if (event.button === 0 && onCanvas(event.target) && !window.getSelection()?.toString()) move(1);
  });
  surface.addEventListener('contextmenu', event => {
    if (!onCanvas(event.target) || event.pointerType === 'touch') return;
    event.preventDefault();
    move(-1);
  });

  let touchStart;
  surface.addEventListener('touchstart', event => {
    touchStart = event.touches.length === 1 && onCanvas(event.target) ? event.touches[0] : null;
  }, {passive:true});
  surface.addEventListener('touchcancel', () => { touchStart = null; });
  surface.addEventListener('touchend', event => {
    const start = touchStart;
    touchStart = null;
    if (!start || event.touches.length || !onCanvas(event.target)) return;
    const end = event.changedTouches[0];
    if (end.identifier !== start.identifier) return;
    const dx = end.clientX - start.clientX, dy = end.clientY - start.clientY;
    const rotated = root.classList.contains('presenter-rotated');
    const along = rotated ? dy : dx, across = rotated ? dx : dy;
    if (Math.abs(along) < 48 || Math.abs(along) < Math.abs(across) * 1.5) return;
    swiped = true;
    if (event.cancelable) event.preventDefault(); // Suppress the tap Chrome and Safari synthesize after a touch.
    move(along > 0 ? -1 : 1);
  }, {passive:false});

  let tabNavigation = false;
  document.addEventListener('pointerdown', () => { tabNavigation = false; });
  document.addEventListener('keydown', event => {
    if (event.key === 'Tab') tabNavigation = true;
    if (event.defaultPrevented || document.querySelector('dialog[open]') || event.isComposing || event.altKey || event.ctrlKey ||
        event.metaKey || event.target.closest?.('input,textarea,select,[contenteditable]:not([contenteditable="false"])')) return;
    const key = event.key === 'Unidentified' || !event.key ? event.code : event.key;
    const isEnter = ['Enter','NumpadEnter'].includes(key);
    const focused = event.target.closest?.('a[href],button');
    if (focused && ((isEnter && tabNavigation) || key === ' ' || key === 'Space')) return;
    let action;
    if (['ArrowRight','ArrowDown','PageDown',' ','Space'].includes(key)) action = () => move(1);
    else if (['ArrowLeft','ArrowUp','PageUp'].includes(key)) action = () => move(-1);
    else if (isEnter || event.code === 'KeyF' || key.toLowerCase() === 'f') action = () => setScreen(!active());
    else if (key === 'F5') action = () => setScreen(true);
    else if (key === 'Escape' && active()) action = () => setScreen(false);
    else return;
    event.preventDefault();
    if (!event.repeat) action();
  });
};
