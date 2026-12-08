/* 자동 점검: npm test -- [variant]   (먼저 npm run build -- <variant>)
   혼자 모드로 열어서 → 에러 없음, 타이틀/이름 반영, 쪽지 5장 순서대로 읽힘, 편지 도달 가능, 집/침대 동작 확인.
   스크린샷: tests/shots/<variant>-*.png (git 에는 안 올라감) */
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const id = process.argv[2] || 'our-island';
const file = path.resolve(`dist/${id}/index.html`);
if (!fs.existsSync(file)) { console.error(`✖ ${file} 없음 — 먼저 npm run build -- ${id}`); process.exit(1); }
const window = {}; new Function('window', fs.readFileSync(`variants/${id}/config.js`, 'utf8'))(window);
const C = window.ISLAND_CONFIG, SHOTS = path.resolve('tests/shots'); fs.mkdirSync(SHOTS, { recursive: true });
let fails = 0; const check = (ok, msg) => { console.log(`${ok ? '✔' : '✖'} ${msg}`); if (!ok) fails++; };

const server = http.createServer((q, s) => { s.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); fs.createReadStream(file).pipe(s); });
(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const port = server.address().port, browser = await chromium.launch();
  const p = await (await browser.newContext({ viewport: { width: 1000, height: 640 } })).newPage();
  const errors = []; p.on('pageerror', e => errors.push(e.message));
  await p.goto(`http://127.0.0.1:${port}/?hour=15&reset=1`);
  check((await p.title()) === C.title, `탭 제목 "${C.title}"`);
  check((await p.textContent('.char[data-who=cat] .nm')) === C.players.cat.name, `캐릭터 이름 ${C.players.dog.name} / ${C.players.cat.name}`);
  await p.click(`[data-who=${C.letter.to}]`); await p.click('#soloBtn'); await p.waitForTimeout(2500);
  check(await p.evaluate(() => !!window.__game), '게임 시작됨');
  await p.screenshot({ path: `${SHOTS}/${id}-start.png` });

  const tp = (pt) => p.evaluate((pt) => { const g = __game; for (let r = 0.6; r < 2.2; r += 0.2) for (let a = 0; a < 6.28; a += 0.2) { const x = pt.x + Math.cos(a) * r, z = pt.z + Math.sin(a) * r; if (g.walkable(x, z) && !g.colliders.some(c => !c.box && Math.hypot(c.x - x, c.z - z) < c.r + 0.4)) { g.me.pos.set(x, 0, z); return true; } } return false; }, pt);
  const n = await p.evaluate(() => __game.HINTS.length);
  for (let i = 0; i < n; i++) {
    const pt = await p.evaluate((i) => { const v = __game.HINTS[i].pos; return { x: v.x, z: v.z }; }, i);
    const placed = await tp(pt); await p.waitForTimeout(900);
    await p.keyboard.press('KeyE'); await p.waitForTimeout(400);
    const body = await p.evaluate(() => document.querySelector('#paper .body')?.textContent || '');
    const prog = await p.evaluate(() => __game.hints);
    check(placed && prog === i + 1 && body === C.hints[i], `쪽지 ${i + 1} 읽힘 (진행 ${prog}/${n})`);
    await p.keyboard.press('Escape'); await p.waitForTimeout(200);
  }
  const ls = await p.evaluate(() => ({ x: __game.letterSpot.x, z: __game.letterSpot.z }));
  await tp(ls); await p.waitForTimeout(900);
  check(/병|편지/.test(await p.textContent('#prompt')), '편지 위치 도달 가능');
  await p.keyboard.press('KeyE'); await p.waitForTimeout(500);
  check((await p.textContent('#paper')).includes(C.letter.text), '편지 내용 표시');
  await p.screenshot({ path: `${SHOTS}/${id}-letter.png` });
  await p.keyboard.press('Escape');

  // 집: 침대 눕기
  await p.evaluate(() => { const g = __game, v = g.houseLocal(g.BED.x - 1.9, g.BED.z); g.me.pos.set(v.x, 0, v.z); });
  await p.waitForTimeout(1200); await p.keyboard.press('KeyE'); await p.waitForTimeout(800);
  check(await p.evaluate(() => !!__game.me.lie), '침대 눕기');
  await p.screenshot({ path: `${SHOTS}/${id}-house.png` });

  check(errors.length === 0, `페이지 에러 없음${errors.length ? ': ' + errors.join(' | ') : ''}`);
  await browser.close(); server.close();
  console.log(fails ? `\n✖ ${fails}개 실패` : `\n✔ ${id} 전부 통과 (스크린샷: tests/shots/)`);
  process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); server.close(); process.exit(1); });
