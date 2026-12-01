// 绝对不准有选项；十字军之王式交往与提醒（R-295，2026-12-01 项目主人：「绝对不准有选项，全面模仿十字军之王，参考他的玩法和交互」）：
// 正文下面不摆建议、不摆身份能办的事、不摆手头的事、临门的事不摆几条路、此月之事不摆几条路；正文结尾「是……还是……」打回；
// 人物页对人发起交往（会不会答应逐条列来由、真点掷一回、好感照来由记账、同月同事只一回、家里人只送礼求助）；顶上提醒条真点看详情
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {}); const p = await b.newPage({ viewport: { width: 1440, height: 1000 } });
  const errs = []; p.on('pageerror', e => errs.push('page: ' + e.message));
  await p.goto('file://' + path.resolve(process.env.PLAY || path.join(__dirname, '../../play.html'))); await p.waitForFunction(() => typeof iaOdds === 'function' && typeof alertsHtml === 'function');
  const r = await p.evaluate(() => {
    const bad = [];
    S = newSave({ name: '孙二', gender: '男', age: 28, role: '挑夫', gregorianYear: 1760, month: 4, day: 15, place: '扬州府江都县', polity: '清', real: false });
    S.turn = 5; S.money = { cash: 2000, unit: '文' }; S.econ = { v: 2, y: 1760, pl: geoCenter(S), unit: '文', rice: 1800, wage: 45, landPrice: 9000, yield: 2.5, rentRate: 0.5 };
    S.household = [{ relation: '母', name: '孙刘惠娘', age: 52 }];
    S.people = { 张世禄: { role: '江都县知县', favor: 0, where: '县衙', seen: 4, traits: ['清高'] }, 蒋婆: { role: '邻居', favor: 20, where: '巷口', seen: 5, traits: ['热心'] }, 孙刘惠娘: { role: '母', relation: '母', favor: 40, where: '家中', seen: 5 } };
    S.chat = [{ role: 'gm', text: '开场', hints: ['回码头接活挣脚钱', '去找典史递手本'] }];
    S.press = [{ id: 'p1', kind: '家事', title: '母亲烧香求神', who: '孙刘惠娘', demand: '省下口粮给小囡', due: Math.floor(ymOf(S.clock)) + 1, choices: [{ text: '劝她' }, { text: '由她' }], state: '临门' }];
    S.agenda = { ym: Math.floor(ymOf(S.clock)), items: [{ text: '去码头找徐广有接活' }] };
    hhOf(S).hunger = 1; S.people.仇人甲 = { role: '码头无赖', favor: -70, opLog: [{ d: -30, why: '被你当众羞辱' }] };
    /* 一、会不会答应：逐条来由；身份高的难结交；家里人只送礼求助 */
    const o1 = iaOdds(S, '张世禄', '结交'), o2 = iaOdds(S, '蒋婆', '结交');
    if (!o1 || !o1.L.some(([k]) => /身份高你/.test(k)) || !o1.L.some(([k]) => /性子傲/.test(k))) bad.push('知县结交没列出身份差、性子傲：' + JSON.stringify(o1 && o1.L));
    if (!(o2.pct > o1.pct)) bad.push('邻居比知县还难结交');
    if (iaOdds(S, '孙刘惠娘', '结交') || iaOdds(S, '孙刘惠娘', '羞辱')) bad.push('对母亲也能结交、羞辱');
    if (!iaOdds(S, '孙刘惠娘', '送礼') || !iaOdds(S, '孙刘惠娘', '送礼').L.some(([k]) => k === '一家人')) bad.push('家里人送礼没有一家人的来由');
    if (iaOdds(S, '蒋婆', '求助').ok) bad.push('好感二十也能求助（要三十）');
    /* 二、不拟选项：正文结尾「是……还是……」打回 */
    if (!optionFaults('他把签子递过来，看着你：「你是去码头，还是回家？」').length) bad.push('结尾「是……还是……」没打回');
    if (!optionFaults('你打算怎么办？').length) bad.push('「你打算怎么办」没打回');
    if (optionFaults('他把签子递过来：「明儿辰时，盐栈门口等我。」说完转身走了。').length) bad.push('寻常的结尾也打回了');
    if (!STRUCT_FAULT.test('结尾替主角摆了选项：x')) bad.push('摆选项不整段重写');
    const si = JSON.stringify(storyInput(S, '照常扛活', null)); if (!/【不拟选项】/.test(si)) bad.push('写戏材料里没有「不拟选项」');
    return bad;
  });
  errs.push(...r);
  await p.evaluate(() => { VIEW = 'game'; TAB = 'board'; SIDE_FOLD = false; render(); });
  /* 三、正文下面没有任何拟好的选项 */
  const ui = await p.evaluate(() => ({ hints: document.querySelectorAll('.hints .chip').length, goal: document.querySelectorAll('.goalbar .goal').length, pick: document.querySelectorAll('[data-pick]').length, ck: document.querySelectorAll('[data-ck]').length, wr: [...document.querySelectorAll('main [data-write]')].filter(e => !e.closest('aside')).map(e => e.innerText).slice(0, 3) }));
  if (ui.hints) errs.push('正文下面还摆建议按钮');
  if (ui.goal) errs.push('正文下面还摆点了就写进框里的事');
  if (ui.pick) errs.push('临门的事还摆几条路');
  if (ui.ck) errs.push('此月之事还摆几条路');
  /* 四、提醒条：真点看详情，不写进输入框 */
  const al = await p.$$('.alerts .alert');
  if (al.length < 4) errs.push('提醒条没摆出临门、手头、挨饿、记恨你的人：' + al.length);
  else { await al[0].click(); await p.waitForTimeout(200); const d = await p.evaluate(() => [(document.querySelector('.alertd') || {}).innerText || '', document.querySelector('#said').value]);
    if (!/母亲烧香|省下口粮/.test(d[0])) errs.push('点提醒没出详情：' + d[0]); if (d[1]) errs.push('点提醒把字写进了输入框'); }
  /* 五、人物页交往真点：送礼扣钱、好感照来由记账、同月不能再送 */
  await p.evaluate(() => { TAB = 'people'; render(); });
  const gift = await p.$('aside.side [data-ia="送礼"][data-iap="蒋婆"]');
  if (!gift) errs.push('人物页没有对蒋婆「送礼」'); else {
    const c0 = await p.evaluate(() => [S.money.cash, S.people.蒋婆.favor]); await gift.click(); await p.waitForTimeout(250);
    const c1 = await p.evaluate(() => [S.money.cash, S.people.蒋婆.favor, arr(S.people.蒋婆.opLog).slice(-1)[0], arr(S.iaNow).length, !!document.querySelector('aside.side [data-ia="送礼"][data-iap="蒋婆"]')]);
    if (!(c1[0] < c0[0])) errs.push('送礼没扣钱'); if (c1[1] === c0[1] || !c1[2]) errs.push('送礼好感没变或没记来由'); if (!c1[3]) errs.push('交往没进下一回写戏材料');
    if (c1[4]) errs.push('同一个月还能再对蒋婆送礼');
    const si = await p.evaluate(() => JSON.stringify(storyInput(S, '回家', null))); if (!/这一回主角在人物页上做了的交往/.test(si)) errs.push('写戏材料里没有这一回的交往'); }
  console.log('ERRS', JSON.stringify(errs)); await b.close(); process.exit(errs.length ? 1 : 0);
})();
