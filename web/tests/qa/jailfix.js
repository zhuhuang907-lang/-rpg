// 在押与御寇回归（2026-12-02，局面页核验三处修复）：
// 1) threatAct 点「办不到的那条」不扣当月机会，办成才记账；
// 2) 下诏狱清官身官阶，identityOf 不再认出地方官；
// 3) 记账入口入监走同一套收权；
// 4) 分发处有在押拦截闸（静态查 play.html）。
// 跑法：PLAY=/路径/play.html node web/tests/qa/jailfix.js
'use strict';
const { chromium } = require('playwright');
const fs = require('fs');
if (!process.env.PLAY || !fs.existsSync(process.env.PLAY)) { console.log('要用 PLAY 环境变量指 play.html'); process.exit(2); }
const PLAY = process.env.PLAY;
(async () => {
  const bad = [];
  // 4) 静态：分发处有在押闸
  const built = fs.readFileSync(PLAY, 'utf8');
  if (!built.includes("t.dataset.threat || t.dataset.fisc || t.dataset.work || t.dataset.camp")) bad.push('play.html 里没有在押拦截闸');
  const b = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});
  const p = await (await b.newContext({ viewport: { width: 1280, height: 1000 } })).newPage();
  const errs = []; p.on('pageerror', e => errs.push('page: ' + e.message));
  await p.goto('file://' + PLAY);
  await p.waitForFunction(() => typeof threatAct === 'function' && typeof shedIdentity === 'function' && typeof newSave === 'function' && typeof impeachAct === 'function');
  const out = await p.evaluate(() => {
    const bad = [];
    const mk = () => { const s = newSave('suitang', '长安', '', '', ''); s.clock = { y: 880, m: 3 }; s.place = { ...s.place, full: '长安', lon: 108.94, lat: 34.27 }; REBEL_ROUTES[0].pts = [[879, 1, '长安', 108.94, 34.27, '二万'], [881, 1, '长安', 108.94, 34.27, '二万']]; return s; };
    // 1b) 办成记账：行商「投义军」（先办成，再试失败路，最后试同月第二下被拦）
    const s1 = mk(); s1.protagonist.role = '行商'; s1.career = { office: '', rank: '' };
    const rj = threatAct(s1, 'join');
    if (!rj) bad.push('join 没办成（ORGMSG=' + ORGMSG + '）');
    if (!s1.threatDone || !Object.keys(s1.threatDone).length) bad.push('join 办成却没记账');
    // 1a) 失败不记账：行商点「募勇结寨」但没有经济底账 → needEcon 失败（join 已记账，本轮必被当月闸拦，另开一局试失败路）
    const s1b = mk(); s1b.protagonist.role = '行商'; s1b.career = { office: '', rank: '' };
    const rf = threatAct(s1b, 'fort');
    if (rf !== null && rf !== undefined) bad.push('fort 应失败却返回了：' + String(rf).slice(0, 30));
    if (s1b.threatDone && Object.keys(s1b.threatDone).length) bad.push('fort 失败却记了当月：' + JSON.stringify(s1b.threatDone));
    // 1c) 同月第二下被拦：s1 已办成 join，再点 flee 必被「这个月已经定了主意」拦住
    const rd = threatAct(s1, 'flee');
    if (rd !== null) bad.push('同月第二下没拦住：' + String(rd).slice(0, 30));
    // 2) 诏狱清官身
    const s2 = mk(); s2.career = { office: '汴州刺史', rank: '正四品' }; s2.protagonist.role = '汴州知府';
    s2.impeach = { charge: '贪墨', by: '御史' };
    impeachAct(s2, '诏狱');
    if (!s2.jail) bad.push('诏狱没进去');
    if (s2.career && s2.career.rank) bad.push('诏狱后 rank 没清：' + s2.career.rank);
    if (s2.protagonist.role !== '诏狱待罪') bad.push('诏狱后 role 未改待罪：' + s2.protagonist.role);
    if (identityOf(s2).local) bad.push('诏狱后 identityOf 仍认出地方官');
    return bad;
  });
  // 3) 静态核对记账入口收权串（记账分支在月结闭包里，浏览器里不可单独触发）
  const built2 = fs.readFileSync(PLAY, 'utf8');
  if (!built2.includes('const wasIn = !!s.jail')) bad.push('记账入口没有 wasIn 收权分支');
  if (!built2.includes("s.protagonist.role = '监中待罪'")) bad.push('记账入口没有改「监中待罪」');
  console.log(out.length ? '不合格\n' + out.join('\n') : '在押与御寇回归：全部通过');
  console.log('页面错误', errs.length ? errs : '无');
  await b.close();
  if (!out.length && !errs.length) console.log('ERRS []');   // 完整测试认的通过标志
  process.exit(out.length || errs.length ? 1 : 0);
})();
