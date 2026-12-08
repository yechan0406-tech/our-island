/* 🏝️ 우리의 섬 — 찬이 & 형이 (원본 버전, 라이브: /our-island/)
   ⚠️ room / storageKey 는 배포 후 바꾸지 마세요. 바꾸면 진행도가 초기화되고 접속 방이 갈라져요. */
window.ISLAND_CONFIG = {
  id: 'our-island',
  title: '우리의 섬',
  subtitle: '찬이 & 형이의 작은 섬',
  fileName: '우리의섬',                       // 사진/녹화 파일 이름 앞부분
  players: {
    dog: { name: '찬이', animal: '강아지', emoji: '🐶' },
    cat: { name: '형이', animal: '고양이', emoji: '🐱' },
  },
  anniversary: '2026-11-19',                // 사귄 날 (이 날이 1일)
  birthdays: { dog: [4, 6], cat: [8, 2] },  // [월, 일]
  letter: { to: 'cat', from: 'dog', text: '예형아 사랑해 ♥' },
  room: 'yy-ourisland-1119',                // 접속 방 이름 — 버전마다 반드시 달라야 함
  storageKey: 'ourisland',                  // localStorage 접두사 — 버전마다 반드시 달라야 함
  // 쪽지 5장 (순서 = 위치 고정: 우편함 → 연못 → 부두 끝 → 그루터기 → 큰 나무 → 편지)
  hints: [
    '물 위에 동그란 잎사귀가\n떠 있는 곳에\n다음 쪽지를 놓아뒀어 🍃',
    '바다 쪽으로 길게 뻗은\n나무 길 끝,\n벤치 옆을 살펴봐 ⚓',
    '뾰족뾰족 초록 나무들이\n빽빽한 숲 한가운데,\n버섯이 자라는\n나무 그루터기를 찾아봐 🍄',
    '분홍 꽃이 가득한 숲 속에\n섬에서 제일 오래된\n커다란 나무가 있어.\n그 나무 밑동을 찾아봐 🌸',
    '하얀 등대에서\n해변을 따라 걷다 보면\n커다란 바위 두 개가\n나란히 있어.\n그 사이에 반짝이는 게\n숨어 있어 ✨',
  ],
};
