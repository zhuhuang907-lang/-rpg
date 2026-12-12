// 草头军阀还挂着原来的朝廷时，不能把那一国的全国兵册和全部州府套到自己头上。
// 明朝皇帝、大顺李自成、楚王马殷仍用自己的兵册。崇祯年间名册里要有朱由检。
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});
  const p = await b.newPage();
  const errs = [];
  p.on('pageerror', e => errs.push('page: ' + e.message));
  await p.goto('file://' + path.resolve(process.env.PLAY || path.join(__dirname, '../../play.html')));
  await p.waitForFunction(() => typeof applyMilsys === 'function' && typeof realmHost === 'function');
  const out = await p.evaluate(() => {
    const bad = [];
    const s = newSave({ name: '周承业', gender: '男', age: 22, role: '长沙府绸缎商之子', gregorianYear: 1636, month: 6, day: 8, place: '长沙', polity: '明' });
    s.turn = 2;
    s.territory = [{ place: '长沙府', pop: 180000, troops: 800, loyalty: 55 }];
    s.forces = [{ name: '周家弟兄', leader: '周承业', owner: '你', troops: 2000, at: '长沙', status: '驻扎', src: '推算' }];
    autoIdentity(s, {});
    if (s.idm !== 'warlord') bad.push('占了长沙府、有两千人，没改成军阀');
    if (realmHost(s)) bad.push('富商军阀被当成明朝的正主');
    const dom = myDomain(s);
    if (dom.places.length > 30) bad.push('一府被算成全国，州府 ' + dom.places.length);
    const ms = applyMilsys(s, s.forces.slice());
    if (ms && ms.army > 20000) bad.push('富商军阀套上明朝兵 ' + ms.army);
    s.milsysFix = 0;
    milsysRepair(s);
    const tot = s.forces.filter(f => myForce(s, f)).reduce((a, f) => a + (+f.troops || 0), 0);
    if (tot > 20000) bad.push('补兵把自家队伍改成 ' + tot);
    const emp = newSave({ name: '朱由检', gender: '男', age: 26, role: '皇帝', identityModule: 'emperor', gregorianYear: 1636, month: 3, day: 1, place: '北京', polity: '明' });
    const msE = applyMilsys(emp, []);
    if (!msE || msE.army < 200000) bad.push('崇祯没有明朝兵册');
    const li = newSave({ name: '李自成', gender: '男', age: 38, role: '大顺皇帝', identityModule: 'warlord', gregorianYear: 1644, month: 4, day: 1, place: '北京', polity: '大顺' });
    li.territory = [{ place: '北京' }];
    const msL = applyMilsys(li, [{ name: '闯营', leader: '李自成', troops: 80000, src: '推算' }]);
    if (!msL || (milsysOf(1644, '大顺') || {}).dyn !== '大顺' || msL.army > 300000) bad.push('李自成的兵册不对：' + (msL && msL.army));
    const ma = newSave({ name: '马殷', gender: '男', age: 55, role: '楚王', identityModule: 'warlord', gregorianYear: 930, month: 6, day: 1, place: '潭州', polity: '楚' });
    ma.territory = [{ place: '潭州' }];
    const msM = applyMilsys(ma, [{ name: '牙兵', leader: '马殷', troops: 3000, src: '推算' }]);
    if (!msM || msM.army < 10000 || msM.army > 80000) bad.push('马殷的楚兵不对');
    const alive = figuresAt(s, 1636).filter(f => f.alive && f.name === '朱由检');
    if (!alive.length) bad.push('崇祯九年名册里没有朱由检');
    return bad;
  });
  for (const x of out) errs.push(x);
  console.log('ERRS', JSON.stringify(errs));
  await b.close();
  process.exit(errs.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
