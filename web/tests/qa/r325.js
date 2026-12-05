// R-315 照《全面改进报告》查实的毛病（2026-12-05）：① 临门的事「办不成」记成了结；② 交办的事「不日办成」当成没办成；③ 家里人「不是死了」「诈死」记成已故；
// ④ 旧存档的兵没有「几回提过」，升级头一回被一次删光；⑤ 嫁妆没记下、和离带回零；⑥ 和睦开局是空的，家事后果全跳过；⑦ 删存档留着「悔一步」「原档」两份；
// ⑧ 临门的事第十三件起没处看；⑨ 欠饷只掉士气、没人上门讨；⑩ 加载提示写「约十二兆」
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
(async () => {
  const b = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {}); const p = await b.newPage();
  const errs = []; p.on('pageerror', e => errs.push('page: ' + e.message));
  const play = path.resolve(process.env.PLAY || path.join(__dirname, '../../play.html'));
  await p.goto('file://' + play); await p.waitForFunction(() => typeof applyReply === 'function');
  const r = await p.evaluate(async () => {
    const bad = [];
    S = newSave({ name: '赵小七', gender: '男', age: 24, role: '流民', real: false, gregorianYear: 1126, month: 1, day: 5, place: '京畿路开封府开封县', polity: '北宋' }); ID_MEMO = null; const s = S;
    // ①
    s.press = [{ id: 'p1', kind: '出手', who: '都头', title: '讨饷', demand: '要钱', state: '临门', due: Math.floor(ymOf(s.clock)) + 2, ignore: '' }];
    applyPress(s, { pressResults: [{ title: '讨饷', result: '办不成', why: '没钱' }] }, '');
    if (s.press[0].state === '了结') bad.push('临门的事报「办不成」，记成了了结');
    // ②
    const a = actNew(s, { type: '令', what: '修好城门', state: '在办' }); a.turn = s.turn;
    applyActs(s, { actResults: [{ id: a.id, state: '不日办成，城门已修好' }] }, '');
    if (a.state !== '办成') bad.push('「不日办成」被当成没办成：' + a.state);
    // ③
    s.household = [{ relation: '兄', name: '赵大', age: 30 }];
    applyReply(s, { elapsedDays: 1, ledger: [], reply: '赵大回来了。', household: [{ change: '诈死逃回', relation: '兄', name: '赵大' }] }, '');
    if ((s.household.find(m => m.name === '赵大') || {}).dead) bad.push('「诈死逃回」把家里人记成了已故');
    // ④
    const old = { ...s, turn: 80, forces: [{ name: '友军甲', leader: '张三', owner: '张三', troops: 800, src: 'AI记账', at: '开封' }] };
    const m = migrate(JSON.parse(JSON.stringify(old))); forcesFade(m, {});
    if (!arr(m.forces).some(f => f.name === '友军甲')) bad.push('旧存档（兵没有提及记录）升级头一回，友军被删了');
    // ⑥
    s.home = undefined; s.household = [{ relation: '妻', name: '王氏', age: 22 }];
    pressHit(s, { effects: [{ key: '家宅和睦', delta: -5 }] }, 1);
    if (!(s.home && s.home.harmony != null)) bad.push('和睦还是空的，家事的后果被跳过');
    // ⑧
    s.press = Array.from({ length: 15 }, (_, i) => ({ id: 'q' + i, kind: '出手', who: '人' + i, title: '事' + i, demand: '事' + i, state: '临门', due: Math.floor(ymOf(s.clock)) + 3 }));
    if (!alertsList(s).some(x => /还有3件临门的事/.test(x.t))) bad.push('临门的事十五件，第十三件起提醒里没处看');
    // ⑨
    s.turn = 10; s.forces = [{ name: '赵家兵', owner: '你', leader: '赵小七', troops: 300, owed: 120, owedAt: 10, src: '程序结算' }];
    if (!/讨饷/.test(directorBlock(s, '操练'))) bad.push('刚欠下饷，写戏材料里没交代有人上门讨饷');
    // ⑦
    const id = 'tdel' + Date.now(); await SDB.put('prev:' + id, '{}'); await SDB.put('orig:' + id, '{}'); await store.del(id);
    if (await SDB.get('prev:' + id) || await SDB.get('orig:' + id)) bad.push('删了存档，「悔一步」「原档」两份还留着');
    return bad;
  });
  const src = fs.readFileSync(path.join(path.dirname(play), 'game.src.html'), 'utf8');
  if (/s\.dowry/.test(src) && !/s\.dowry = dow/.test(src)) r.push('嫁妆从没记下，和离带回永远是零');
  if (/约十二兆/.test(src)) r.push('加载提示还写约十二兆');
  await b.close();
  if (r.length || errs.length) { console.log('不合格：\n' + r.concat(errs).join('\n')); process.exit(1); }
  console.log('r325 全部通过\nERRS []');
})();
