(() => {
  "use strict";

  window.EVENT_MOTION = window.EVENT_MOTION || {};

  const anim = (name, delay = 0, dur = 0.55) =>
    `mb-anim" style="--anim:${name};--d:${delay}s;--dur:${dur}s`;
  const wipe = (delay = 0, dur = 0.85) =>
    `mb-wipe" style="--d:${delay}s;--dur:${dur}s`;
  const pop = (delay = 0, dur = 0.45) =>
    `mb-pop" style="--d:${delay}s;--dur:${dur}s`;

  const badge = (text, tone = "", handles = false, extraClass = "", delay = 0) =>
    `<span class="mb-badge ${tone ? "mb-badge--" + tone : ""} ${handles ? "mb-badge--handles" : ""} ${extraClass}" ${delay ? `style="--d:${delay}s"` : ""}>${text}</span>`;

  const browserWin = (url, body, rightSlot = "") => `
    <div class="mb-win ${anim("mb-rise", 0.1, 0.5)}">
      <div class="mb-win-bar">
        <span class="mb-win-dots" aria-hidden="true"><i></i><i></i><i></i></span>
        <span>${url}</span>
        <span>${rightSlot}</span>
      </div>
      ${body}
    </div>`;

  const posterSheet = ({ venue = "학교 강당", revised = false, animateRows = false } = {}) => `
    <div class="mb-poster-sheet">
      <img class="mb-11-photo" src="/art/classroom/handouts.webp" alt="">
      <div class="mb-poster-school ${animateRows ? anim("mb-drop", 0.35, 0.45) : ""}">솔빛연습학교</div>
      <div class="mb-poster-h1 ${animateRows ? wipe(0.65, 0.75) : ""}"><mark>1학기</mark><br>학부모총회</div>
      <dl class="mb-poster-dl">
        <div class="${animateRows ? anim("mb-slide-r", 1.35, 0.45) : ""}">
          <dt>일시</dt><dd>6월 12일 · 오후 2시~4시</dd>
        </div>
        <div class="${animateRows ? anim("mb-slide-r", 1.8, 0.45) : ""}">
          <dt>장소</dt>
          <dd>${revised ? `<span class="mb-venue-highlight ${pop(2.15, 0.5)}">${venue}</span>` : venue}</dd>
        </div>
        <div class="${animateRows ? anim("mb-slide-r", 2.25, 0.45) : ""}">
          <dt>참석 신청</dt><dd>자녀의 담임 선생님께 신청</dd>
        </div>
      </dl>
    </div>`;

  const agenda = ["1학기 학부모총회", "학교 교육활동 안내", "학급 운영 안내", "질의응답"];
  const agendaPreview = () => `
    <div class="mb-agenda-preview">
      ${agenda.map((heading, i) => `
        <div class="mb-agenda-page" style="--i:${i}">
          <small>솔빛연습학교 · 1학기 학부모총회</small>
          <strong>${heading}</strong>
          <p>${i === 0 ? "6월 12일 14~16시 · 강당" : `안건 ${i} / 3`}</p>
        </div>`).join("")}
    </div>`;

  /* ── 11장 · 행사 포스터와 브라우저 발표 슬라이드 ── */
  const ch11 = [
    () => `
      <div class="mb-scene">
        <div class="mb-11-build">
          <div class="mb-11-src">
            <div class="mb-11-src-head ${anim("mb-slide-r", 0.15, 0.45)}">결정사항.md</div>
            <div class="mb-11-item ${anim("mb-slide-r", 0.55, 0.45)}"><span>큰 제목</span><small>1학기 학부모총회</small></div>
            <div class="mb-11-item ${anim("mb-slide-r", 1.0, 0.45)}"><span>일시</span><small>6월 12일 14~16시</small></div>
            <div class="mb-11-item ${anim("mb-slide-r", 1.45, 0.45)}"><span>장소</span><small>학교 강당</small></div>
            <div class="mb-11-item ${anim("mb-slide-r", 1.9, 0.45)}"><span>참여</span><small>담임 신청</small></div>
          </div>
          <div class="mb-11-browser">
            ${browserWin("초안/행사포스터.html", posterSheet({ animateRows: true }))}
          </div>
        </div>
      </div>`,

    () => `
      <div class="mb-scene">
        <div class="mb-11-pack">
          <div class="mb-11-ext">
            <div class="mb-ext-pill ${anim("mb-drop", 0.2, 0.45)}"><span class="mb-strike" style="--sd:.75s">외부 글꼴 링크</span> ✕</div>
            <div class="mb-ext-pill ${anim("mb-drop", 0.5, 0.45)}"><span class="mb-strike" style="--sd:1.05s">외부 CSS 파일</span> ✕</div>
            <div class="mb-ext-pill ${anim("mb-drop", 0.8, 0.45)}"><span class="mb-strike" style="--sd:1.35s">외부 그림 주소</span> ✕</div>
          </div>
          <div class="mb-11-single ${anim("mb-rise", 1.35, 0.5)}">
            <div class="mb-code-block ${wipe(1.65, 1.0)}">
              &lt;!doctype html&gt;<br>
              &lt;style&gt; <em>한 파일 안에 스타일 포함</em> &lt;/style&gt;<br>
              &lt;main&gt; 솔빛연습학교 · 1학기 학부모총회 &lt;/main&gt;
            </div>
            <div class="mb-11-file-out">
              <div class="mb-html-tile ${pop(2.45, 0.5)}">초안/행사포스터.html</div>
              ${badge("외부 자원 없이 열림 ✓", "ok", true, "mb-pop", 2.95)}
            </div>
          </div>
        </div>
      </div>`,

    () => `
      <div class="mb-scene">
        <div class="mb-11-inspect">
          ${browserWin("file:///.../초안/행사포스터.html", posterSheet())}
          <div class="mb-11-tags">
            ${badge("한글 줄바꿈 확인 ✓", "ok", true, "mb-pop", 1.45)}
            ${badge("장소 · 결정사항 일치 ✓", "teal", true, "mb-pop", 2.55)}
          </div>
          <img class="mb-art-cut mb-11-lens" src="/art/classroom/lens.webp" alt="">
        </div>
      </div>`,

    () => `
      <div class="mb-scene">
        <div class="mb-presentation-build">
          <div class="mb-paper">
            <strong>결정사항.md · 총회 순서</strong>
            <ol>${agenda.slice(1).map((heading, i) =>
              `<li class="${anim("mb-rise", .3 + i * .36, .4)}">${i + 1}. ${heading}</li>`).join("")}</ol>
          </div>
          <div class="mb-presentation-arrow ${anim("mb-slide-r", 1.15, .5)}">→</div>
          <div class="mb-win ${anim("mb-rise", 1.55, .5)}">
            <div class="mb-win-bar">초안/발표슬라이드.html</div>
            <div class="mb-presentation-pages">
              ${agenda.map((heading, i) =>
                `<div class="${anim("mb-slide-r", 1.85 + i * .26, .4)}"><span>${i + 1}</span>${heading}</div>`).join("")}
            </div>
          </div>
        </div>
      </div>`,

    () => `
      <div class="mb-scene">
        <div class="mb-rehearsal">
          ${browserWin("초안/발표슬라이드.html", agendaPreview())}
          <div class="mb-rehearsal-track">
            <kbd>→</kbd>
            ${agenda.map((heading, i) => `<span style="--i:${i}">${i + 1}. ${heading}</span>`).join("")}
          </div>
        </div>
      </div>`
  ];

  /* ── 12장 · 고친 기준을 스킬로 남기고 지침에 연결한다 ── */
  const ch12 = [
    () => `
      <div class="mb-scene">
        <div class="mb-win mb-12-editor ${anim("mb-rise", 0.1, 0.5)}">
          <div class="mb-win-bar">
            <span class="mb-win-dots" aria-hidden="true"><i></i><i></i><i></i></span>
            <span>새 스킬 작성</span>
            <span>${badge("저장됨 ✓", "ok", false, "mb-pop", 2.95)}</span>
          </div>
          <div class="mb-12-path">.agents › skills › <b>parent-message</b> › <b>SKILL.md</b></div>
          <div class="mb-12-code">
            <div class="mb-12-yaml ${wipe(0.45, 0.7)}">name: parent-message<br>description: 학부모 알림장·문자 메시지 초안 작성</div>
            <div class="mb-12-rule ${wipe(1.15, 0.75)}">1. 첫 줄 · 행사 일시·장소와 <mark>참석 요청</mark></div>
            <div class="mb-12-rule ${wipe(1.75, 0.75)}">2. 다음 줄 · <mark>담임 선생님께 신청</mark></div>
            <div class="mb-12-rule ${wipe(2.35, 0.8)}">3. 마감일은 <mark>확정됐을 때만</mark> · 미정이면 두 줄 · 초안/학부모메시지.md</div>
          </div>
        </div>
      </div>`,

    () => `
      <div class="mb-scene">
        <div class="mb-12-wire">
          <div class="mb-paper mb-12-agents ${anim("mb-slide-r", 0.15, 0.5)}">
            <h4>AGENTS.md</h4>
            <div class="mb-12-line">- 결정사항.md 확인 뒤 초안/에 저장한다.</div>
            <div class="mb-12-line">- 기존 5개 스킬로 초안 작성</div>
            <div class="mb-12-line mb-12-line--new ${wipe(1.45, 0.9)}">+ 학부모 메시지는 parent-message 스킬로 초안/학부모메시지.md 저장</div>
            <div style="margin-top:.5cqw">${badge("새 대화에도 적용 ✓", "ok", true, "mb-pop", 2.9)}</div>
          </div>
          <svg class="mb-12-svg" viewBox="0 0 120 300" aria-hidden="true">
            <path pathLength="100" d="M 2 189 C 52 189, 58 266, 114 266" />
            <polyline points="104,257 115,266 104,275" />
          </svg>
          <div class="mb-12-skills">
            <div class="mb-skill-chip ${anim("mb-slide-l", 0.25, 0.4)}">event-plan</div>
            <div class="mb-skill-chip ${anim("mb-slide-l", 0.45, 0.4)}">family-letter</div>
            <div class="mb-skill-chip ${anim("mb-slide-l", 0.65, 0.4)}">staff-message</div>
            <div class="mb-skill-chip ${anim("mb-slide-l", 0.85, 0.4)}">event-poster</div>
            <div class="mb-skill-chip ${anim("mb-slide-l", 1.05, 0.4)}">presentation-site</div>
            <div class="mb-skill-chip mb-skill-chip--new ${pop(1.05, 0.5)}">+ parent-message</div>
          </div>
        </div>
      </div>`,

    () => `
      <div class="mb-scene">
        <div class="mb-win mb-12-tree ${anim("mb-rise", 0.1, 0.45)}">
          <div class="mb-win-bar">
            <span class="mb-win-dots" aria-hidden="true"><i></i><i></i><i></i></span>
            <span>탐색기 · 학교 행사 실습</span>
            <span>${badge(".agents 쓰기 제한", "warn", false, "mb-pop", 0.45)}</span>
          </div>
          <div class="mb-tree-body">
            <div class="mb-tree-row">
              <span>바깥쪽 생성 위치 · 학교 행사 실습/</span>
              <span style="font-size:1.85cqw;color:#82422d">↓ 선생님이 옮김</span>
            </div>
            <div class="mb-tree-target">
              <div style="display:flex;justify-content:space-between;align-items:center">
                <strong style="font-size:2.2cqw;color:#1b4f3d">📁 .agents / skills /</strong>
                ${badge("경로 확인 ✓", "ok", true, "mb-pop", 2.6)}
              </div>
              <div class="mb-tree-drop">📁 parent-message / SKILL.md</div>
            </div>
          </div>
        </div>
      </div>`
  ];

  /* ── 13장 · 장소가 체육관으로 바뀌면 여섯 초안을 대조한다 ── */
  const ch13 = [
    () => `
      <div class="mb-scene">
        <div class="mb-13-cascade">
          <div class="mb-paper mb-13-hub ${anim("mb-drop", 0.15, 0.45)}">
            <b>결정사항.md</b>
            <span class="mb-swap-pair">
              <span class="mb-strike" style="--sd:.55s">강당</span>
              <span>→</span>
              ${badge("체육관", "ok", true, "mb-pop", 0.9)}
            </span>
          </div>
          <svg class="mb-13-beams" viewBox="0 0 500 70" aria-hidden="true">
            ${Array.from({ length: 6 }, (_, i) =>
              `<path pathLength="100" d="M 250 2 L ${(i + 0.5) * 500 / 6} 66" style="--d:${1.2 + i * .12}s" />`).join("")}
          </svg>
          <div class="mb-13-targets">
            ${["행사계획서", "가정통신문", "교직원안내", "학부모메시지", "행사포스터", "발표슬라이드"].map((name, i) => `
              <div class="mb-doc-mini ${anim("mb-rise", 1.9 + i * 0.24, 0.42)}">
                <span>${name}</span>
                <span class="mb-venue-chip ${pop(2.15 + i * 0.24, 0.35)}">체육관</span>
              </div>
            `).join("")}
          </div>
        </div>
      </div>`,

    () => `
      <div class="mb-scene">
        <div class="mb-win mb-13-audit ${anim("mb-rise", 0.1, 0.45)}">
          <div class="mb-win-bar">
            <span class="mb-win-dots" aria-hidden="true"><i></i><i></i><i></i></span>
            <span>‘강당’ 남은 곳 전수 대조</span>
            <span>${badge("7개 파일 강당 0건 ✓", "ok", true, "mb-pop", 3.1)}</span>
          </div>
          <div class="mb-audit-rows">
            <div class="mb-audit-bar" aria-hidden="true"></div>
            ${[
              "결정사항.md",
              "초안/행사계획서.md",
              "초안/가정통신문.md",
              "초안/교직원안내.md",
              "초안/학부모메시지.md",
              "초안/행사포스터.html",
              "초안/발표슬라이드.html"
            ].map((file, i) => `
              <div class="mb-audit-row ${anim("mb-slide-r", 0.3 + i * 0.35, 0.4)}">
                <span>${file}</span>
                <span class="mb-zero-tag ${pop(0.65 + i * 0.38, 0.35)}">강당 0건</span>
                <span>체육관 ✓</span>
              </div>
            `).join("")}
          </div>
          <img class="mb-art-cut mb-13-lens" src="/art/classroom/lens.webp" alt="">
        </div>
      </div>`,

    () => `
      <div class="mb-scene">
        <div class="mb-13-refresh">
          <div class="mb-revised-previews">${browserWin(
            "file:///.../초안/행사포스터.html",
            `<div class="mb-poster-wipe">${posterSheet({ venue: "학교 체육관", revised: true })}</div>`,
            `<span class="mb-refresh-btn mb-click" style="--cd:.65s" aria-hidden="true">↻</span>`
          )}
          ${browserWin("초안/발표슬라이드.html",
            '<div class="mb-revised-cover"><small>솔빛연습학교</small><strong>1학기 학부모총회</strong><p>6월 12일 14~16시 · <mark>체육관</mark></p></div>')}
          </div>
          <div style="display:flex;justify-content:flex-end;margin-top:1.2cqw">
            ${badge("포스터 · 발표 슬라이드에서 체육관 확인 ✓", "ok", true, "mb-pop", 2.5)}
          </div>
        </div>
      </div>`
  ];

  /* ── 14장 · 발송은 교사가 결정하고 다음 회의를 준비한다 ── */
  const ch14 = [
    () => `
      <div class="mb-scene">
        <div class="mb-14-gate">
          <div class="mb-14-tray ${anim("mb-slide-r", 0.2, 0.5)}">
            ${badge("초안/ 여섯 파일 저장 끝", "teal", false)}
            <img class="mb-art-cut" src="/art/classroom/handouts.webp" alt="">
            <span style="font-size:2cqw;font-weight:700;color:#4e6558">에이전트는 여기까지</span>
          </div>
          <div class="mb-14-stop-line" aria-hidden="true"></div>
          <div class="mb-14-decisions">
            <img class="mb-art-cut" src="/art/classroom/stamp.webp" alt="">
            ${badge("발송·게시는 교사가 결정", "ok", true, "mb-pop", 2.35)}
            <ul class="mb-decision-list">
              <li class="${anim("mb-rise", 0.7, 0.4)}">가정통신문 배부</li>
              <li class="${anim("mb-rise", 0.95, 0.4)}">메신저 공지</li>
              <li class="${anim("mb-rise", 1.2, 0.4)}">문자 전송</li>
              <li class="${anim("mb-rise", 1.45, 0.4)}">포스터 게시</li>
              <li class="${anim("mb-rise", 1.75, 0.4)}">발표 슬라이드 사용</li>
            </ul>
          </div>
        </div>
      </div>`,

    () => `
      <div class="mb-scene">
        <div class="mb-14-copy">
          <div class="mb-folder-box ${anim("mb-slide-r", 0.15, 0.45)}">
            <h4><span>6월 폴더</span>${badge("보존 ✓", "teal", false, "mb-pop", 0.7)}</h4>
            <div class="mb-mini-row">회의메모.md</div>
            <div class="mb-mini-row">결정사항.md (1학기 총회)</div>
            <div class="mb-mini-row">초안/ 6개 파일</div>
          </div>
          <div class="mb-copy-arrow ${anim("mb-slide-r", 1.0, 0.5)}">➜</div>
          <div class="mb-folder-box mb-folder-box--sep ${anim("mb-slide-l", 0.45, 0.45)}">
            <img class="mb-folder-bg" src="/art/cardnews/photo-library.webp" alt="">
            <h4><span>새 행사 폴더</span>${badge("9월 복사", "ok", false, "mb-pop", 1.35)}</h4>
            <div class="mb-mini-row ${anim("mb-slide-l", 1.45, 0.4)}">AGENTS.md</div>
            <div class="mb-mini-row ${anim("mb-slide-l", 1.75, 0.4)}">.agents/ (6개 스킬)</div>
            <div class="mb-mini-row ${anim("mb-slide-l", 2.05, 0.4)}">다음회의.md (시청각실)</div>
          </div>
        </div>
      </div>`,

    () => `
      <div class="mb-scene">
        <div class="mb-14-pipe">
          <div class="mb-pipe-col ${anim("mb-rise", 0.2, 0.45)}">
            <h4>1 · 다음회의.md</h4>
            <p>9월 18일 15~16시</p>
            <p>시청각실 · 교무부 행사장 준비</p>
            <p>2학기 교육활동 안내 → 질의응답</p>
            <p><mark>9월 10일까지</mark> 신청</p>
          </div>
          <div class="mb-pipe-col ${anim("mb-rise", 0.9, 0.45)}">
            <h4>2 · 결정사항 확인</h4>
            <p>확인 전 초안 대기</p>
            <p>교사 확인 후 진행</p>
            ${badge("확인 완료 ✓", "teal", false, "mb-pop", 1.55)}
          </div>
          <div class="mb-pipe-col ${anim("mb-rise", 1.75, 0.45)}">
            <h4>3 · 여섯 초안 완성</h4>
            <p>계획 · 통신 · 교직원 · 포스터 · 발표 슬라이드</p>
            <p>학부모 메시지 + <mark>9월 10일</mark></p>
            ${badge("6개 자동 반영 ✓", "ok", true, "mb-pop", 2.65)}
          </div>
        </div>
      </div>`
  ];

  /* ── 15장 · 10분 휴식 (2단계: beat 0, 1) ── */
  const ch15 = [
    () => `
      <div class="mb-scene">
        <div class="mb-15-unzip">
          <div class="mb-15-bg ${anim("mb-rise", 0.1, 0.6)}">
            <img src="/art/classroom/break.webp" alt="">
          </div>
          <div class="mb-15-zipcard ${anim("mb-slide-l", 0.35, 0.5)}">
            <div style="display:flex;justify-content:space-between;align-items:center">
              <strong style="font-size:2.6cqw">practice.zip</strong>
              ${badge("압축 풀기", "teal", false)}
            </div>
            <div class="mb-progress-track"><div class="mb-progress-fill"></div></div>
            <div class="mb-mini-row ${anim("mb-rise", 1.65, 0.4)}">📁 학교 행사 실습</div>
            <div class="mb-mini-row ${anim("mb-rise", 2.0, 0.4)}">AGENTS.md · 회의메모.md · 다음회의.md</div>
            <div class="mb-mini-row ${anim("mb-rise", 2.35, 0.4)}">.agents/skills/ (5개 스킬)</div>
          </div>
        </div>
      </div>`,

    () => `
      <div class="mb-scene">
        <div class="mb-15-ready">
          <div class="mb-paper mb-app-hero ${anim("mb-slide-r", 0.2, 0.5)}">
            <div class="mb-app-head">
              <img src="/art/cardnews/app-icon.png" alt="">
              <span>ChatGPT 데스크톱 앱</span>
            </div>
            <div style="display:flex;gap:1cqw;flex-wrap:wrap">
              ${badge("Work 탭 열기", "teal", false, "mb-pop", 0.8)}
              ${badge("로그인 확인 ✓", "ok", true, "mb-pop", 1.45)}
            </div>
            <p style="font-size:2.15cqw;color:#475e50">설치가 어렵다면 짝과 한 컴퓨터로 함께 준비합니다.</p>
          </div>
          <img class="mb-art-cut mb-robot-side ${anim("mb-slide-l", 0.6, 0.5)}" src="/art/cardnews/robot-ask.webp" alt="">
        </div>
      </div>`
  ];

  /* ── 16장 · 실습 1 · 연습 폴더 열기 ── */
  const ch16 = [
    () => `
      <div class="mb-scene">
        ${browserWin("탐색기 · 문서 › 학교 행사 실습", `
          <div class="mb-ex-list">
            <div class="mb-ex-row ${anim("mb-slide-r", 0.35, 0.45)}"><span>📄</span><span>AGENTS.md</span>${badge("공통 지침", "teal", false)}</div>
            <div class="mb-ex-row ${anim("mb-slide-r", 0.85, 0.45)}"><span>📝</span><span>회의메모.md</span>${badge("6월 학부모총회", "", false)}</div>
            <div class="mb-ex-row ${anim("mb-slide-r", 1.35, 0.45)}"><span>🗓️</span><span>다음회의.md</span>${badge("9월 학부모총회", "", false)}</div>
          </div>
        `, badge("루트 3파일 ✓", "ok", false, "mb-pop", 2.1))}
      </div>`,

    () => `
      <div class="mb-scene">
        <div class="mb-win mb-16-ex ${anim("mb-rise", 0.1, 0.45)}">
          <div class="mb-win-bar">
            <span class="mb-win-dots" aria-hidden="true"><i></i><i></i><i></i></span>
            <span>숨김 폴더 확인 (.agents)</span>
            <span>${badge("앱에서는 읽힘 ✓", "ok", true, "mb-pop", 2.4)}</span>
          </div>
          <div class="mb-ex-list">
            <div class="mb-ex-row mb-ex-row--ghost">
              <span>📁</span>
              <div>
                <div>.agents/skills/ <small style="color:#587163;font-weight:500">(점 . 으로 시작해 숨겨질 수 있음)</small></div>
                <div class="mb-skill-mini-row">
                  <span>event-plan</span><span>family-letter</span><span>staff-message</span><span>event-poster</span><span>presentation-site</span>
                </div>
              </div>
              <span>5개</span>
            </div>
            <div class="mb-ex-row"><span>📄</span><span>AGENTS.md · 회의메모.md · 다음회의.md</span><span>표시됨</span></div>
          </div>
        </div>
      </div>`,

    () => `
      <div class="mb-scene">
        <div class="mb-16-trust">
          <div class="mb-codex-bar ${anim("mb-drop", 0.2, 0.45)}">
            <span style="display:flex;align-items:center;gap:.9cqw;font-weight:800;font-size:2.3cqw">
              <img class="mb-app-icon" src="/art/cardnews/app-icon.png" alt=""> Codex · Work
            </span>
            ${badge("📁 폴더: 학교 행사 실습", "ok", false, "mb-pop", 0.85)}
          </div>
          <div class="mb-trust-dialog ${anim("mb-rise", 1.35, 0.5)}">
            <p>‘학교 행사 실습’ 폴더를 신뢰할까요?</p>
            <span style="font-size:2.05cqw;color:#51685a">방금 압축을 푼 실습 폴더인지 확인합니다.</span>
            <div class="mb-trust-actions">
              <span class="mb-trust-btn mb-click" style="--cd:2.4s">신뢰하고 열기 ✓</span>
            </div>
          </div>
        </div>
      </div>`
  ];

  /* ── 17장 · 실습 2 · 결정사항 확인 후 학부모 메시지 고치기 ── */
  const ch17 = [
    () => `
      <div class="mb-scene">
        <div class="mb-win mb-17-gate ${anim("mb-rise", 0.1, 0.45)}">
          <div class="mb-win-bar">
            <span class="mb-win-dots" aria-hidden="true"><i></i><i></i><i></i></span>
            <span>회의에서 결정한 내용</span>
            <span>${badge("교사 확인", "teal", false)}</span>
          </div>
          <div class="mb-chat-turns">
            <div class="mb-msg-user ${wipe(0.35, 0.7)}">회의메모.md → 결정사항.md</div>
            <div class="mb-decision-card ${anim("mb-rise", 1.15, 0.45)}">
              <header><span>결정사항.md</span>${badge("확인 대기", "warn", false)}</header>
              <div>6월 12일 14~16시 · 강당 · 담임 신청 모으기 · 교무부 행사장 준비 · <b>마감 미정</b></div>
            </div>
            <div class="mb-msg-user mb-msg-user--2 ${wipe(2.25, 0.75)}">선생님이 내용을 확인하면 초안을 작성합니다.</div>
          </div>
        </div>
      </div>`,

    () => `
      <div class="mb-scene">
        <div class="mb-17-phone-wrap">
          <div class="mb-phone ${anim("mb-slide-r", 0.15, 0.5)}">
            <div class="mb-phone-screen">
              <div class="mb-phone-top"><span>학부모 알림장 (고치기 전)</span><span>미리보기</span></div>
              <div class="mb-sms-bubble mb-sms-bubble--bad ${wipe(0.6, 1.1)}">
                학부모님 안녕하십니까? 초여름을 맞아 우리 아이들의 독서 습관을 기르고자 솔빛연습학교에서 뜻깊은 행사를 마련하였습니다… (긴 인사말)
              </div>
              ${badge("첫 화면에 핵심이 안 보임", "warn", true, "mb-pop", 2.0)}
            </div>
          </div>
          <div class="mb-17-notes">
            <div class="mb-rule-box ${anim("mb-slide-l", 1.0, 0.45)}">스킬 없이 부탁하면 가정통신문처럼 길게 나온다.</div>
            <div class="mb-rule-box ${anim("mb-slide-l", 1.65, 0.45)}">언제·어디서·무엇을 신청하는지 첫 줄에서 바로 보이지 않는다.</div>
          </div>
        </div>
      </div>`,

    () => `
      <div class="mb-scene">
        <div class="mb-17-phone-wrap">
          <div class="mb-17-notes">
            <div class="mb-rule-box mb-rule-box--ok ${anim("mb-slide-r", 0.25, 0.45)}">첫 줄 · 행사 일시·장소와 참석 요청</div>
            <div class="mb-rule-box mb-rule-box--ok ${anim("mb-slide-r", 0.75, 0.45)}">둘째 줄 · 자녀의 담임 선생님께 신청</div>
            <div class="mb-rule-box ${anim("mb-slide-r", 1.25, 0.45)}">마감일 · 확정됐을 때만 적고 미정이면 두 줄 끝</div>
          </div>
          <div class="mb-phone ${anim("mb-slide-l", 0.55, 0.5)}">
            <div class="mb-phone-screen">
              <div class="mb-phone-top"><span>초안/학부모메시지.md</span><span>${badge("두 줄 완성 ✓", "ok", false, "mb-pop", 2.7)}</span></div>
              <div class="mb-sms-bubble mb-sms-bubble--good ${wipe(1.55, 1.1)}">
                <div class="mb-sms-line">6월 12일 오후 2시부터 4시까지 강당에서 열리는 1학기 학부모총회에 참석하실 가정은 신청해 주세요.</div>
                <div class="mb-sms-line">신청은 자녀의 담임 선생님께 해 주세요.</div>
              </div>
            </div>
          </div>
        </div>
      </div>`
  ];

  /* ── 18장 · 실습 3 · 스킬 만들고 AGENTS.md에 연결 ── */
  const ch18 = [
    () => `
      <div class="mb-scene">
        <div class="mb-18-build">
          <div class="mb-18-pills">
            <div class="${anim("mb-drop", 0.2, 0.4)}">1. 첫 줄 할 일·일시·장소</div>
            <div class="${anim("mb-drop", 0.55, 0.4)}">2. 다음 줄 담임 신청</div>
            <div class="${anim("mb-drop", 0.9, 0.4)}">3. 미정이면 두 줄로 끝</div>
          </div>
          <div class="mb-paper ${anim("mb-rise", 1.25, 0.5)}">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:1cqw">
              <strong style="font-size:2.3cqw">.agents/skills/parent-message/SKILL.md</strong>
              ${badge("새 스킬 생성", "ok", true, "mb-pop", 2.7)}
            </div>
            <div class="mb-12-rule ${wipe(1.6, 0.8)}">- 결정사항.md 확인 뒤 첫 줄에 일시·장소와 참석 요청을 적는다.</div>
            <div class="mb-12-rule ${wipe(2.15, 0.85)}">- 마감일 확정 시만 포함, 미정이면 두 줄로 마쳐 초안/학부모메시지.md 저장.</div>
          </div>
        </div>
      </div>`,

    () => `
      <div class="mb-scene">
        <div class="mb-12-move">
          <div class="mb-move-grid">
            <div class="mb-zone mb-zone--warn ${anim("mb-slide-r", 0.2, 0.45)}">
              <h4><span>바깥쪽에 생성됨</span>${badge("쓰기 제한 시", "warn", false, "mb-pop", 0.55)}</h4>
              <p style="font-size:2cqw;color:#6c4234">.agents 쓰기가 막히면 선생님이 폴더를 옮깁니다.</p>
            </div>
            <div class="mb-zone mb-zone--ok ${anim("mb-slide-l", 0.4, 0.45)}">
              <h4><span>.agents/skills/</span>${badge("직접 옮기기", "teal", false, "mb-pop", 1.1)}</h4>
              <div class="mb-folder-pill mb-folder-pill--move">📁 parent-message</div>
              ${badge("경로 확인 ✓", "ok", true, "mb-pop", 2.9)}
            </div>
          </div>
          <div class="mb-tree-path ${wipe(2.5, 0.8)}">.agents/skills/parent-message/SKILL.md 확인</div>
        </div>
      </div>`,

    () => `
      <div class="mb-scene">
        <div class="mb-18-pair">
          <div class="mb-paper ${anim("mb-slide-r", 0.2, 0.5)}">
            <h4>AGENTS.md</h4>
            <p style="font-size:2cqw;color:#516759">- 기본 5개 스킬 실행</p>
            <p style="font-size:2.1cqw">- 학부모 메시지는 <span class="mb-match-mark">parent-message</span> 스킬로 초안/학부모메시지.md 생성</p>
            ${badge("연결 완료 ✓", "ok", false, "mb-pop", 2.2)}
          </div>
          <div class="mb-paper ${anim("mb-slide-l", 0.6, 0.5)}">
            <h4>parent-message/SKILL.md</h4>
            <p style="font-size:2.1cqw">name: <span class="mb-match-mark">parent-message</span></p>
            <p style="font-size:2cqw;color:#516759">- 첫 줄 할 일 · 다음 줄 신청 · 미정 시 두 줄 · 초안/학부모메시지.md 저장</p>
            ${badge("두 파일 일치 ✓", "teal", true, "mb-pop", 2.7)}
          </div>
        </div>
      </div>`
  ];

  /* ── 19장 · 실습 4 · 여섯 결과 생성 & 체육관 변경 대조 ── */
  const ch19 = [
    () => `
      <div class="mb-scene">
        <div class="mb-19-fan">
          <div class="mb-19-prompt ${wipe(0.15, 0.8)}">초안/ · 행사 자료 여섯 가지</div>
          <div class="mb-19-grid">
            <div class="mb-out-card ${anim("mb-rise", 0.9, 0.4)}"><b>행사계획서.md</b><p>일시·장소·업무 분담·미정</p></div>
            <div class="mb-out-card ${anim("mb-rise", 1.25, 0.4)}"><b>가정통신문.md</b><p>보호자 인사·신청 안내</p></div>
            <div class="mb-out-card ${anim("mb-rise", 1.6, 0.4)}"><b>교직원안내.md</b><p>담임·교무부 역할</p></div>
            <div class="mb-out-card ${anim("mb-rise", 1.95, 0.4)}"><b>학부모메시지.md</b><p>두 줄 메시지 완성</p></div>
            <div class="mb-out-card ${anim("mb-rise", 2.3, 0.45)}">
              <b>행사포스터.html</b>
              <p>브라우저에서 열어 제목·장소·한글 줄바꿈 확인</p>
            </div>
            <div class="mb-out-card ${anim("mb-rise", 2.65, 0.45)}">
              <b>발표슬라이드.html</b><p>브라우저에서 열고 방향키로 리허설</p>
              <div class="mb-mini-rehearsal ${anim("mb-slide-l", 3.1, 0.55)}">
                <span>표지</span><kbd>→</kbd><span>교육활동 안내</span>
              </div>
            </div>
          </div>
        </div>
      </div>`,

    () => `
      <div class="mb-scene">
        <div class="mb-19-swap">
          <div class="mb-swap-banner ${anim("mb-drop", 0.15, 0.45)}">
            <span>2단계 요청 · 장소 변경</span>
            <span class="mb-strike" style="--sd:.6s">강당</span>
            <span>→</span>
            ${badge("체육관", "ok", true, "mb-pop", 0.95)}
          </div>
          <div class="mb-swap-grid">
            ${["결정사항.md", "행사계획서.md", "가정통신문.md", "교직원안내.md", "학부모메시지.md", "행사포스터.html", "발표슬라이드.html"].map((name, i) => `
              <div class="mb-swap-tile ${anim("mb-rise", 1.2 + i * 0.28, 0.4)}">
                <span>${name}</span>
                <span class="mb-swap-pair">
                  <small class="mb-strike" style="--sd:${1.45 + i * 0.28}s">강당</small>
                  <span class="mb-venue-chip ${pop(1.7 + i * 0.28, 0.35)}">체육관</span>
                </span>
              </div>
            `).join("")}
          </div>
        </div>
      </div>`,

    () => `
      <div class="mb-scene">
        <div class="mb-19-verify">
          <ul class="mb-19-checklist">
            ${["결정사항.md", "행사계획서.md", "가정통신문.md", "교직원안내.md", "학부모메시지.md", "행사포스터.html", "발표슬라이드.html"].map((name, i) => `
              <li class="${anim("mb-slide-r", 0.25 + i * 0.28, 0.4)}">
                <span>${name}</span>
                <span class="mb-zero-tag">강당 0건 ✓</span>
              </li>
            `).join("")}
            <li style="justify-content:center;background:#fff9ec;border-color:#cbb37b" class="${pop(2.1, 0.45)}">
              결정사항과 초안 · 7개 파일 확인 ✓
            </li>
          </ul>
          <div class="${anim("mb-slide-l", 0.9, 0.5)}">
            ${browserWin("행사포스터.html", `<div class="mb-poster-wipe">${posterSheet({ venue: "학교 체육관", revised: true })}</div>`, `<span class="mb-refresh-btn" aria-hidden="true">↻</span>`)}
            <p class="mb-revised-slides">발표슬라이드.html · 체육관 ✓</p>
          </div>
        </div>
      </div>`
  ];

  /* ── 20장 · 실습 5 · 새 행사 폴더에서 여섯 스킬 다시 쓰기 ── */
  const ch20 = [
    () => `
      <div class="mb-scene">
        <div class="mb-20-clone">
          <div class="mb-folder-box ${anim("mb-slide-r", 0.15, 0.45)}">
            <h4><span>학교 행사 실습</span>${badge("6월 보존 ✓", "teal", false, "mb-pop", 0.65)}</h4>
            <div class="mb-mini-row">결정사항.md (1학기 총회)</div>
            <div class="mb-mini-row">초안/ 6개 파일 보존</div>
          </div>
          <div class="mb-copy-arrow ${anim("mb-slide-r", 0.9, 0.45)}">➜</div>
          <div class="mb-folder-box mb-folder-box--sep ${anim("mb-slide-l", 0.45, 0.45)}">
            <h4><span>2학기 학부모총회</span>${badge("새 행사 폴더", "ok", false, "mb-pop", 2.7)}</h4>
            <div class="mb-mini-row mb-fade-out"><span class="mb-strike" style="--sd:1.1s">6월 파일 비우기</span></div>
            <div class="mb-mini-row ${anim("mb-slide-l", 1.85, 0.4)}">AGENTS.md · .agents/ (6개 스킬)</div>
            <div class="mb-mini-row ${anim("mb-slide-l", 2.2, 0.4)}">다음회의.md (9월 18일 시청각실)</div>
          </div>
        </div>
      </div>`,

    () => `
      <div class="mb-scene">
        <div class="mb-20-sep ${anim("mb-rise", 0.15, 0.45)}">
          <img class="mb-20-lib-bg" src="/art/classroom/handouts.webp" alt="">
          <div class="mb-20-sep-head">
            <span style="display:flex;align-items:center;gap:.8cqw">
              <img class="mb-app-icon" src="/art/cardnews/app-icon.png" alt=""> + 새 대화 · 2학기 학부모총회
            </span>
            ${badge("결정사항.md 확인 → 여섯 초안 ✓", "ok", false, "mb-pop", 0.9)}
          </div>
          <div class="mb-20-shelf">
            <span class="${anim("mb-slide-r", 1.25, 0.35)}">행사계획서.md</span>
            <span class="${anim("mb-slide-r", 1.45, 0.35)}">가정통신문.md</span>
            <span class="${anim("mb-slide-r", 1.65, 0.35)}">교직원안내.md</span>
            <span class="${anim("mb-slide-r", 1.85, 0.35)}">행사포스터.html</span>
            <span class="${anim("mb-slide-r", 2.05, 0.35)}">학부모메시지.md</span>
            <span class="${anim("mb-slide-r", 2.25, 0.35)}">발표슬라이드.html</span>
          </div>
          <div class="mb-20-sms ${wipe(2.35, 0.9)}">
            <div style="display:flex;justify-content:space-between;align-items:center">
              <strong>초안/학부모메시지.md (parent-message 자동 적용)</strong>
              ${badge("확정 마감일 반영 ✓", "ok", true, "mb-pop", 3.2)}
            </div>
            <div>9월 18일 오후 3시부터 4시까지 시청각실에서 열리는 2학기 학부모총회에 참석하실 가정은 신청해 주세요.</div>
            <div><mark>9월 10일까지</mark> 담임 선생님께 신청해 주세요.</div>
          </div>
        </div>
      </div>`,

    () => `
      <div class="mb-scene">
        <div class="mb-20-end">
          <div class="mb-20-end-left">
            <div class="mb-paper ${anim("mb-slide-r", 0.2, 0.45)}">
              <h4>혼입 확인 · 9월 초안/</h4>
              <p style="font-size:2.1cqw;margin-top:.7cqw">1학기 총회 · 체육관 문구 <strong style="color:#1c5f3f">0건 ✓</strong></p>
              <p style="font-size:2.1cqw;margin-top:.4cqw">9월 18일 15~16시 · 시청각실 · 9월 10일까지 신청</p>
              <p style="font-size:2.1cqw;margin-top:.4cqw">교무부가 행사장 준비 · 2학기 교육활동 안내 → 질의응답 ✓</p>
            </div>
            <div style="display:flex;gap:1cqw;flex-wrap:wrap">
              ${badge("초안은 에이전트가", "teal", false, "mb-pop", 1.1)}
              ${badge("발송·게시는 교사가 결정 ✓", "ok", true, "mb-pop", 2.3)}
            </div>
          </div>
          <div class="mb-20-end-right">
            <img class="mb-art-cut mb-20-robot ${anim("mb-slide-l", 0.5, 0.5)}" src="/art/cardnews/robot-cards.webp" alt="">
            <img class="mb-art-cut mb-20-stamp" src="/art/classroom/stamp.webp" alt="">
          </div>
        </div>
      </div>`
  ];

  const scenes = {
    11: ch11, 12: ch12, 13: ch13, 14: ch14, 15: ch15,
    16: ch16, 17: ch17, 18: ch18, 19: ch19, 20: ch20
  };

  for (const [chapter, beats] of Object.entries(scenes)) {
    window.EVENT_MOTION[Number(chapter)] = beat => {
      const index = Math.max(0, Math.min(beats.length - 1, Number(beat) || 0));
      return beats[index]();
    };
  }
})();
