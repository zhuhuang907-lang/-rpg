// Claude 接手的任务八十三（R-308）：只省时间、不改结果——势力表、君主按年月记住（记住的和重算的逐字相同），
// 存档瘦身平常只整档序列化一次，存档本体和索引同一个事务写（存完索引里有这一局）
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {}); const p = await b.newPage();
  const errs = []; p.on('pageerror', e => errs.push('page: ' + e.message));
  const play = path.resolve(process.env.PLAY || path.join(__dirname, '../../play.html'));
  await p.goto('file://' + play); await p.waitForFunction(() => typeof realmsAt === 'function' && typeof store === 'object');
  const r = await p.evaluate(async () => {
    const bad = [];
    if (typeof REALMS_MEMO === 'undefined' || typeof realmsAt0 !== 'function') bad.push('势力表没有按年月记住');
    else for (const [y, m] of [[923, 4], [1127, 1], [384, 6], [1645, 9], [923, 4]]) { const a = JSON.stringify(realmsAt(y, m)), b = JSON.stringify(realmsAt0(y, m)), c = JSON.stringify(realmsAt(y, m)); if (a !== b || a !== c) bad.push(y + '年' + m + '月 记住的势力表和重算的不一样'); }
    if (typeof realmRuler0 !== 'function') bad.push('君主没有记住');
    else for (const [n, y] of [['后唐', 923.3], ['契丹', 930], ['吴', 920], ['前燕', 360]]) if (realmRuler(n, y) !== realmRuler0(n, y) || realmRuler(n, y) !== realmRuler0(n, y)) bad.push(n + ' 君主记住的和重算的不一样');
    const s = newSave({ name: '孙二', gender: '男', age: 28, role: '挑夫', gregorianYear: 1760, month: 4, day: 15, place: '扬州府江都县', polity: '清', real: false }); s.chat = [{ role: 'gm', text: '开场' }];
    const orig = JSON.stringify; let n = 0; JSON.stringify = function (x, ...a) { if (x === s) n++; return orig.call(this, x, ...a); }; try { shrink(s); } finally { JSON.stringify = orig; }
    if (n > 1) bad.push('小存档瘦身也整档序列化了 ' + n + ' 次');
    if (typeof SDB.putSave !== 'function') bad.push('存档本体和索引不在一个事务里');
    await store.save(s); const I = await SDB.get('index'); if (!(Array.isArray(I) && I.some(x => x.id === s.id))) bad.push('存完以后索引里没有这一局');
    if (!(await SDB.get('save:' + s.id))) bad.push('存完以后本体没写上');
    return bad;
  });
  errs.push(...r);
  console.log('ERRS', JSON.stringify(errs)); await b.close(); process.exit(errs.length ? 1 : 0);
})();
