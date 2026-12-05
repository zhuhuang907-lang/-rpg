// Claude 接手的任务八十二（R-308）：名字、差事、官职对得更严——两字差事不乱认、「尚书」不顶「尚书令」的品级、「李四」不算进「李四海」那一派、
// 一个字的坏人不拖累方略、一步没有的方略不自动判成、平民的方略要粮照米价折钱扣（钱不够照比例减把握）、「前燕」「后燕」是两国
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
(async () => {
  const b = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {}); const p = await b.newPage();
  const errs = []; p.on('pageerror', e => errs.push('page: ' + e.message));
  const play = path.resolve(process.env.PLAY || path.join(__dirname, '../../play.html'));
  await p.goto('file://' + play); await p.waitForFunction(() => typeof applyQuests === 'function' && typeof newSave === 'function');
  const r = await p.evaluate(() => {
    const bad = [], mk = () => newSave({ name: '孙二', gender: '男', age: 28, role: '挑夫', gregorianYear: 1760, month: 4, day: 15, place: '扬州府江都县', polity: '清', real: false });
    /* 差事：结果标题「送信」不能认成「送信到苏州」以外的两字差事，编号优先 */
    let s = mk(); s.quests = [{ id: 'qa', title: '送信', state: '已接', due: 99999 }, { id: 'qb', title: '护送商队到苏州', state: '已接', due: 99999 }];
    applyQuests(s, { questResults: [{ title: '送信到镇江', result: '办成' }] });
    if (s.quests[0].state !== '已接') bad.push('「送信到镇江」被认成了两字差事「送信」');
    applyQuests(s, { questResults: [{ id: 'qb', title: '别的名字', result: '办成' }] });
    if (s.quests[1].state !== '办成') bad.push('差事编号对得上却没认');
    /* 品级：「尚书」不顶「尚书令」 */
    s = mk(); s.promo = { next: [{ post: '尚书令', rank: '正二品' }] };
    if (postRank(s, '尚书') != null) bad.push('「尚书」被当成了「尚书令」的品级');
    if (postRank(s, '中书尚书令') == null) bad.push('「中书尚书令」认不出尚书令的品级');
    /* 派系：李四不算进李四海那一派 */
    s = mk(); s.factions = [{ name: '东林', leader: '某甲', members: '李四海、王五' }];
    if (facOf(s, '李四') === '东林') bad.push('「李四」被算进了「李四海」那一派');
    if (facOf(s, '王五') !== '东林') bad.push('「王五」本该在东林');
    /* 方略：一个字的坏人不拖累、一步没有的方略不自动判成 */
    s = mk(); s.plans = [{ name: '空方略', state: '推行', feasible: 50, month: 0, steps: [], effects: [], done: [], log: [], applied: [], actors: [], cost: { months: 1 } }];
    { let ok = 0; const P0 = JSON.stringify(s.plans[0]); for (let i = 0; i < 60; i++) { const q = JSON.parse(P0); s.plans = [q]; planMonthly(s, 1); if (q.state === '成') ok++; }
      if (ok > 50) bad.push('一步没有的方略几乎回回自动判成（把握五成，六十回成了' + ok + '回）'); if (ok < 10) bad.push('一步没有的方略几乎回回判败（把握五成，六十回只成' + ok + '回）');
      s.plans = [{ name: '十成方略', state: '推行', feasible: 100, month: 0, steps: [], effects: [], done: [], log: [], applied: [], actors: [], cost: { months: 1 } }]; planMonthly(s, 1); if (s.plans[0].state !== '成') bad.push('把握十成、一步没有的方略没办成'); }
    s = mk(); s.plans = [{ name: '修渠', state: '推行', feasible: 100, month: 0, steps: [{ m: 1, who: '张三', what: '挖渠' }], effects: [], done: [], log: [], applied: [], actors: [{ who: '三', act: '阻挠' }], cost: { months: 1 } }];
    /* 每回从原样复制（原来从上一回跑过的复制：第一回掷到那五成之一的失败，后面二十九回照抄失败，偶发 30/30） */
    /* 把握十成也留约百分之五失手：三十回超过三回就判不合格会偶发误报（完整测试撞上 4/30）。改成各掷八百回比：一字「三」跟没人阻挠差不多，真张三阻挠明显多失手 */
    const PL0 = JSON.stringify(s.plans[0]), rate = acts => { let f = 0; for (let i = 0; i < 800; i++) { const t = JSON.parse(PL0); t.actors = acts; s.plans = [t]; planMonthly(s, 1); if (t.done[0] && !t.done[0].ok) f++; } return f; };
    const fOne = rate([{ who: '三', act: '阻挠' }]), fNone = rate([]), fFull = rate([{ who: '张三', act: '阻挠' }]);
    if (fOne > fNone + 35) bad.push('一个字的「三」被当成经手的张三，方略受阻 ' + fOne + '/800（没人阻挠 ' + fNone + '/800）');
    if (!(fFull > fNone + 30)) bad.push('经手的张三阻挠，方略没多失手：' + fFull + '/800（没人阻挠 ' + fNone + '/800）');
    /* 起手钱粮：平民要粮照米价折钱 */
    if (typeof planPay !== 'function') bad.push('方略起手的粮没扣（没有统一扣钱粮的地方）');
    else { s = mk(); s.money = { cash: 1000, unit: '文' }; const E = econOf(s), rice = E && E.rice; const x = { cost: { money: 100, grain: 2 }, feasible: 60 };
      planPay(s, x); const want = 1000 - 100 - (rice > 0 ? 2 * rice : 0); if (Math.abs(s.money.cash - Math.max(0, want)) > 1) bad.push('平民方略的粮没照米价折钱：剩 ' + s.money.cash + '，该剩 ' + want);
      planPay(s, x); if (Math.abs(s.money.cash - Math.max(0, want)) > 1) bad.push('起手钱粮扣了两次');
      s = mk(); s.money = { cash: 50, unit: '文' }; const y = { cost: { money: 100 }, feasible: 60 }; planPay(s, y);
      if (s.money.cash !== 0 || y.feasible !== 30) bad.push('钱只够一半，把握没照比例减：' + s.money.cash + ' / ' + y.feasible); }
    return bad;
  });
  errs.push(...r);
  const src = fs.readFileSync(path.join(path.dirname(play), 'game.src.html'), 'utf8');
  const m = src.match(/const same = \(a, b\) => [^\n]*?;\s*(?:\/\*|\n)/);
  if (!m) errs.push('找不到各国名字对照'); else { try { const same = eval('(' + m[0].replace(/^const same = /, '').replace(/;\s*(\/\*|\n)$/, '') + ')');
    if (same('前燕', '后燕')) errs.push('「前燕」「后燕」被当成一国'); if (!same('燕', '前燕')) errs.push('「燕」对不上「前燕」'); if (!same('前秦（苻坚）', '前秦')) errs.push('带括号的国名对不上'); } catch (e) { errs.push('各国名字对照读不出：' + e.message); } }
  console.log('ERRS', JSON.stringify(errs)); await b.close(); process.exit(errs.length ? 1 : 0);
})();
