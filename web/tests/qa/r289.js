// 融合 zcode 考卷、全面整顿（R-289，2026-11-29 项目主人：「融合好来的信息，给我大整顿」「你自己来做吧，全方面提升」）：
// 照十五个年代考卷的问题总表：写前交时代错词；平常事写满；「…………」收成一个；「妻／正室」不算改官；本行题材不禁；主角私钱有上限、公事走公帑；
// 没打仗兵数不乱跳；495 年是拓跋宏、305 年刘渊是汉王；正文卖货、借债照交账落到随身货和债上，私债按月滚息；后台等太久的活先做
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {}); const p = await b.newPage();
  const errs = []; p.on('pageerror', e => errs.push('page: ' + e.message));
  await p.goto('file://' + path.resolve(process.env.PLAY || path.join(__dirname, '../../play.html'))); await p.waitForFunction(() => typeof vocabHint === 'function' && typeof roleSame === 'function');
  const out = await p.evaluate(() => {
    const bad = [];
    S = newSave({ name: '李璋', gender: '男', age: 30, role: '岳家军统制', gregorianYear: 1140, month: 6, day: 15, place: '鄂州', polity: '南宋', real: false }); S.turn = 3; S.money = { cash: 17, unit: '两' };
    const vh = vocabHint(S); if (!/掌柜|老爷|您/.test(vh)) bad.push('宋代写前没交时代错词：' + vh.slice(0, 80));
    const m = storyInput(S, '照常度日', '', '', false, null), last = m[m.length - 1].content;
    if (!/这是一件平常事/.test(last)) bad.push('「照常度日」没要求写满这件平常事');
    if (!/主角自己的现钱】只有/.test(last) || !/公帑/.test(last)) bad.push('写戏材料没写主角私钱上限、公事走公帑');
    if (!/【这年代还没有的说法/.test(last)) bad.push('写戏材料里没有时代错词提醒');
    if (/…{3,}/.test(splitStory('他转身走了…………\n「好。」').text)) bad.push('「…………」没收成一个省略号');
    if (!roleSame('妻', '正室') || !roleSame('堂弟，同批丁夫', '堂弟、同批丁夫') || !roleSame('总兵', '宣府总兵官') || roleSame('知县', '县丞')) bad.push('roleSame 认不准');
    // 账房门：妻／正室不报改官；没打仗兵数从一万二跳到四万照原数
    S.people = { 程氏: { role: '正室' } }; S.forces = [{ name: '宣府镇兵', owner: '你', leader: '李璋', troops: 12000 }];
    const d = { presentNpcs: [{ name: '程氏', role: '妻' }], forces: [{ name: '宣府镇兵', troops: 40400 }], reply: '你在签厅看了一天文书。' };
    ledgerGate(S, d, '照常度日'); if (d.presentNpcs[0].role !== '正室') bad.push('妻／正室还当成改官');
    { const d3 = { forces: [{ name: '宣府镇兵', troops: 3100 }], reply: '你在签厅看了一天文书。' }; ledgerGate(S, d3, '照常度日'); if (d3.forces[0].troops != null) bad.push('没打仗兵数一万二减到三千一没拦'); }
    const d2 = { forces: [{ name: '宣府镇兵', troops: 15000 }], reply: '你下令招募新兵三千。' }; ledgerGate(S, d2, '招兵三千'); if (d2.forces[0].troops !== 15000) bad.push('招兵的兵数增减也拦了');
    // 本行题材不禁
    const R = newSave({ name: '郑二', gender: '男', age: 25, role: '运河民夫', gregorianYear: 605, month: 2, day: 15, place: '汴州浚仪县', polity: '隋', real: false });
    R.chat = [1, 2, 3].map(() => ({ role: 'gm', text: '民夫差役，丁夫应役，河工夫役，民夫又来。' })); if (bannedTopics(R, '照常干活').includes('民夫差役')) bad.push('民夫一局还禁写民夫差役');
    // 称号年代
    const W = newSave({ name: '甲', gender: '男', age: 30, role: '商人', gregorianYear: 495, month: 3, day: 1, place: '洛阳', polity: '北魏', real: false });
    if (!rulersAt(495, W).some(r => r.name === '拓跋宏')) bad.push('495 年孝文帝没写拓跋宏：' + rulersAt(495, W).filter(r => /宏/.test(r.name)).map(r => r.name).join());
    if (!rulersAt(497, W).some(r => r.name === '元宏')) bad.push('497 年孝文帝没写元宏');
    if (inYearTitle('汉赵', '汉光文帝', 305) !== '汉王') bad.push('305 年刘渊的称号：' + inYearTitle('汉赵', '汉光文帝', 305));
    if (inYearTitle('汉赵', '汉光文帝', 309) !== '汉帝') bad.push('309 年刘渊的称号：' + inYearTitle('汉赵', '汉光文帝', 309));
    // 交账的「货」「债」落账；私债按月滚息
    const T = newSave({ name: '沈三', gender: '男', age: 30, role: '布商', gregorianYear: 1100, month: 3, day: 1, place: '开封', polity: '北宋', real: false }); T.turn = 4; T.money = { cash: 200, unit: '贯' }; T.cargo = [{ item: '绢', qty: 170, unit: '匹', cost: 1, from: '开封' }];
    const a = parseAcct(T, '要：在扬州卖了五十匹绢，向质库借了三十贯\n过：2天\n钱：卖绢｜60\n钱：质库借款｜30\n货：绢｜-50｜匹\n债：城东质库｜30｜3\n下：回开封\n下：再进货\n下：歇一天');
    if (!a) bad.push('带「货」「债」的交账认不出'); else { applyReply(T, Object.assign(a, { reply: '在扬州卖了五十匹绢。', mode: 'play' }), '在扬州卖货');
      const c = arr(T.cargo).find(x => x.item === '绢'); if (!c || c.qty !== 120) bad.push('卖了五十匹绢，随身货没减：' + (c && c.qty));
      const H = hhOf(T); if (!arr(H.debt).some(x => /质库/.test(x.from) && x.amt === 30)) bad.push('借质库三十贯没记成债：' + JSON.stringify(H.debt));
      const before = (arr(H.debt)[0] || {}).amt; T.clock.m = 4; debtMonthly(T); if (!((arr(H.debt)[0] || {}).amt > before)) bad.push('商人的私债不按月滚息'); }
    // 成稿里替主角拍板的半句直接删；玩家自己给了数的不删
    if (/你说了个数/.test(stripDecide('照常交货', '周祥问封多少。你说了个数。周祥封好揣进怀里。'))) bad.push('成稿里「你说了个数」没删');
    if (!/你说了个数/.test(stripDecide('封二两银子交货', '周祥问封多少。你说了个数。周祥封好。'))) bad.push('玩家给了数也删了');
    // 家业页列欠的债；新开局头两回有「怎么玩」，点「知道了」收起
    { const U = newSave({ name: '沈三', gender: '男', age: 30, role: '布商', gregorianYear: 1100, month: 3, day: 1, place: '开封', polity: '北宋', real: false }); U.turn = 1; U.money = { cash: 100, unit: '贯' }; hhOf(U).debt = [{ from: '城东质库', amt: 30, rate: 0.03, ym: 13200, due: 13212 }]; U.chat = [{ role: 'gm', text: '开场' }];
      S = U; VIEW = 'game'; TAB = 'estate'; SIDE_FOLD = false; render(); if (!/欠的债[\s\S]*城东质库/.test(document.querySelector('aside.side').innerText)) bad.push('家业页没列欠的债');
      TAB = 'board'; render(); const hb = document.querySelector('[data-howto]'); if (!hb) bad.push('新开局头两回没有「怎么玩」'); }
    return bad;
  });
  { const hb = await p.$('[data-howto]'); if (hb) { await hb.click(); await p.waitForTimeout(200); if (!(await p.evaluate(() => S.howtoOff === true && !document.querySelector('[data-howto]')))) out.push('点「知道了」没收起「怎么玩」'); } }
  const all = out.concat(errs); console.log('ERRS', JSON.stringify(all)); await b.close(); if (all.length) process.exit(1);
})();
