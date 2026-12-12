/* 兵制表：每段至少十支、都有出处，明朝开国是卫所而且总兵额过百万（R-282） */
const fs = require('fs');
const path = require('path');
const p = path.join(__dirname, '../history/milsys.json');
const d = JSON.parse(fs.readFileSync(p, 'utf8'));
const bad = [];
if (!Array.isArray(d) || !d.length) bad.push('不是数组');
function score(pol, dyn) {
  const raw = String(pol || '').replace(/[（(].*$/, '');
  const n = String(dyn || '');
  if (!raw || !n) return 0;
  if (raw === n) return 100;
  const p0 = raw.replace(/^大/, '');
  if (p0 && p0 === n) return 100;
  const i = p0.lastIndexOf(n);
  if (i < 0 || n.length < 2) return 0;
  const prev = i > 0 ? p0[i - 1] : '';
  if (/[前后北南东西]/.test(prev)) return 0;
  if (i + n.length === p0.length) return 80;
  return 40;
}
function pick(y, pol) {
  let best = null, sc = 0, span = 1e9;
  for (const b of d) {
    if (!(b.from <= y && y <= b.to)) continue;
    let s = 0;
    for (const n of [b.dyn].concat(b.alias || [])) s = Math.max(s, score(pol, n));
    if (!s) continue;
    const sp = b.to - b.from;
    if (s > sc || (s === sc && sp < span)) { best = b; sc = s; span = sp; }
  }
  return best;
}
for (const b of d) {
  const tag = `${b.dyn} ${b.from}-${b.to}`;
  if (!b.sys || !b.total || !b.total.src) bad.push(tag + ' 缺制度或总出处');
  if (!Array.isArray(b.units) || b.units.length < 10) bad.push(tag + ' 不足十支');
  let sum = 0;
  for (const u of b.units || []) {
    if (!u.name || !u.src || !u.head || !(u.actual > 0)) bad.push(tag + ' 有一支缺名字、出处、统兵官或实数');
    sum += u.actual || 0;
  }
  if (b.total && b.total.actual !== sum) bad.push(tag + ` 总实数 ${b.total.actual} 对不上各支合计 ${sum}`);
}
const ming = pick(1380, '明');
if (!ming || ming.sys !== '卫所制') bad.push('洪武不是卫所');
if (!ming || ming.total.actual < 1000000) bad.push('洪武总兵额不到一百万：' + (ming && ming.total.actual));
const tang = pick(930, '后唐');
if (!tang || tang.dyn !== '后唐') bad.push('930年后唐被认成了唐朝');
const chu = pick(930, '楚');
if (!chu || chu.dyn !== '楚') bad.push('930年楚没有兵制');
const jing = pick(930, '荆南');
if (!jing || jing.total.actual > 40000) bad.push('荆南兵超过四万，不像高氏小国');
const song = pick(1044, '宋');
if (!song || song.total.actual < 1000000) bad.push('庆历宋兵不到一百万');
const qi = pick(560, '北齐');
if (!qi || qi.dyn !== '北齐') bad.push('560年北齐没有自己的兵制');
const dong = pick(540, '东魏');
if (!dong || dong.dyn !== '东魏') bad.push('540年东魏没有自己的兵制');
const liang = pick(520, '南梁');
if (!liang || liang.dyn !== '梁') bad.push('520年南梁没有落到梁');
const songnan = pick(450, '刘宋');
if (!songnan || songnan.dyn !== '刘宋') bad.push('450年刘宋没有自己的兵制');
const chen = pick(570, '陈');
if (!chen || chen.dyn !== '陈') bad.push('570年陈没有自己的兵制');
const zhou = pick(570, '北周');
if (!zhou || zhou.dyn !== '北周') bad.push('570年北周没有自己的兵制');
const xin = pick(15, '新');
if (!xin || xin.dyn !== '新') bad.push('新莽没有兵制');
const qin = pick(370, '前秦');
if (!qin || qin.dyn !== '前秦' || qin.total.actual < 80000) bad.push('370年前秦没有自己的兵或少得不像一国');
if (pick(370, '秦')) bad.push('370年单写一个秦，不该乱套到别的秦');
const meng = pick(1220, '大蒙古国');
if (!meng || meng.dyn !== '蒙古国') bad.push('1220年大蒙古国没有兵制');
if (!pick(1220, '蒙古') || pick(1220, '蒙古').dyn !== '蒙古国') bad.push('1220年蒙古没有兵制');
const nanming = pick(1648, '南明');
if (!nanming || nanming.dyn !== '南明') bad.push('1648年南明没有兵制');
if (pick(1648, '明')) bad.push('1648年明朝不该还用崇祯的兵册');
const tai = pick(1856, '太平天国');
if (!tai || tai.dyn !== '太平天国' || tai.total.actual < 100000) bad.push('太平天国没有自己的兵');
const houjin = pick(1630, '后金');
if (!houjin || houjin.dyn !== '后金') bad.push('1630年后金没有兵制');
const earlyqing = pick(1640, '清');
if (!earlyqing || earlyqing.from !== 1636) bad.push('1640年清不该套用入关以后的绿营');
const helian = pick(420, '夏');
if (!helian || helian.from !== 407) bad.push('420年的夏不是赫连夏');
const shu = pick(1360, '夏');
if (!shu || shu.from !== 1357) bad.push('1360年的夏不是明玉珍');
const chenhan = pick(1361, '汉');
if (!chenhan || chenhan.from !== 1360) bad.push('1361年的汉不是陈友谅');
const dali = pick(940, '大理');
if (!dali || dali.dyn !== '大理') bad.push('940年大理没有兵');
const dashun = pick(1644, '大顺');
if (!dashun || dashun.dyn !== '大顺') bad.push('1644年大顺没有兵');
const daqi = pick(882, '大齐');
if (!daqi || daqi.dyn !== '大齐') bad.push('882年大齐没有兵');
const yan = pick(760, '燕');
if (!yan || yan.from !== 756) bad.push('760年的燕不是安禄山那一支');
if (bad.length) { console.log(bad.join('\n')); process.exit(1); }
console.log('milsys ok', d.length, '段；洪武实额', ming.total.actual, '；荆南实额', jing.total.actual);
