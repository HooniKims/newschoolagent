// The completed conversation stays on screen until the presenter advances.
(() => {
  let timer;
  window.stopEventPrompt = () => {
    clearTimeout(timer);
    window.chatTyping.reset();
  };
  window.eventPromptMotion = (host, page, beat, turn) => {
    host.innerHTML = `<div class="ec-window"><header><img class="ec-logo" src="/art/cardnews/app-icon.png" alt=""><b>ChatGPT</b><span class="ec-tabs"><i>Chat</i><strong>Work</strong></span><span class="ec-dots">•••</span></header>
      <aside class="ec-rail"><span>☰</span><span>✎</span><span>⌕</span></aside><div class="ec-project">학교 행사 실습</div><div class="ec-thread"></div><div class="ec-composer"><div class="ec-input"></div><div class="ec-tools"><span>＋</span><i>Codex</i><kbd>↵ Enter</kbd><b>↑</b></div></div></div>`;
    const app = host.firstElementChild;
    if (page === 14 || page === 20) app.querySelector('.ec-project').textContent = '2학기 학부모총회';
    if (page === 3 && beat === 2) {
      app.querySelector('.ec-tabs').hidden = true;
      app.querySelector('.ec-project').textContent = '새 채팅';
      app.querySelector('.ec-tools i').textContent = 'ChatGPT';
    }
    const thread = app.querySelector('.ec-thread');
    const input = app.querySelector('.ec-input');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

    function showConversation() {
      const bubble = document.createElement('div');
      bubble.className = 'ec-bubble';
      bubble.textContent = turn.request;
      const answer = document.createElement('div');
      answer.className = 'ec-reply';
      answer.dataset.chat = 'assistant';
      answer.dataset.chatSpeed = '1.5';
      answer.textContent = turn.reply;
      thread.append(bubble, answer);
      input.textContent = '메시지 입력';
      app.classList.add('sent');
      if (!reduced) window.chatTyping.play(answer);
    }

    if (reduced) {
      showConversation();
      return;
    }
    input.dataset.chat = 'user';
    input.dataset.chatSpeed = Math.max(2.5, turn.request.length / 22);
    input.textContent = turn.request;
    input.addEventListener('chattyping:end', () => app.classList.add('enter'), { once: true });
    input.addEventListener('chattyping:done', () => {
      timer = setTimeout(showConversation, 350);
    }, { once: true });
    if (!window.chatTyping.play(input)) showConversation();
  };
})();
