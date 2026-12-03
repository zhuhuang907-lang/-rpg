// 世事别回回端出同两条（R-305，2026-12-03 muse 审稿 S-B01）：同一回合挑法不变；近几回写过的先让开
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {}); const p = await b.newPage();
  const errs = []; p.on('pageerror', e => errs.push('page: ' + e.message));
  const play = path.resolve(process.env.PLAY || path.join(__dirname, '../../play.html'));
  await p.goto('file://' + play); await p.waitForFunction(() => typeof eventsNow === 'function');
  const r = await p.evaluate(() => {
    const bad = [];
    /* 整合 zcode 交活的把关（R-307）：开局难处库真进了页面；每个世事文件都有年份范围（没范围的整文件在哪个年代都挑不到） */
    if (arr(OHOOKS).length < 50) bad.push('开局难处库没进页面：' + arr(OHOOKS).length);
    const noRange = EVLIB.filter(R => !R || !Array.isArray(R.range)).map(R => R && R.id); if (noRange.length) bad.push('世事文件没有年份范围（整文件挑不到）：' + noRange.join('、'));
    S = newSave({ name: '孙二', gender: '男', age: 28, role: '佃户', gregorianYear: 1100, month: 4, day: 15, place: '开封府祥符县', polity: '宋', real: false });
    const all = eventsNow(JSON.parse(JSON.stringify(S)), 99); if (all.length < 4) return ['这个开局的世事太少，测不了：' + all.length];
    const seen = []; let rep = 0;
    const T = Math.min(6, Math.floor(all.length / 2)); for (let t = 1; t <= T; t++) { S.turn = t; const a = eventsNow(S).map(e => e.t), a2 = eventsNow(S).map(e => e.t);
      if (a.join() !== a2.join()) bad.push('同一回合两次挑的不一样');
      rep += a.filter(x => seen.includes(x)).length; seen.push(...a); }
    if (rep) bad.push(T + '回里重复端出写过的世事 ' + rep + ' 条（库里有 ' + all.length + ' 条）');
    return bad;
  });
  errs.push(...r);
  console.log('ERRS', JSON.stringify(errs)); await b.close(); process.exit(errs.length ? 1 : 0);
})();
