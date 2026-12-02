(() => {
  'use strict';

  const HOST_LS_KEY = 'nsa:live:host';
  const TAB_ROLE_KEY = 'nsa:live:role';
  const TAB_VIEW_KEY = 'nsa:live:view';
  const HOST_TTL_MS = 20 * 60 * 60 * 1000;
  const CODE_RE = /^\d{4}$/;
  const HASH_RE = /^#[1-9]\d*(?:\.[1-9]\d*(?:\.(?:p[1-9]\d*|result))?)?$/;
  const POLL_INTERVAL_MS = 3000;

  const dom = {
    openBtn: document.getElementById('live-open'),
    openLabel: document.querySelector('#live-open .live-open-label'),
    toast: document.getElementById('live-toast'),
    toastText: document.getElementById('live-toast-text'),
    toastSoloBtn: document.getElementById('live-toast-solo'),
    dialog: document.getElementById('live-dialog'),
    title: document.getElementById('live-title'),
    closeBtn: document.getElementById('live-close'),
    alert: document.getElementById('live-alert'),
    idlePanel: document.getElementById('live-idle-panel'),
    tabViewer: document.getElementById('live-tab-viewer'),
    tabHost: document.getElementById('live-tab-host'),
    joinForm: document.getElementById('live-join-form'),
    codeInput: document.getElementById('live-code-input'),
    joinSubmit: document.getElementById('live-join-submit'),
    hostForm: document.getElementById('live-host-form'),
    passwordInput: document.getElementById('live-password-input'),
    hostSubmit: document.getElementById('live-host-submit'),
    hostPanel: document.getElementById('live-host-panel'),
    hostCode: document.getElementById('live-host-code'),
    copyCodeBtn: document.getElementById('live-copy-code'),
    shareUrl: document.getElementById('live-share-url'),
    copyLinkBtn: document.getElementById('live-copy-link'),
    hostStatus: document.getElementById('live-host-status'),
    hostReconnectBtn: document.getElementById('live-host-reconnect'),
    hostEndBtn: document.getElementById('live-host-end'),
    hostCloseBtn: document.getElementById('live-host-close'),
    viewerPanel: document.getElementById('live-viewer-panel'),
    viewerCode: document.getElementById('live-viewer-code'),
    viewerStatus: document.getElementById('live-viewer-status'),
    followBtn: document.getElementById('live-follow-btn'),
    soloBtn: document.getElementById('live-solo-btn'),
    viewerReconnectBtn: document.getElementById('live-viewer-reconnect'),
    viewerLeaveBtn: document.getElementById('live-viewer-leave'),
    viewerCloseBtn: document.getElementById('live-viewer-close')
  };

  if (!dom.openBtn || !dom.dialog) return;

  const state = {
    role: 'idle', // 'idle' | 'host' | 'viewer'
    tab: 'viewer', // 'viewer' | 'host' (idle tab selection)
    code: '',
    hostKey: '',
    following: true,
    ended: false,
    connected: false,
    connecting: false,
    ending: false,
    lastHostHash: '',
    ws: null,
    wsSeq: 0,
    hostReady: false,
    pendingHostHash: '',
    viewerRevision: 0,
    everOpened: false,
    intentionalClose: false,
    reconnectTimer: 0,
    reconnectAttempt: 0,
    pollTimer: 0,
    toastTimer: 0
  };

  function validHash(hash) {
    return typeof hash === 'string' && HASH_RE.test(hash);
  }

  function currentHash() {
    const deckHash = window.deckLive?.hash?.();
    if (validHash(deckHash)) return deckHash;
    if (validHash(location.hash)) return location.hash;
    return '#1';
  }

  function readStorage(storage, key) {
    try {
      const raw = storage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function writeStorage(storage, key, value) {
    try {
      storage.setItem(key, JSON.stringify(value));
    } catch {}
  }

  function removeStorage(storage, key) {
    try {
      storage.removeItem(key);
    } catch {}
  }

  function readSavedHost() {
    const data = readStorage(localStorage, HOST_LS_KEY);
    if (!data || !CODE_RE.test(String(data.code || '')) || typeof data.hostKey !== 'string' || !data.hostKey) {
      return null;
    }
    if (typeof data.at !== 'number' || Date.now() - data.at > HOST_TTL_MS) {
      removeStorage(localStorage, HOST_LS_KEY);
      return null;
    }
    return data;
  }

  function saveHostCreds(code, hostKey) {
    writeStorage(localStorage, HOST_LS_KEY, { code, hostKey, at: Date.now() });
    writeStorage(sessionStorage, TAB_ROLE_KEY, 'host');
    removeStorage(sessionStorage, TAB_VIEW_KEY);
  }

  function clearHostCreds() {
    removeStorage(localStorage, HOST_LS_KEY);
    if (readStorage(sessionStorage, TAB_ROLE_KEY) === 'host') {
      removeStorage(sessionStorage, TAB_ROLE_KEY);
    }
  }

  function saveViewerState(code, following) {
    writeStorage(sessionStorage, TAB_ROLE_KEY, 'viewer');
    writeStorage(sessionStorage, TAB_VIEW_KEY, { code, following: Boolean(following) });
  }

  function clearViewerState() {
    removeStorage(sessionStorage, TAB_VIEW_KEY);
    if (readStorage(sessionStorage, TAB_ROLE_KEY) === 'viewer') {
      removeStorage(sessionStorage, TAB_ROLE_KEY);
    }
  }

  function stripCodeFromUrl() {
    try {
      const url = new URL(location.href);
      if (!url.searchParams.has('code')) return;
      url.searchParams.delete('code');
      const nextHash = validHash(url.hash) ? url.hash : currentHash();
      const query = url.searchParams.toString();
      const target = `${url.pathname}${query ? `?${query}` : ''}${nextHash}`;
      history.replaceState(null, '', target);
    } catch {}
  }

  function buildShareUrl(code) {
    const url = new URL(location.href);
    url.search = '';
    url.hash = '';
    url.searchParams.set('code', code);
    return url.toString();
  }

  function showAlert(message, tone = 'error') {
    if (!dom.alert) return;
    if (!message) {
      dom.alert.hidden = true;
      dom.alert.textContent = '';
      dom.alert.removeAttribute('data-tone');
      return;
    }
    dom.alert.hidden = false;
    dom.alert.dataset.tone = tone;
    dom.alert.textContent = message;
  }

  function showToast(message, showSoloAction = false, duration = 2600) {
    if (!dom.toast || !dom.toastText || !dom.toastSoloBtn) return;
    clearTimeout(state.toastTimer);
    dom.toastText.textContent = message;
    dom.toastSoloBtn.hidden = !showSoloAction;
    dom.toast.hidden = false;
    if (duration > 0) {
      state.toastTimer = setTimeout(() => {
        dom.toast.hidden = true;
      }, duration);
    }
  }

  function hideToast() {
    clearTimeout(state.toastTimer);
    if (dom.toast) dom.toast.hidden = true;
  }

  function setIdleTab(tab) {
    state.tab = tab === 'host' ? 'host' : 'viewer';
    const isHostTab = state.tab === 'host';
    if (dom.tabViewer) {
      dom.tabViewer.setAttribute('aria-selected', String(!isHostTab));
    }
    if (dom.tabHost) {
      dom.tabHost.setAttribute('aria-selected', String(isHostTab));
    }
    if (dom.joinForm) dom.joinForm.hidden = isHostTab;
    if (dom.hostForm) dom.hostForm.hidden = !isHostTab;
  }

  function statusText() {
    if (state.ended) return '수업이 종료되었습니다.';
    if (state.connected) return '서버와 연결됨';
    if (state.connecting) return '서버에 연결하는 중…';
    if (state.reconnectTimer) return '연결이 끊어져 다시 연결하는 중…';
    return '연결되지 않음';
  }

  function render() {
    const { role, code, following, ended, connected } = state;

    // Trigger button appearance & label
    let badgeState = 'idle';
    let label = '실시간 수업';
    if (role === 'host') {
      badgeState = connected ? 'hosting' : 'reconnecting';
      label = connected ? `수업 · ${code}` : `재연결 · ${code}`;
    } else if (role === 'viewer') {
      if (ended) {
        badgeState = 'idle';
        label = '실시간 수업';
      } else if (!connected) {
        badgeState = 'reconnecting';
        label = following ? `따라가기 · ${code}` : `혼자 보기 · ${code}`;
      } else {
        badgeState = following ? 'following' : 'solo';
        label = following ? `따라가기 · ${code}` : `혼자 보기 · ${code}`;
      }
    }
    dom.openBtn.dataset.state = badgeState;
    if (dom.openLabel) dom.openLabel.textContent = label;

    // Panels inside dialog
    if (dom.idlePanel) dom.idlePanel.hidden = role !== 'idle';
    if (dom.hostPanel) dom.hostPanel.hidden = role !== 'host';
    if (dom.viewerPanel) dom.viewerPanel.hidden = role !== 'viewer';

    if (dom.title) {
      if (role === 'host') dom.title.textContent = '실시간 수업 진행 중';
      else if (role === 'viewer') dom.title.textContent = '실시간 수업 참여 중';
      else dom.title.textContent = '실시간 수업';
    }

    if (role === 'idle') {
      setIdleTab(state.tab);
    } else if (role === 'host') {
      if (dom.hostCode) dom.hostCode.textContent = code;
      if (dom.shareUrl) dom.shareUrl.textContent = buildShareUrl(code);
      if (dom.hostStatus) dom.hostStatus.textContent = statusText();
      if (dom.hostEndBtn) dom.hostEndBtn.disabled = state.ending;
    } else if (role === 'viewer') {
      if (dom.viewerCode) dom.viewerCode.textContent = code;
      if (dom.viewerStatus) {
        const modeLabel = following ? '강사 화면 따라가는 중' : '혼자 넘겨 보는 중';
        dom.viewerStatus.textContent = `${modeLabel} · ${statusText()}`;
      }
      if (dom.followBtn) dom.followBtn.setAttribute('aria-pressed', String(following));
      if (dom.soloBtn) dom.soloBtn.setAttribute('aria-pressed', String(!following));
    }
  }

  function openDialog(preferredTab) {
    if (state.role === 'idle' && preferredTab) {
      setIdleTab(preferredTab);
    }
    render();
    if (!dom.dialog.open) {
      dom.dialog.showModal();
    }
    if (state.role === 'idle') {
      const target = state.tab === 'host' ? dom.passwordInput : dom.codeInput;
      target?.focus();
    } else {
      dom.closeBtn?.focus();
    }
  }

  function closeDialog() {
    if (dom.dialog.open) {
      dom.dialog.close();
    }
  }

  function stopTimers() {
    clearTimeout(state.reconnectTimer);
    state.reconnectTimer = 0;
    clearInterval(state.pollTimer);
    state.pollTimer = 0;
  }

  function disconnectSocket() {
    state.wsSeq++;
    stopTimers();
    state.intentionalClose = true;
    const ws = state.ws;
    state.ws = null;
    state.connected = false;
    state.connecting = false;
    if (ws) {
      try {
        ws.close(1000, 'client close');
      } catch {}
    }
  }

  async function apiJson(path, options) {
    const res = await fetch(path, options);
    let data = null;
    try {
      data = await res.json();
    } catch {}
    return { ok: res.ok, status: res.status, data };
  }

  function applyRemoteHash(hash) {
    if (!validHash(hash)) return;
    state.lastHostHash = hash;
    if (state.role === 'viewer' && state.following && !state.ended) {
      window.deckLive?.apply?.(hash);
    }
  }

  async function syncViewerState(code) {
    const revision = state.viewerRevision;
    const sequence = state.wsSeq;
    try {
      const { ok, status, data } = await apiJson(`/api/live/${encodeURIComponent(code)}/state`);
      if (state.role !== 'viewer' || state.code !== code || state.ended ||
          revision !== state.viewerRevision || sequence !== state.wsSeq) return;
      if (!ok) {
        if (status === 404) await verifyRoomAliveOrEnd();
        return;
      }
      if (data && validHash(data.hash)) {
        applyRemoteHash(data.hash);
      }
    } catch {}
  }

  function startViewerPolling() {
    if (state.pollTimer || state.role !== 'viewer' || !state.code || state.ended) return;
    state.pollTimer = setInterval(() => {
      if (state.connected || state.role !== 'viewer' || state.ended) return;
      syncViewerState(state.code);
    }, POLL_INTERVAL_MS);
  }

  function finishEnded(byHostAction = false) {
    const prevRole = state.role;
    disconnectSocket();
    state.ended = true;
    state.following = false;
    state.ending = false;
    state.role = 'idle';
    state.code = '';
    state.hostKey = '';
    state.lastHostHash = '';
    hideToast();

    if (prevRole === 'host' || byHostAction) {
      clearHostCreds();
    }
    if (prevRole === 'viewer') {
      clearViewerState();
      stripCodeFromUrl();
    }

    const msg = byHostAction
      ? '수업을 종료했습니다.'
      : '강사가 수업을 종료했습니다. 이제 혼자 볼 수 있습니다.';
    showAlert(msg, 'info');
    if (!dom.dialog.open) {
      showToast(msg, false, 4000);
    }
    render();
  }

  async function verifyRoomAliveOrEnd() {
    if (!state.code || state.ended || state.role === 'idle') return false;
    try {
      const { ok, status, data } = await apiJson(`/api/class/${encodeURIComponent(state.code)}`);
      if (status === 404) {
        const wasHost = state.role === 'host';
        disconnectSocket();
        if (wasHost) clearHostCreds();
        else {
          clearViewerState();
          stripCodeFromUrl();
        }
        state.role = 'idle';
        state.code = '';
        state.hostKey = '';
        state.following = false;
        showAlert('수업이 이미 끝났거나 코드를 찾을 수 없습니다.', 'error');
        render();
        return false;
      }
      return true;
    } catch {
      return true;
    }
  }

  function scheduleReconnect() {
    if (state.intentionalClose || state.ended || state.role === 'idle' || !state.code) return;
    if (state.reconnectTimer) return;
    const delay = Math.round(1000 * Math.min(8, Math.pow(1.5, state.reconnectAttempt)));
    state.reconnectAttempt += 1;
    state.reconnectTimer = setTimeout(async () => {
      state.reconnectTimer = 0;
      if (state.intentionalClose || state.ended || state.role === 'idle') return;
      const alive = await verifyRoomAliveOrEnd();
      if (!alive) return;
      connectSocket();
    }, delay);
    render();
  }

  function connectSocket() {
    if (!state.code || (state.role !== 'host' && state.role !== 'viewer') || state.ended) return;

    clearTimeout(state.reconnectTimer);
    state.reconnectTimer = 0;

    if (state.ws) {
      state.intentionalClose = true;
      try {
        state.ws.close(1000, 'reconnect');
      } catch {}
      state.ws = null;
    }

    const seq = ++state.wsSeq;
    state.hostReady = false;
    state.intentionalClose = false;
    state.connecting = true;
    state.connected = false;
    render();

    const proto = location.protocol === 'https:' ? 'wss:' : 'ws:';
    const params = new URLSearchParams({ role: state.role });
    if (state.role === 'host') {
      params.set('key', state.hostKey);
    }
    const wsUrl = `${proto}//${location.host}/api/live/${encodeURIComponent(state.code)}?${params.toString()}`;

    let ws;
    try {
      ws = new WebSocket(wsUrl);
    } catch {
      state.connecting = false;
      if (state.role === 'viewer') startViewerPolling();
      showAlert('실시간 연결을 열지 못했습니다. 잠시 후 다시 시도해 주세요.', 'error');
      scheduleReconnect();
      return;
    }
    state.ws = ws;

    ws.addEventListener('open', () => {
      if (seq !== state.wsSeq) return;
      state.connecting = false;
      state.connected = true;
      state.everOpened = true;
      state.reconnectAttempt = 0;
      clearInterval(state.pollTimer);
      state.pollTimer = 0;

      render();
    });

    ws.addEventListener('message', event => {
      if (seq !== state.wsSeq) return;
      let msg;
      try {
        msg = JSON.parse(event.data);
      } catch {
        return;
      }
      if (!msg || typeof msg !== 'object') return;
      if (msg.type === 'state' && typeof msg.hash === 'string') {
        if (!validHash(msg.hash)) return;
        if (state.role === 'host') {
          state.hostReady = true;
          if (state.pendingHostHash) {
            ws.send(JSON.stringify({type:'state', hash:state.pendingHostHash}));
            state.pendingHostHash = '';
          } else {
            window.deckLive.apply(msg.hash);
          }
        } else {
          state.viewerRevision++;
          applyRemoteHash(msg.hash);
        }
      } else if (msg.type === 'ended') {
        finishEnded(state.ending);
      }
    });

    ws.addEventListener('close', async () => {
      if (seq !== state.wsSeq) return;
      state.ws = null;
      state.connecting = false;
      state.connected = false;

      if (state.ending) {
        finishEnded(true);
        return;
      }
      if (state.intentionalClose || state.ended || state.role === 'idle') {
        render();
        return;
      }

      if (state.role === 'host' && !state.everOpened && state.reconnectAttempt >= 1) {
        const alive = await verifyRoomAliveOrEnd();
        if (!alive) return;
        showAlert('강사 인증이 만료되었거나 연결에 실패했습니다. 새 수업을 열거나 재접속해 주세요.', 'error');
        render();
        return;
      }

      if (state.role === 'viewer') {
        startViewerPolling();
      }
      scheduleReconnect();
    });

    ws.addEventListener('error', () => {
      if (seq !== state.wsSeq) return;
      if (!state.connected) {
        showAlert('서버와 연결하는 중 문제가 생겼습니다. 다시 연결해 볼 수 있습니다.', 'error');
      }
    });
  }

  async function startHostSession(password) {
    if (!password) {
      showAlert('비밀번호를 입력해 주세요.', 'error');
      dom.passwordInput?.focus();
      return;
    }
    showAlert('');
    if (dom.hostSubmit) dom.hostSubmit.disabled = true;
    try {
      const { ok, status, data } = await apiJson('/api/class', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ password, hash: currentHash() })
      });
      if (!ok || !data?.code || !data?.hostKey) {
        const fallback = status === 403 ? '비밀번호가 맞지 않습니다.' : '수업을 열지 못했습니다. 잠시 후 다시 시도해 주세요.';
        showAlert(data?.message || fallback, 'error');
        if (status === 403) dom.passwordInput?.select();
        return;
      }
      disconnectSocket();
      state.role = 'host';
      state.pendingHostHash = '';
      state.code = data.code;
      state.hostKey = data.hostKey;
      state.ended = false;
      state.ending = false;
      state.everOpened = false;
      state.reconnectAttempt = 0;
      if (dom.passwordInput) dom.passwordInput.value = '';
      saveHostCreds(data.code, data.hostKey);
      render();
      connectSocket();
    } catch {
      showAlert('네트워크 오류로 수업을 열지 못했습니다. 연결을 확인해 주세요.', 'error');
    } finally {
      if (dom.hostSubmit) dom.hostSubmit.disabled = false;
    }
  }

  async function joinAsViewer(rawCode, following = true, { fromUrl = false, openOnError = true, fromSaved = false } = {}) {
    const code = String(rawCode || '').trim();
    if (!CODE_RE.test(code)) {
      const msg = '수업 코드는 4자리 숫자여야 합니다.';
      showAlert(msg, 'error');
      if (openOnError) openDialog('viewer');
      dom.codeInput?.focus();
      return false;
    }

    showAlert('');
    if (dom.joinSubmit) dom.joinSubmit.disabled = true;
    try {
      const { ok, status, data } = await apiJson(`/api/class/${encodeURIComponent(code)}`);
      if (!ok || !data?.ok) {
        const msg = status === 404
          ? '열려 있는 수업을 찾지 못했습니다. 수업 코드를 확인해 주세요.'
          : '수업 정보를 확인하지 못했습니다. 잠시 후 다시 시도해 주세요.';
        showAlert(msg, 'error');
        if (fromUrl || fromSaved) {
          clearViewerState();
          stripCodeFromUrl();
        }
        if (openOnError) {
          if (dom.codeInput) dom.codeInput.value = code;
          openDialog('viewer');
        }
        return false;
      }

      disconnectSocket();
      state.role = 'viewer';
      state.code = code;
      state.hostKey = '';
      state.following = Boolean(following);
      state.ended = false;
      state.ending = false;
      state.everOpened = false;
      state.reconnectAttempt = 0;
      state.lastHostHash = '';
      saveViewerState(code, state.following);
      render();
      connectSocket();
      if (state.following) {
        syncViewerState(code);
      }
      if (dom.dialog.open && !fromUrl) {
        closeDialog();
      }
      return true;
    } catch {
      showAlert('네트워크 오류로 수업에 참여하지 못했습니다.', 'error');
      if (openOnError) openDialog('viewer');
      return false;
    } finally {
      if (dom.joinSubmit) dom.joinSubmit.disabled = false;
    }
  }

  async function setFollowingMode(follow) {
    if (state.role !== 'viewer' || !state.code || state.ended) return;
    state.following = Boolean(follow);
    saveViewerState(state.code, state.following);
    hideToast();
    if (state.following) {
      if (validHash(state.lastHostHash)) {
        window.deckLive?.apply?.(state.lastHostHash);
      }
      await syncViewerState(state.code);
      if (!state.connected) {
        connectSocket();
      }
    }
    render();
  }

  async function manualReconnect() {
    if (state.role === 'idle' || !state.code) return;
    showAlert('');
    state.reconnectAttempt = 0;
    const alive = await verifyRoomAliveOrEnd();
    if (!alive) return;
    connectSocket();
    if (state.role === 'viewer' && state.following) {
      await syncViewerState(state.code);
    }
    showAlert('연결을 다시 시도했습니다.', 'info');
  }

  function endClass() {
    if (state.role !== 'host') return;
    if (!state.ws || state.ws.readyState !== WebSocket.OPEN) {
      showAlert('서버에 연결된 상태에서만 수업을 종료할 수 있습니다. 먼저 재접속을 눌러 주세요.', 'error');
      return;
    }
    showAlert('');
    state.ending = true;
    render();
    try {
      state.ws.send(JSON.stringify({ type: 'end' }));
    } catch {
      state.ending = false;
      showAlert('종료 요청을 보내지 못했습니다. 다시 시도해 주세요.', 'error');
      render();
    }
  }

  function leaveClass() {
    if (state.role !== 'viewer') return;
    disconnectSocket();
    state.role = 'idle';
    state.code = '';
    state.hostKey = '';
    state.following = true;
    state.ended = false;
    state.lastHostHash = '';
    clearViewerState();
    stripCodeFromUrl();
    hideToast();
    showAlert('수업에서 나왔습니다.', 'info');
    render();
  }

  async function copyText(text, button, doneText) {
    if (!text) return;
    const original = button.textContent;
    let copied = false;
    if (navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(text);
        copied = true;
      } catch {}
    }
    if (!copied) {
      try {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        dom.dialog.appendChild(ta);
        ta.select();
        copied = document.execCommand('copy');
        ta.remove();
      } catch {}
    }
    if (copied) {
      button.textContent = doneText;
      setTimeout(() => {
        if (button) button.textContent = original;
      }, 1600);
    } else {
      showAlert('클립보드에 복사하지 못했습니다. 직접 선택해 복사해 주세요.', 'error');
    }
  }

  function bindEvents() {
    dom.openBtn.addEventListener('click', () => {
      showAlert('');
      openDialog();
    });

    dom.closeBtn?.addEventListener('click', closeDialog);
    dom.hostCloseBtn?.addEventListener('click', closeDialog);
    dom.viewerCloseBtn?.addEventListener('click', closeDialog);

    dom.dialog.addEventListener('click', e => {
      if (e.target === dom.dialog) closeDialog();
    });

    dom.tabViewer?.addEventListener('click', () => {
      showAlert('');
      setIdleTab('viewer');
      dom.codeInput?.focus();
    });

    dom.tabHost?.addEventListener('click', () => {
      showAlert('');
      setIdleTab('host');
      dom.passwordInput?.focus();
    });

    dom.codeInput?.addEventListener('input', () => {
      dom.codeInput.value = dom.codeInput.value.replace(/\D+/g, '').slice(0, 4);
    });

    dom.joinForm?.addEventListener('submit', e => {
      e.preventDefault();
      joinAsViewer(dom.codeInput?.value || '', true);
    });

    dom.hostForm?.addEventListener('submit', e => {
      e.preventDefault();
      startHostSession(dom.passwordInput?.value || '');
    });

    dom.copyCodeBtn?.addEventListener('click', () => {
      copyText(state.code, dom.copyCodeBtn, '복사됨');
    });

    dom.copyLinkBtn?.addEventListener('click', () => {
      copyText(buildShareUrl(state.code), dom.copyLinkBtn, '복사됨');
    });

    dom.hostReconnectBtn?.addEventListener('click', manualReconnect);
    dom.hostEndBtn?.addEventListener('click', endClass);

    dom.followBtn?.addEventListener('click', () => setFollowingMode(true));
    dom.soloBtn?.addEventListener('click', () => setFollowingMode(false));
    dom.viewerReconnectBtn?.addEventListener('click', manualReconnect);
    dom.viewerLeaveBtn?.addEventListener('click', leaveClass);

    dom.toastSoloBtn?.addEventListener('click', () => setFollowingMode(false));

    // Sync host deck position changes
    window.addEventListener('deck:position', e => {
      const hash = e?.detail;
      if (!validHash(hash)) return;
      if (state.role !== 'host' || state.ended) return;
      state.pendingHostHash = hash;
      if (state.hostReady && state.ws?.readyState === WebSocket.OPEN) {
        try {
          state.ws.send(JSON.stringify({ type: 'state', hash }));
          state.pendingHostHash = '';
        } catch {}
      }
    });

    // Give subtle feedback when follower attempts manual slide change
    const navHintOnFollowLock = () => {
      if (!window.liveFollowing()) return;
      showToast('강사 화면을 따라가는 중입니다.', true, 2600);
    };

    document.getElementById('previous')?.addEventListener('click', navHintOnFollowLock);
    document.getElementById('next')?.addEventListener('click', navHintOnFollowLock);
    document.getElementById('stage')?.addEventListener('click', e => {
      if (!window.liveFollowing()) return;
      if (e.target instanceof Element && e.target.closest('button, a, input, textarea, select, dialog, #live-toast, .controls')) return;
      navHintOnFollowLock();
    });
    document.addEventListener('keydown', e => {
      if (!window.liveFollowing()) return;
      if (document.querySelector('dialog[open]')) return;
      if (e.target instanceof Element && e.target.closest('input, textarea, select')) return;
      if (['ArrowRight', 'ArrowLeft', ' ', 'Enter', 'PageDown', 'PageUp', 'Home', 'End'].includes(e.key)) {
        navHintOnFollowLock();
      }
    });
  }

  window.liveFollowing = () => (
    state.role === 'viewer' && Boolean(state.code) && state.following && !state.ended
  );

  async function init() {
    bindEvents();

    const params = new URLSearchParams(location.search);
    const hasCodeParam = params.has('code');
    const urlCode = (params.get('code') || '').trim();
    const wantsHost = params.has('host') && params.get('host') !== '0';
    const tabRole = readStorage(sessionStorage, TAB_ROLE_KEY);

    if (hasCodeParam) {
      await joinAsViewer(urlCode, true, { fromUrl: true, openOnError: true });
      return;
    }

    if (tabRole === 'viewer') {
      const savedView = readStorage(sessionStorage, TAB_VIEW_KEY);
      if (savedView && CODE_RE.test(String(savedView.code || ''))) {
        await joinAsViewer(savedView.code, savedView.following !== false, {
          fromUrl: false,
          openOnError: false,
          fromSaved: true
        });
        return;
      }
      clearViewerState();
    }

    if (wantsHost || tabRole === 'host') {
      const savedHost = readSavedHost();
      if (savedHost) {
        const { ok, data } = await apiJson(`/api/class/${encodeURIComponent(savedHost.code)}`).catch(() => ({ ok: false }));
        if (ok && data?.ok) {
          state.role = 'host';
          state.code = savedHost.code;
          state.hostKey = savedHost.hostKey;
          state.ended = false;
          saveHostCreds(savedHost.code, savedHost.hostKey);
          render();
          connectSocket();
          if (wantsHost && tabRole !== 'host') {
            openDialog('host');
          }
          return;
        }
        clearHostCreds();
      }
      render();
      if (wantsHost) {
        openDialog('host');
      }
      return;
    }

    render();
  }

  if (new URLSearchParams(location.search).get('view') !== 'public') init();
})();
