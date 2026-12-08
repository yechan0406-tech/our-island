# 자주 나올 수정 레시피

원칙: **엔진(`src/game.js`)에 옵션을 추가하고, variant 의 `config.js` 에서 켠다.** 옵션이 없으면 원본(our-island)과 똑같이 동작해야 한다.
끝나면 `npm test -- <id>` 와 `npm test -- our-island` 둘 다 통과시킨다. 바꾼 내용은 `variants/<id>/NOTES.md` 에 기록.

---

## 1. 보물을 편지 대신 다른 것으로 (예: 숨겨진 강아지 찾기)
관련 코드: `hidden letter (bottle)` 섹션의 `bottle`, `currentAction()` 의 `letterSpot` 줄, `openLetter()`, 게임 루프의 `bottle.position.y = ...` (둥실 애니메이션).

1. config 에 옵션 추가:
   ```js
   treasure: { kind: 'puppy', prompt: '🐶 숨어 있는 강아지 안아주기', title: '찾았다!' },
   ```
2. `bottle` 그룹을 만드는 블록을 `CONFIG.treasure?.kind` 로 분기. 강아지 모델은 `makeAnimal('dog')` 를 재사용하되
   반환값의 `root` 를 `letterSpot` 에 두고 `tag`(이름표)는 `visible=false`, 크기는 `root.scale.setScalar(0.6)`.
   매 프레임 `animateAnimal(a, dt, t, false, false, true)` 를 불러 꼬리를 흔들게 한다.
3. `currentAction()` 의 편지 줄 텍스트를 `CONFIG.treasure?.prompt ?? '반짝이는 병 열어보기'` 로.
4. `openLetter()` 는 그대로 두면 찾은 뒤 편지가 나온다 ("강아지가 편지를 물고 있었다"). 편지 없이 끝내려면 분기해서 하트/불꽃놀이만.
5. 강아지가 도망 다니는 버전: 다가가면(`partnerDist` 처럼 거리 계산) `letterSpot` 을 다음 후보 지점으로 옮기는 상태 머신 추가. 후보는 `walkable()` 로 검사.
6. 원격 동기화: 찾았을 때 이미 `send({t:'letter'})` 가 나가므로 상대 화면 알림은 그대로 동작.

## 2. 편지/쪽지 위치 바꾸기
- 편지: `LETTER_DEG`(해변 각도), `polar(deg, 62.2)`. 가짜 바위쌍 목록 `for (const d of [40, 135, 205, 255, -70])` 과 겹치지 않게.
- 쪽지: `HINTS` 배열의 `pos`. 각 위치 2.2 안에 걸어서 설 수 있는 자리가 있어야 한다 (테스트가 검사).
- variant 별로 위치를 다르게 하려면 config 에 `letterDeg`, `hintPos` 같은 옵션을 추가하고 `?? 기본값` 으로.
- 쪽지 문구는 위치를 설명하므로 위치를 바꾸면 `hints` 문구도 같이.

## 3. 쪽지 개수 바꾸기
`HINTS` 배열 길이를 바꾸고, `build.js` 의 `validate()` 에 있는 `hints.length !== 5` 검사를 `HINTS` 길이에 맞게 (또는 config 의 `hintSpots` 길이와 비교하도록) 수정.
10–15분 플레이 기준이 5장이다. 3장 ≈ 5–7분.

## 4. 다른 동물 캐릭터 (토끼, 곰 …)
`makeAnimal(kind)` 가 `isDog` 로 귀·꼬리·색을 나눈다. 새 kind 를 추가할 때 **플레이어 슬롯 키(dog/cat)는 그대로 두고**
config 에 `players.dog.model = 'bunny'` 처럼 모델만 지정하게 하는 게 안전하다 (네트워크/저장 코드가 dog/cat 슬롯을 가정함).
`makeAnimal` 에 `model` 인자를 받아 귀/꼬리 메쉬만 분기.

## 5. 색 바꾸기
- 캐릭터 털색: `makeAnimal` 의 `main`, `light`. config 에 `players.dog.color` 를 추가해 덮어쓰기.
- UI 분홍 포인트: `src/index.html` CSS 의 `#ff6f9c` 계열. 버전별로 바꾸려면 config 에 `theme` 을 두고 시작 시 CSS 변수로 주입.

## 6. 새 장소/건물 추가 (예: 둘이 처음 간 카페)
1. 위치: 비어 있는 곳을 고른다 (집 `HOUSE`, 연못, 등대, 숲 중심과 거리 두기). `walkable(x,z)` 가 true 인 곳.
2. 모델: `mesh(geometry, mat(색), x, y, z, parent)` 로 조립. 그룹에 묶어 회전.
3. 충돌: `colliders.push({x, z, r})` 또는 박스 `{box:true, x, z, hx, hz, rot, r: Math.hypot(hx,hz)}`.
4. 길: `PATHS` 에 `[[시작x,z],[끝x,z]]` 추가하면 길 돌과 나무 회피가 자동.
5. 나무가 건물을 덮으면 숲 생성 루프의 회피 거리 조건에 추가.
6. 들어갈 수 있는 건물이 필요하면 `HOUSE` 블록 (벽 그룹 `wallsG` 를 안에 들어가면 낮추는 방식) 을 참고해 복제.

## 7. 새 상호작용 (예: 그네 타기, 사진 찍는 자리)
1. `currentAction()` 에 우선순위에 맞게 `if (조건) return { icon, text, fn }` 추가.
2. 상태가 상대에게 보여야 하면 `me` 에 필드 추가 → 게임 루프의 `s` 패킷에 실어 보내고 `onData` 의 `case 's'` 에서 `partner` 에 반영.
3. 일회성 이벤트면 `send({t:'새이름'})` + `onData` 에 `case`.

## 8. 기념일 이벤트 추가 (예: 크리스마스, 첫 여행 날)
`todaysEvents()` 에 날짜 조건과 `{kind, text}` 를 추가하고, `setupCelebration()` 에서 kind 별 장식. config 에 `extraDays: [{date:'12-25', text:'🎄 메리 크리스마스'}]` 처럼 두면 재사용 가능.

## 9. 섬 크기
`R_GRASS`, `R_SAND` 를 바꾸면 해변 기준 `polar(..., 62.2)` 같은 값들도 비례해서 바꿔야 한다. 숲/쪽지/편지 좌표가 고정값이 많아서 큰 작업. 가능하면 피하고, 필요하면 테스트 스크린샷으로 전부 확인.
