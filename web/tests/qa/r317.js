// 兵马闲着不该半年少两成（R-309，R-262 留下的）：不是一国之主的人（节度使、亲王、守将）手下原有的官军由朝廷养，饷、粮不从自家现钱出；
// 一国之主国库账还没建起来的，原有兵马也照原史由朝廷养；自己招募的兵照旧自己发饷，发不出照旧欠饷；在打仗行军的照旧算粮
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {}); const p = await b.newPage();
  const errs = []; p.on('pageerror', e => errs.push('page: ' + e.message));
  await p.goto('file://' + path.resolve(process.env.PLAY || path.join(__dirname, '../../play.html'))); await p.waitForFunction(() => typeof armyMonthly === 'function');
  const r = await p.evaluate(() => {
    const bad = [], run = (role, forces, cash) => { S = newSave({ name: '李从珂', gender: '男', age: 50, role, real: true, gregorianYear: 935, month: 1, day: 1, place: '洛阳', polity: '后唐' });
      S.money = S.money || {}; S.money.cash = cash; S.forces = forces; const log = []; for (let i = 0; i < 6; i++) { S.clock.m++; log.push(...armyMonthly(S, 1)); } return { log, f: S.forces, cash: S.money.cash }; };
    for (const role of ['节度使', '皇帝']) {
      const a = run(role, [{ name: '河东军', owner: '你', leader: '石敬瑭', troops: '50000', quality: '精', at: '太原', status: '驻守', morale: 60 }], 100);
      if (a.log.some(x => /欠饷|断粮/.test(x))) bad.push(role + '手下原有的官军闲着也欠饷断粮：' + a.log.slice(0, 3).join('；'));
      if (Number(a.f[0].troops) < 45000) bad.push(role + '手下原有的官军闲放半年从五万掉到' + a.f[0].troops);
      if (a.cash !== 100) bad.push(role + '手下原有官军的饷粮从自家现钱里扣了：' + a.cash);
    }
    const c = run('节度使', [{ name: '自募亲兵', owner: '你', leader: '李从珂', troops: '3000', quality: '中', at: '凤翔', status: '驻扎', morale: 60, raised: true }], 0);
    if (!c.log.some(x => /欠饷/.test(x))) bad.push('自己招募的兵没钱发饷也不欠饷：' + c.log.join('；'));
    return bad;
  });
  console.log('ERRS', JSON.stringify(errs.concat(r))); await b.close(); process.exit(errs.length || r.length ? 1 : 0);
})();
