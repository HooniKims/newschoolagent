(() => {
  const motion = window.EVENT_MOTION ||= {};
  const node = (tag, html, name = '') => '<' + tag + ' class="' + name + '">' + html + '</' + tag + '>';
  const box = (name, html) => node('div', html, 'ema-' + name);
  const title = text => node('strong', text);
  const p = text => node('p', text);
  const mark = text => node('mark', text);
  const sheet = (name, lines, cls = '') =>
    node('div', title(name) + lines.map(p).join(''), 'ema-paper ' + cls);
  const view = (name, html) => box('window', box('bar', name) + html);
  const art = (name, cls = '') => '<img class="ema-art ' + cls + '" alt="" src="/art/' + name + '.webp">';
  const row = (name, detail) => node('li', '<i class="ema-file"></i>' + node('span', name + node('small', detail)));
  const list = (rows, cls = '') => node('ul', rows.map(([name, detail]) => row(name, detail)).join(''), cls);
  const status = text => box('status', text);
  const typed = text => box('typed', Array.from(text, (char, index) =>
    '<span style="--i:' + index + '">' + char + '</span>').join(''));
  const scan = '<i class="ema-scan"></i>';
  const pair = (left, right) => box('compare', left + right + scan);
  function register(page, name, beats) {
    motion[page] = beat => '<div class="ema ema-' + name + '" data-beat="' + beat + '">' +
      (beats[beat] || beats[0]) + '</div>';
  }

  register(1, 'goal', [
    box('ticket', '<small>목표</small>1학기 학부모총회 초안 준비') +
      box('tools', '<span>회의메모.md 읽기</span><span>초안 파일 쓰기</span>'),
    pair(sheet('결정사항.md', ['6월 12일', '강당']), sheet('초안', ['6월 12일', '강당'])) +
      status('날짜와 장소 일치 ✓'),
    sheet('초안 다시 확인', ['장소 <del>누락</del> ' + mark('강당')], 'ema-correct') +
      status('발송·게시 결정은 교사에게'),
  ]);

  register(2, 'desk', [
    box('drawer', title('학교 행사 실습') + sheet('AGENTS.md', ['폴더 공통 규칙']) + sheet('SKILL.md', ['업무별 절차'])),
    box('stack', sheet('다음회의.md', ['9월 2학기 학부모총회']) +
      sheet('회의메모.md', ['6월 1학기 학부모총회', mark('교사가 지정한 파일')])),
    box('track', '<span>파일 읽기</span><span>HTML 열기</span><span>파일 쓰기</span>') +
      box('tray', art('classroom/folder') + title('초안/')) + status('외부 전송 권한 없음'),
  ]);

  register(3, 'app', [
    view('ChatGPT · Work', box('workspace', '<aside>Work<br><b>학교 행사 실습</b></aside>' +
      box('workspace-main', '<small>프로젝트 폴더 열기</small>' + list([['AGENTS.md', '먼저 읽는 지침']])))),
    view('ChatGPT · Work', box('workspace', '<aside>학교 행사 실습</aside>' +
      box('workspace-main', title('회의메모.md 읽기 확인') + list([['회의메모.md', '1학기 학부모총회']], 'ema-found')))),
    box('fallback', view('함께 볼 화면', p('짝과 Codex 화면 보기')) +
      view('웹 대화창', box('paste', p('회의메모.md 내용') + p('폴더 규칙 문구')))),
  ]);

  register(4, 'audit', [
    sheet('미정 사항', ['신청 마감일 ' + mark('미정'), '연락처 ' + mark('미정')]) + art('classroom/lens', 'ema-lens'),
    box('change', '<del>강당</del> → ' + mark('체육관')) +
      box('audit-rows', ['계획서', '가정통신문', '교직원 안내', '학부모 메시지', '포스터', '발표 슬라이드'].map((name, i) =>
        '<p style="--i:' + i + '">' + name + '<b>체육관 ✓</b></p>').join('')),
    box('outbox', art('classroom/folder') + title('초안/')) + box('release', '<span>배부</span><span>전송</span><span>게시</span>') +
      status('교사가 최종 확인 후 결정'),
  ]);

  const explorer = (path, content) => view(path, box('workspace',
    '<aside>' + art('classroom/folder') + '학교 행사 실습</aside>' + box('workspace-main', content)));
  register(5, 'explorer', [
    explorer('파일 탐색기  ›  학교 행사 실습', list([
      ['AGENTS.md', '폴더 공통 규칙'], ['회의메모.md', '6월 1학기 학부모총회'], ['다음회의.md', '9월 2학기 학부모총회'],
    ])),
    explorer('파일 탐색기  ›  학교 행사 실습', sheet('AGENTS.md',
      ['회의 파일 한 개 읽기', '결정사항.md에 정리', '교사 확인 후 초안/에 저장', '발송·게시는 교사가 결정'], 'ema-open-file')),
    explorer('학교 행사 실습  ›  .agents  ›  skills', list(
      ['event-plan', 'family-letter', 'staff-message', 'event-poster', 'presentation-site'].map(name => [name, 'SKILL.md']), 'ema-skill-names')),
  ]);

  register(6, 'extract', [
    sheet('회의메모.md', [
      mark('6월 12일 오후 2~4시, 강당') + '에서 1학기 학부모총회를 엽니다.',
      '참석을 원하는 가정은 ' + mark('담임 선생님에게 신청') + '합니다.',
      '담임은 신청을 모으고 교무부는 행사장을 준비합니다.',
      '신청 마감일은 다음 회의에서 논의합니다.',
    ], 'ema-source'),
    box('extraction', sheet('회의메모.md', ['일시 · 장소 · 신청 · 역할']) + box('arrow', '↓') +
      sheet('결정사항.md', [
        '6월 12일 14:00~16:00 · 강당', '신청은 담임에게', '담임은 신청 수합 · 교무부는 행사장 준비', '안건: 학교 교육활동 안내 → 학급 운영 안내 → 질의응답', mark('미정 · 신청 마감일'),
      ])),
    view('ChatGPT · Work', sheet('결정사항.md', ['6월 12일 14:00~16:00 · 강당', '신청은 담임에게 · 마감일 미정']) +
      status('선생님 확인을 기다리는 중')),
  ]);

  const facts = ['6월 12일 14:00~16:00', '강당', '담임 선생님에게 신청'];
  register(7, 'plan', [
    box('clipboard', sheet('솔빛연습학교 1학기 학부모총회 행사계획서', [
      '<b>일시·장소</b> 6월 12일 14~16시 · 강당', '<b>참석 신청</b> 담임 선생님에게',
      '<b>역할</b> 담임은 신청 수합 · 교무부는 강당 준비', '<b>미정 사항</b> 신청 마감일은 다음 회의에서 논의',
    ])),
    pair(sheet('결정사항.md', facts), sheet('초안/행사계획서.md', facts)) + status('저장한 초안의 날짜·시간·장소 일치 ✓'),
  ]);

  register(8, 'letter', [
    box('envelope', '') + sheet('1학기 학부모총회 참석 신청 안내', [
      '보호자님, 안녕하십니까? 솔빛연습학교에서 1학기 학부모총회를 엽니다.',
      '6월 12일 오후 2시부터 4시까지 학교 강당에서 진행합니다.',
      '참석을 희망하는 가정은 자녀의 담임 선생님께 신청해 주시기 바랍니다.',
      '<b>솔빛연습학교</b>',
    ]),
    box('letter-rule', '<span>AGENTS.md</span><span>확정한 기한만 안내</span>') +
      sheet('가정통신문 초안', ['6월 12일 오후 2~4시 · 학교 강당', '담임 선생님께 신청해 주세요.']) +
      box('omit', '<del>신청 마감일 미정</del> <b>안내문에서 생략</b>') + status('배부는 교사가 결정'),
  ]);

  register(9, 'staff', [
    view('교직원 메신저 · 전송 전 초안', box('staff-message', [
      '담임 선생님께서는 각 학급에서 1학기 학부모총회 참석 신청을 모아 주세요.',
      '교무부 선생님께서는 행사장인 강당을 준비해 주세요.',
      '행사는 6월 12일 14시부터 16시까지 열립니다. 신청 마감일은 다음 회의에서 논의합니다.',
    ].map(p).join(''))),
    view('교직원 메신저 · 전송 전 초안', box('staff-roles',
      '<p><b>담임</b><span>학급 참석 신청 모으기</span></p><p><b>교무부</b><span>행사장인 강당 준비</span></p>' +
      '<small>6월 12일 14:00~16:00 · 신청 마감일은 다음 회의에서 논의</small>')),
  ]);

  const message = [
    '6월 12일 오후 2시부터 4시까지 강당에서 열리는 1학기 학부모총회에 참석하실 가정은 신청해 주세요.',
    '신청은 자녀의 담임 선생님께 해 주세요.',
  ];
  register(10, 'phone', [
    box('device', title('학부모 알림장 · 초안') + box('fold', '알림 화면 첫 줄') + box('long-message',
      p('보호자님, 안녕하십니까? 평소 학교 교육과 행사에 보내 주시는 관심에 감사드립니다.') +
      p('1학기 학부모총회는 6월 12일 오후 2시부터 4시까지 강당에서 열립니다. 담임 선생님께 신청해 주세요.'))),
    box('device', title('학부모 알림장 · 고친 초안') + box('short-message', message.map(typed).join(''))),
    box('device', title('초안/학부모메시지.md') + box('short-message', message.map(line => p(mark(line))).join(''))) +
      status('마감일 미정 · 두 줄로 저장 ✓'),
  ]);
})();
