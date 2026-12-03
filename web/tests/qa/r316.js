// 主线不留空年（R-308）：辽、西夏、南朝宋齐梁陈、北魏、隋唐、两宋、元、明、清，每一年开局都有一条本朝的主线可跟；
// 主线里不写「某」「待查」，新补的几段都带落到身边的事和出处
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {}); const p = await b.newPage();
  const errs = []; p.on('pageerror', e => errs.push('page: ' + e.message));
  await p.goto('file://' + path.resolve(process.env.PLAY || path.join(__dirname, '../../play.html'))); await p.waitForFunction(() => typeof arcsNow === 'function' && Array.isArray(ARCS));
  const r = await p.evaluate(() => {
    const bad = [];
    // 各朝从立国到亡国的年月（立国前、亡国后不算）
    const SPANS = [['辽', 916, 2, 1125, 2], ['西夏', 1038, 10, 1227, 7], ['南朝宋', 420, 6, 479, 4], ['南朝齐', 479, 4, 502, 4], ['南朝梁', 502, 4, 557, 10], ['南朝陈', 557, 10, 589, 1], ['北魏', 386, 1, 534, 7], ['北齐', 550, 5, 577, 1], ['北周', 557, 1, 581, 2],
      ['隋', 581, 2, 618, 5], ['唐', 618, 5, 907, 4], ['北宋', 960, 1, 1127, 4], ['南宋', 1127, 5, 1279, 2], ['金', 1115, 1, 1234, 1], ['元', 1271, 11, 1368, 8], ['明', 1368, 1, 1644, 3], ['清', 1636, 4, 1912, 2]];
    for (const [pol, a, am, z, zm] of SPANS) { const miss = [];
      for (let t = a * 12 + am - 1; t <= z * 12 + zm - 1; t++) { const y = Math.floor(t / 12), m = t % 12 + 1, s = { clock: { y, m, d: 1 }, place: { polity: pol, full: '' }, protagonist: { role: '农户' } }; let L = []; try { L = arcsNow(s); } catch (e) { bad.push('主线挑选出错：' + e.message); break; }
        if (!L.some(x => x.polFit)) miss.push(y + '年' + m + '月'); }
      if (miss.length) bad.push(pol + ' 这些年月开局没有本朝主线：' + miss.slice(0, 12).join('、') + (miss.length > 12 ? '……共' + miss.length + '个月' : '')); }
    for (const A of ARCS) { const t = JSON.stringify(A); if (/某(?![些种])|待查/.test(t.replace(/某某/g, ''))) bad.push(A.id + ' 里有含糊字'); }
    for (const id of ['song_yongchu_yuanjia', 'song_yijia_qidai', 'qi_donghun_liang', 'liang_jiangling_chen']) { const A = ARCS.find(x => x.id === id);
      if (!A) { bad.push('没有主线 ' + id); continue; }
      for (const st of A.stages) if (!(st.reach || []).length || st.reach.some(x => !x.src || !x.who || !x.what)) bad.push(id + ' 的「' + st.name + '」没写落到身边的事或出处'); }
    // 辽、西夏开局排在最前的是本朝视角的主线（任务八十八）
    for (const [pol, y, m, pl, id] of [['辽', 1063, 8, '上京临潢府', 'liao_chongyuan'], ['辽', 1004, 11, '南京幽州', 'liao_chengtian_chanyuan'], ['西夏', 1041, 3, '兴庆府', 'xia_haoshui_qingli'], ['西夏', 1170, 6, '兴庆府', 'xia_rendejing']]) {
      const L = arcsNow({ clock: { y, m, d: 1 }, place: { polity: pol, full: pl }, protagonist: { role: '农户' } }); if (!L[0] || L[0].a.id !== id) bad.push(`${y}年${pol}人在${pl}开局，最前的主线是${L[0] ? L[0].a.title : '（无）'}，不是本朝的`); }
    return bad;
  });
  console.log('ERRS', JSON.stringify(errs.concat(r))); await b.close(); process.exit(errs.length || r.length ? 1 : 0);
})();
