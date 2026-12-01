// 地图政区照朝代制度（R-297，2026-12-01 项目主人：「地图出错的不少，在唐朝看到了郡」）：
// 地理库同名几段并成一段（太原郡记成前 247—1217），载入时照各类政区真有的年代截开：郡只在 583 以前、607—618、742—758（云南一带南诏大理的郡照留）；
// 路在宋金元，直隶州、卫在明以后，厅在清；修订表（zcode 任务七十四）在构建时拆回真年份
const { chromium } = require('playwright');
const path = require('path'); const fs = require('fs');
(async () => {
  const b = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {}); const p = await b.newPage();
  const errs = []; p.on('pageerror', e => errs.push('page: ' + e.message));
  const play = path.resolve(process.env.PLAY || path.join(__dirname, '../../play.html'));
  await p.goto('file://' + play); await p.waitForFunction(() => typeof geoClip === 'function');
  const r = await p.evaluate(() => {
    const bad = [], G = geoData(), at = (y, t, f) => G.filter(u => u.type === t && u.from <= y && u.to >= y && (!f || f(u)));
    for (const y of [650, 700, 780, 850, 1000, 1100, 1500]) { const L = at(y, '郡', u => !geoYun(u)); if (L.length) bad.push(`${y} 年图上还有郡：${L.slice(0, 5).map(u => u.name).join('、')}`); }
    if (at(750, '郡').length < 100) bad.push('天宝年间（742—758）改州为郡，图上的郡反倒没了');
    if (!at(1000, '郡', geoYun).length) bad.push('大理国的郡被一起删了');
    if (at(1500, '路').length) bad.push('明朝图上还有路'); if (at(1000, '直隶州').length || at(1000, '卫').length) bad.push('北宋图上有直隶州、卫'); if (at(1300, '厅').length) bad.push('元朝图上有厅');
    const T = geoClip({ id: 'gx', name: '太原郡', type: '郡', from: -247, to: 1217, lon: 112.5, lat: 37.8 }).map(u => [u.from, u.to]);
    if (JSON.stringify(T) !== JSON.stringify([[-247, 583], [607, 618], [742, 758]])) bad.push('太原郡没截成真有的几段：' + JSON.stringify(T));
    if (geoClip({ id: 'gy', name: '江都县', type: '县', from: 600, to: 1900, lon: 119, lat: 32 }).length !== 1) bad.push('县被乱截了');
    return bad;
  });
  errs.push(...r);
  const bp = fs.readFileSync(path.join(path.dirname(play), 'build.py'), 'utf8'); if (!/geo_fix\.json/.test(bp)) errs.push('构建没接地理库修订表');
  console.log('ERRS', JSON.stringify(errs)); await b.close(); process.exit(errs.length ? 1 : 0);
})();
