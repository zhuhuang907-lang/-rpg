// zcode 七十四至七十六交活后接线（R-304，2026-12-03 项目主人：「扫描内容，开始修理，可以给zcode布置任务」）：
// 州县官任期表进页面、真人不在任上的年份不认、本地在任的照表坐上；主线每段「落到小民身上」进主线材料、两回没动静由调度带来；
// 事件后续（follow）、人物想要什么与秘密、开局难处三样新素材的接口（数据由 zcode 七十七至七十九补）
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {}); const p = await b.newPage();
  const errs = []; p.on('pageerror', e => errs.push('page: ' + e.message));
  await p.goto('file://' + path.resolve(process.env.PLAY || path.join(__dirname, '../../play.html'))); await p.waitForFunction(() => typeof countySeed === 'function' && typeof followArm === 'function');
  const r = await p.evaluate(() => {
    const bad = [];
    /* 一、州县官任期表 */
    if (arr(COUNTY).length < 50) bad.push('州县官任期表没进页面：' + arr(COUNTY).length);
    const s0 = newSave({ name: '甲', gender: '男', age: 30, role: '农户', gregorianYear: 1590, month: 5, day: 1, place: '苏州府吴县', polity: '明', real: false });
    s0.offices = []; mergeOffices(s0, [{ post: '吴县知县', place: '苏州府吴县', name: '江盈科', since: '1589', src: '史料' }]);
    if (s0.offices.some(o => o.name === '江盈科')) bad.push('江盈科还没考中（1592）就在吴县做了知县');
    const q = newSave({ name: '乙', gender: '男', age: 30, role: '农户', gregorianYear: 1690, month: 5, day: 1, place: '扬州府江都县', polity: '清', real: false }); q.offices = []; countySeed(q);
    if (!q.offices.some(o => o.name === '施世纶' && /史料|推算|推断/.test(o.src))) bad.push('1690 年扬州知府施世纶没照表坐上：' + JSON.stringify(q.offices));
    /* 二、主线落到小民身上 */
    const s = newSave({ name: '丙', gender: '男', age: 30, role: '农户', gregorianYear: 310, month: 5, day: 1, place: '河南郡洛阳县', polity: '西晋', real: false }); s.turn = 6; s.people = {}; s.newsFresh = [];
    const A = arcsNow(s)[0]; if (!A || !A.here || !arr(A.st.reach).length) bad.push('永嘉年间洛阳的主线这一段没有「落到小民身上」');
    else { if (!/这一段史书上落到小民头上的事/.test(arcBlock(s))) bad.push('主线材料里没有落到小民头上的事');
      if (!/主线落到身边/.test(plotDir(s))) bad.push('两回没动静，调度没把主线落到身边的事带来'); }
    /* 三、事件后续 */
    EVLIB.push({ id: 't', range: [300, 320], events: [{ k: '市井', t: '测试·粮价暴涨', f: [[2, '囤粮的米商被饥民围了铺子', '米商']] }] });
    s.clock.y = 310; followArm(s, ['ev:测试·粮价暴涨']); if (!arr(s.followups).length) bad.push('用上的世事没排后续');
    s.followups[0].due = Math.floor(ymOf(s.clock)); s.plot = { seen: [], lastHit: s.turn }; s.people = {};
    if (!/前事的下文/.test(plotDir(s))) bad.push('后续到了月份调度没带出来');
    /* 四、开局难处 */
    OHOOKS.unshift({ id: 't', range: [300, 320], roles: ['车夫'], what: '欠东家三斗米，月底要还', deadline: 20 });
    if (!/欠东家三斗米/.test(openingStoryInput('公元310年洛阳一个车夫', false, '', ''))) bad.push('开局没写进主角自己的难处');
    if (/欠东家三斗米/.test(openingStoryInput('公元310年洛阳一个书生', false, '', ''))) bad.push('身份对不上也塞了难处');
    return bad;
  });
  errs.push(...r);
  console.log('ERRS', JSON.stringify(errs)); await b.close(); process.exit(errs.length ? 1 : 0);
})();
