// zcode 做不动的活由 Claude 接手（R-308，2026-12-03 项目主人：「他做不了你来做吧，你能帮我做完吗？」）——任务八十七：
// 字符串写的世事后续改成能用的写法；主线落到小民身上排在议程之前；任期表存疑的标推算、括号名认得出；大安府补上；
// 开局难处认得出佃户、挑夫；版本号丢了的存档不清对话；导出文件名带编号和版本（真点）
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {}); const p = await b.newPage();
  const errs = []; p.on('pageerror', e => errs.push('page: ' + e.message));
  await p.goto('file://' + path.resolve(process.env.PLAY || path.join(__dirname, '../../play.html'))); await p.waitForFunction(() => typeof plotDir === 'function' && typeof migrate === 'function');
  const r = await p.evaluate(() => {
    const bad = [];
    const strF = EVLIB.flatMap(R => arr(R.events)).filter(e => e.f && !Array.isArray(e.f)); if (strF.length) bad.push('还有不能用的世事后续写法：' + strF.length);
    if (!EVLIB.flatMap(R => arr(R.events)).some(e => e.t === '康承训讨平庞勋，沙陀助战' && Array.isArray(e.f) && e.f.length)) bad.push('唐末「康承训讨平庞勋」的后续没进页面');
    /* 主线落到身边排在议程之前：有盘算的人和主线同时在，主线这一件也要出来 */
    const s = newSave({ name: '丙', gender: '男', age: 30, role: '农户', gregorianYear: 310, month: 5, day: 1, place: '河南郡洛阳县', polity: '西晋', real: false });
    s.turn = 9; s.newsFresh = []; s.plot = { seen: [], lastHit: 0 }; s.people = { 王老五: { role: '里正', goal: '把村里的地都揽到自己名下', seen: 3 } };
    const A = arcsNow(s)[0]; if (A && A.here && arr(A.st.reach).length && !/主线落到身边/.test(plotDir(s))) bad.push('有人走议程时，主线落到身边的事挤不进来');
    /* 任期表 */
    const ap = arr(COUNTY).filter(e => e.ap); if (ap.length < 10) bad.push('任期表里写「约」「待核」的没标出来：' + ap.length);
    if (arr(COUNTY).some(e => /[（(]/.test(e.name))) bad.push('任期表里还有带括号的人名');
    const q = newSave({ name: '乙', gender: '男', age: 30, role: '农户', gregorianYear: 724, month: 5, day: 1, place: '河南府洛阳县', polity: '唐', real: false }); q.offices = []; countySeed(q);
    const cy = q.offices.find(o => o.name === '崔隐甫'); if (cy && /史料/.test(cy.src)) bad.push('起止待核的崔隐甫盖了史料章');
    /* 大安府 */
    { const D = JSON.parse(document.getElementById('geo').textContent); if (!D.rows.some(r => r[0] === '大安府' && r[3] === 907)) bad.push('后梁大安府（907—922）没补进舆图'); }
    /* 开局难处 */
    for (const t of ['750 年长安的佃户', '1760 年扬州的挑夫']) if (!openHook(t, +t.slice(0, 4))) bad.push(t + '挑不到开局难处');
    /* 存档版本号 */
    const old = { id: 'x1', protagonist: { name: '丁', role: '农户' }, clock: { y: 1600, m: 3, d: 1 }, chat: [{ role: 'gm', text: '开场' }, { role: 'me', text: '去集上' }] };
    let m = null; try { m = migrate(JSON.parse(JSON.stringify(old))); } catch (e) { bad.push('读没版本号的存档出错：' + e.message); }
    if (m && arr(m.chat).length < 2) bad.push('没版本号的存档对话被清空了');
    /* 任务八十：疆域表 */
    const FL = REALM_FIX_TXT.split('\n').filter(Boolean); if (FL.length !== new Set(FL).size) bad.push('补丁表还有完全重复的行');
    const inv = REALM_TXT.split('\n').map(l => l.split('|')).filter(q => q.length >= 3 && +q[1] > +q[2]); if (inv.length) bad.push('疆域表有起年晚于止年的行：' + inv.map(q => q[0]).join('、'));
    if (/^\d+$/.test(ROVER_TXT.split('\n')[0])) bad.push('流寇表开头还有孤立的数字行');
    for (const [y, who] of [[750, '李隆基'], [800, '李适'], [860, '李漼'], [900, '李晔'], [906, '李柷']]) { const t = String(realmRuler('唐', y) || ''); if (!t.includes(who)) bad.push(y + ' 年辅助君主表给的唐帝不对：' + t); }
    if (!String(realmRuler('北平王（王处直）', 903) || '').includes('王处直')) bad.push('903 年北平王（王处直）没有君主');
    return bad;
  });
  errs.push(...r);
  /* 导出：真点 */
  await p.evaluate(() => { S = newSave({ name: '孙二', gender: '男', age: 28, role: '挑夫', gregorianYear: 1760, month: 4, day: 15, place: '扬州府江都县', polity: '清', real: false }); S.chat = [{ role: 'gm', text: '开场' }]; S.settledAt = 1; VIEW = 'game'; SIDE_FOLD = false; TAB = 'set'; render0(); const c0 = HTMLAnchorElement.prototype.click; HTMLAnchorElement.prototype.click = function () { window.__dlName = this.download; return c0.call(this); }; });
  if (await p.$('#bSaveExport')) { const [dl] = await Promise.all([p.waitForEvent('download', { timeout: 5000 }).catch(() => null), p.click('#bSaveExport')]);
    if (!dl) errs.push('点了导出没下载'); else { const fn = await p.evaluate(() => window.__dlName || ''); const id6 = await p.evaluate(() => String(S.id).slice(-6)); if (!fn.includes(id6) || !/\d{8,}/.test(fn)) errs.push('导出文件名没带编号和版本：' + fn); } }
  else errs.push('设置页没有导出按钮');
  console.log('ERRS', JSON.stringify(errs)); await b.close(); process.exit(errs.length ? 1 : 0);
})();
