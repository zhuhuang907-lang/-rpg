// 把剩下的做完（R-291，2026-11-29 项目主人：「你来做吧，你把它做完」）：
// 名册上推断的官名正文写成史书真任者不打回、交稿后改名册；史载早卒的亲属开局即已故、不在戏里再「去世」；
// 史书记忆里当年的天灾史料表没记的剔掉；物价表九区有差、单位统一（米每石、绢每匹，皆文）
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {}); const p = await b.newPage();
  const errs = []; p.on('pageerror', e => errs.push('page: ' + e.message));
  await p.goto('file://' + path.resolve(process.env.PLAY || path.join(__dirname, '../../play.html'))); await p.waitForFunction(() => typeof rosterAdopt === 'function' && typeof recallClean === 'function');
  const out = await p.evaluate(() => {
    const bad = [];
    S = newSave({ name: '汪景和', gender: '男', age: 40, role: '盐商', gregorianYear: 1757, month: 3, day: 1, place: '杭州', polity: '清', real: false }); S.turn = 3;
    S.chat = [{ role: 'gm', text: '开场，你到了杭州。' }];
    S.offices = [{ post: '杭州府知府', place: geoCenter(S), name: '张镇', since: '1757', src: '拟' }];
    if (!officialsHere(S).length) bad.push('测试名册没落到此地');
    const txt = '你进了府衙，杭州府知府刘纯炜正坐在堂上看文书。';
    if (nameFaults(S, txt).some(x => /张镇/.test(x))) bad.push('名册上只是推断、正文还没写过的知府，正文写了别人还打回');
    rosterAdopt(S, txt); if (S.offices[0].name !== '刘纯炜') bad.push('交稿后名册没照正文改成刘纯炜：' + S.offices[0].name);
    S.offices = [{ post: '杭州府知府', place: geoCenter(S), name: '张镇', since: '1757', src: '拟' }]; S.chat.push({ role: 'gm', text: '杭州府知府张镇点了点头。' });
    if (!nameFaults(S, txt).some(x => /张镇/.test(x))) bad.push('正文已经写过张镇了，又换成别人却没打回');
    S.offices = [{ post: '杭州府知府', place: geoCenter(S), name: '张镇', since: '1757', src: '史料' }]; S.chat = [{ role: 'gm', text: '开场' }];
    if (!nameFaults(S, txt).some(x => /张镇/.test(x))) bad.push('名册是史料查实的，正文写错却没打回');
    /* 史书记忆：当年天灾 */
    const T = newSave({ name: '甲', gender: '男', age: 30, role: '商人', gregorianYear: 1150, month: 3, day: 1, place: '临安', polity: '南宋', real: false });
    const R = recallClean(T, ['绍兴二十年临安城中大火，延烧数千家', '绍兴十一年宋金和议，以淮水大散关为界', '绍兴二年临安失火，烧民居万余']);
    if (R.some(x => /二十年临安城中大火/.test(x))) bad.push('史料表没记的当年大火留在史书记忆里');
    if (!R.some(x => /和议/.test(x))) bad.push('正常史实被误剔');
    if (!R.some(x => /绍兴二年/.test(x))) bad.push('往年的火灾也被剔了');
    /* 物价表 */
    const P = PRESETLIB.flatMap(R => arr(R.prices));
    const by = {}; for (const x of P) (by[x.from + '-' + x.to] = by[x.from + '-' + x.to] || []).push(x);
    let same = 0; for (const [k, L] of Object.entries(by)) if (L.length >= 9 && new Set(L.map(x => x.rice)).size === 1) same++;
    if (same) bad.push(`有 ${same} 个时段九区米价一个数`);
    const odd = P.filter(x => x.rice > 0 && x.cloth > 0 && (x.cloth / x.rice > 6 || x.cloth / x.rice < 0.3));
    if (odd.length) bad.push('绢价单位不一（绢一匹不在米零点三到六石之间）：' + odd.slice(0, 3).map(x => `${x.from} ${x.region} 米${x.rice} 绢${x.cloth}`).join('；'));
    if (P.some(x => x.unit !== '文' || !x.src)) bad.push('物价表有的格单位不是文或没写出处');
    const k1126 = P.filter(x => x.from <= 1126 && x.to >= 1126);
    if (k1126.length < 9 || new Set(k1126.map(x => x.rice)).size < 4) bad.push('1126 年各区米价没拉开差');
    return { bad, n: P.length };
  });
  errs.push(...out.bad);
  const src = require('fs').readFileSync(path.join(path.dirname(path.resolve(process.env.PLAY || path.join(__dirname, '../../play.html'))), 'game.src.html'), 'utf8');
  if (!/died != null && died < y \? \{ dead: true \}/.test(src)) errs.push('照史料记家谱时卒年早于此刻的亲属没记成已故');
  console.log('PRESET', out.n); console.log('ERRS', JSON.stringify(errs)); await b.close(); process.exit(errs.length ? 1 : 0);
})();
