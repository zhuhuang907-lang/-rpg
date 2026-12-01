// 年谱不瞎编（R-298，2026-12-01 项目主人：「年谱还是喜欢瞎编」）：
// 市面不替主角编事（借钱、多得脚钱）、「主角」换成名字、同句不重；佃农不因「租种缙绅水田」补妾管家丫鬟；同一个妻子不记两回；两百文花光不算家底败落
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {}); const p = await b.newPage();
  const errs = []; p.on('pageerror', e => errs.push('page: ' + e.message));
  await p.goto('file://' + path.resolve(process.env.PLAY || path.join(__dirname, '../../play.html'))); await p.waitForFunction(() => typeof chronClean === 'function' && typeof hhDedupe === 'function');
  const r = await p.evaluate(() => {
    const bad = [];
    S = newSave({ name: '陈阿四', gender: '男', age: 25, role: '佃农，租种本县缙绅水田十五亩，兼作短工', gregorianYear: 1590, month: 2, day: 12, place: '苏州府吴县', polity: '明', real: false }); S.turn = 2;
    S.chronicle = [{ turn: 1, when: 'x', who: '市面', what: '二月十二社日，木渎镇庙前农器市集，佃户赊购犁铧，陈阿四以三分利息向镇上大户借了五钱银。' },
      { turn: 1, when: 'x', who: '市面', what: '主角替灯棚杂役送竹木，多得了几文脚钱。' },
      { turn: 1, when: 'x', who: '陈阿四', what: '东关街走火，主角随差役挨家查灯棚' }, { turn: 1, when: 'x', who: '陈阿四', what: '东关街走火，主角随差役挨家查灯棚' }];
    chronClean(S); const t = S.chronicle.map(c => c.who + '：' + c.what).join('|');
    if (/借了五钱银|陈阿四以/.test(t)) bad.push('市面还替主角编借钱：' + t); if (!/农器市集/.test(t)) bad.push('市面本身的事被删了');
    if (/脚钱/.test(t)) bad.push('市面还替主角编得了脚钱'); if (/主角/.test(t)) bad.push('年谱里还写「主角」'); if (S.chronicle.filter(c => /东关街走火/.test(c.what)).length !== 1) bad.push('同一回同一句记了两条');
    if (familyNeeds(S).some(x => /妾|管家|丫鬟|仆/.test(x))) bad.push('佃农被当成士绅补妾、管家、丫鬟：' + familyNeeds(S).join('、'));
    S.household = [{ relation: '妻', name: '沈巧娘', age: 23 }, { relation: '正室', name: '沈氏巧娘', note: '同一人' }, { relation: '母', name: '丁慧娘', age: 50 }]; hhDedupe(S);
    if (S.household.length !== 2) bad.push('同一个妻子记了两回：' + S.household.map(m => m.relation + m.name).join('、'));
    return bad;
  });
  errs.push(...r);
  console.log('ERRS', JSON.stringify(errs)); await b.close(); process.exit(errs.length ? 1 : 0);
})();
