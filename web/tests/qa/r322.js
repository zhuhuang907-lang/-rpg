// R-310 史朝清实玩（2026-12-04）：① 上一回长史的话整段照抄进下一回；② 「派人去东境问」「对二哥说……」「盯紧康家」这类令回回挂着「没有下文」；
// ③ 玩家吩咐「半个月后把情形一并报我」，过了日子正文里没人来报
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {}); const p = await b.newPage();
  const errs = []; p.on('pageerror', e => errs.push('page: ' + e.message));
  await p.goto('file://' + path.resolve(process.env.PLAY || path.join(__dirname, '../../play.html'))); await p.waitForFunction(() => typeof applyReply === 'function');
  const r = await p.evaluate(() => {
    const bad = [];
    S = newSave({ name: '史朝清', gender: '男', age: 20, role: '大燕皇帝史思明少子，范阳留守', real: true, gregorianYear: 761, month: 2, day: 1, place: '河北道幽州范阳县', polity: '大燕' }); S.idm = 'warlord'; ID_MEMO = null; const s = S;
    const said0 = '长史的话怎么说'; const rep = '他顿了顿，「还有一桩，怀王营里长史遣人来说，殿下这些日子身子见好，只是营里那几个都头私下聚过几回酒。」他把文书搁下，又添一句：「长史问，留守这边，可有话带给殿下。」';
    applyReply(s, { elapsedDays: 1, ledger: [], reply: rep }, said0);
    applyReply(s, { elapsedDays: 1, ledger: [], reply: '你搁下笔。' + rep + '窗外起了风，檐下的冰溜子一根根往下滴水，院里的亲兵换了岗。李怀仁捧着册子进来，说府库现钱还有四万余贯，屯堡的粮解到了一半，东境的探马昨夜回来，侯希逸的前锋退回青州去了。你点点头，叫他把册子留下，自己一页页翻过去，翻到康家那一页停了一停。张守忠在门外候着，见你抬头，才进来回话。' }, '再说一遍');
    const t2 = (arr(s.chat).filter(c => c.role === 'gm').pop() || {}).text || '';
    if (/都头私下聚过几回酒/.test(t2)) bad.push('上一回原样写过的整句又照抄一遍：' + t2.slice(0, 80));
    // ② 没有下文
    const A = ['派人去东境问屯堡守得如何、侯希逸退了没有', '对史朝英说：兄弟三个只认父皇的旗，往后大事先与二哥商量', '康孝忠、高鞫仁两家照旧盯着', '催齐屯堡粮'];
    for (const w of A) { const x = actNew(s, { type: '令', what: w, state: '在办' }); x.turn = s.turn; x.touched = s.turn; }
    s.turn += 4; applyActs(s, {});
    const st = w => (arr(s.acts).find(x => x.what === w) || {}).state;
    for (const w of A.slice(0, 3)) if (st(w) === '没有下文') bad.push(`「${w}」挂成没有下文`);
    if (st(A[3]) !== '没有下文') bad.push('真没进展的「催齐屯堡粮」三回后没标没有下文：' + st(A[3]));
    // ③ 回报
    const said = '接下来半个月我照常理事。半个月后把城里城外的情形一并报我，父皇有回信就立刻拿来。';
    if (typeof reportBlock !== 'function') { bad.push('没有回报这一说'); return bad; }
    if (!/该来回报/.test(directorBlock(s, said))) bad.push('吩咐了半个月后报我，写正文的材料里没交代要有人来报');
    const x = actNew(s, { type: '令', what: '半个月后把城里城外情形一并报来', state: '在办' }); x.turn = s.turn;
    if (/该来回报/.test(reportBlock(s, ''))) bad.push('才吩咐下去当回就说到日子了');
    s.clock.d += 16; if (!/城里城外情形/.test(reportBlock(s, ''))) bad.push('过了半个月，没交代该来回报');
    // ④ 派出去的人离了身边
    if (typeof sentAway === 'function') {
      s.household = [{ relation: '兄', name: '史朝义', age: 28 }]; s.people['史朝义'] = { role: '怀王', where: '陕州' }; s.people['孙道玄'] = { role: '医官', where: '范阳' }; s.people['赵五'] = { role: '亲兵', where: '范阳' }; s.people['张守忠'] = { role: '押衙', where: '范阳' };
      const y = actNew(s, { type: '令', what: '派孙道玄去兄长营中看病，赵五扮作药童随行，张守忠在城里照旧当值', state: '办成' }); y.turn = s.turn;
      sentAway(s);
      if (!/史朝义/.test(s.people['赵五'].where || '')) bad.push('赵五随行去了怀王营，账上还在：' + s.people['赵五'].where);
      if (!/史朝义/.test(s.people['孙道玄'].where || '')) bad.push('孙道玄派去了，账上还在：' + s.people['孙道玄'].where);
      if (s.people['张守忠'].where !== '范阳') bad.push('留在城里的张守忠也被记成走了');
      const [near] = splitPeople(s, Object.entries(s.people)); if (near.some(([k]) => k === '赵五')) bad.push('派走的赵五还算在眼前');
    } else bad.push('派出去的人不记离开');
    return bad;
  });
  console.log('ERRS', JSON.stringify(errs.concat(r))); await b.close(); process.exit(errs.length || r.length ? 1 : 0);
})();
