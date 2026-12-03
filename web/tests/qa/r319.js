// R-309 任务九十一：隋唐前期要州长官任期表进游戏——扬州 595 年是晋王杨广、并州 630 年是李勣，且照表入名册
const fs = require('fs'), path = require('path'), { chromium } = require('playwright');
(async () => {
  const PLAY = process.env.PLAY || path.join(__dirname, '../../play.html');
  const b = await chromium.launch(); const p = await b.newPage(); const errs = [];
  p.on('pageerror', e => errs.push('页面出错：' + e.message));
  await p.goto('file://' + path.resolve(PLAY));
  await p.waitForFunction(() => typeof countyNow === 'function', null, { timeout: 60000 }).catch(() => {});
  const bad = await p.evaluate(() => {
    const bad = [];
    if (typeof COUNTY === 'undefined') return ['任期表没进页面'];
    const L = COUNTY.filter(e => e.from >= 581 && e.from <= 712);
    const P = new Set(L.map(e => e.place));
    if (L.length < 25 || P.size < 15) bad.push('隋唐前期州官任期只有 ' + L.length + ' 任、' + P.size + ' 州');
    const at = (y, full) => countyNow({ clock: { y }, place: { full } }).map(e => e.name);
    if (!at(595, '扬州江都县').includes('杨广')) bad.push('595 年扬州没排上晋王杨广：' + at(595, '扬州江都县'));
    if (!at(630, '并州晋阳县').includes('李勣')) bad.push('630 年并州没排上李勣：' + at(630, '并州晋阳县'));
    if (at(700, '并州晋阳县').includes('李勣')) bad.push('700 年并州还排着李勣');
    return bad;
  });
  console.log('ERRS', JSON.stringify(bad.concat(errs))); await b.close(); process.exit(bad.length + errs.length ? 1 : 0);
})();
