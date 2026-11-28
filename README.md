# New 에이전트 강의

[강의 열기](https://newschoolagent.alluser.kr/) · [활동지](https://newschoolagent.alluser.kr/workbook.html) · [실습 폴더](https://newschoolagent.alluser.kr/practice.zip)

20장 강의의 원고는 `public/content.js`에 있다. 방향키로 배경, 입력, 결과 장면을 차례로 넘긴다.

로컬에서는 `npm ci` 후 `npm run dev`로 연다. Cloudflare 배포는 `npm run deploy`를 사용한다. 실습 폴더와 발표 예시를 갱신하려면 `python3 authoring/총회발표/build.py`를 실행한다.

## 발표 조작

웹 슬라이드는 방향키(→·↓ 다음, ←·↑ 이전)와 발표 리모컨의 Page Down·Page Up을 지원한다. Enter와 F는 현재 장면에서 전체 화면을 전환하고 Esc는 해제한다. 리모컨의 F5는 전체 화면을 시작한다. 배포 전 실제 발표 화면에서 키 입력과 화면 버튼을 모두 확인한다.

발표 화면의 빈 곳이나 본문을 클릭·터치하면 다음 단계로, 우클릭하거나 오른쪽으로 쓸면 이전 단계로 이동한다. 왼쪽으로 쓸면 다음 단계다. 링크와 버튼은 원래 기능을 수행하며 세로 스크롤과 두 손가락 확대를 허용한다. 휴대폰을 돌리면 배치가 바뀌고, 세로로 든 채 ‘가로 보기’를 눌러도 발표 화면을 돌릴 수 있다.
