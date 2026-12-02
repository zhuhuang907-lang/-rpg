// 补丁 v3 核实后改的（R-301，2026-12-02 项目主人转来「叙事僵直 + 玩家可见 bug + 地图交互」补丁，嘱「有则改之，无则加勉」）：
// 「没办成」的差事不记办成；临门的事「成不了」不算了结；「想买马」不扣钱；删存档不误清别的存档；叛乱消息不播两遍；
// 人物当面问「你打算怎么办」不算摆选项；审稿查「整回没人要什么、收拾干净」；深色主题卡片不是白底
const { chromium } = require('playwright');
const path = require('path'); const fs = require('fs');
(async () => {
  const b = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {}); const p = await b.newPage();
  const errs = []; p.on('pageerror', e => errs.push('page: ' + e.message));
  const play = path.resolve(process.env.PLAY || path.join(__dirname, '../../play.html'));
  await p.goto('file://' + play); await p.waitForFunction(() => typeof applyQuests === 'function' && typeof optionFaults === 'function');
  const r = await p.evaluate(() => {
    const bad = [];
    S = newSave({ name: '孙二', gender: '男', age: 28, role: '挑夫', gregorianYear: 1760, month: 4, day: 15, place: '扬州府江都县', polity: '清', real: false }); S.turn = 5;
    S.money = { cash: 5000, unit: '文' }; S.chat = [{ role: 'gm', text: '开场' }];
    const ym = Math.floor(ymOf(S.clock));
    /* 一、差事「没办成」不记办成 */
    S.quests = [{ title: '送信', giver: '张三', desc: '', state: '已接', due: ym + 2 }];
    applyQuests(S, { questResults: [{ title: '送信', result: '没办成，路断了' }] });
    if (S.quests[0].state === '办成' || S.quests[0].state === '已办成' || /成/.test(S.quests[0].state || '') && !/没|未/.test(S.quests[0].state)) bad.push('「没办成」的差事记成了：' + S.quests[0].state);
    /* 二、临门的事「成不了」不算了结 */
    S.press = [{ id: 'x', kind: '家事', title: '母亲要钱', who: '孙刘惠娘', due: ym + 2, state: '临门', ignore: '' }];
    applyPress(S, { pressResults: [{ title: '母亲要钱', result: '这事一时成不了' }] }, '');
    if (S.press[0].state !== '临门') bad.push('「成不了」被算成了结或办砸：' + S.press[0].state);
    /* 三、只是想想，不扣钱 */
    const c0 = S.money.cash; textSpend(S, '我想拿出五百文买一头驴'); if (S.money.cash !== c0) bad.push('「想拿出五百文」就扣了钱');
    /* 四、摆选项只认旁白，不认人物当面问 */
    if (optionFaults('吴老六把签子一拍：「这活你接不接？你打算怎么办？」')) { if (optionFaults('吴老六把签子一拍：「这活你接不接？你打算怎么办？」').length) bad.push('人物当面问「你打算怎么办」也打回'); }
    if (!optionFaults('局面就是这样。你打算怎么办？').length) bad.push('旁白问「你打算怎么办」没打回');
    return bad;
  });
  errs.push(...r);
  /* 五、删存档不误清名字开头相同的另一份 */
  const del = await p.evaluate(async () => { try { lsSet('hrpg:last', 'abcdef'); await store.del('abc'); return lsGet('hrpg:last'); } catch (e) { return 'ERR ' + e.message; } });
  if (del !== 'abcdef') errs.push('删存档 abc 把上次玩的 abcdef 也清了：' + del);
  /* 六、深色主题卡片不是白底 */
  const bg = await p.evaluate(() => { document.documentElement.setAttribute('data-theme', 'dark'); const d = document.createElement('span'); d.className = 'ck-tag'; document.body.appendChild(d); const c = getComputedStyle(d).backgroundColor; d.remove(); return c; });
  if (/255, 255, 255/.test(bg)) errs.push('深色主题下小标签还是白底');
  const src = fs.readFileSync(path.join(path.dirname(play), 'game.src.html'), 'utf8');
  if (!/整回局面一步没往前走，写成流水账/.test(src) || /整回没有一个人要什么/.test(src)) errs.push('综合审稿该查流水账、不该强制留钩子');
  if ((src.match(/起兵反了（对你怨深/g) || []).length !== 1) errs.push('叛乱消息还播两遍');
  if (!/钱不够，这个月停了`\); break; \}/.test(src)) errs.push('研究钱不够还空转');
  console.log('ERRS', JSON.stringify(errs)); await b.close(); process.exit(errs.length ? 1 : 0);
})();
