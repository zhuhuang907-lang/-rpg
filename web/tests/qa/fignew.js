// 人物册只收对得上正史的人（R-280）：生卒不颠倒、任职不晚于卒年、新段每个人都有出处和出没地点；赵德芳、高隆之、申文炳按史书改过；唐末段不再收赵匡胤
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const root = process.env.PLAY ? path.join(path.dirname(path.resolve(process.env.PLAY)), 'figures') : path.resolve(__dirname, '../../figures');
const errs = [];
const eras = ['qinhan', 'sanguo', 'jin16', 'nanbei', 'suitang', 'tangmo', 'wudai', 'song', 'ming', 'qing'];
const packs = {};
for (const era of eras) {
  let d;
  try { d = JSON.parse(fs.readFileSync(path.join(root, era + '.json'), 'utf8')); }
  catch (e) { errs.push(era + ' 读不出来：' + e.message); continue; }
  packs[era] = d;
  const seen = new Set();
  for (const p of d.people || []) {
    if (!p.name) { errs.push(era + ' 有一条没有名字'); continue; }
    if (seen.has(p.name)) errs.push(era + ' 同一名字出现两次：' + p.name);
    seen.add(p.name);
    if (p.want || p.secret || p.leverage) errs.push(p.name + ' 带了不该当史实的野心、秘密或把柄');
    const b = p.born, di = p.died;
    if (typeof b === 'number' && typeof di === 'number' && b > di) errs.push(p.name + ' 生年晚于卒年');
    for (const w of p.where || []) {
      if (typeof w.from === 'number' && typeof w.to === 'number' && w.from > w.to) errs.push(p.name + ' 出没起年晚于止年');
    }
    for (const po of p.posts || []) {
      if (typeof di === 'number' && typeof po.from === 'number' && po.from > di + 1) errs.push(p.name + ' 死后还在任职：' + (po.office || ''));
    }
  }
}
function person(era, name) {
  return ((packs[era] || {}).people || []).find(p => p.name === name);
}
const zd = person('song', '赵德芳');
if (!zd || zd.born !== 959) errs.push('赵德芳生年应为 959');
const zd2 = person('wudai', '赵德芳');
if (!zd2 || zd2.born !== 959) errs.push('五代册里的赵德芳生年应为 959');
const gl = person('nanbei', '高隆之');
if (!gl || gl.born !== 494 || gl.died !== 554) errs.push('高隆之应为 494–554');
const sw = person('wudai', '申文炳');
if (!sw || sw.born !== 910 || sw.died !== 959) errs.push('申文炳应为 910–959');
if (person('tangmo', '赵匡胤')) errs.push('赵匡胤不该留在唐末这段');
for (const [era, name, place] of [['qinhan', '刘邦', '沛'], ['qinhan', '嬴政', '邯郸'], ['ming', '朱元璋', '濠州'], ['ming', '朱棣', '北平']]) {
  const p = person(era, name);
  if (!p) { errs.push('缺了 ' + name); continue; }
  if (!p.src) errs.push(name + ' 没有出处');
  if (!(p.where || []).some(w => w.place === place)) errs.push(name + ' 没有出没地点 ' + place);
}
for (const era of ['qinhan', 'ming', 'qing']) {
  for (const p of (packs[era] || {}).people || []) {
    if (!p.src) errs.push(era + ' ' + p.name + ' 没有出处');
    if (!(p.where || []).some(w => w.place)) errs.push(era + ' ' + p.name + ' 没有出没地点');
  }
}
for (const name of ['王直', '陈璘', '曾铣', '鄂尔泰']) {
  for (const era of eras) if (person(era, name)) errs.push('不该收进有争议的 ' + name);
}

(async () => {
  if (errs.length) { console.log('ERRS', JSON.stringify(errs.slice(0, 12))); process.exit(1); }
  const b = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});
  const p = await b.newPage();
  p.on('pageerror', e => errs.push('页面报错：' + e.message));
  await p.goto('file://' + path.resolve(process.env.PLAY || path.join(__dirname, '../../play.html')));
  await p.waitForFunction(() => typeof FIGLIB !== 'undefined' && FIGLIB.length > 0);
  const live = await p.evaluate(() => {
    const pack = era => (FIGLIB.find(R => R.era === era) || {}).people || [];
    const one = (era, n) => pack(era).find(f => f.n === n);
    return {
      qin: pack('qinhan').length,
      ming: pack('ming').length,
      qing: pack('qing').length,
      liu: one('qinhan', '刘邦'),
      zhu: one('ming', '朱元璋'),
      zhao: (FIGLIB.flatMap(R => R.people || []).filter(f => f.n === '赵德芳')).map(f => f.b),
      tangZhao: pack('tangmo').some(f => f.n === '赵匡胤'),
    };
  });
  if (!(live.qin >= 300)) errs.push('秦汉人物没进游戏：' + live.qin);
  if (!(live.ming >= 400)) errs.push('明朝人物没进游戏：' + live.ming);
  if (!(live.qing >= 300)) errs.push('清朝人物没进游戏：' + live.qing);
  if (!live.liu || !(live.liu.w || []).some(w => w[2] === '沛')) errs.push('游戏里刘邦不在沛');
  if (!live.zhu || !(live.zhu.w || []).some(w => w[2] === '濠州')) errs.push('游戏里朱元璋不在濠州');
  if (!live.zhao.length || live.zhao.some(b => b !== 959)) errs.push('游戏里赵德芳生年不是 959：' + live.zhao.join(','));
  if (live.tangZhao) errs.push('游戏唐末段仍有赵匡胤');
  console.log('ERRS', JSON.stringify(errs));
  await b.close();
  process.exit(errs.length ? 1 : 0);
})();
