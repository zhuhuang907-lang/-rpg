// 行动单（CLAUDE.md「剧情」行动单、收回账房的权）：玩家的话照性质分开开单子；记账只能报单子的进展；三回没下文明写；正文说多出的兵、新得的地没有对应的令不落账
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {}); const p = await b.newPage();
  const errs = []; p.on('pageerror', e => errs.push('page: ' + e.message)); const bad = m => errs.push(m);
  const done = async (ms = 300000) => { try { await p.waitForFunction(() => !BUSY && document.querySelector('#said'), null, { timeout: ms, polling: 200 }); return true; } catch (_) { return false; } };
  await p.goto('http://127.0.0.1:' + (process.env.GAME_PORT || 8793) + '/'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(1500);
  await p.fill('#qText', '乾隆二十二年扬州的盐商'); await p.click('#bStart');
  if (!(await done())) { bad('开局没出来'); console.log('ERRS', JSON.stringify(errs)); await b.close(); process.exit(1); }
  const send = async t => { await p.fill('#said', t); await p.click('#bSend'); return done(); };
  try { require('fs').unlinkSync('ledger_cut.log'); } catch (_) {}   /* 假 AI 故意把账截断（5%）时记一笔：程序补全 JSON 照记，可行动单的进展在截掉的那半——推演说步骤难的，单子照实留「在办」，下一回接着跟 */
  if (!(await send('派人去仪征打听掣验的行情'))) bad('第一回卡住');
  // 家常的一步走快路：正文先给看，记账在后头跑（CLAUDE.md「家常的一步走快路」）——等账记上再查；假 AI 约一成故意给坏账，重记一次在完整测试的重负载下要一两分钟，最多等三分钟
  await p.waitForFunction(() => arr(S.acts).some(x => /派人/.test(x.what) && x.state !== '在办') || !!(S.chat[S.chat.length - 1].extra || {}).salvaged, null, { timeout: 420000, polling: 300 }).catch(() => {});
  { const r = await p.evaluate(() => ({ sal: !!(S.chat[S.chat.length - 1].extra || {}).salvaged, acts: arr(S.acts).map(x => [x.type, x.what, x.state]), rc: !!document.querySelector('.receipt'), rt: (document.querySelector('.receipt') || {}).innerText || '', un: arr(S.unbooked).map(x => x.text).slice(-3) }));
    // 假 AI 写前裁定有三分之一随机判这一步「不能」：照任务十六「裁定办不到的不认」，单子记受阻、账上写明为什么——这是对的，查它写明了没有
    const barred = !r.sal && r.acts.some(a => /派人/.test(a[1]) && a[2] === '受阻') && r.un.some(t => /没有做带来它的事|办不到/.test(t));
    if (barred) console.log('这一回写前裁定判了办不到，单子照规矩记受阻、账上写明了');
    if (barred && /受阻[^\n]*照办了/.test(r.rt)) bad('回执写「受阻……照办了」，自相矛盾（受阻的缘由要换成裁定的）：' + r.rt);
    if (barred && r.un.some(t => /「没改」/.test(t))) bad('没认的账拿「没改」当事名：' + JSON.stringify(r.un));
    if (barred) {} else if (r.sal) console.log('这一回假 AI 的账没记上（故意出错的那一成），行动单留到下一回'); else if (require('fs').existsSync('ledger_cut.log') && r.acts.some(a => /派人/.test(a[1]) && a[2] === '在办')) console.log('这一回假 AI 的账截断了，行动单的进展没报，单子照实留「在办」'); else if (!r.acts.some(a => /派人/.test(a[1]) && a[2] === '办成')) bad('玩家的令没开行动单、或记账报的进展没落到单子上：' + JSON.stringify(r).slice(0, 300));
    if (!r.sal && r.rc && r.acts.some(a => /派人/.test(a[1]) && a[2] === '办成') && /派人去仪征/.test(r.rt)) bad('办成了的事还在回执里唠叨（2026-10-30 玩家：幕后的不给看，回执只提没成、受阻、拖着的）：' + r.rt); }
  // 收回账房的权：正文说亲军涨到九万九，没有募兵的令，不落账
  await p.evaluate(() => { S.forces = [{ name: '亲军', leader: S.protagonist.name, troops: '3000', at: '扬州府' }]; });
  // 假 AI 有一成五的账故意写坏（截断、包代码块……），截断补全后可能连兵马那一栏都没了——那一回账房根本没报多出的兵，再走一步照样查（兵数照旧本来就对）
  for (let k = 0; k < 3; k++) {
    if (!(await send('假装多出兵，去江边走走'))) bad('第二回卡住');
    await p.waitForFunction(() => arr(S.unbooked).some(x => /亲军/.test(x.text)) || !!(S.chat[S.chat.length - 1].extra || {}).salvaged, null, { timeout: 60000, polling: 300 }).catch(() => {});
    if (await p.evaluate(() => arr(S.unbooked).some(x => /亲军/.test(x.text)) || !!(S.chat[S.chat.length - 1].extra || {}).salvaged || String((S.forces.find(f => f.name === '亲军') || {}).troops) !== '3000')) break;
    console.log('这一回账房没报兵马（假 AI 的账截断了），再走一步');
  }
  { const r = await p.evaluate(() => ({ sal: !!(S.chat[S.chat.length - 1].extra || {}).salvaged, t: (S.forces.find(f => f.name === '亲军') || {}).troops, unb: arr(S.unbooked).map(x => x.text), rt: [...document.querySelectorAll('.receipt')].map(e => e.innerText).join('|') }));
    if (/其实没成|没认|没落账/.test(r.rt)) bad('没认的账摆给玩家看了（R-236：纠错记账在后台，玩家看不到）：' + r.rt);
    if (r.sal) console.log('这一回假 AI 的账没记上（故意出错的那一成），兵数照旧 ' + r.t); else if (Number(r.t) > 3000 || !r.unb.some(t => /亲军/.test(t)) ) bad(   /* 2026-11-29：月结时补给、欠饷由程序扣的人（3000→2866）不算落了正文的账；要查的是正文的 99999 没进账 */
      '没有募兵的令，正文里多出的兵也落了账：' + JSON.stringify(r).slice(0, 300)); }
  // 三回没下文：明写「没有下文」，不悄悄删
  await p.evaluate(() => { actNew(S, { type: '请', what: '测试：递上去的公文', to: '上司' }).turn = S.turn - 3; });
  if (!(await send('在家歇着'))) bad('第三回卡住');
  { const r = await p.evaluate(() => (arr(S.acts).find(x => /测试：递上去的公文/.test(x.what)) || {}).state);
    if (r !== '没有下文') bad('三回没进展的单子没标「没有下文」：' + r); }
  // 局面页摆行动单
  { const t = await p.evaluate(() => { TAB = 'board'; render(); return document.body.innerText; }); if (!/行动单/.test(t)) bad('局面页没有行动单'); }
  // 指南（CLAUDE.md「剧情」指南）：怎么玩 + 你这个身份能做什么；人物有稳定编号
  { const g = await p.evaluate(() => { TAB = 'guide'; render(); const t = document.body.innerText; TAB = 'board'; render(); return { t: /怎么玩/.test(t) && /行动单/.test(t) && /你是/.test(t), pid: Object.values(S.people || {}).every(v => !v || v.pid) }; });
    if (!g.t) bad('指南页没有怎么玩、身份说明'); if (!g.pid) bad('人物没有稳定编号'); }
  console.log('ERRS', JSON.stringify(errs)); await b.close();
})();
