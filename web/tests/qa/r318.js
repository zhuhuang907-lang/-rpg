// 正文里官名对人（R-309，R-262 真玩李从荣一局留下的「人名漂」）：写「同平章事郑珏」而存档里同平章事是李愚、刘昫，「马军都指挥使安从进」而现任是安从益，
// 交稿检查要打回；带「前」「原」的、写对的、位子空着的、这一回刚任命的不拦
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {}); const p = await b.newPage();
  const errs = []; p.on('pageerror', e => errs.push('page: ' + e.message));
  await p.goto('file://' + path.resolve(process.env.PLAY || path.join(__dirname, '../../play.html'))); await p.waitForFunction(() => typeof storyRpgCheck === 'function');
  const r = await p.evaluate(() => {
    const bad = [];
    S = newSave({ name: '李从荣', gender: '男', age: 20, role: '河南尹', real: true, gregorianYear: 933, month: 6, day: 1, place: '洛阳', polity: '后唐' });
    S.people = { 郑珏: { role: '前宰相' }, 李愚: { role: '宰相' }, 安从益: { role: '马军都指挥使' }, 安从进: { role: '节度使' } };
    S.org = { nodes: [{ id: 'a', name: '中书', posts: [{ title: '同平章事', holder: '李愚' }, { title: '同平章事', holder: '刘昫' }] }, { id: 'b', name: '侍卫亲军', posts: [{ title: '马军都指挥使', holder: '安从益' }] }, { id: 'c', name: '枢密院', posts: [{ title: '枢密使', holder: '' }] }] };
    const pad = '你站在殿下，听见有人说「此事须奏明」。'.repeat(8), chk = x => storyRpgCheck(S, '', pad + x).filter(z => /眼下.+是/.test(z));
    if (!chk('同平章事郑珏入殿奏事。').length) bad.push('同平章事写成了已罢的郑珏，没打回');
    if (!chk('马军都指挥使安从进领兵出城。').length) bad.push('马军都指挥使安从益写成安从进，没打回');
    for (const x of ['前同平章事郑珏闲居在家。', '同平章事李愚说了几句。', '枢密使安从进到了。', '诏拜郑珏为同平章事，同平章事郑珏谢恩。']) if (chk(x).length) bad.push('不该拦的拦了：' + x);
    return bad;
  });
  console.log('ERRS', JSON.stringify(errs.concat(r))); await b.close(); process.exit(errs.length || r.length ? 1 : 0);
})();
