/* 채팅 말풍선 타자 애니메이션(공통).
   - 대상: root 안의 [data-chat="user"], [data-chat="assistant"]. DOM 순서대로 하나씩 재생한다.
   - user는 한글 자모를 조합하며 치고, assistant는 몇 글자씩 이어서 흘려 보낸다.
   - 글자는 처음부터 원문 그대로 DOM에 있고 보이기만 늦춘다. 그래서 줄바꿈·강조 태그·최종 배치가 바뀌지 않고,
     화면 낭독기는 언제나 원문을 읽는다. 조합 중인 글자는 ::before로 덧그린다.
   - 속성: data-chat-delay="ms"(재생 시작부터 이 시간 전에는 시작하지 않음), data-chat-speed="배율"(1보다 크면 빠름).
   - API: chatTyping.play(root) 시작하면 true / chatTyping.finish() 재생 중이면 즉시 완성하고 true / chatTyping.reset() 취소.
   - data-chat-rhythm="prompt": 자모 조합을 한 음절 간격 안에 치고, 입력 완료 160ms 뒤 키캡, 400ms 뒤 전송.
   - 이벤트: 말풍선에 chattyping:start, chattyping:ready(입력창), chattyping:end(버블링), root에 chattyping:done(detail.skipped).
   - 동작 줄이기·인쇄에서는 아무것도 바꾸지 않아 원문이 바로 보인다. */
