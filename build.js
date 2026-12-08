/* 빌드: node build.js [variant...] [--all] [--publish]
   - variant 생략 시 our-island
   - dist/<id>/index.html (배포용 한 파일), dist/<id>/preview.html (Artifact 미리보기용)
   - --publish : 저장소에 배포 위치로 복사
       our-island → ./index.html (기존 주소 유지)
       그 외      → ./v/<id>/index.html  (https://<user>.github.io/our-island/v/<id>/) */
const fs = require('fs'), path = require('path');
const args = process.argv.slice(2), publish = args.includes('--publish');
const all = fs.readdirSync('variants').filter(d => !d.startsWith('_') && fs.existsSync(`variants/${d}/config.js`));
let ids = args.includes('--all') ? all : args.filter(a => !a.startsWith('--'));
if (!ids.length) ids = ['our-island'];
const DEFAULT = 'our-island';

function loadConfig(id) {
  const src = fs.readFileSync(`variants/${id}/config.js`, 'utf8');
  const window = {}; new Function('window', src)(window);
  return { src, cfg: window.ISLAND_CONFIG };
}
function validate(id, c) {
  const err = [];
  const need = ['id', 'title', 'subtitle', 'fileName', 'players', 'anniversary', 'birthdays', 'letter', 'room', 'storageKey', 'hints'];
  for (const k of need) if (c[k] == null) err.push(`${k} 없음`);
  if (c.id !== id) err.push(`id(${c.id})가 폴더 이름(${id})과 다름`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(c.anniversary || '')) err.push('anniversary 형식은 YYYY-MM-DD');
  for (const k of ['dog', 'cat']) {
    const p = c.players?.[k]; if (!p?.name || !p?.emoji || !p?.animal) err.push(`players.${k} 에 name/animal/emoji 필요`);
    const b = c.birthdays?.[k]; if (!Array.isArray(b) || b.length !== 2) err.push(`birthdays.${k} 는 [월, 일]`);
  }
  if (!['dog', 'cat'].includes(c.letter?.to) || !['dog', 'cat'].includes(c.letter?.from)) err.push('letter.to/from 은 dog 또는 cat');
  if (!Array.isArray(c.hints) || c.hints.length !== 5) err.push('hints 는 정확히 5개 (위치가 5곳)');
  if (/__/.test(c.room + c.storageKey + c.id)) err.push('room/storageKey 가 템플릿 그대로임 (npm run new 로 만드세요)');
  return err;
}
// room / storageKey 는 모든 버전 사이에서 고유해야 함 (같은 github.io 도메인 + 같은 PeerJS 서버를 공유하므로)
const seen = { room: {}, storageKey: {} };
for (const id of all) {
  const { cfg } = loadConfig(id);
  for (const k of ['room', 'storageKey']) {
    if (seen[k][cfg[k]]) { console.error(`✖ ${k} "${cfg[k]}" 가 ${seen[k][cfg[k]]} 와 ${id} 에서 겹쳐요`); process.exit(1); }
    seen[k][cfg[k]] = id;
  }
}

const esc = (s) => s.replace(/<\/script/gi, '<\\/script');
const template = fs.readFileSync('src/index.html', 'utf8');
const libs = {
  '/*__THREE__*/': fs.readFileSync('node_modules/three/build/three.min.js', 'utf8'),
  '/*__PEER__*/': fs.readFileSync('node_modules/peerjs/dist/peerjs.min.js', 'utf8').replace(/\/\/# sourceMappingURL=.*$/m, ''),
  '/*__GAME__*/': fs.readFileSync('src/game.js', 'utf8'),
};
for (const id of ids) {
  if (!fs.existsSync(`variants/${id}/config.js`)) { console.error(`✖ variants/${id}/config.js 가 없어요`); process.exit(1); }
  const { src, cfg } = loadConfig(id), err = validate(id, cfg);
  if (err.length) { console.error(`✖ ${id}:\n  - ` + err.join('\n  - ')); process.exit(1); }
  let html = template.replace('<title>섬</title>', `<title>${cfg.title.replace(/</g, '&lt;')}</title>`);
  for (const [k, v] of Object.entries({ ...libs, '/*__CONFIG__*/': src })) html = html.split(k).join(esc(v));
  const out = `dist/${id}`; fs.mkdirSync(out, { recursive: true });
  fs.writeFileSync(`${out}/index.html`, html);
  // Artifact 미리보기 (혼자 모드만, 문서 골격 제거)
  const pv = html
    .replace('<script>', '<script>window.__PREVIEW=1;</script><script>')
    .replace(/<!doctype html>\s*<html lang="ko">\s*<head>\s*<meta charset="utf-8">\s*<meta name="viewport"[^>]*>\s*/i, '')
    .replace(/<\/head>\s*<body>/, '')
    .replace(/<\/body>\s*<\/html>\s*$/, '');
  fs.writeFileSync(`${out}/preview.html`, pv);
  let dest = '';
  if (publish) {
    dest = id === DEFAULT ? 'index.html' : `v/${id}/index.html`;
    fs.mkdirSync(path.dirname(dest), { recursive: true }); fs.writeFileSync(dest, html);
  }
  console.log(`✔ ${id}  ${out}/index.html ${(html.length / 1024).toFixed(0)}KB${dest ? '  → ' + dest : ''}`);
}
