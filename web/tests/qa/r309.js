// Claude 接手的任务八十一（R-308）：单引号转义、编号不撞车、导入导出忙时不动、坏文件中文提示、同一局导成新副本（真点）、
// 空故事不带进重试、局中 401 记 Key 失效、换 GLM 也没成两边原因都留、桌面版本地轮询有总超时、临门第五件起也进提醒
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs'), os = require('os');
(async () => {
  const b = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {}); const p = await b.newPage();
  const errs = []; p.on('pageerror', e => errs.push('page: ' + e.message));
  const play = path.resolve(process.env.PLAY || path.join(__dirname, '../../play.html'));
  await p.goto('file://' + play); await p.waitForFunction(() => typeof alertsList === 'function' && typeof render0 === 'function');
  const r = await p.evaluate(() => {
    const bad = [];
    if (esc("a'b") === "a'b") bad.push('单引号没转义');
    if (typeof uidT !== 'function') bad.push('没有共用的取号函数'); else { const L = Array.from({ length: 300 }, () => uidT()); if (new Set(L).size !== L.length) bad.push('同一毫秒连生的编号撞了'); }
    const s = newSave({ name: '孙二', gender: '男', age: 28, role: '挑夫', gregorianYear: 1760, month: 4, day: 15, place: '扬州府江都县', polity: '清', real: false });
    const ym = Math.floor(ymOf(s.clock)); s.press = Array.from({ length: 7 }, (_, i) => ({ id: 'p' + i, kind: '出手', who: '人' + i, title: '事' + i, demand: '要' + i, due: ym + 1 + i, state: '临门' }));
    const n = alertsList(s).filter(x => /人\d/.test(x.t)).length; if (n < 7) bad.push('临门七件只进了提醒 ' + n + ' 件');
    return bad;
  });
  errs.push(...r);
  const src = fs.readFileSync(path.join(path.dirname(play), 'game.src.html'), 'utf8');
  if (/resume: \{ \.\.\.\(st \? \{ story: st \}/.test(src)) errs.push('空故事还会被带进自动重试');
  if (!/HTTP 401\/\.test\(em\) && DSM\(\)\) \{ lsSet\('hrpg:dsbad'/.test(src)) errs.push('局中 401 没记成 Key 失效');
  if (!/改用 GLM 也没成/.test(src)) errs.push('换 GLM 也没成时吞掉了 DeepSeek 的原因');
  if (!/游戏服务十分钟没有动静/.test(src)) errs.push('桌面版本地轮询没有总超时');
  /* 导入导出：真点 */
  await p.evaluate(() => { S = newSave({ name: '孙二', gender: '男', age: 28, role: '挑夫', gregorianYear: 1760, month: 4, day: 15, place: '扬州府江都县', polity: '清', real: false }); S.chat = [{ role: 'gm', text: '开场' }]; S.settledAt = 1; return store.save(S).then(() => { VIEW = 'game'; SIDE_FOLD = false; TAB = 'set'; render0(); }); });
  const bf = path.join(os.tmpdir(), 'r309-bad.json'); fs.writeFileSync(bf, '{这不是存档');
  await p.setInputFiles('#fSaveImport', bf); await p.waitForTimeout(500);
  const e1 = await p.evaluate(() => ERRMSG); if (!/读不出来/.test(e1) || /Unexpected|JSON/.test(e1)) errs.push('坏文件的提示不是中文：' + e1);
  const id0 = await p.evaluate(() => S.id), J = await p.evaluate(() => saveJSON(S)); const gf = path.join(os.tmpdir(), 'r309-dup.json'); fs.writeFileSync(gf, J);
  await p.evaluate(() => { TAB = 'set'; render0(); }); await p.setInputFiles('#fSaveImport', gf); await p.waitForTimeout(800);
  const after = await p.evaluate(async id0 => ({ cur: S.id, old: !!(await store.load(id0)), msg: ERRMSG }), id0);
  if (after.cur === id0 || !after.old) errs.push('同一局导入把原来那一局覆盖了：' + JSON.stringify(after));
  await p.evaluate(() => { BUSY = true; THINK_T0 = Date.now(); TAB = 'set'; render0(); });   // 记下开始时刻：不记的话「忙了二十秒没在写就放开」的看门狗一秒内就放开（完整测试满负荷时撞上）
  if (await p.$('#bSaveExport')) { await p.click('#bSaveExport'); const m = await p.evaluate(() => ($('#updMsg') || {}).textContent || ''); if (!/等写完再导出/.test(m)) errs.push('忙的时候点导出没拦：' + m); }
  await p.evaluate(() => { BUSY = false; });
  console.log('ERRS', JSON.stringify(errs)); await b.close(); process.exit(errs.length ? 1 : 0);
})();
