// Claude 接手的任务八十五（R-305、R-308）：大事落到小民身上——两宋、明、清、唐的史料大事各至少三十条带「小民怎么挨到」，
// 那几个月里写戏材料的「此刻的时局」带上这一句；隋唐前期每段主线都有落到身边的事；隋唐、南北朝、秦汉各二十位名臣有所图；不写「某」「待查」
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {}); const p = await b.newPage();
  const errs = []; p.on('pageerror', e => errs.push('page: ' + e.message));
  const play = path.resolve(process.env.PLAY || path.join(__dirname, '../../play.html'));
  await p.goto('file://' + play); await p.waitForFunction(() => typeof nowBlock === 'function' && typeof newSave === 'function');
  const r = await p.evaluate(() => {
    const bad = [], H = typeof HIST !== 'undefined' ? HIST : [];
    const cnt = ids => H.filter(h => ids.includes(h.id)).reduce((n, h) => n + (h.events || []).filter(e => e.stake && !(h.id === 'tang-late' && e.y > 907) && !(h.id === 'suitang' && e.y < 618)).length, 0);
    for (const [nm, ids] of [['两宋', ['song-north', 'song-south-yuan']], ['明', ['ming-early', 'ming-late']], ['清', ['qing-mid', 'qing-late']], ['唐', ['suitang', 'tang-late']]]) { const n = cnt(ids); if (n < 30) bad.push(nm + '的大事带小民一栏的只有 ' + n + ' 条'); }
    /* 任务八十九（R-309）：南北朝、隋唐前期、南宋金元、明前期各三十条，辽十条 */
    const own = (id, f) => ((H.find(h => h.id === id) || {}).events || []).filter(e => e.stake && (!f || f(e))).length;
    for (const [nm, id, need, f] of [['南北朝', 'nanbei', 30], ['隋唐前期', 'suitang', 30], ['南宋金元', 'song-south-yuan', 30], ['明前期', 'ming-early', 30], ['辽', 'song-north', 10, e => /辽|契丹|女真|金/.test(e.text)]]) { const n = own(id, f); if (n < need) bad.push(nm + '的大事带小民一栏的只有 ' + n + ' 条（要 ' + need + '）'); }
    for (const h of H) for (const e of h.events || []) if (e.stake && /某|待查|^推[:：]/.test(e.stake)) bad.push('含糊字：' + e.stake);
    const s = newSave({ name: '王二', gender: '男', age: 30, role: '佃户', gregorianYear: 1069, month: 11, day: 15, place: '开封府祥符县', polity: '北宋', real: false });
    const t = nowBlock(s); if (!/落到寻常人家头上：[^）]*青苗/.test(t)) bad.push('熙宁二年冬的时局里没带青苗法落到小民头上的一句：' + t.slice(0, 200));
    /* 隋唐前期每一段主线都要有「落到身边」的事（原来二十段里十六段是空的，那段年代的小民主角等不到主线） */
    const ids = ['sui_yitong', 'daye_yiyi', 'tang_jianli', 'zhenguan', 'gaozong_wuhou', 'zhou_tang_fubi', 'zhongzong_ruizong', 'tujue_fuguo', 'tubo_jueqi', 'dongbei_sanguo'];
    for (const id of ids) { const A = ARCS.find(a => a.id === id); if (!A) { bad.push('主线 ' + id + ' 不见了'); continue; } for (const st of A.stages || []) if (!(st.reach || []).length) bad.push(A.title + '·' + st.name + ' 没有落到身边的事'); }
    for (const era of ['suitang', 'nanbei', 'qinhan']) { const E = FIGLIB.find(x => x.era === era); const n = E ? (E.people || []).filter(f => f.wa).length : 0; if (n < 20) bad.push(era + ' 有所图的名臣只有 ' + n + ' 位'); }
    return bad;
  });
  errs.push(...r);
  console.log('ERRS', JSON.stringify(errs.slice(0, 20))); await b.close(); process.exit(errs.length ? 1 : 0);
})();
