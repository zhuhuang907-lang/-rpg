// Claude 接手的任务七十八（R-304、R-308）：名臣有所图——五代、明、清、两宋、十六国各至少四十位名臣带「眼下想要、不为人知、拿得住他的地方」，
// 写戏材料里看得到；「推：」这种出处标记不进写戏材料；不写「某」「待查」
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {}); const p = await b.newPage();
  const errs = []; p.on('pageerror', e => errs.push('page: ' + e.message));
  const play = path.resolve(process.env.PLAY || path.join(__dirname, '../../play.html'));
  await p.goto('file://' + play); await p.waitForFunction(() => typeof FIGLIB !== 'undefined' && Array.isArray(FIGLIB));
  const r = await p.evaluate(() => {
    const bad = [];
    for (const era of ['wudai', 'ming', 'qing', 'song', 'jin16', 'sanguo', 'nanbei', 'suitang', 'tangmo']) {
      const E = FIGLIB.find(x => x.era === era || x.id === era); const P = E ? (E.people || E.p || []) : [];
      const n = P.filter(f => f.wa).length; if (n < 40) bad.push(era + ' 有所图的名臣只有 ' + n + ' 位');
      for (const f of P) for (const k of ['wa', 'se', 'lv']) if (f[k] && (/^推[:：]/.test(f[k]) || /某|待查/.test(f[k]))) bad.push(era + ' ' + f.n + ' 的' + k + ' 带了内部标记或含糊字：' + f[k]);
    }
    return bad;
  });
  errs.push(...r);
  console.log('ERRS', JSON.stringify(errs.slice(0, 20))); await b.close(); process.exit(errs.length ? 1 : 0);
})();
