// R-282、R-308：明朝卫所兵太少——皇帝立国势时兵马照兵制表定（名目、驻地、实有兵数程序给，模型只填统兵官名字），
// 合计到本朝总额；洪武年间京营在南京；没有兵制表的朝代照旧
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {}); const p = await b.newPage();
  const errs = []; p.on('pageerror', e => errs.push('page: ' + e.message));
  const play = path.resolve(process.env.PLAY || path.join(__dirname, '../../play.html'));
  await p.goto('file://' + play); await p.waitForFunction(() => typeof buildRealm === 'function' && typeof newSave === 'function');
  const r = await p.evaluate(async () => {
    const bad = []; let asked = '';
    window.callClaude = async (prompt) => { asked = prompt; return { text: JSON.stringify({ unit: '两', realm: { treasury: 3000000, granary: 5000000, army: 120000, revenue: 5000000, outlay: 4500000, note: '约' }, territory: [], forces: [{ name: '京营（五军、三千、神机）', leader: '徐达', troops: 30000, at: '北京' }, { name: '辽东都司', leader: '叶旺', troops: 5000 }, { name: '随便编的一支', leader: '张三', troops: 800 }], privy: { cash: 100000 }, standing: '开国之初' }) }; };
    const s = newSave({ name: '朱元璋', gender: '男', age: 41, role: '皇帝', gregorianYear: 1370, month: 3, day: 1, place: '应天府', polity: '明', real: true });
    s.idm = 'emperor'; s.forces = [];
    try { await buildRealm(s, '', ''); } catch (e) { bad.push('立国势出错：' + (e.message || e.code || e)); return bad; }
    if (!/本朝兵制表/.test(asked)) bad.push('立国势时没把兵制表交给模型');
    const F = s.forces || [], tot = F.reduce((a, f) => a + (Number(f.troops) || 0), 0);
    if (tot < 900000) bad.push('洪武三年皇帝名下兵马合计只有 ' + tot);
    const jy = F.find(f => /京营/.test(f.name)); if (!jy) bad.push('没有京营'); else { if (jy.at !== '南京') bad.push('洪武年间京营驻地写成了 ' + jy.at); if (jy.leader !== '徐达') bad.push('模型给的统兵官名字没留下'); if (jy.troops < 100000) bad.push('京营兵数没照表：' + jy.troops); }
    if (F.some(f => f.name === '随便编的一支')) bad.push('表外编的兵马也列进来了');
    if (!(s.realm && s.realm.army >= 900000)) bad.push('国势里的总兵额没照表：' + (s.realm && s.realm.army));
    return bad;
  });
  errs.push(...r);
  console.log('ERRS', JSON.stringify(errs)); await b.close(); process.exit(errs.length ? 1 : 0);
})();
