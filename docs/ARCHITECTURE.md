# 코드 지도 (`src/game.js`)

한 파일, 위에서 아래로 실행된다. 섹션 주석(`/* ---------- 이름 ---------- */`)으로 찾으면 된다. 줄 번호는 바뀌니 이름으로 검색.

| 섹션 | 핵심 이름 | 무엇 |
|---|---|---|
| 맨 위 | `CONFIG` | `window.ISLAND_CONFIG` (variant 설정) |
| utils | `store`, `callName`/`subj`/`nick`, `rng` | localStorage(접두사 `CONFIG.storageKey`), 한국어 조사 처리, 시드 난수 |
| date & events | `today`, `dayCount`, `todaysEvents` | 1일/100일/주년/생일 판정 (`?date=` 로 테스트) |
| renderer / scene, lights & sky | `mat`, `mesh`, `applySky`, `currentHour` | 렌더러, 시간대별 하늘·조명 (`?hour=`) |
| world | `R_GRASS`, `walkable`, `groundY`, `PATHS`, `tree`, `rock`, `polar`, `colliders` | 섬 지형, 길, 나무(InstancedMesh), 바위, 충돌체 |
| world › 집 | `HOUSE`, `houseLocal`, `toHouseLocal`, `insideHouse`, `houseBox`, `wallsG`/`roofG`/`furnG`, `BED`, `bedSlotPos` | 들어갈 수 있는 집. 가구는 집 로컬 좌표로 배치 |
| world › 랜드마크 | `POND`, `LIGHTHOUSE`, `GIANT`, `STUMP`, `PIER`, `benches` | 쪽지 위치의 기준점 |
| world › 편지 위치 | `LETTER_DEG`, `letterSpot`, `rockPair` | 해변 바위 두 개 사이 + 가짜 바위쌍 5곳 |
| hint notes | `HINTS`, `hintProgress`, `refreshHints` | 쪽지 5장 (위치는 여기, 문구는 `CONFIG.hints`) |
| hidden letter | `bottle`, `sparkle` | 편지 병 모델, 반짝이 (쪽지 다 읽어야 보임) |
| characters | `makeAnimal(kind)`, `animateAnimal`, `showEmote` | 강아지/고양이 모델과 애니메이션 |
| celebrations | `setupCelebration`, `launchFirework` | 기념일/생일 장식, 불꽃놀이 |
| state / input | `me`, `partner`, 키 입력, 조이스틱 | |
| interactions | `currentAction()` ← **상호작용의 단일 진입점**, `sitDown`, `lieDown`, `toss`, `addLog`, `requestHold` | 우선순위대로 하나만 반환 → E/버튼 |
| letter | `openLetter`, `openHint`, `openHintList` | 편지/쪽지 모달 |
| emotes / photo / recording | `takePhoto`, `startRec`… | 녹화는 양쪽에 표시됨 (지우지 말 것) |
| shorts mode | `shorts`, `toggleShorts`, `shortsCamera`, `comp`/`drawComposite` | 9:16 렌더(1080×1920), 카메라 프리셋, 녹화용 2D 합성(게임 + 편지 카드 + 알림). 쇼츠 녹화는 `comp` 를 찍음 |
| voice | `localStream`, `toggleMic` | 마이크, 말할 때 말풍선 |
| networking | `ROOM`, `HOST_ID`, `startNet`, `onData`, `send`, `netTick` | PeerJS. 고정 호스트 ID 를 먼저 잡는 쪽이 호스트, 실패하면 게스트 |
| game loop | `loop`, `moveMe`, `tryMove`, 카메라 | 매 프레임 |
| title / start | 타이틀 채우기, `pick`, `start` | |
| 끝 | `window.__game` | 테스트/디버그용 핸들 |

## 네트워크 메시지
| t | 방향 | 내용 |
|---|---|---|
| `hi` / `hi2` | 접속 시 | 캐릭터 종류, 쪽지 진행도 |
| `s` | 15Hz | 위치, 방향, 이동/달리기, 앉기 `sit`, 눕기 `lie:[slot, rollT]`, 손잡기 |
| `emote` | | 감정표현 번호 |
| `holdReq` / `holdAccept` / `holdRelease` | | 손잡기 |
| `hint` | | 쪽지 진행도 (둘 중 큰 값으로 맞춤) |
| `letter` | | 편지 찾음 알림 |
| `fire` | | 장작 넣기 |
| `rec` | | 녹화 중 표시 |
새 메시지 추가 = `send({t:'x', ...})` + `onData` 의 `case 'x'`. 구버전 클라이언트는 모르는 `t` 를 무시한다.

## 빌드 파이프라인
`src/index.html` 의 자리표시자에 `three.min.js`, `peerjs.min.js`, `variants/<id>/config.js`, `src/game.js` 를 순서대로 인라인 → `dist/<id>/index.html`.
`preview.html` 은 `window.__PREVIEW=1` (혼자 모드만, 녹화/사진 버튼 숨김) + 문서 골격 제거 → Claude Artifact 용.
