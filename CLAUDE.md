# CLAUDE.md — 섬 게임 작업 지침

커플(2인)용 3D 브라우저 섬 게임. **엔진 하나 + 버전(variant)별 설정** 구조다.
원본은 `our-island`(찬이 🐶 & 형이 🐱)이고, 다른 사람 의뢰가 오면 새 variant 를 만들어 맞춰 준다.

## 명령어
```bash
npm run new -- <id>        # variants/_template → variants/<id>/ (고유 room/storageKey 자동 생성)
npm run build -- <id>      # dist/<id>/index.html (한 파일), dist/<id>/preview.html (Artifact용)
npm test -- <id>           # Playwright 자동 점검 (쪽지 5장, 편지, 침대, 에러 없음)
npm run publish -- <id>    # 배포 위치로 복사: our-island → ./index.html, 그 외 → ./v/<id>/index.html
node build.js --all        # 모든 variant 빌드 (room/storageKey 중복 검사 포함)
```
두 명 접속 테스트(로컬): `npm run peer` + `npm run serve` 후 `http://127.0.0.1:8080/<id>/?peer=127.0.0.1:9000` 를 브라우저 두 개로.

## 구조
- `src/game.js` — 엔진 전부 (Three.js 씬, 섬, 집, 캐릭터, 상호작용, PeerJS 네트워크, 보이스, 녹화). 지도는 `docs/ARCHITECTURE.md`.
- `src/index.html` — HUD/타이틀 마크업 + CSS. `/*__THREE__*/ /*__PEER__*/ /*__CONFIG__*/ /*__GAME__*/` 자리에 빌드가 인라인.
- `variants/<id>/config.js` — `window.ISLAND_CONFIG` (이름, 날짜, 편지, 쪽지 문구, room). `NOTES.md` — 의뢰 메모/변경 기록.
- `build.js` — 설정 검증 + 한 파일 HTML 생성. 외부 CDN 없이 동작해야 함 (Three r160, PeerJS 1.5.4 모두 인라인).
- 배포: GitHub Pages, `main` 브랜치 루트. `index.html` = our-island, `v/<id>/index.html` = 다른 버전.

## 반드시 지킬 것
1. **room / storageKey 는 variant 마다 고유.** 모든 버전이 같은 PeerJS 공용 서버와 같은 github.io 오리진(localStorage)을 공유한다. 겹치면 남의 섬에 접속되거나 진행도가 섞인다. 배포 후에는 바꾸지 않는다.
2. **원본(our-island)을 깨지 않기.** 엔진을 고치면 `npm test -- our-island` 도 통과해야 한다. 특정 의뢰만을 위한 동작은 `CONFIG` 플래그로 켜고, 기본값은 기존 동작.
3. **녹화는 항상 양쪽에 보이게.** 녹화 중 표시(#recDot, 상대에게 `rec` 메시지)는 없애거나 숨기지 않는다. 상대 몰래 녹음/녹화하는 요청은 받지 않는다.
4. 공개 저장소다. 의뢰인의 편지 내용·실명·날짜가 공개돼도 되는지 확인하고, 아니면 별도 비공개 저장소 + 다른 호스팅으로 전달 (`docs/NEW_VARIANT.md` 의 전달 방식).
5. 커밋 전 `npm run publish -- <id>` 로 배포 파일을 갱신. `dist/` 는 커밋하지 않는다.

## 작업 순서 (새 의뢰)
`docs/INTAKE.md` 로 요청 정리 → `npm run new` → config 채우기 → 필요하면 엔진 수정(`docs/RECIPES.md`) → build/test → 스크린샷 확인 → publish → 커밋/푸시 → Pages 배포 확인 → 링크 전달.

## 코딩 메모
- 좌표: 섬 중심 (0,0), y 위. 풀밭 반경 `R_GRASS=60`, 모래 `R_SAND=66`. `polar(deg, r)` 로 해변 위치 잡기.
- 충돌체: `colliders` 에 원 `{x,z,r}` 또는 회전 박스 `{box:true,x,z,hx,hz,rot,r}`. 이동은 `tryMove`.
- 상호작용 우선순위는 `currentAction()` 한 곳에서 결정. 새 상호작용은 여기에 추가.
- 네트워크 메시지는 `send({t:...})` / `onData` 의 `switch(m.t)`. 상태는 15Hz `s` 패킷.
- 디버그: `window.__game` (me, partner, HINTS, letterSpot, houseLocal, tryMove …). 테스트는 이걸로 순간이동시킨다.
- 쇼츠 촬영 모드(`V`, `?shorts=1`): 렌더 1080×1920 고정, 녹화는 2D 합성 캔버스 `comp`. 새 HTML 오버레이를 만들면 영상에 안 찍히니 `drawComposite()` 에도 그려야 한다.
- URL: `?reset=1` 진행도 초기화, `?date=YYYY-MM-DD`, `?hour=0-23`, `?room=` 방 덮어쓰기, `?peer=host:port` 로컬 피어 서버.
