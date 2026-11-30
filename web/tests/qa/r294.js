// 高强度全面提升（R-294，2026-11-30 项目主人：「不符合主线，根本固定不住……保证他们读你写的东西……瞎推理……触碰屏幕不好使」）：
// 本回必写（出路这一步、两回没露面的主线）放在写戏材料末尾、交稿逐条核对；日工钱照本地行情、家里人岁数照家谱；建议按钮标牵动什么；
// 手机上顶上只留一行页签、按钮一指宽、「限0月」写「本月」、「到江都县家中街上走走」
const { chromium, devices } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});
  const errs = [];
  const url = 'file://' + path.resolve(process.env.PLAY || path.join(__dirname, '../../play.html'));
  { const p = await b.newPage({ viewport: { width: 1440, height: 1000 } }); p.on('pageerror', e => errs.push('page: ' + e.message));
    await p.goto(url); await p.waitForFunction(() => typeof mustList === 'function' && typeof hintTag === 'function');
    const r = await p.evaluate(() => {
      const bad = [];
      S = newSave({ name: '孙二', gender: '男', age: 28, role: '挑夫', gregorianYear: 1760, month: 4, day: 15, place: '扬州府江都县', polity: '清', real: false });
      S.turn = 5; S.money = { cash: 200, unit: '文' }; S.econ = { v: 2, y: 1760, pl: geoCenter(S), unit: '文', rice: 1800, wage: 45, landPrice: 9000, yield: 2.5, rentRate: 0.5 };
      S.household = [{ relation: '父', name: '孙大', age: 55 }, { relation: '正室', name: '陈秀娘', age: 26 }];
      S.chat = [{ role: 'gm', text: '开场' }]; S.rise = { route: 'li', lv: 0, prog: 30, since: lifeYM(S) - 1, log: [], guessed: true };
      /* 一、本回必写：出路进了一步 → 必写，正文没有管事的人就打回 */
      S.riseNow = { turn: S.turn, route: 'li', from: '帮闲（白役）', step: '进', why: '', d: 25, up: null, lack: [] };
      const M = mustList(S, '去衙门找班头'); if (!M.some(x => x.k === 'rise')) bad.push('出路进了一步，必写清单里没有');
      const blk = storyInput(S, '去衙门找班头', null); if (!/【这一回必须写到/.test(JSON.stringify(blk))) bad.push('必写清单没进写戏材料');
      const tail = JSON.stringify(blk), iM = tail.lastIndexOf('【这一回必须写到'), iT = tail.lastIndexOf('【再说一遍最要紧'); if (!(iM > tail.lastIndexOf('【剧情底本') && iT > iM && iT - iM < 1500)) bad.push('必写清单不在材料末尾（紧挨着最后重述的几条）');
      const body = '你在码头上扛了一天的盐包，晚上回家，陈秀娘端出一碗粥：「今日累了吧。」你点点头。'.repeat(4);
      if (!mustFaults(S, '去衙门找班头', body).length) bad.push('正文一个字没写出路这一步也不打回');
      if (mustFaults(S, '去衙门找班头', body + '典史的门子收了礼，说衙役的缺下月有一个。').length) bad.push('写到了典史、衙役还打回');
      if (!storyRpgCheck(S, '去衙门找班头', body).some(x => /漏写了必须写到的/.test(x))) bad.push('交稿检查没把必写漏了算进去');
      if (!STRUCT_FAULT.test('漏写了必须写到的：x')) bad.push('漏写必写不整段重写');
      /* 二、主线两回没露面 → 必写主线；写了就清零 */
      S.riseNow = null; S.basisNow = { turn: S.turn, ym: Math.floor(ymOf(S.clock)), items: [{ k: 'arc:x', kind: '大势主线', text: '乾隆南巡将至，两淮盐商张罗接驾', use: '传到此地', keys: ['南巡', '接驾'], tag: '甲' }] };
      S.mainGap = 2; if (!mustList(S, '照常扛活').some(x => x.k === 'main')) bad.push('主线两回没露面，必写清单里没有');
      mainTrack(S, '码头上的人都在说皇上南巡要过扬州。'); if (S.mainGap !== 0) bad.push('写到了主线没清零');
      mainTrack(S, '你扛了一天包。'); if (S.mainGap !== 1) bad.push('没写主线没记一回');
      /* 真玩：正文写了「卖了粮换银完税」，只认原字「折银纳税」就当主线没露面 */
      const B2 = { kind: '大势主线', text: '月港开海与白银时代：一条鞭法推行，赋役折银征收（落到这样的人身上：农户须卖粮换银纳税，银贵谷贱时吃亏）', keys: ['张居正', '折银纳税'] };
      if (!hitBasis(B2, '里长叹口气：「今年米价贱，卖了粮换银，完税完租剩不下几文。」镇上粜米的排着队，换来的银子送去纳税。')) bad.push('写了卖粮换银纳税还算主线没露面');
      if (hitBasis(B2, '你扛了一天包，晚上回家喝粥。')) bad.push('不相干的正文也算主线露了面');
      /* 真玩：走着衙门这条路，说「找管事的人求补个缺」不换成投靠大户 */
      S.rise = { route: 'li', lv: 0, prog: 30, since: lifeYM(S), log: [], guessed: true }; riseTouch(S, '去找管事的人求补个缺'); if (S.rise.route !== 'li') bad.push('说「找管事的人求补个缺」被换成了别的路：' + S.rise.route);
      riseTouch(S, '不干了，改行去学手艺，拜个木匠师傅'); if (S.rise.route !== 'yi') bad.push('明说改行学手艺没换路');
      /* 三、数目照账 */
      if (!storyRpgCheck(S, '扛活', '吴老六说：「卸一船，日钱三百文，管饭。」你点头应了，跟着下了船，一锹一锹干到天黑，吴老六拍拍你的肩膀说你干得实在。'.repeat(2)).some(x => /一日工钱/.test(x))) bad.push('日钱三百文（本地四十五文）没打回');
      if (storyRpgCheck(S, '扛活', '吴老六说：「卸一船，日钱四十文，管饭。」你点头应了，跟着下了船，一锹一锹干到天黑，吴老六拍拍你的肩膀说你干得实在。'.repeat(2)).some(x => /一日工钱/.test(x))) bad.push('日钱四十文（合本地）也打回了');
      if (!storyRpgCheck(S, '回家', '孙大今年七十岁了，坐在门槛上编草鞋，见你回来，抬头说：「回来了。」你应了一声，进屋放下扁担，陈秀娘端出粥来。'.repeat(2)).some(x => /岁数照家谱/.test(x))) bad.push('孙大写成七十岁（家谱五十五）没打回');
      /* 四、建议按钮标牵动什么 */
      S.rise = { route: 'li', lv: 0, prog: 30, since: lifeYM(S), log: [], guessed: true };
      const tags = ['去找典史递手本，求衙役的缺', '回码头接活挣脚钱', '跟陈秀娘商量家里的开销', '去拜访邻居老王，送两包茶叶', '打听县里新来的知县'].map(h => hintTag(S, h));
      if (tags.join() !== '出路,挣钱,家里,人情,打听') bad.push('建议按钮的牵动标得不对：' + tags.join());
      return bad;
    });
    errs.push(...r); await p.close(); }
  /* 五、手机：顶上一行页签、按钮一指宽、点页签能开、「本月」、「街上走走」不带「家中」 */
  { const ctx = await b.newContext({ ...devices['iPhone 13'] }); const p = await ctx.newPage(); p.on('pageerror', e => errs.push('page(手机): ' + e.message));
    await p.goto(url); await p.waitForFunction(() => typeof mustList === 'function');
    await p.evaluate(() => { S = newSave({ name: '孙二', gender: '男', age: 28, role: '挑夫', gregorianYear: 1760, month: 4, day: 15, place: '扬州府江都县', polity: '清', real: false });
      S.turn = 3; S.money = { cash: 200, unit: '文' }; S.at = '江都县家中'; S.chat = [{ role: 'gm', text: '开场，你在码头上。', hints: ['回码头接活挣脚钱'] }];
      S.press = [{ id: 'p1', kind: '家事', title: '母亲烧香求神', who: '孙刘惠娘', demand: '省下口粮', due: Math.floor(ymOf(S.clock)), ignore: '' }]; VIEW = 'game'; SIDE_FOLD = true; render(); });
    const m = await p.evaluate(() => { const vis = e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
      return { find: vis(document.querySelector('#sideFind') || document.body) && !!document.querySelector('#sideFind'), small: [...document.querySelectorAll('button, [data-tab], summary')].filter(e => vis(e) && e.getBoundingClientRect().height < 30).map(e => e.innerText.slice(0, 10)), docW: document.documentElement.scrollWidth, W: innerWidth, txt: document.body.innerText }; });
    if (m.find) errs.push('手机上册子收起时查账册框还压在顶上');
    if (m.small.length) errs.push('手机上有按钮矮于一指：' + m.small.slice(0, 5).join('、'));
    if (m.docW > m.W + 2) errs.push('手机上页面横着溢出：' + m.docW);
    if (/限0月/.test(m.txt)) errs.push('临门的事写「限0月」');
    if (/家中街上/.test(m.txt)) errs.push('「到江都县家中街上走走」');
    const tb = await p.$('[data-tab="people"]'); if (!tb) errs.push('手机上没有「人物」页签'); else { await tb.tap(); await p.waitForTimeout(400); if (!(await p.evaluate(() => !SIDE_FOLD && TAB === 'people'))) errs.push('手机上点「人物」页签没打开'); }
    await ctx.close(); }
  console.log('ERRS', JSON.stringify(errs)); await b.close(); process.exit(errs.length ? 1 : 0);
})();
