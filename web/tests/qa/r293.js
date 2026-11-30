// 界面要清楚、每样都有用、不摆虚假内容（R-293，2026-11-29 项目主人：「界面很不清晰……很多基本上没有用……还有很多虚假内容的下面不知道为什么」）
// 照一局真玩存档（乾隆扬州挑夫）查出的：正文下面「受阻」一串、月结记成玩家的令、没出现的事摆成按钮、现钱三处三个数、家业账和一家吃穿扣两回月月挨饿、
// 挑夫写「童生」、「科举以外的门路」和出路重复、扁担铁锅算产业、乾隆年间摆五代清源军王室世系、挑夫一妻摆「宠幸冷落」、不识字摆「作诗文」、
// 局面页名字大字重复、拉队伍江湖摆在挑夫眼前、「在家中（出门在外）」、势力页两个空表
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {}); const p = await b.newPage({ viewport: { width: 1440, height: 1000 } });
  const errs = []; p.on('pageerror', e => errs.push('page: ' + e.message));
  await p.goto('file://' + path.resolve(process.env.PLAY || path.join(__dirname, '../../play.html'))); await p.waitForFunction(() => typeof riseBoard === 'function' && typeof hookShown === 'function');
  const r = await p.evaluate(() => {
    const bad = [];
    S = newSave({ name: '孙二', gender: '男', age: 28, role: '挑夫', gregorianYear: 1760, month: 4, day: 15, place: '扬州府江都县', polity: '清', real: false });
    S.turn = 6; S.money = { cash: 130, unit: '文' }; S.econ = { v: 2, y: 1760, pl: geoCenter(S), unit: '文', rice: 1800, wage: 72, landPrice: 9000, yield: 2.5, rentRate: 0.5 };
    S.household = [{ relation: '父', name: '孙大', age: 55 }, { relation: '母', name: '孙刘惠娘', age: 52 }, { relation: '正室', name: '陈秀娘', age: 26 }, { relation: '嫡子', name: '孙阿宝', age: 6 }];
    S.estate = { cash: '150文', cashNote: '铜钱150文，放在家中瓦罐里', cashAt: 150, at: 1, income: [{ item: '挑脚工钱', amount: 600 }], expense: [{ item: '口粮', amount: 300 }, { item: '房租', amount: 50 }],
      assets: [{ name: '扁担', qty: '1根', value: 20 }, { name: '铁锅', qty: '1口', value: 80 }, { name: '瓦房', qty: '一间', value: 30000 }] };
    S.chat = [{ role: 'gm', text: '开场' }]; S.at = '江都县家中'; S.rise = { route: 'li', lv: 0, prog: 20, since: lifeYM(S), log: [], guessed: true };
    /* 一、月结：家业账有口粮，就不另扣一家吃穿；月结的事不进行动单 */
    const n0 = arr(S.acts).length; hhOf(S).ym = lifeYM(S) - 1; hhOf(S).began = 1; SM('hhMonthly', () => hhMonthly(S));
    if (S.money.cash !== 130) bad.push('家业账已扣口粮，一家吃穿又扣了一回：现钱 ' + S.money.cash);
    S.money.cash = 0; hhOf(S).ym = lifeYM(S) - 1; SM('hhMonthly', () => hhMonthly(S));
    if (!(hhOf(S).hunger >= 1)) bad.push('现钱见底也没算挨饿');
    if (arr(S.acts).length !== n0) bad.push('月结里程序结算的事记成了玩家的令：' + JSON.stringify(arr(S.acts).slice(n0).map(a => a.what)));
    S.money.cash = 130;
    /* 二、正文下面只摆等批、没下文的 */
    const rc = receiptHtml([{ type: '请', what: '照门路去办，找吴有德打点', state: '受阻', why: '未及打点' }, { type: '问', what: '打听县衙缺人', state: '受阻' }, { type: '请', what: '递状子求县里准开铺', state: '待批', why: '递上去了，等批' }], []);
    if (/受阻|打听县衙/.test(rc)) bad.push('正文下面还摆「受阻」、或把打听也算受阻：' + rc);
    if (!/待批/.test(rc)) bad.push('递上去等批的没摆出来');
    /* 三、建议按钮：正文没写到的那件事不摆 */
    const hk = { title: '蒋婆邀你同去盐商园里应工', who: '蒋婆', what: '盐商家园林要人', choices: ['与蒋婆同去应工'] };
    if (hookShown(hk, '你到小秦淮桥头，吴老六把竹签递过来。')) bad.push('正文没写到的找上门的事也摆成按钮');
    if (!hookShown(hk, '蒋婆在巷口叫住你：「盐商园里要人。」')) bad.push('正文写到了的找上门的事反倒不摆');
    /* 四、清朝不摆清源军王室世系 */
    const H = houseOf(S); if (H && /清源/.test(H.polity)) bad.push('乾隆年间摆出五代清源军王室世系');
    return bad;
  });
  errs.push(...r);
  /* 五、各页真点 */
  const tab = async t => { await p.evaluate(t => { VIEW = 'game'; SIDE_FOLD = false; render(); }, t); const btn = await p.$(`aside.side [data-tab="${t}"]`); if (!btn) { errs.push('没有页签 ' + t); return ''; } await btn.click(); await p.waitForTimeout(250); return p.evaluate(() => document.querySelector('aside.side').innerText); };
  const board = await tab('board');
  if (await p.$('aside.side .facebox')) errs.push('局面页名字大字和「身」那张卡重复');
  if (!/出路/.test(board)) errs.push('局面页看不到出路');
  const det = await p.evaluate(() => [...document.querySelectorAll('aside.side details')].some(d => /拉队伍、闯江湖/.test(d.querySelector('summary').innerText) && !d.open));
  if (!det) errs.push('挑夫局面页上拉队伍、江湖没收进「别的路子」');
  if (/每月吃穿约3,?\d{3}/.test(board)) errs.push('一家的日子还写着另一套吃穿数，跟家业账对不上');
  const st = await p.evaluate(() => document.querySelector('#statusLine').innerText); if (/家中（出门在外）/.test(st)) errs.push('顶上写「家中（出门在外）」');
  const est = await tab('estate');
  if (/瓦罐里/.test(est)) errs.push('现钱已是 130 文，家业页还写「瓦罐里 150 文」');
  if (!/家什杂物/.test(est) || !/瓦房/.test(est)) errs.push('扁担铁锅没收进家什杂物，或瓦房被收走了');
  const car = await tab('career');
  if (/功名\s*童生/.test(car)) errs.push('没应过试的挑夫写「童生」');
  if (await p.evaluate(() => [...document.querySelectorAll('aside.side details')].some(d => /本朝官制/.test(d.querySelector('summary').innerText) && d.open))) errs.push('挑夫仕途页官制长文没收起');
  const ppl = await tab('people');
  if (/宠幸|冷落/.test(ppl)) errs.push('挑夫一妻摆「宠幸、冷落」');
  if (/作诗文|办雅集/.test(ppl)) errs.push('不识字的挑夫摆「作诗文、办雅集」');
  if (/清源军/.test(ppl)) errs.push('人物页摆出清源军王室世系');
  const pw = (await p.$('aside.side [data-tab="power"]')) ? await tab('power') : '';   /* 没有势力页签的身份不查 */
  if (/你的地盘[\s\S]{0,40}你的兵马/.test(pw) && !/没有地盘/.test(pw)) errs.push('势力页两个空表');
  console.log('ERRS', JSON.stringify(errs)); await b.close(); process.exit(errs.length ? 1 : 0);
})();
