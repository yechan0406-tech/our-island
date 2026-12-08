/* 새 버전 만들기: npm run new -- <id>
   id 는 영문 소문자/숫자/하이픈 (주소에 들어가요: /our-island/v/<id>/) */
const fs = require('fs'), crypto = require('crypto');
const id = process.argv[2];
if (!id || !/^[a-z0-9][a-z0-9-]{1,30}$/.test(id)) { console.error('사용법: npm run new -- <id>   (영문 소문자, 숫자, 하이픈)'); process.exit(1); }
const dir = `variants/${id}`;
if (fs.existsSync(dir)) { console.error(`✖ ${dir} 이미 있어요`); process.exit(1); }
const rand = crypto.randomBytes(4).toString('hex');
const src = fs.readFileSync('variants/_template/config.js', 'utf8')
  .replace(/^\/\*[\s\S]*?\*\/\n/, `/* ${id} — docs/NEW_VARIANT.md 참고. ✏️ 표시를 채우세요. */\n`)
  .replace('__ID__', id).replace('__ROOM__', `${id}-${rand}`).replace('__STORAGE__', `island-${id}`);
fs.mkdirSync(dir, { recursive: true });
fs.writeFileSync(`${dir}/config.js`, src);
fs.writeFileSync(`${dir}/NOTES.md`, `# ${id}\n\n- 의뢰인: \n- 요청일: \n- 전달 방식: (같은 사이트 /v/${id}/ | 별도 저장소)\n\n## 요청 내용\n- \n\n## 코드 변경 (config 밖에서 바꾼 것)\n- 없음\n\n## 체크\n- [ ] config ✏️ 다 채움\n- [ ] npm test -- ${id} 통과\n- [ ] 둘이 접속 테스트\n- [ ] 배포 & 링크 전달\n`);
console.log(`✔ ${dir}/config.js, ${dir}/NOTES.md 생성 (room: ${id}-${rand})\n다음: config.js 의 ✏️ 채우기 → npm run build -- ${id} → npm test -- ${id}`);
