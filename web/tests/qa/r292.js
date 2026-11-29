// 出路簿（R-292，2026-11-29 项目主人：「从百姓上升几乎没有给什么剧情，ds 写的特别扯淡」）：
// 平民往上走的几条路照本朝制度排台阶；程序管在哪一级、下一级要什么（打点、识字、年资、谁说了算）、进度；推演只判这一回进退；
// 够了而且钱字年资都齐才升，打点照扣、身份改、人生纪事记；写戏拿到「这一回出路上的一步」写成一场戏；此月之事里门路找上门；局面「仕途」页能挑路（真点）
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {}); const p = await b.newPage({ viewport: { width: 1440, height: 1000 } });
  const errs = []; p.on('pageerror', e => errs.push('page: ' + e.message));
  await p.goto('file://' + path.resolve(process.env.PLAY || path.join(__dirname, '../../play.html'))); await p.waitForFunction(() => typeof riseOf === 'function' && typeof ckNow === 'function');
  const r = await p.evaluate(() => {
    const bad = [];
    S = newSave({ name: '陈阿四', gender: '男', age: 24, role: '佃农', gregorianYear: 1590, month: 2, day: 12, place: '苏州府吴县', polity: '明', real: false });
    S.turn = 3; S.money = { cash: 5, unit: '两' }; S.econ = { unit: '两', rice: 0.7, wage: 0.03, landPrice: 6, yield: 3, rentRate: 0.5 }; S.chat = [{ role: 'gm', text: '开场' }];
    if (!riseOK(S)) bad.push('平民佃农不算出路的人');
    if (riseOf(S).route) bad.push('佃农没说要走哪条路就给安了一条');
    if (!/还没走上哪条/.test(riseBlock(S))) bad.push('推演没提主角还没走上路');
    riseTouch(S, '去县城看看能不能托人进衙门当差');
    const R = riseOf(S); if (R.route !== 'li' || R.lv !== 0) bad.push('说要进衙门当差，没记成「衙门当差」：' + JSON.stringify(R));
    const st = riseSteps('li', 1590); if (!st.length || !/帮闲/.test(st[0].n) || !st.some(x => /典吏/.test(x.n))) bad.push('明朝衙门这条路台阶不对：' + st.map(x => x.n).join('、'));
    if (riseSteps('li', 1050).some(x => /典吏/.test(x.n)) || !riseSteps('li', 1050).some(x => /押司/.test(x.n))) bad.push('宋朝衙门台阶串成了明朝的');
    const rin = rulingInput(S, '去衙门找班头'); if (!/【出路（程序账）】/.test(rin) || !/"rise"/.test(rin)) bad.push('推演材料里没有出路账或没要 rise');
    /* 进三回：进度够了、年资不够（衙役要熬 6 个月）也不升 */
    S.turn = 4; riseStep(S, { step: '进', why: '托了同乡' }, '去衙门找班头'); S.turn = 5; riseStep(S, { step: '进' }, '去衙门找班头');
    S.turn = 6; riseStep(S, { step: '进' }, '去衙门找班头');
    if (R.lv !== 0) bad.push('年资不够就升了');
    if (!/还得再熬/.test(riseBlock(S))) bad.push('年资不够没写明');
    R.since -= 7; const cash0 = S.money.cash; S.turn = 7; const o = riseStep(S, { step: '进' }, '去衙门找班头');
    if (R.lv !== 1 || !o.up) bad.push('进度够了、年资够了没升：' + JSON.stringify([R, o]));
    if (!(S.money.cash < cash0)) bad.push('升了没扣打点钱');
    if (!/衙役/.test(S.protagonist.role)) bad.push('升了身份没改：' + S.protagonist.role);
    if (!arr(S.life).some(x => /出路：当上了衙役/.test(x.text))) bad.push('人生纪事没记当上衙役');
    if (!/这一回升了/.test(riseStoryBlock(S))) bad.push('写戏不知道这一回升了');
    S.turn = 8; riseStep(S, { step: '守' }, '照常当差'); const sb = riseStoryBlock(S);
    if (!/【出路·这一回/.test(sb) || !/不许一句话带过/.test(sb)) bad.push('写戏没拿到出路这一步：' + sb);
    const si = storyInput(S, '照常当差', null); if (!/【出路·这一回/.test(JSON.stringify(si))) bad.push('写戏材料里没有出路这一步');
    /* 钱不够：卡在 95 */
    R.prog = 99; R.since -= 30; S.money.cash = 0; S.turn = 9; riseStep(S, { step: '进' }, '求经承收我做书手'); if (R.lv !== 1 || R.prog !== 95) bad.push('打点钱不够也升了或进度没卡住');
    /* 读书：进学以上照科举，不在这里升 */
    const T = newSave({ name: '周生', gender: '男', age: 16, role: '童生', gregorianYear: 1590, month: 2, day: 12, place: '苏州府吴县', polity: '明', real: false });
    const RT = riseOf(T); if (RT.route !== 'shu' || RT.lv !== 1) bad.push('童生没认成读书这条路第二级：' + JSON.stringify(RT));
    if (!riseNext(T).exam) bad.push('童生往上要考，没标照科举');
    /* 真玩查出的：正文钱数对不上账、替主角说「不靠」、孤身一人 vs 家谱、分家摊给没兄弟的 */
    { const A = newSave({ name: '陈阿四', gender: '男', age: 25, role: '佃农', gregorianYear: 1590, month: 2, day: 12, place: '苏州府吴县', polity: '明', real: false }); A.money = { cash: 0.37, unit: '两' }; A.chat = [{ role: 'gm', text: '开场' }];
      A.household = [{ relation: '母', name: '丁慧娘', age: 50 }, { relation: '妻', name: '沈巧娘', age: 23 }, { relation: '子', name: '陈大郎', age: 3 }];
      const f1 = storyRpgCheck(A, '做点小买卖', '回家把钱并在一处，统共一两二钱。沈巧娘把钱倒在桌上数了两遍，抬头看你：「你要拿这个做买卖？」你点头。'.repeat(1));
      if (!f1.some(x => /手头「一两二钱」/.test(x))) bad.push('正文钱数对不上账没打回：' + JSON.stringify(f1));
      const f2 = storyRpgCheck(A, '做点小买卖', '回家把钱并在一处，统共三钱七分。沈巧娘看你：「你要拿这个做买卖？」');
      if (f2.some(x => /手头/.test(x))) bad.push('钱数对得上也打回了');
      const f3 = storyRpgCheck(A, '出摊', '你叫陈阿四，家中只有自己一人，租住在城东。沈巧娘看你：「今日去哪？」');
      if (!f3.some(x => /孤身一人/.test(x))) bad.push('正文写孤身一人、家谱有人没打回');
      const s1 = stripOwnLines('攒下的钱拿去做点小买卖', '船贴岸滑过去。\n\n「不靠。」你说了。钱阿六应一声，橹一扳。');
      if (/不靠/.test(s1)) bad.push('「不靠。」你说了——替主角说的话没删：' + s1);
      if (ckFits(A, { t: '诸子均分，立阄析产' })) bad.push('没兄弟、儿子三岁也摊分家');
      if (!ckFits(A, { t: '熟药所惠民' })) bad.push('寻常世事被误拦');
      const o1 = ckOpt(A, {}, ['立阄均分', '请中立阄，酒食之费', '家产得析，兄弟无讼'], 0), o2 = ckOpt(A, {}, ['独占家产', '兄弟兴讼，家业因之而耗', '多得田宅'], 1);
      if (JSON.stringify([o1.c, o1.g, o1.b]) === JSON.stringify([o2.c, o2.g, o2.b])) bad.push('两条路算成一样的'); }
    /* 真玩：「这个月就好好干」钟只走五个时辰、正文停在同一夜 */
    if (spanMonths('auto', '这个月就好好干，跟上头的人搞好关系') !== 1 || spanAsked('auto', '这半个月好好干') !== 0.5 || spanMonths('auto', '这几天先歇着') !== 0.2) bad.push('「这个月」「这半个月」「这几天」没认出要过的日子');
    if (spanMonths('auto', '好好当差，跟班头搞好关系') !== 0) bad.push('没说多久也给推了日子');
    if (!/玩家要日子往前走约1个月/.test(jumpBlock(S, 'auto', '这个月就好好干'))) bad.push('写戏没被告知要把这个月写过去');
    /* 真玩：审稿误打回（每回都重写，越改越散） */
    { const B = newSave({ name: '孙二', gender: '男', age: 28, role: '挑夫', gregorianYear: 1760, month: 3, day: 15, place: '扬州府江都县', polity: '清', real: false });
      const body = '次日辰时，你到小秦淮桥头。吴老六把竹签递过来：「西段，跟我走。」你下到泥里，一锹一锹往筐里装。钱班头在岸上看了半晌：「孙二，明日你去东段带两个新来的。」'.repeat(3);
      for (const sd of ['这个月照常当差', '照门路去办，该打点的打点', '好好当差，跟班头搞好关系', '照常当差，留心机会']) { if (missedAction(B, sd, body)) bad.push('「' + sd + '」误判没接住'); if (commandFaults(sd, body)) bad.push('「' + sd + '」误判漏了吩咐'); }
      if (!missedAction(B, '去县衙找典史吴老爷递手本', body)) bad.push('真没写的事也不打回了');
      B.chat = [{ role: 'gm', text: '河工上，钱得胜点了卯。民夫挑泥。' }, { role: 'gm', text: '河工西段，民夫起泥，丁夫挑土。' }, { role: 'gm', text: '你在河工上清淤，役夫们蹲在柳荫下吃饭，民夫挑泥上岸。' }];
      if (bannedTopics(B, '好好当差').includes('民夫差役')) bad.push('上一回就停在河工上，接着写河工还被当「又写民夫差役」');
      if (BASIS_NEW.test('正说着，他抬头看你。这时风大了。')) bad.push('「正说着」「这时」还当另起事'); }
    /* 真人主角、官员不走这一套 */
    const Q = newSave({ name: '海瑞', gender: '男', age: 50, role: '应天巡抚', gregorianYear: 1569, month: 6, day: 1, place: '苏州府', polity: '明', real: true }); Q.protagonist.real = true; if (riseOK(Q)) bad.push('真人巡抚也走平民出路');
    return bad;
  });
  errs.push(...r);
  /* 此月之事里门路找上门，真点 */
  await p.evaluate(() => { S.turn = 10; S.money.cash = 5; S.ck = { used: [] }; S.clock.m = 3; S.rise.prog = 10; eventsNow = () => []; VIEW = 'game'; TAB = 'board'; SIDE_FOLD = false; render(); });
  const C = await p.evaluate(() => { const c = ckNow(S); return c && c.rise ? c.t : JSON.stringify(c); });
  if (!/缺/.test(C)) errs.push('此月之事没有出路上的门路：' + C);
  const ckb = await p.$('button[data-ck="2"]');
  if (!ckb) errs.push('门路那件事的按钮没摆出来'); else { await ckb.click(); await p.waitForTimeout(200); const pg = await p.evaluate(() => S.rise.prog); if (!(pg > 10)) errs.push('点了「先把眼下的活干好」出路进度没涨：' + pg); }
  /* 仕途页挑路，真点 */
  await p.evaluate(() => { TAB = 'career'; render(); });
  const pick = await p.$('button[data-rise="shang"]');
  if (!pick) errs.push('仕途页没有「做买卖」这条路的按钮'); else { await pick.click(); await p.waitForTimeout(200); const rt = await p.evaluate(() => [S.rise.route, S.rise.lv, document.body.innerText.includes('出路：做买卖')]); if (rt[0] !== 'shang' || rt[1] !== 0 || !rt[2]) errs.push('点了「做买卖」没换路：' + JSON.stringify(rt)); }
  if (!(await p.$('.risebar'))) errs.push('仕途页没有出路进度条');
  console.log('ERRS', JSON.stringify(errs)); await b.close(); process.exit(errs.length ? 1 : 0);
})();
