// R-310 史朝清实玩查出的根子（2026-12-04 项目主人：「把所有bug的底层逻辑修好；为什么历史改变了还会发生一样的事情」）
// ① 「大燕皇帝史思明少子，范阳留守」不是一国之主（以前开局就成了君主、全唐兵马记到名下）；② 照史书要到场的人被主角拿住看押了，那件事到点不照史书发生，同伙的几条一起不发生；
// ③ 主角派出去的信和兵照路程算到没到；④ 事情里的人是主角父兄，影响分量照亲疏加
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {}); const p = await b.newPage();
  const errs = []; p.on('pageerror', e => errs.push('page: ' + e.message));
  await p.goto('file://' + path.resolve(process.env.PLAY || path.join(__dirname, '../../play.html'))); await p.waitForFunction(() => typeof applyReply === 'function');
  const r = await p.evaluate(() => {
    const bad = [];
    const mk = (role, idm, mo) => { S = newSave({ name: '史朝清', gender: '男', age: 20, role, real: true, gregorianYear: 761, month: mo || 3, day: 10, place: '河北道幽州范阳县', polity: '大燕' }); S.idm = idm; ID_MEMO = null; return S; };
    for (const idm of ['warlord', 'emperor', 'noble']) { const s = mk('大燕皇帝史思明少子，范阳留守', idm); const d = identityOf(s); if (d.ruler || d.power === 'sovereign') bad.push(`身份模块 ${idm}：「皇帝史思明少子，范阳留守」被当成一国之主（${d.power}）`); }
    { const s = mk('大燕皇帝', 'emperor'); if (identityOf(s).power !== 'sovereign') bad.push('真皇帝反倒不算君主了'); }
    { const s = mk('楚王马殷第四子，武安军节度判官', 'noble'); if (identityOf(s).power === 'sovereign') bad.push('楚王之子被当成君主'); }
    // ② 前提没了不照史发生
    const s = mk('大燕皇帝史思明少子，范阳留守', 'warlord', 2);
    s.household = [{ relation: '父', name: '史思明', age: 58 }, { relation: '兄', name: '史朝义', age: 28 }];
    s.people = s.people || {}; s.people['骆悦'] = { role: '怀王亲将', status: '在范阳驿馆被缴械看押', where: '范阳', seen: s.turn };
    s.world = s.world || {}; s.world.events = []; syncHist(s);   /* 用史料里真有的那几条（谁到场照史料记） */
    const UP = arr(s.world.upcoming).filter(u => /史思明|邙山/.test(u.text)); if (UP.length < 3) bad.push('史料里761年三月的几条没排进将来：' + JSON.stringify(arr(s.world.upcoming).map(u => u.text)));
    applyReply(s, { elapsedDays: 52, ledger: [], reply: '此后一个多月，范阳城里照常。' }, '一直到四月底，照常理事');
    if (!(s.clock.m >= 4)) bad.push('玩家说「一直到四月底」，钟只走到 ' + s.clock.m + '月' + s.clock.d + '日');
    const ev = s.world.events.map(e => e.text).join('｜');
    if (!/邙山/.test(ev)) bad.push('前提都在的史事（邙山之战）没照史发生：' + ev);
    for (const e of s.world.events) if (/史朝义弑父|史思明为其子/.test(e.text) && !e.changed) bad.push('骆悦等已被主角看押在范阳，「' + e.text + '」照样照史发生');
    if (!arr(s.history).some(h => /鹿桥驿|史思明/.test(h.event))) bad.push('没记进「被改写的历史」');
    if ((s.people['史思明'] || {}).dead) bad.push('史思明被记成死了');
    // ⑤ 「一直到二月底」钟要走到二月底（以前正文写到二月初九，钟停在正月廿二，下一回倒回去重写）
    { const s5 = mk('大燕皇帝史思明少子，范阳留守', 'warlord', 1); s5.clock.d = 21; applyReply(s5, { elapsedDays: 0, elapsedHours: 3, ledger: [], reply: '二月里，日子照旧。初三日，李怀仁来报……初九日，张守忠进来回话。' }, '一直到二月底，照常理事、练兵、催粮，等父皇回音');
      if (!(s5.clock.m === 2 && s5.clock.d >= 9)) bad.push('「一直到二月底」钟停在 ' + s5.clock.m + '月' + s5.clock.d + '日'); }
    // ③ 派出去的信照路程算
    const s3 = mk('大燕皇帝史思明少子，范阳留守', 'warlord'); s3.household = [{ relation: '父', name: '史思明', age: 58 }]; s3.people = { 史思明: { role: '大燕皇帝', where: '洛阳', seen: s3.turn } };
    actNew(s3, { type: '令', what: '亲笔写密信给父皇，交心腹扮作商人走小路去洛阳', state: '办成' });
    let L = sentOut(s3); if (!L.length) bad.push('派去洛阳的密信没记成在路上');
    else if (L[0].arrived) bad.push('当天就算送到了');
    s3.clock.d = 28; L = sentOut(s3); if (!L.length || !L[0].arrived) bad.push('十八天后范阳到洛阳的信还没到：' + JSON.stringify(L));
    if (!/【已到】/.test(sentBlock(s3))) bad.push('推演、正文里没写「已到」');
    // ④ 父兄的事分量加
    const s4 = mk('大燕皇帝史思明少子，范阳留守', 'warlord'); s4.household = [{ relation: '父', name: '史思明', age: 58 }];
    s4.world = { upcoming: [{ y: 761, m: 3, text: '史思明为其子史朝义所杀', who: ['史思明', '史朝义'] }], events: [] };
    addInfluence(s4, [{ event: '史思明为其子史朝义所杀', lever: '警告父亲', weight: '轻', how: '密信' }], 1);
    const sc = Object.values(s4.influence)[0].score; if (!(sc >= 3)) bad.push('警告父亲提防弑逆，一回只算 ' + sc + ' 分（亲疏没加）');
    return bad;
  });
  console.log('ERRS', JSON.stringify(errs.concat(r))); await b.close(); process.exit(errs.length || r.length ? 1 : 0);
})();
