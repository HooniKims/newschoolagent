# New 에이전트 강의

[강의 열기](https://newschoolagent.alluser.kr/) · [활동지](https://newschoolagent.alluser.kr/workbook.html) · [실습 폴더](https://newschoolagent.alluser.kr/practice.zip)

20장 강의의 원고는 `public/content.js`에 있다. 방향키로 배경, 입력, 결과 장면을 차례로 넘긴다.

로컬에서는 `npm ci` 후 `npm run dev`로 연다. Cloudflare 배포는 `npm run deploy`를 사용한다. 실습 폴더와 발표 예시를 갱신하려면 `python3 authoring/총회발표/build.py`를 실행한다.

## 발표 조작

웹 슬라이드는 방향키(→·↓ 다음, ←·↑ 이전)와 발표 리모컨의 Page Down·Page Up을 지원한다. Enter와 F는 현재 장면에서 전체 화면을 전환하고 Esc는 해제한다. 리모컨의 F5는 전체 화면을 시작한다. 배포 전 실제 발표 화면에서 키 입력과 화면 버튼을 모두 확인한다.

발표 화면의 빈 곳이나 본문을 클릭·터치하면 다음 단계로, 우클릭하거나 오른쪽으로 쓸면 이전 단계로 이동한다. 왼쪽으로 쓸면 다음 단계다. 링크와 버튼은 원래 기능을 수행하며 세로 스크롤과 두 손가락 확대를 허용한다. 휴대폰을 돌리면 배치가 바뀌고, 세로로 든 채 ‘가로 보기’를 눌러도 발표 화면을 돌릴 수 있다.

## 강사 화면 따라가기

강사는 [강사용 입구](https://newschoolagent.alluser.kr/?host=1)에서 비밀번호로 수업을 열고 네 자리 코드를 안내한다. 참가자는 [강의 첫 화면](https://newschoolagent.alluser.kr/)에서 실시간 수업을 선택하고 코드만 입력한다. 초대 주소 `/?code=1234`의 숫자를 해당 수업 코드로 바꾸면 바로 입장할 수 있다.

강사가 보내는 위치에는 장 번호, 단계, 프롬프트 입력 순서와 결과 화면이 포함된다. 참가자가 잠시 혼자 보다가 따라가기를 선택하면 그때의 강사 화면으로 돌아간다. 강사의 노트와 참가자의 입력 내용은 공유하지 않는다.

Cloudflare Durable Object가 수업마다 현재 위치를 저장하고 WebSocket으로 전달한다. 늦게 들어온 참가자도 같은 장면부터 시작한다. 강사 비밀번호는 운영 환경에서 `npx wrangler secret put HOST_PASSWORD`로 설정하고, 로컬에서는 Git에서 제외된 `.dev.vars`에 설정한다.
