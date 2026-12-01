// 戏线（R-299，2026-12-01 项目主人：「你的剧情还是太无聊了，几乎没有兴趣」）：
// 程序常年挂两条戏线（对头、贵人、财路、家事），每条一个真人四折，隔两回推一折，写进本回必写；正文写到人名才算演过；
// 了局先掷结局、正文照写、交稿后照结局记账（钱、名声、出路、好感）；局面页看得见
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {}); const p = await b.newPage({ viewport: { width: 1440, height: 1000 } });
  const errs = []; p.on('pageerror', e => errs.push('page: ' + e.message));
  await p.goto('file://' + path.resolve(process.env.PLAY || path.join(__dirname, '../../play.html'))); await p.waitForFunction(() => typeof threadTick === 'function');
  const r = await p.evaluate(() => {
    const bad = [];
    S = newSave({ name: '孙二', gender: '男', age: 28, role: '挑夫', gregorianYear: 1760, month: 4, day: 15, place: '扬州府江都县', polity: '清', real: false });
    S.turn = 3; S.money = { cash: 500, unit: '文' }; S.econ = { v: 2, y: 1760, pl: geoCenter(S), unit: '文', rice: 1800, wage: 45, landPrice: 9000, yield: 2.5, rentRate: 0.5 };
    S.chat = [{ role: 'gm', text: '开场' }]; S.household = [{ relation: '父', name: '孙大', age: 55 }];
    S.people = { 杨大牛: { role: '挑夫', favor: -25, seen: 3 }, 吴有德: { role: '快班班头', favor: 10, seen: 3 }, 徐广有: { role: '码头工头', favor: 0, seen: 2 } };
    const N = threadTick(S); const T = arr(S.threads).filter(t => !t.done);
    if (T.length !== 2) bad.push('没挂上两条戏线：' + JSON.stringify(T.map(t => t.k + t.who)));
    if (!T.some(t => t.k === '对头' && t.who === '杨大牛')) bad.push('好感负的杨大牛没成对头：' + JSON.stringify(T.map(t => t.k + t.who)));
    if (!N || !N.who) bad.push('这一回没推哪一折');
    const si = JSON.stringify(storyInput(S, '照常扛活', null)); if (!/【戏线/.test(si)) bad.push('戏线没进写戏材料');
    if (!mustList(S, '照常扛活').some(x => x.k === 'thread')) bad.push('戏线这一折没进本回必写');
    if (!mustFaults(S, '照常扛活', '你扛了一天的包，回家喝粥。'.repeat(6)).some(x => /戏线/.test(x))) bad.push('正文没写戏线的人也不打回');
    /* 写到了才推一折 */
    const t0 = T.find(t => t.id === N.id), st0 = t0.stage; threadAdvance(S, '照常扛活', '你扛了一天的包。'); if (t0.stage !== st0) bad.push('正文没写到人也推了一折');
    threadAdvance(S, '照常扛活', `${N.who}在码头上拦住你，冷笑一声。`); if (t0.stage !== st0 + 1) bad.push('正文写到了没推一折');
    /* 推到了局：先掷结局，交稿后记账 */
    t0.stage = 3; S.turn = 9; S.threadNow = null; t0.at = 0; for (const x of S.threads) if (x !== t0) x.at = 99;
    const N2 = threadTick(S); if (!N2 || N2.beat !== '了局' || !/程序已定|了局/.test(N2.text)) bad.push('到了局没先掷结局：' + JSON.stringify(N2));
    const cash0 = S.money.cash, fav0 = S.people[t0.who] ? S.people[t0.who].favor : 0;
    threadAdvance(S, '去码头', `${t0.who}站在跳板头上，看着你。`);
    if (!t0.done) bad.push('了局写过了戏线没了结'); if (S.people[t0.who] && S.people[t0.who].favor === fav0 && S.money.cash === cash0) bad.push('了局没照结局记账');
    if (!arr(S.chronicle).some(c => /了结得/.test(c.what))) bad.push('了局没进年谱');
    return bad;
  });
  errs.push(...r);
  await p.evaluate(() => { VIEW = 'game'; TAB = 'board'; SIDE_FOLD = false; render(); });
  if (!(await p.evaluate(() => /戏线/.test(document.querySelector('aside.side').innerText)))) errs.push('局面页看不到戏线');
  console.log('ERRS', JSON.stringify(errs)); await b.close(); process.exit(errs.length ? 1 : 0);
})();
