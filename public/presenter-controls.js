// Presentation remotes send keyboard events such as PageDown, PageUp and F5.
window.installPresenterControls = function ({ screen, button, panel, move }) {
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
  let tabNavigation = false;
  document.addEventListener('pointerdown', () => { tabNavigation = false; });
  document.addEventListener('keydown', event => {
    if (event.key === 'Tab') tabNavigation = true;
    if (event.defaultPrevented || panel.open || event.isComposing || event.altKey || event.ctrlKey ||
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
