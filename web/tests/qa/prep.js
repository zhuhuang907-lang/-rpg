// 开局一次查齐：开场写完就能写下一步，后台把该做的一口气做完（没做成的当场再做），不锁输入框；界面不写「上回没推成」「下一回再查」（R-279，原先 R-119 的锁输入改掉）
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {}); const p = await b.newPage();
  const errs = []; p.on('pageerror', e => errs.push('page: ' + e.message)); const bad = m => errs.push(m);
  await p.goto('http://127.0.0.1:' + (process.env.GAME_PORT || 8793) + '/'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(1500);
  await p.fill('#qText', '乾隆二十二年扬州的盐商'); await p.click('#bStart');
  await p.waitForFunction(() => document.querySelector('#said') || (typeof PREP !== 'undefined' && PREP), null, { timeout: 300000, polling: 200 });
  let mid = null;
  for (let i = 0; i < 40; i++) {
    const now = await p.evaluate(() => ({ prep: typeof PREP !== 'undefined' && !!PREP, busy: !!BUSY, said: !!document.querySelector('#said'), sendOff: !!((document.querySelector('#bSend') || {}).disabled), note: (document.querySelector('#prepNote') || {}).innerText || '', lock: !!document.querySelector('.thinking') }));
    if (now.prep) { mid = now; break; }
    if (now.said && !now.prep && i > 8) break;
    await p.waitForTimeout(250);
  }
  if (mid && (mid.busy || !mid.said || mid.sendOff || mid.lock || !/可以写下一步/.test(mid.note))) bad('开场写出来了还锁着输入框，或没写明可以接着写：' + JSON.stringify(mid));
  await p.waitForFunction(() => !PREP && !BUSY && S && document.querySelector('#said'), null, { timeout: 600000, polling: 300 });
  const after = await p.evaluate(() => ({ econ: !!S.econ, fam: S.famQ != null || arr(S.household).length > 0 || !familyDue(S), est: !S.estateDue, left: bgJobs(S, null, null).filter(j => { try { return j.due() && !/^(press|agenda|compact|world|sync|pol|digest)$/.test(j.id); } catch (_) { return false; } }).map(j => j.id), body: document.body.innerText }));
  if (!after.est) bad('查齐放行了，家底还没立');
  if (after.left.length > 3) bad('查齐放行时还有一堆没做：' + after.left.join('、'));
  if (/上回没推成|下一回再查|下一回就能办|再点一次试试/.test(after.body)) bad('界面还写着上回没推成、下一回再查');
  console.log('PREP', JSON.stringify({ mid: mid.prep, left: after.left })); console.log('ERRS', JSON.stringify(errs)); await b.close();
})();
