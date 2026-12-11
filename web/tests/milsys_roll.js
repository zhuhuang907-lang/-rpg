/* 开局兵额：同一局取到的数不变，换一局在区间里另取；洪武不少于一百万，荆南不超过三万（R-282） */
const fs = require('fs');
const path = require('path');
const src = fs.readFileSync(path.join(__dirname, '../game.src.html'), 'utf8');
const block = (src.match(/\/\*MILSYS_ROLL\*\/([\s\S]*?)\/\*MILSYS_ROLL\*\//) || [])[1];
if (!block) { console.log('找不到开局取数'); process.exit(1); }
const d = JSON.parse(fs.readFileSync(path.join(__dirname, '../history/milsys.json'), 'utf8'));
function seeded(n) { let x = Math.sin(n * 9301 + 49297) * 233280; return x - Math.floor(x); }
const N0 = v => { const n = Number(String(v == null ? '' : v).replace(/[,，]/g, '')); return Number.isFinite(n) ? n : null; };
const arr = x => Array.isArray(x) ? x : [];
function milsysActual(b) {
  if (!b) return 0;
  const t = N0(b.total && (b.total.actual != null ? b.total.actual : b.total.nominal));
  if (t) return t;
  return arr(b.units).reduce((a, u) => a + (N0(u && (u.actual != null ? u.actual : u.nominal)) || 0), 0);
}
eval(block);
const bad = [];
const ming = d.find(b => b.dyn === '明' && b.from === 1368);
const jing = d.find(b => b.dyn === '荆南');
const song = d.find(b => b.dyn === '北宋' && b.from === 960);
function draw(id, b) { return milsysDraw({ id }, b); }
const a = draw('s-aaa', ming), b = draw('s-aaa', ming), c = draw('s-bbb', ming);
if (a.total !== b.total) bad.push('同一局洪武兵额变了');
if (a.total === c.total) bad.push('换一局洪武兵额没变');
if (a.total < 1050000 || a.total > 1450000) bad.push('洪武开局出了区间：' + a.total);
if (c.total < 1050000 || c.total > 1450000) bad.push('另一局洪武出了区间：' + c.total);
const ratios = a.out.map(x => x.men / (N0(x.u.actual) || 1));
const spread = Math.max(...ratios) - Math.min(...ratios);
if (spread < 0.05) bad.push('各支兵按同一个比例缩放，不够多变：' + spread.toFixed(3));
const j1 = draw('s-jing', jing), j2 = draw('s-jing2', jing);
if (j1.total < 14600 || j1.total > 29800) bad.push('荆南出了区间：' + j1.total);
if (j2.total < 14600 || j2.total > 29800) bad.push('另一局荆南出了区间：' + j2.total);
if (j1.total === j2.total) bad.push('两局荆南兵额相同');
const s1 = draw('s-song', song);
if (s1.total < song.total.actual * 0.9 || s1.total > song.total.actual * 1.1) bad.push('庆历前后的宋不该偏离中数一成以外：' + s1.total);
let differ = 0;
for (const blk of d) {
  const x = draw('s-one', blk), y = draw('s-two', blk);
  if (x.total < x.span.lo || x.total > x.span.hi + 5) bad.push(blk.dyn + ' ' + blk.from + ' 出了区间 ' + x.total + ' [' + x.span.lo + ',' + x.span.hi + ']');
  if (x.total !== y.total) differ++;
  if (draw('s-one', blk).total !== x.total) bad.push(blk.dyn + ' 同一局不稳定');
}
if (differ < 40) bad.push('换一局几乎不变的段太多：只变了 ' + differ);
if (bad.length) { console.log(bad.join('\n')); process.exit(1); }
console.log('roll ok 洪武', a.total, '与', c.total, '；荆南', j1.total, '与', j2.total, '；换局有差的段', differ);
