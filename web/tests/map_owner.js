/* 舆图归属：楚和荆南不要互占；巴州不钉在湖南（任务六十二） */
const fs = require('fs');
const path = require('path');
const src = fs.readFileSync(path.join(__dirname, '../game.src.html'), 'utf8');
const a = src.indexOf('const REALM_FIX_TXT = `');
const b = src.indexOf('`;', a);
if (a < 0 || b < 0) { console.log('找不到州府归属表'); process.exit(1); }
const rows = [];
for (const l of src.slice(a + 'const REALM_FIX_TXT = `'.length, b).split('\n')) {
  const q = l.split('|');
  if (q.length < 4 || !q[0] || !q[3]) continue;
  rows.push({ n: q[0], y0: +q[1], y1: +q[2], pol: q[3] });
}
function owner(name, y) {
  let hit = '';
  for (const r of rows) if (r.n === name && r.y0 <= y && y <= r.y1) hit = r.pol;
  return hit;
}
const bad = [];
const expect = [
  [930, '江陵府', '荆南'], [930, '峡州', '荆南'], [930, '归州', '荆南'],
  [930, '潭州', '楚'], [930, '衡州', '楚'], [930, '朗州', '楚'], [930, '澧州', '楚'], [930, '岳州', '楚'], [930, '桂州', '楚'],
  [955, '江陵府', '荆南'], [955, '潭州', '武平军'], [955, '岳州', '武平军'], [955, '桂州', '南汉'],
  [920, '福州', '闽'], [920, '杭州', '吴越'], [920, '广州', '南汉'], [920, '江都府', '吴'],
  [944, '建州', '殷'], [946, '泉州', '清源军'], [946, '建州', '南唐'],
  [940, '建州', '闽'], [940, '汀州', '闽'], [946, '汀州', '南唐']
];
for (const [y, n, pol] of expect) {
  const got = owner(n, y);
  if (got !== pol) bad.push(y + '年' + n + '应是' + pol + '，现在是' + (got || '没有'));
}
if (owner('巴州', 930) === '楚' || owner('巴州', 930) === '武平军') bad.push('巴州被写成了楚或武平军（巴州在四川）');
for (const n of ['江陵府', '峡州', '归州']) if (owner(n, 930) === '楚') bad.push(n + '930年被写成楚');
for (const n of ['潭州', '朗州', '澧州', '岳州', '桂州']) if (owner(n, 930) === '荆南') bad.push(n + '930年被写成荆南');
if (!/col\[n\] = col\[host\]/.test(src)) bad.push('一国内部仍被涂成另一种颜色');
if (bad.length) { console.log(bad.join('\n')); process.exit(1); }
console.log('map owner ok', rows.length, '条；930年江陵', owner('江陵府', 930), '潭州', owner('潭州', 930), '岳州', owner('岳州', 930));
