# 새 버전 만들기 (의뢰 → 전달)

## 1. 요청 정리
`docs/INTAKE.md` 질문지를 의뢰인에게 보내고 답을 받는다. 답은 `variants/<id>/NOTES.md` 에 붙여 둔다.

## 2. 버전 생성
```bash
npm run new -- minsu-jieun
```
- `variants/minsu-jieun/config.js` — 고유 `room`, `storageKey` 가 자동으로 들어간다.
- `variants/minsu-jieun/NOTES.md` — 의뢰 메모와 체크리스트.
- id 는 주소에 그대로 쓰인다 → `https://yechan0406-tech.github.io/our-island/v/minsu-jieun/`. 실명이 싫으면 `island-a7` 처럼.

## 3. 설정 채우기 (코드 수정 없이 되는 것)
| 항목 | 키 | 비고 |
|---|---|---|
| 섬 이름 / 부제 | `title`, `subtitle` | 타이틀 화면, 탭 이름 |
| 두 사람 이름·동물·이모지 | `players.dog`, `players.cat` | 키 이름은 내부용. 모델은 강아지/고양이 고정 (바꾸려면 RECIPES) |
| 사귄 날 | `anniversary` | 이 날이 1일. 100일 단위·주년 이벤트 자동 |
| 생일 | `birthdays` | `[월, 일]` |
| 숨겨진 편지 | `letter.to/from/text` | 받는 사람 캐릭터로 들어가면 편지가 열림 |
| 쪽지 문구 5장 | `hints` | 위치는 고정. 문구만 |
| 저장 파일 이름 | `fileName` | 사진/녹화 |

## 4. 코드 수정이 필요한 요청
"숨겨진 강아지 찾기", 섬 지형 변경, 새 건물 등은 `docs/RECIPES.md` 를 본다.
원칙: **엔진에 옵션을 추가하고 config 로 켠다.** 기본값은 원본 동작 그대로. 바꾼 내용은 NOTES.md 의 "코드 변경"에 적는다.

## 5. 확인
```bash
npm run build -- minsu-jieun
npm test -- minsu-jieun          # 스크린샷: tests/shots/minsu-jieun-*.png
npm test -- our-island           # 엔진을 고쳤다면 원본도
```
두 명 접속은 `CLAUDE.md` 의 로컬 테스트로. 기념일 이벤트는 `?date=` 로 미리 보기.

## 6. 배포 & 전달
### A. 같은 사이트 하위 주소 (기본, 제일 간단)
```bash
npm run publish -- minsu-jieun   # → v/minsu-jieun/index.html
git add -A && git commit -m "minsu-jieun 버전 추가" && git push
```
1~2분 뒤 `https://yechan0406-tech.github.io/our-island/v/minsu-jieun/` 를 두 사람에게 전달.
⚠️ 공개 저장소라 편지 내용이 소스에 보인다. 의뢰인에게 괜찮은지 확인.

### B. 파일로 전달
`dist/minsu-jieun/index.html` 한 파일만 보내면 된다. 두 사람이 각자 이 파일을 크롬으로 열어도 같이 접속된다 (같은 room).
웹 호스팅 없이 쓰려면 이 방법. 단, 파일로 열면 일부 브라우저에서 마이크 권한이 막힐 수 있어 A 를 우선 권한다.

### C. 별도 비공개 저장소
편지 내용을 공개하면 안 될 때. 새 저장소에 `dist/<id>/index.html` 을 `index.html` 로 올리고 Pages(또는 Netlify 등) 연결.

## 7. 전달 메시지 예시
> 🏝️ 두 분의 섬이 준비됐어요! 링크: (주소)
> 1. 두 분 다 같은 링크를 크롬/사파리로 열어요 (폰도 돼요)
> 2. 각자 캐릭터를 고르고 "섬에 가기" → 먼저 들어온 사람의 섬에 자동으로 놀러 가요
> 3. 마이크를 허용하면 목소리로 얘기할 수 있어요
> 4. 집 앞 우편함부터 쪽지를 따라가 보세요 💌
