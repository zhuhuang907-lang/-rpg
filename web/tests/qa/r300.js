// 剧情太无聊（R-300，2026-12-01 项目主人转来「剧情无聊」诊断，嘱「字数和不合理的别管，有道理的才改」）：
// 写戏规矩里平常年景也要有人争、结尾停在没落地的事上；家里事找上门；账上窟窿最多顺延两回；
// 戏型库进推演和写戏材料；戏线人名一笔带过不算演过、君主也有对头家事；议程三回没动静必走一步
const { chromium } = require('playwright');
const path = require('path'); const fs = require('fs');
(async () => {
  const b = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {}); const p = await b.newPage();
  const errs = []; p.on('pageerror', e => errs.push('page: ' + e.message));
  const play = path.resolve(process.env.PLAY || path.join(__dirname, '../../play.html'));
  await p.goto('file://' + play); await p.waitForFunction(() => typeof sceneMenu === 'function' && typeof thOnStage === 'function');
  const r = await p.evaluate(() => {
    const bad = [];
    S = newSave({ name: '孙二', gender: '男', age: 28, role: '挑夫', gregorianYear: 1760, month: 4, day: 15, place: '扬州府江都县', polity: '清', real: false }); S.turn = 5;
    S.chat = [{ role: 'gm', text: '开场' }];
    /* 一、戏型库进了页面，推演材料列出戏型、写戏材料带上这一型的几拍 */
    if (arr(SCENES).length < 80) bad.push('戏型库没进页面：' + arr(SCENES).length);
    if (!/【戏型/.test(sceneMenu(S)) || !/御前奏对/.test(sceneMenu(S))) bad.push('推演材料里没有戏型名单');
    S.shapes = [{ turn: 4, type: '雇工讲价' }]; if (/、雇工讲价、/.test(sceneMenu(S))) bad.push('上一回用过的戏型没避开');
    if (!/→/.test(sceneBeats('雇工讲价')) || sceneBeats('没这一型')) bad.push('戏型的节奏骨架取不出来');
    /* 二、账上窟窿最多顺延两回，第三回到期照误了落账 */
    const ym = Math.floor(ymOf(S.clock));
    S.press = [{ id: 'q1', kind: '破绽', title: '账上有窟窿', who: '账房', due: ym - 1, state: '临门', ignore: '' }];
    applyPress(S, {}, ''); const x = S.press[0]; if (x.state !== '临门' || x.defer !== 1) bad.push('头一回到期没顺延');
    x.due = ym - 1; applyPress(S, {}, ''); if (x.defer !== 2) bad.push('第二回到期没顺延');
    x.due = ym - 1; applyPress(S, {}, ''); if (x.state !== '误期') bad.push('第三回到期还在顺延：' + x.state);
    /* 三、戏线：人名一笔带过不算演过 */
    if (thOnStage('听说周大顺也在那条街上住。', '周大顺')) bad.push('人名一笔带过也算演过');
    if (!thOnStage('周大顺把扁担往地上一戳：「这活是我的。」', '周大顺')) bad.push('当面说话的不算演过');
    /* 四、君主也有对头、家事 */
    const R = newSave({ name: '李存勖', gender: '男', age: 38, role: '皇帝', gregorianYear: 923, month: 5, day: 1, place: '魏州', polity: '后唐', real: true }); R.turn = 4;
    R.household = [{ relation: '皇后', name: '刘玉娘', age: 30 }]; R.people = { 郭崇韬: { role: '枢密使', favor: -20, seen: 3 } };
    if (typeof isRuler === 'function' && isRuler(R)) { const n = threadTick(R); if (!n || !/对头|家事/.test(n.k)) bad.push('君主没有挂上对头或家事的戏线：' + JSON.stringify(n)); }
    /* 五、议程三回没动静，有盘算的人必走一步 */
    S.people = { 吴老六: { role: '把头', goal: '把码头的活都揽到自己手里', seen: 4 } }; S.plot = { seen: [], lastHit: 0 }; S.turn = 9; S.newsFresh = [];
    if (!/议程到了：吴老六/.test(plotDir(S))) bad.push('三回没动静，有盘算的人没走一步');
    return bad;
  });
  errs.push(...r);
  const src = fs.readFileSync(path.join(path.dirname(play), 'game.src.html'), 'utf8');
  if (!/平常年景也要有劲：出场的人各有自己的利害/.test(src)) errs.push('写戏规矩里没有「平常年景从人的利害里来劲」');
  /* R-302 玩家：「我不需要你强制一定要留个故事……不希望他太固定」：不强制收尾钩子、不强制回回有人争 */
  if (/结尾停在一件还没落地的事上|结尾留一件还没了结的|至少一样要有人争|收尾有钩子/.test(src)) errs.push('还在强制结尾留钩子或回回有人争');
  if (!/不固定一个收法/.test(src)) errs.push('写戏规矩没说收尾不固定');
  if (!/家里人（\$\{[^]*?看这一回顺什么写，不固定/.test(src)) errs.push('家里的事写法还是固定的');
  if (!/拿不准的往具体处推/.test(src)) errs.push('推演还是往平常处推');
  console.log('ERRS', JSON.stringify(errs)); await b.close(); process.exit(errs.length ? 1 : 0);
})();
