# 🏝️ 섬 게임 — 커플용 3D 브라우저 게임

둘이 같은 링크로 들어와 섬을 걷고, 목소리로 얘기하고, 손잡고, 벤치·소파·침대에서 쉬고, 쪽지를 따라 숨겨진 편지를 찾는 게임.
브라우저 하나로 돌아가는 HTML 파일 한 개. PC·폰 모두 지원.

**버전(variant)** 마다 이름·날짜·편지·쪽지를 바꿔 여러 커플용으로 만들 수 있어요.

| 버전 | 주소 |
|---|---|
| `our-island` (찬이 🐶 & 형이 🐱, 원본) | https://yechan0406-tech.github.io/our-island/ |
| 그 외 | `https://yechan0406-tech.github.io/our-island/v/<id>/` |

## 새 버전 만들기 (요약)
```bash
npm install
npm run new -- <id>            # variants/<id>/config.js 생성 → ✏️ 채우기
npm run build -- <id>
npm test -- <id>
npm run publish -- <id>        # v/<id>/index.html 로 복사 → 커밋 & 푸시
```
자세히: [docs/NEW_VARIANT.md](docs/NEW_VARIANT.md) · 의뢰 질문지: [docs/INTAKE.md](docs/INTAKE.md) · 코드 수정 레시피: [docs/RECIPES.md](docs/RECIPES.md) · 코드 지도: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) · Claude 작업 지침: [CLAUDE.md](CLAUDE.md)

## 폴더
```
src/            게임 엔진 (game.js) + 화면 틀 (index.html)
variants/       버전별 설정 (_template = 새 버전 틀)
docs/           문서
scripts/        new-variant.js
tests/          smoke.js (Playwright 자동 점검)
build.js        한 파일 HTML 빌드
index.html, v/  GitHub Pages 배포 파일 (publish 로 생성, 직접 수정 X)
```

## 조작
| 조작 | PC | 모바일 |
|---|---|---|
| 이동 / 달리기 | WASD·방향키 / Shift | 왼쪽 조이스틱 (끝까지 밀면 달리기) |
| 손잡기·앉기·눕기·쪽지·편지 | E 또는 Space | 분홍 버튼 |
| 감정표현 | 1~4 | 이모지 버튼 |
| 마이크 / 사진 / 녹화 | M / P / R | 🎙️ / 📷 / ⏺️ |
| 침대에서 뒤척이기 | A / D | 조이스틱 좌우 |
| 카메라 | 드래그 회전, 휠 줌 | 화면 드래그 |
| 쇼츠 촬영 모드 | V (C 카메라 · N 이름표) | 🎬 |

## 🎬 쇼츠 촬영 모드
`V`나 🎬 버튼을 누르거나 주소 뒤에 `?shorts=1`을 붙이면 켜져요.
- 화면이 세로 9:16(1080×1920)으로 바뀌고 UI가 숨겨져요.
- 이 모드에서 ⏺️로 녹화하면 세로 영상이 저장돼요. 편지·쪽지 카드와 알림 문구도 영상 안에 같이 찍혀요.
- `C` 카메라 프리셋: 따라가기 → 빙글빙글(자동 회전) → 얼굴 클로즈업(정면, 벤치에서 특히 예뻐요) → 하늘에서(크레인 샷)
- `N` 이름표 끄기/켜기 (클로즈업에선 자동으로 숨김)
- 컴퓨터가 버벅이면 `?shorts=720`(720×1280)
- 녹화 중 표시는 이 모드에서도 두 사람 화면에 그대로 떠요.

## 미리보기용 주소 옵션
- `?reset=1` 쪽지/편지 진행도 초기화 (같이 하기 전에 한 번)
- `?date=2027-02-26` 그 날짜로 (100일·주년·생일 이벤트 확인)
- `?hour=18` 노을, `?hour=22` 밤
- `?shorts=1` 쇼츠 촬영 모드로 시작
