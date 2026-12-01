// 全量扫描报告核实后修的（R-296，2026-12-01 项目主人转来六路并行扫描报告）：
// 「没办成」不再记成办成；「不是」不再记成死了；模型自称「史料」的官名要核过才盖章；去掉往回看的正则（旧 Safari 白屏）；
// 保举里口碑的正负号；招降的兵真编进队伍；共享托管站上 Key 只存在这个标签页
const { chromium } = require('playwright');
const path = require('path'); const fs = require('fs');
(async () => {
  const b = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {}); const p = await b.newPage();
  const errs = []; p.on('pageerror', e => errs.push('page: ' + e.message));
  const play = path.resolve(process.env.PLAY || path.join(__dirname, '../../play.html'));
  await p.goto('file://' + play); await p.waitForFunction(() => typeof yesVal === 'function' && typeof offVerified === 'function');
  const r = await p.evaluate(async () => {
    const bad = [];
    /* 一、是否 */
    for (const [v, want] of [['是', true], ['已故', true], [true, true], ['不是', false], ['否', false], ['没有', false], ['false', false], ['', false], [false, false]]) if (yesVal(v) !== want) bad.push(`「${v}」认成了${yesVal(v)}`);
    /* 二、「没办成」不记办成 */
    S = newSave({ name: '孙二', gender: '男', age: 28, role: '挑夫', gregorianYear: 1760, month: 4, day: 15, place: '扬州府江都县', polity: '清', real: false }); S.turn = 3; S.chat = [{ role: 'gm', text: '开场' }];
    const x = actNew(S, { type: '令', what: '派人去仪征打听行情', who: '自己', src: '输入框', state: '在办' });
    applyActs(S, { actResults: [{ id: x.id, state: '没办成', why: '路断了' }] });
    if (x.state === '办成') bad.push('「没办成」还记成办成');
    const y = actNew(S, { type: '令', what: '托人递话', who: '自己', src: '输入框', state: '在办' }); applyActs(S, { actResults: [{ id: y.id, state: '办成', why: '' }] }); if (y.state !== '办成') bad.push('「办成」反倒没记成办成：' + y.state);
    /* 三、模型自称「史料」的名字要核过 */
    S.offices = []; mergeOffices(S, [{ post: '江都县知县', place: geoCenter(S), name: '甄子虚', since: '1760', src: '史料' }]);
    const o1 = S.offices.find(o => o.name === '甄子虚'); if (!o1 || o1.src === '史料') bad.push('模型编的「甄子虚」盖了史料章：' + JSON.stringify(o1));
    mergeOffices(S, [{ post: '扬州府知府', place: '扬州府', name: '程立德', since: '1760', src: '史料', trust: true }]);
    const o2 = S.offices.find(o => o.name === '程立德'); if (!o2 || o2.src !== '史料') bad.push('程序自己的史料表来的名字被降成推断');
    /* 四、去掉往回看的正则后，认得照旧 */
    if (ID_CIVIL.test('新郎官') || ID_CIVIL.test('他不是官')) bad.push('「新郎官」「不是官」认成了文官'); if (!ID_CIVIL.test('江都县知县') || !ID_CIVIL.test('户房书吏')) bad.push('知县、书吏没认成文官');
    if (ID_CIVIL.test('茶博士') || !ID_CIVIL.test('国子博士')) bad.push('博士认错了');
    if (PRIV_MONEY.test('非私') || !PRIV_MONEY.test('私房钱') || PRIV_MONEY.test('按亩摊捐') || !PRIV_MONEY.test('捐了一百两')) bad.push('私钱认错了');
    if (polNorm('大唐国') !== '唐' || polNorm('宋') !== '宋') bad.push('政权名规整错了：' + polNorm('大唐国'));
    /* 五、招降的兵真编进队伍 */
    S.forces = [{ name: '孙家队', leader: '孙二', owner: '你', troops: 20, party: { tiers: { 乡勇: 20 }, pris: 8, heroes: [] }, at: geoCenter(S) }]; S.renown = 40;
    const t0 = partyF(S) ? N0(partyF(S).troops) : null; await warlordAct(S, 'surrender'); const F = partyF(S);
    if (!F || N0(F.troops) !== t0 + 8 || F.party.pris !== 0 || ptMen(F.party) !== N0(F.troops)) bad.push('招降的兵没编进队伍：' + JSON.stringify(F && { troops: F.troops, pris: F.party.pris, tiers: F.party.tiers }));
    return bad;
  });
  errs.push(...r);
  const html = fs.readFileSync(play, 'utf8'), src = fs.readFileSync(path.join(path.dirname(play), 'game.src.html'), 'utf8');
  if (/\(\?<[!=]/.test(html)) errs.push('打包出来的网页里还有往回看的正则（旧 Safari 整页白屏）');
  if (!/T\.ask\.p \+ qyAdj \+ guanAdj/.test(src)) errs.push('保举里口碑还是减号');
  if (!/SHARED_HOST && SECRET_K\.test\(k\)/.test(src) || !/sessionStorage/.test(src)) errs.push('共享托管站上 Key 还长期存在 localStorage');
  console.log('ERRS', JSON.stringify(errs)); await b.close(); process.exit(errs.length ? 1 : 0);
})();