(() => {
  const SEL = '[data-chat="user"],[data-chat="assistant"]';
  const CHO = "ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ";
  const JUNG_FIRST = { 9: 8, 10: 8, 11: 8, 14: 13, 15: 13, 16: 13, 19: 18 }; // ㅘ→ㅗ, ㅝ→ㅜ, ㅢ→ㅡ
  const JONG_FIRST = { 3: 1, 5: 4, 6: 4, 9: 8, 10: 8, 11: 8, 12: 8, 13: 8, 14: 8, 15: 8, 18: 17 }; // ㄳ→ㄱ, ㄺ→ㄹ, ㅄ→ㅂ
  const GAP = 380;          // 말풍선 사이 쉬는 시간
  const MAX_DT = 100;       // 탭이 숨었다 돌아와도 한 프레임에 이만큼만 진행한다
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  const printing = window.matchMedia("print");
  let run = null;

  const syl = (cho, jung, jong) => String.fromCharCode(0xac00 + cho * 588 + jung * 28 + jong);

  /* 한 음절을 치는 동안 화면에 보이는 모양들. 마지막은 완성 글자다. */
  function compose(ch) {
    const code = ch.charCodeAt(0) - 0xac00;
    if (ch.length !== 1 || code < 0 || code > 11171) return [ch];
    const cho = Math.floor(code / 588), jung = Math.floor((code % 588) / 28), jong = code % 28;
    const out = [CHO[cho]];
    if (jung in JUNG_FIRST) out.push(syl(cho, JUNG_FIRST[jung], 0));
    out.push(syl(cho, jung, 0));
    if (jong) {
      if (jong in JONG_FIRST) out.push(syl(cho, jung, JONG_FIRST[jong]));
      out.push(syl(cho, jung, jong));
    }
    return out;
  }

  function rng(seed) {
    let s = seed >>> 0 || 1;
    return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  }

  /* 글자 노드 하나를 [보인 글][조합 중인 글자][커서][아직 안 보인 글]로 감싼다. 글자 합은 늘 원문과 같다. */
  function wrap(text, host) {
    /* span이 아닌 전용 태그를 쓴다. 장면 CSS의 ".말풍선 span" 같은 선택자에 걸리지 않게 하려는 것이다. */
    const box = document.createElement("ct-node");
    const mk = (c) => box.appendChild(document.createElement(c));
    const node = { text, box, on: mk("ct-on"), cur: mk("ct-cur"), caret: mk("ct-caret"), off: mk("ct-off"), chars: Array.from(text.nodeValue), n: -1, g: null, anc: [] };
    node.caret.setAttribute("aria-hidden", "true");
    for (let p = text.parentNode; p && p !== host; p = p.parentNode) node.anc.push(p);
    text.parentNode.replaceChild(box, text);
    return node;
  }

  function paint(node, n, g) {
    if (node.n === n && node.g === g) return;
    node.n = n; node.g = g;
    const c = node.chars;
    node.on.textContent = c.slice(0, n).join("");
    if (g && n < c.length) {
      node.cur.textContent = c[n];
      node.cur.dataset.c = g;
      node.off.textContent = c.slice(n + 1).join("");
    } else {
      node.cur.textContent = "";
      delete node.cur.dataset.c;
      node.off.textContent = c.slice(n).join("");
    }
  }

  function schedule(item, t0, index) {
    const rand = rng(index * 7919 + item.nodes.length * 31 + 17);
    const speed = Math.max(0.2, parseFloat(item.el.dataset.chatSpeed) || 1);
    const steps = [];
    const prompt = item.kind === "user" && item.el.dataset.chatRhythm === "prompt";
    let t = t0;
    const pause = (ch) => (ch === "\n" ? 220 : /[.?!…]/.test(ch) ? 190 : /[,:;·]/.test(ch) ? 120 : 0);
    item.nodes.forEach((node, i) => {
      const c = node.chars;
      if (!prompt && !node.text.nodeValue.trim()) { steps.push({ t, i, n: c.length, g: null }); return; }
      if (item.kind === "user") {
        c.forEach((ch, k) => {
          const forms = compose(ch);
          if (prompt) {
            const interval = /[\s,.]/.test(ch) ? 145 + rand() * 40 : 69 + rand() * 35;
            forms.forEach((g, f) => {
              const last = f === forms.length - 1;
              steps.push({ t: t + interval * f / forms.length, i, n: last ? k + 1 : k, g: last ? null : g });
            });
            t += interval;
            return;
          }
          forms.forEach((g, f) => {
            const last = f === forms.length - 1;
            steps.push({ t, i, n: last ? k + 1 : k, g: last ? null : g });
            t += ((/\s/.test(ch) ? 55 : forms.length > 1 ? 62 : 74) * (0.75 + rand() * 0.6)) / speed;
          });
          t += pause(ch) / speed;
        });
      } else {
        for (let k = 0; k < c.length;) {
          const size = 2 + Math.floor(rand() * 2);
          let end = Math.min(c.length, k + size);
          const stop = c.slice(k, end).findIndex((ch) => pause(ch));
          if (stop >= 0) end = k + stop + 1;
          steps.push({ t, i, n: end, g: null });
          t += ((end - k) * 26 + 12 + pause(c[end - 1]) * 0.8) / speed;
          k = end;
        }
      }
    });
    /* AI 답은 짧아도 0.8초 이상 걸려야 읽으며 따라갈 수 있다. */
    const least = 800 / speed;
    if (item.kind === "assistant" && steps.length > 1 && t - t0 < least) {
      const k = least / (t - t0);
      steps.forEach((st) => { st.t = t0 + (st.t - t0) * k; });
      t = t0 + least;
    }
    item.steps = steps;
    item.start = t0;
    if (prompt && steps.length) {
      item.readyAt = steps.at(-1).t + 160;
      item.end = item.readyAt + 400;
    } else {
      item.end = t + 120;
    }
  }

  const fire = (el, name, detail) => el.dispatchEvent(new CustomEvent(name, { bubbles: true, detail }));

  function begin(item) {
    item.phase = 1;
    item.el.classList.remove("ct-wait");
    item.el.classList.add("ct-typing");
    fire(item.el, "chattyping:start");
  }

  function apply(item, step) {
    for (let j = item.at; j < step.i; j++) {
      paint(item.nodes[j], item.nodes[j].chars.length, null);
      item.nodes[j].box.removeAttribute("active");
    }
    const node = item.nodes[step.i];
    if (item.at !== step.i || !node.box.hasAttribute("active")) {
      node.box.setAttribute("active", "");
      node.anc.forEach((a) => a.classList.remove("ct-el-off"));
    }
    item.at = step.i;
    paint(node, step.n, step.g);
  }

  function complete(item) {
    item.phase = 2;
    item.nodes.forEach((node) => {
      paint(node, node.chars.length, null);
      node.box.removeAttribute("active");
      node.anc.forEach((a) => a.classList.remove("ct-el-off"));
    });
    item.el.classList.remove("ct-typing", "ct-wait");
    item.el.classList.add("ct-done");
    fire(item.el, "chattyping:end");
  }

  const bare = (el) => { if (!el.classList.length) el.removeAttribute("class"); };

  /* 감싼 것을 모두 풀어 원래 글자 노드를 되돌린다. */
  function restore(r) {
    r.items.forEach((item) => {
      item.nodes.forEach((node) => {
        if (node.box.parentNode) node.box.parentNode.replaceChild(node.text, node.box);
        node.anc.forEach((a) => { a.classList.remove("ct-el-off"); bare(a); });
      });
      item.el.classList.remove("ct-wait", "ct-typing", "ct-done");
      bare(item.el);
    });
    r.root.classList && r.root.classList.remove("ct-playing");
  }

  function stop(skipped, silent) {
    const r = run;
    if (!r) return false;
    run = null;
    cancelAnimationFrame(r.raf);
    if (!silent) r.items.forEach((item) => {
      if (item.phase === 0 && skipped) fire(item.el, "chattyping:start");
      if (item.phase < 2 && skipped) fire(item.el, "chattyping:end");
    });
    restore(r);
    if (!silent) fire(r.root === document ? document.documentElement : r.root, "chattyping:done", { skipped });
    return true;
  }

  function tick(now) {
    const r = run;
    if (!r) return;
    if (r.items.some((item) => !item.el.isConnected)) { stop(false, true); return; } // 장면이 다시 그려졌다
    r.elapsed += Math.min(MAX_DT, Math.max(0, now - r.last));
    r.last = now;
    for (const item of r.items) {
      if (item.phase === 2) continue;
      if (r.elapsed < item.start) break;
      if (item.phase === 0) begin(item);
      let p = item.p;
      while (p + 1 < item.steps.length && item.steps[p + 1].t <= r.elapsed) p++;
      if (p !== item.p || !item.shown) { item.p = p; item.shown = true; if (item.steps[p]) apply(item, item.steps[p]); }
      if (item.readyAt !== undefined && r.elapsed >= item.readyAt) {
        item.readyAt = undefined;
        fire(item.el, "chattyping:ready");
      }
      if (r.elapsed >= item.end) complete(item); else break;
    }
    if (r.items.every((item) => item.phase === 2)) { stop(false); return; }
    r.raf = requestAnimationFrame(tick);
  }

  function play(root) {
    stop(false, true);
    root = root || document;
    if (reduce.matches || printing.matches) return false;
    const els = [...root.querySelectorAll(SEL)];
    if (root.matches && root.matches(SEL)) els.unshift(root);
    if (!els.length) return false;
    const items = els.filter((el) => !els.some((o) => o !== el && o.contains(el))).map((el) => {
      const texts = [];
      const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      while (walk.nextNode()) if (walk.currentNode.nodeValue) texts.push(walk.currentNode);
      const item = { el, kind: el.dataset.chat, nodes: texts.map((t) => wrap(t, el)), phase: 0, p: 0, at: 0, shown: false };
      item.nodes.forEach((node) => {
        paint(node, 0, null);
        if (node.text.nodeValue.trim()) node.anc.forEach((a) => a.classList.add("ct-el-off"));
      });
      el.classList.remove("ct-done", "ct-typing");
      el.classList.add("ct-wait");
      return item;
    });
    let t = 0;
    items.forEach((item, i) => {
      const delay = Math.max(0, parseFloat(item.el.dataset.chatDelay) || 0);
      schedule(item, Math.max(i ? t + GAP : 0, delay), i);
      t = item.end;
    });
    root.classList && root.classList.add("ct-playing");
    run = { root, items, elapsed: 0, last: performance.now(), raf: 0 };
    run.raf = requestAnimationFrame(tick);
    return true;
  }

  const finish = () => stop(true);
  const reset = () => { stop(false, true); };

  const onMedia = (e) => { if (e.matches) finish(); };
  for (const media of [reduce, printing]) media.addEventListener("change", onMedia);
  window.addEventListener("beforeprint", finish);
  window.addEventListener("pagehide", reset);
  document.addEventListener("visibilitychange", () => { if (run) run.last = performance.now(); });

  window.chatTyping = { play, finish, reset, get playing() { return !!run; } };
})();
