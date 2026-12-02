// 合成稿「muse」核实后改的（R-303，2026-12-02 项目主人转来问题总汇）：
// 花钱、募兵、行军在留底子之后才扣（写失败、悔一步退得回来）；开局整理时点「停下」真停；奏准的方略扣起手的钱；
// 提醒条第九件起折起来点开看得到；战线去重键不串名
const { chromium } = require('playwright');
const path = require('path'); const fs = require('fs');
(async () => {
  const b = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {}); const p = await b.newPage({ viewport: { width: 1440, height: 1000 } });
  const errs = []; p.on('pageerror', e => errs.push('page: ' + e.message));
  const play = path.resolve(process.env.PLAY || path.join(__dirname, '../../play.html'));
  await p.goto('file://' + play); await p.waitForFunction(() => typeof planMonthly === 'function' && typeof alertsHtml === 'function');
  const r = await p.evaluate(() => {
    const bad = [];
    S = newSave({ name: '孙二', gender: '男', age: 28, role: '挑夫', gregorianYear: 1760, month: 4, day: 15, place: '扬州府江都县', polity: '清', real: false }); S.turn = 5;
    S.money = { cash: 1000, unit: '两' }; S.chat = [{ role: 'gm', text: '开场' }];
    /* 一、奏准的方略扣起手的钱，只扣一次 */
    S.plans = [{ name: '疏浚运河', state: '上奏', feasible: 200, cost: { money: 100 }, month: 0, log: [], done: [], applied: [], steps: [], effects: [], actors: [] }];
    planMonthly(S, 1); if (S.plans[0].state !== '推行') bad.push('奏请没准（测试前提不成立）：' + S.plans[0].state);
    else if (S.money.cash !== 900) bad.push('奏准了没扣起手的钱：' + S.money.cash);
    planMonthly(S, 1); if (S.money.cash < 900) bad.push('推行中又扣了一回起手的钱：' + S.money.cash);
    /* 二、提醒条：十件以上折起来 */
    S.people = {}; for (let i = 0; i < 12; i++) S.people['仇人' + '甲乙丙丁戊己庚辛壬癸子丑'[i]] = { role: '无赖', favor: -60 };
    const ym = Math.floor(ymOf(S.clock)); S.press = []; for (let i = 0; i < 4; i++) S.press.push({ id: 'p' + i, kind: '家事', title: '家事' + i, who: '某', demand: '要钱' + i, due: ym + 1, state: '临门' });
    S.household = [{ relation: '母', name: '孙刘惠娘', age: 52, sick: '咳嗽' }, { relation: '妻', name: '陈秀娘', age: 26, sick: '发热' }]; hhOf(S).hunger = 1;
    if (alertsList(S).length <= 8) bad.push('凑不出八件以上的提醒（测试前提）：' + alertsList(S).length);
    return bad;
  });
  errs.push(...r);
  await p.evaluate(() => { VIEW = 'game'; TAB = 'board'; SIDE_FOLD = false; render(); });
  const vis = await p.evaluate(() => [...document.querySelectorAll('.alerts > .alert')].length);
  if (vis !== 8) errs.push('提醒条常显的不是八件：' + vis);
  const more = await p.$('.alertmore summary'); if (!more) errs.push('第九件起没有「还有几件」'); else {
    await more.click(); await p.waitForTimeout(150);
    const ninth = await p.$('.alertmore .alert[data-alert="8"]'); if (!ninth) errs.push('点开「还有几件」看不到第九件'); else { await ninth.click(); await p.waitForTimeout(200);
      const d = await p.evaluate(() => (document.querySelector('.alertd') || {}).innerText || ''); if (!d) errs.push('点第九件没出详情'); } }
  const src = fs.readFileSync(path.join(path.dirname(play), 'game.src.html'), 'utf8');
  const iB = src.indexOf('const before0 = clone(S)'), iS = src.indexOf('try { textSpend(S, said); }');
  if (!(iB > 0 && iS > iB)) errs.push('花钱还在留底子之前扣');
  if (!/if \(t\.id === 'bStop'\) \{[^\n]*if \(PREP\) BG_STOP = true/.test(src)) errs.push('开局整理时点停下还停不下');
  if (/seen\.has\(p\.a \+ p\.b\)/.test(src)) errs.push('战线去重键还会串名');
  console.log('ERRS', JSON.stringify(errs)); await b.close(); process.exit(errs.length ? 1 : 0);
})();
