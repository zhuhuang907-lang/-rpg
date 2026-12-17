// 乡里的人现算（R-281）：底层开局也有人可招；标成虚构；不跟同年在世的史书真人重名；同一档同一处每次都是这拨人；名声大了人更多。真点「收为门客」。
const path = require('path');
const { chromium } = require('playwright');

const cases = [
  [-210, '咸阳', '小兵', '秦'],
  [-206, '沛', '流民', '汉'],
  [100, '洛阳', '书生', '汉'],
  [220, '洛阳', '农夫', '魏'],
  [400, '建康', '流民', '晋'],
  [500, '建康', '书生', '宋'],
  [620, '长安', '小兵', '隋'],
  [750, '长安', '流民', '唐'],
  [880, '长安', '流民', '唐'],
  [930, '汴州', '小兵', '梁'],
  [1100, '开封', '书生', '宋'],
  [1300, '大都', '流民', '元'],
  [1580, '苏州', '农夫', '明'],
  [1580, '应天', '书生', '明'],
  [1750, '京师', '小贩', '清'],
];

(async () => {
  const errs = [];
  const b = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});
  const p = await b.newPage({ viewport: { width: 1400, height: 900 } });
  p.on('pageerror', e => errs.push('页面报错：' + e.message));
  await p.goto('file://' + path.resolve(process.env.PLAY || path.join(__dirname, '../../play.html')));
  await p.waitForFunction(() => typeof newSave === 'function' && typeof commonerPool === 'function');
  const counts = await p.evaluate((cases) => {
    const out = [];
    for (const [y, place, role, polity] of cases) {
      const mk = () => newSave({ name: '张小二', gender: '男', age: 22, role, gregorianYear: y, month: 3, day: 1, place, polity, cash: 80 });
      const s = mk();
      const pool = commonerPool(s);
      const again = commonerPool(s).map(x => x.name).join('|');
      const other = mk();
      const ids = new Set();
      let dupId = '';
      for (const x of folkAll(s)) { if (ids.has(x.id)) dupId = x.id; ids.add(x.id); }
      s.at = place === '沛' ? '洛阳' : '沛';
      for (const x of folkAll(s)) { if (ids.has(x.id)) dupId = x.id; ids.add(x.id); }
      const low = pool.length;
      s.renown = 300;
      const high = commonerPool(s).length;
      const bad = pool.filter(x => !x.fic || x.real !== false || !String(x.note || '').startsWith('虚构') || folkRealClash(x.name, y) || /太守|丞相|皇帝|节度使/.test(x.note || ''));
      out.push({ y, place, role, low, high, same: again === pool.map(x => x.name).join('|'), stable: commonerPool(other).map(x => x.name).join('|') === pool.map(x => x.name).join('|'), dupId, bad: bad.map(x => x.name), names: pool.map(x => x.name) });
    }
    return out;
  }, cases);
  for (const c of counts) {
    if (c.low < 6) errs.push(c.y + ' ' + c.place + ' ' + c.role + ' 能招的人不到六个：' + c.low);
    if (c.high <= c.low) errs.push(c.y + ' ' + c.place + ' 名声大了人没变多：' + c.low + '→' + c.high);
    if (!c.same || !c.stable) errs.push(c.y + ' ' + c.place + ' 同一档同一处两次不是同一拨人');
    if (c.dupId) errs.push('人物编号重复：' + c.dupId);
    if (c.bad.length) errs.push(c.y + ' ' + c.place + ' 有人没标虚构、或撞了史书真人、或写成了官：' + c.bad.join('、'));
  }
  const clicked = await p.evaluate(() => {
    S = newSave({ name: '张小二', gender: '男', age: 22, role: '流民', gregorianYear: -206, month: 3, day: 1, place: '沛', polity: '汉', cash: 80 });
    VIEW = 'game'; TAB = 'trade'; SIDE_FOLD = false;
    render();
    const btn = document.querySelector('[data-hire]');
    return { text: btn ? btn.closest('div').innerText.slice(0, 80) : '', name: btn ? btn.getAttribute('data-hire') : '' };
  });
  if (!clicked.name || !/虚构/.test(clicked.text)) errs.push('营生页上没有标着虚构的可招的人');
  await p.click('[data-tab="trade"]');
  await p.click('[data-hire="' + clicked.name + '"]');
  const after = await p.evaluate((name) => ({
    n: (S.companions || []).length,
    fic: !!(S.people[name] && S.people[name].fic),
    real: S.people[name] && S.people[name].real,
    gone: !document.querySelector('[data-hire="' + name + '"]'),
  }), clicked.name);
  if (after.n !== 1 || !after.fic || after.real !== false) errs.push('点了收为门客没有收进一个虚构的人：' + JSON.stringify(after));
  console.log('COUNTS', JSON.stringify(counts.map(c => ({ y: c.y, place: c.place, role: c.role, low: c.low, high: c.high }))));
  console.log('ERRS', JSON.stringify(errs));
  await b.close();
  process.exit(errs.length ? 1 : 0);
})();
