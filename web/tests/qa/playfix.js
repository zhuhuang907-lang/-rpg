// 两局试玩里暴露的：钟往回拨、正文里的年月把日子拨走几个月、同一桩史事反复入谱、死人还在管事、考成在逃的人、朝议在围城里还议河工、交代拖着不了结、幕后批注漏到玩家看得到的字里。
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});
  const p = await b.newPage();
  const errs = [];
  p.on('pageerror', e => errs.push('页面出错：' + e.message));
  await p.goto('file://' + path.resolve(process.env.PLAY || path.join(__dirname, '../../play.html')));
  await p.waitForFunction(() => typeof applyReply === 'function' && typeof kinScrub === 'function' && typeof deadNow === 'function');
  const bad = await p.evaluate(() => {
    const bad = [];
    const abs = c => dayIdx(c) * 24 + (c.h == null ? 8 : Number(c.h));
    const shi = h => Math.floor(((Number(h) + 1) % 24) / 2);
    try {
      const s = newSave({ name: '萧圆照', gender: '男', age: 20, role: '武陵王世子', gregorianYear: 554, month: 11, day: 1, place: '江陵', polity: '梁' });
      s.household = [{ relation: '父', name: '萧绎' }, { relation: '兄', name: '萧方等' }, { relation: '兄', name: '萧方诸' }, { relation: '弟', name: '萧圆正' }];
      kinScrub(s);
      const rel = s.household.map(m => (m.relation || '') + m.name).join('、');
      if (!/父萧纪/.test(rel)) bad.push('家谱没有改成父萧纪：' + rel);
      if (/萧绎|萧方等|萧方诸/.test(rel)) bad.push('萧绎一房还在家里：' + rel);
      if (!/萧圆正/.test(rel)) bad.push('弟弟萧圆正不该去掉：' + rel);
    } catch (e) { bad.push('家谱整理出错：' + e.message); }
    try {
      const s = newSave({ name: '马希范', gender: '男', age: 28, role: '楚王', gregorianYear: 932, month: 12, day: 10, place: '潭州', polity: '楚' });
      if (!deadNow(s, '高郁')) bad.push('高郁在长兴三年还被当成活人');
      const li = figByName('李弘皋', 932);
      if (!li || li.n !== '李宏皋') bad.push('李弘皋没有并成李宏皋');
      if (li && figGone(li, s.clock)) bad.push('李宏皋在932年被当成已死');
      if (deadNow(s, '李宏皋') || deadNow(s, '李弘皋')) bad.push('掌书记不该在932年退场');
    } catch (e) { bad.push('在世人出错：' + e.message); }
    try {
      const s = newSave({ name: '萧圆照', gender: '男', age: 21, role: '逃出江陵的宗室', gregorianYear: 556, month: 1, day: 5, place: '建康', polity: '梁' });
      s.turn = 8;
      s.chronicle = [{ turn: 6, when: '正月', who: '于谨', what: '督魏军文吏按籍收检宗室，分营北送' }];
      CUR_RULING = null;
      applyReply(s, {
        reply: '宅里静了一阵，没有人再提江陵的旧事。',
        elapsedDays: 0, elapsedHours: 2,
        lifeEvents: [
          { who: '于谨', what: '按籍收检宗室百官，分营编队起解北送' },
          { who: '史事', what: '父皇驾崩未立储，群臣拥立萧方诸即位' },
          { who: '王僧辩', what: '与陈霸先拥立萧方智即位' },
        ],
      }, '在宅里坐着');
      const yu = s.chronicle.filter(e => e && e.who === '于谨');
      if (yu.length > 1) bad.push('于谨按籍收检又记了一遍');
      if (s.chronicle.some(e => /拥立萧方诸即位/.test(e.what || ''))) bad.push('萧方诸被写成即位');
      if (!s.chronicle.some(e => /拥立萧方智即位/.test(e.what || ''))) bad.push('萧方智即位不该抹掉');
    } catch (e) { bad.push('史事去重出错：' + e.message); }
    try {
      const s = newSave({ name: '马希范', gender: '男', age: 28, role: '楚王', gregorianYear: 932, month: 4, day: 1, place: '潭州', polity: '楚' });
      CUR_RULING = null;
      applyReply(s, {
        reply: '李弘皋把账册递上来，等你一句话。',
        elapsedDays: 0, elapsedHours: 2,
        presentNpcs: [{ name: '李弘皋', role: '掌书记', favor: 10 }, { name: '高郁', role: '判官', favor: 20 }],
        lifeEvents: [{ who: '高郁', what: '入府清点仓粮' }],
        gmNotes: ['据：甲、戊。姓陈的队头是来探城门的'],
      }, '叫掌书记进来');
      if (!s.people['李宏皋']) bad.push('名册里没有李宏皋');
      if (s.people['李弘皋']) bad.push('李弘皋和李宏皋分成了两个人');
      if (s.people['高郁'] && !s.people['高郁'].dead) bad.push('高郁进了名册还活着');
      if (s.chronicle.some(e => e.who === '高郁' && !/卒|死|杀|故/.test(e.what || ''))) bad.push('高郁还在管粮');
      const note = (s.gmNotes || []).map(n => n.text).join('');
      const last = (s.chat || []).filter(c => c.role === 'gm').slice(-1)[0];
      if (/据[：:]/.test(note) || (last && /据[：:]/.test(last.text || ''))) bad.push('批注甲乙还在字里');
      if (!/探城门/.test(note)) bad.push('幕后那条被整句删掉了');
    } catch (e) { bad.push('人名与批注出错：' + e.message); }
    try {
      const s = newSave({ name: '萧圆照', gender: '男', age: 20, role: '宗室', gregorianYear: 555, month: 1, day: 30, place: '武昌', polity: '梁' });
      s.clock.h = 21;
      const a0 = abs(s.clock), m0 = s.clock.m, d0 = s.clock.d, y0 = s.clock.y;
      CUR_RULING = null;
      applyReply(s, { reply: '船到了绍泰元年十月廿九，雾还没散，方智仍睡在舱角。', elapsedDays: 200, elapsedHours: 2 }, '前往武昌');
      if (s.clock.m === 10) bad.push('说前往，正文里写了十月，钟跳到了十月');
      if (abs(s.clock) < a0) bad.push('钟从亥时往回走了');
      if (s.clock.y === y0 && s.clock.m === m0 && s.clock.d === d0 && !(s.clock.h >= 21 || s.clock.h < 2)) bad.push('同一天从亥时退到了' + shi(s.clock.h));
    } catch (e) { bad.push('前往跳月出错：' + e.message); }
    try {
      const s = newSave({ name: '马希范', gender: '男', age: 28, role: '楚王', gregorianYear: 932, month: 4, day: 20, place: '潭州', polity: '楚' });
      s.clock.h = 21;
      const a0 = abs(s.clock);
      CUR_RULING = null;
      applyReply(s, { reply: '你在堂上听完，没有再吩咐。', elapsedDays: 0, elapsedHours: 0 }, '听他把话说完');
      if (abs(s.clock) < a0) bad.push('同一天从亥时倒退');
      if (s.clock.m === 4 && s.clock.d === 20 && !(s.clock.h >= 21 || s.clock.h < 2)) bad.push('四月二十从亥时变成了' + (s.clock.h == null ? '空' : shi(s.clock.h) + '时'));
      const s2 = newSave({ name: '马希范', gender: '男', age: 28, role: '楚王', gregorianYear: 932, month: 4, day: 20, place: '潭州', polity: '楚' });
      s2.clock.h = 21;
      const snap = { y: s2.clock.y, m: s2.clock.m, d: s2.clock.d, h: s2.clock.h };
      CUR_RULING = null;
      applyReply(s2, { reply: '', elapsedDays: 40, elapsedHours: 6 }, '再问一句');
      if (s2.clock.y !== snap.y || s2.clock.m !== snap.m || s2.clock.d !== snap.d || s2.clock.h !== snap.h) bad.push('空回还在走钟：' + s2.clock.m + '月' + s2.clock.d + ' ' + s2.clock.h);
      const mk = () => newSave({ name: '林承海', gender: '男', age: 35, role: '海商', gregorianYear: 943, month: 2, day: 20, place: '泉州', polity: '闽' });
      const a = mk(), yA = ymOf(a.clock);
      CUR_RULING = null;
      applyReply(a, { elapsedDays: 2, elapsedHours: 2, reply: '次日辰时，你到州衙。刺史道：「你回去想清楚，明日再来回话。」' }, '去州衙见刺史，只求让我管一营团练。练半年看这一营有多少人');
      const b = mk(), yB = ymOf(b.clock);
      applyReply(b, { elapsedDays: 2, elapsedHours: 2, reply: '此后半年，你在营中日日操练，弩手三排轮射。' }, '练半年看这一营有多少人');
      const jm = [ymOf(a.clock) - yA, ymOf(b.clock) - yB];
      if (jm[0] > 1 || jm[1] < 4) bad.push('练半年这一条不对：次日不该过半年，写了半年却该过，现在是' + jm.join('、'));
    } catch (e) { bad.push('钟点出错：' + e.message); }
    try {
      const s = newSave({ name: '萧圆照', gender: '男', age: 20, role: '逃出江陵', gregorianYear: 554, month: 12, day: 1, place: '江陵', polity: '梁' });
      s.career = { office: '郢州刺史' };
      s.at = '武昌';
      s.clock.m = 12;
      s.chronicle = [{ who: '萧圆照', what: '率四十人夜遁东下' }];
      if (!isOfficer(s)) bad.push('郢州刺史没当成官');
      if (!postAbsent(s)) bad.push('人已经逃出江陵，还算在任上');
      if (offMonthly(s).length) bad.push('逃出来的人年底还在考成');
      const c = newSave({ name: '萧圆照', gender: '男', age: 20, role: '晋安王', gregorianYear: 554, month: 11, day: 1, place: '江陵', polity: '梁' });
      if (!courtCrisis(c)) bad.push('江陵被围，没当成危局');
      const river = ISSUE_POOL.find(x => x.k === '河工漕运');
      if (river && river.when(c)) bad.push('围城里还在议河工');
    } catch (e) { bad.push('考成与朝议出错：' + e.message); }
    try {
      const s = newSave({ name: '萧圆照', gender: '男', age: 21, role: '宗室', gregorianYear: 556, month: 2, day: 21, place: '建康', polity: '梁' });
      s.turn = 20;
      s.orders = [{ turn: 1, who: '周道显', what: '赊船备粮押漆器', status: '在办', result: '' }];
      CUR_RULING = null;
      applyReply(s, { reply: '你在宅里坐着，这一回没有新的吩咐。', elapsedDays: 0, elapsedHours: 2 }, '坐着等');
      const o = s.orders.find(x => /赊船/.test(x.what || ''));
      if (!o || o.status !== '搁下') bad.push('赊船拖了十几回还在办：' + (o && o.status));
    } catch (e) { bad.push('交代搁下出错：' + e.message); }
    try {
      const s = newSave({ name: '马希范', gender: '男', age: 28, role: '楚王', identityModule: 'warlord', gregorianYear: 932, month: 8, day: 15, place: '潭州', polity: '楚' });
      s.forces = [{ name: '长沙牙兵', leader: '马希范', owner: '你', troops: 6500, at: '潭州', status: '驻扎', morale: 60 }];
      let worst = 0, n = 0;
      for (let t = 1; t <= 48; t++) {
        s.turn = t; s.clock.m = 8;
        for (const line of armyHazards(s, 1)) {
          const m = String(line).match(/病死约([\d,]+)人/);
          if (m) { n++; worst = Math.max(worst, +m[1].replace(/,/g, '')); }
        }
        s.forces[0].troops = 6500;
      }
      if (worst > 150) bad.push('驻军一场疫病死了' + worst + '人');
    } catch (e) { bad.push('疫病上限出错：' + e.message); }
    try {
      const s = newSave({ name: '萧圆照', gender: '男', age: 21, role: '宗室', gregorianYear: 556, month: 2, day: 21, place: '建康', polity: '梁' });
      s.turn = 6;
      s.chat = [{ role: 'gm', text: '周道显拱手道：「船还泊在江边，漆器未交。」你还没答。他又道：「明日辰时我再来听你的话。」' }];
      const again = '你站在堂上。周道显拱手道：「船还泊在江边，漆器未交。」他又说：「明日辰时我再来听你的话。」然后新来的差人把一封从江陵来的帖子递到你手里，说是今晚才到的，等你拆。';
      if (!draftFaults(s, '让他先回去', again, '').some(x => /已经说过的话/.test(x))) bad.push('同一段话又说了一遍没拦住');
      const cut = stripReplay(s.chat[0].text, again, '让他先回去');
      if (/漆器未交|明日辰时/.test(cut)) bad.push('说过的台词还在');
      if (!/帖子/.test(cut)) bad.push('新的事被一起删了');
      if (draftFaults(s, '看看帖子', '差人把帖子递上来，等你拆。周道显已经出了门。', '').some(x => /已经说过的话|又从头写/.test(x))) bad.push('新的事被当成重复');
      if (draftFaults(s, '把刚才的话再说一遍', again, '').some(x => /已经说过的话/.test(x))) bad.push('玩家要再说一遍也不许');
    } catch (e) { bad.push('重复台词出错：' + e.message); }
    try {
      const mk = () => newSave({ name: '林承海', gender: '男', age: 35, role: '海商', gregorianYear: 943, month: 2, day: 20, place: '泉州', polity: '闽' });
      const s = mk(), y0 = ymOf(s.clock);
      CUR_RULING = null;
      applyReply(s, { elapsedDays: 2, elapsedHours: 2, reply: '次日辰时，你到州衙。墙上的历还是十一月。刺史没有见你。' }, '练半年看这一营有多少人');
      if (ymOf(s.clock) - y0 > 1) bad.push('练半年而正文停在次日，钟不该过半年');
    } catch (e) { bad.push('月份带跑出错：' + e.message); }
    try {
      const s = newSave({ name: '马希范', gender: '男', age: 28, role: '楚王', gregorianYear: 932, month: 4, day: 20, place: '潭州', polity: '楚' });
      s.clock.h = 21;
      const a0 = abs(s.clock), d0 = dayIdx(s.clock);
      CUR_RULING = null;
      applyReply(s, { reply: '你过了这条街，回到府门，天还是亥时。', elapsedDays: 92, elapsedHours: 0 }, '过三个月再看仓里的粮');
      const moved = dayIdx(s.clock) - d0;
      if (moved > 3 || abs(s.clock) < a0) bad.push('过了这条街不该过三个月：走了' + moved + '天');
    } catch (e) { bad.push('过街跳月出错：' + e.message); }
    try {
      const s = newSave({ name: '萧圆照', gender: '男', age: 20, role: '宗室', gregorianYear: 555, month: 1, day: 30, place: '武昌', polity: '梁' });
      s.clock.h = 21;
      const a0 = abs(s.clock), d0 = dayIdx(s.clock);
      CUR_RULING = null;
      applyReply(s, { reply: '转眼到了十月廿九，雾还没散。', elapsedDays: 120, elapsedHours: 2 }, '在船上坐着');
      const moved = dayIdx(s.clock) - d0;
      if (s.clock.m === 10 || moved > 5 || abs(s.clock) < a0) bad.push('没说要过一段日子，转眼十月不该跳月：走了' + moved + '天到' + s.clock.m + '月');
    } catch (e) { bad.push('转眼跳月出错：' + e.message); }
    try {
      const s = newSave({ name: '萧圆照', gender: '男', age: 21, role: '逃出江陵的宗室', gregorianYear: 556, month: 1, day: 5, place: '建康', polity: '梁' });
      s.chronicle = [{ turn: 1, when: '正月', who: '王僧辩', what: '与陈霸先拥立萧方智即位' }];
      CUR_RULING = null;
      applyReply(s, {
        reply: '建康的消息传到宅里，你听了一遍。',
        elapsedDays: 0, elapsedHours: 2,
        lifeEvents: [
          { who: '陈霸先', what: '奉晋安王萧方智承制，即皇帝位' },
          { who: '史官', what: '萧方智在建康即位，改元绍泰' },
          { who: '史事', what: '群臣拥立萧方诸即位' },
        ],
      }, '在宅里听消息');
      const n = s.chronicle.filter(e => /萧方智/.test(e.what || '') && /即位|即皇帝位|登基|践祚/.test(e.what || '')).length;
      if (n !== 1) bad.push('萧方智即位记了' + n + '遍');
      if (s.chronicle.some(e => /拥立萧方诸/.test(e.what || ''))) bad.push('萧方诸即位又写上了');
    } catch (e) { bad.push('即位重记出错：' + e.message); }
    try {
      const s = newSave({ name: '萧圆照', gender: '男', age: 21, role: '宗室', gregorianYear: 556, month: 3, day: 1, place: '建康', polity: '梁' });
      CUR_RULING = null;
      applyReply(s, {
        reply: '有人说高郁还在管粮。',
        elapsedDays: 0, elapsedHours: 2,
        presentNpcs: [{ name: '高郁', role: '判官', favor: 10 }],
        lifeEvents: [{ who: '高郁', what: '仍在府里管粮' }],
      }, '打听管粮的人');
      if (s.people['高郁'] && !s.people['高郁'].dead) bad.push('高郁在太平元年还活着进了名册');
      if (s.chronicle.some(e => e.who === '高郁')) bad.push('高郁在太平元年还在管事');
    } catch (e) { bad.push('隔代的人出错：' + e.message); }
    try {
      const a = newSave({ name: '路人甲', gender: '男', age: 30, role: '客商', gregorianYear: 932, month: 4, day: 1, place: '潭州', polity: '楚' });
      const b = newSave({ name: '路人乙', gender: '男', age: 30, role: '客商', gregorianYear: 932, month: 12, day: 1, place: '潭州', polity: '楚' });
      if (deadNow(a, '马希声')) bad.push('马希声四月不该已死');
      if (!deadNow(b, '马希声')) bad.push('马希声十二月还被当成活人');
    } catch (e) { bad.push('马希声卒月出错：' + e.message); }
    try {
      const s = newSave({ name: '萧圆照', gender: '男', age: 20, role: '宗室', gregorianYear: 554, month: 12, day: 1, place: '江陵', polity: '梁' });
      s.career = { office: '郢州刺史' };
      s.at = '';
      s.clock.m = 12;
      s.chronicle = [{ who: '萧圆照', what: '带着四十人下了武昌' }];
      if (!postAbsent(s)) bad.push('人已经下了武昌，还算在郢州任上');
      if (offMonthly(s).length) bad.push('人在武昌还在考成');
      const s2 = newSave({ name: '萧圆照', gender: '男', age: 20, role: '宗室', gregorianYear: 554, month: 12, day: 1, place: '江陵', polity: '梁' });
      s2.career = { office: '郢州刺史' };
      s2.at = '';
      s2.clock.m = 12;
      if (postAbsent(s2)) bad.push('人还在江陵，不该算离任');
      if (!offMonthly(s2).some(t => /今年考成/.test(t))) bad.push('人在任上年底没有考成');
    } catch (e) { bad.push('离任考成出错：' + e.message); }
    try {
      const s = newSave({ name: '马希范', gender: '男', age: 28, role: '楚王', gregorianYear: 932, month: 4, day: 20, place: '潭州', polity: '楚' });
      s.clock.h = 10;
      CUR_RULING = null;
      applyReply(s, { reply: '知道了。', elapsedDays: 40, elapsedHours: 0 }, '先记下');
      if (s.clock.d !== 20 || s.clock.m !== 4) bad.push('短话不该把四十天吃进去');
      if (s.clock.h !== 12) bad.push('短话该过两个时辰，现在是' + s.clock.h);
    } catch (e) { bad.push('短话走钟出错：' + e.message); }
    try {
      const whole = ledgerObj('{"elapsedDays":0,"setCash":100}');
      if (!whole || whole.setCash !== 100) bad.push('完整的账没读出来');
      const cut = '{"elapsedDays":0,"ledger":[{"item":"买","amount":-30';
      if (ledgerObj(cut) != null) bad.push('写到一半的账被当成记全了');
      const patched = repairJSON(cut);
      if (!patched || patched.elapsedDays !== 0) bad.push('截断的账以前补不出来，对照失效');
    } catch (e) { bad.push('记账截断出错：' + e.message); }
    try {
      const s = newSave({ name: '马希范', gender: '男', age: 33, role: '楚王', gregorianYear: 932, month: 6, day: 1, place: '潭州', polity: '楚' });
      s.turn = 3;
      s.actsNow = [];
      CUR_RULING = null;
      const rows = ['不完成', '不算办成', '办不成', '办成', '没多久就办成了', '部分办成', '不许办成', '不准办成', '不行'].map((state, i) => {
        const x = actNew(s, { type: '令', what: '修城门' + i, who: '自己' });
        return { id: x.id, state, x };
      });
      applyActs(s, { actResults: rows.map(r => ({ id: r.id, state: r.state, why: '试' })) });
      const got = rows.map(r => r.state + '=' + r.x.state).join('，');
      if (rows[0].x.state !== '受阻' || rows[1].x.state !== '受阻' || rows[2].x.state !== '受阻') bad.push('没办成被记成办成了：' + got);
      if (rows[3].x.state !== '办成' || rows[4].x.state !== '办成') bad.push('办成了的没记上：' + got);
      if (rows[5].x.state !== '部分办成') bad.push('部分办成被记满了：' + got);
      if (rows[6].x.state !== '受阻' || rows[7].x.state !== '受阻' || rows[8].x.state !== '受阻') bad.push('不许办成仍算办成：' + got);
    } catch (e) { bad.push('办成误判出错：' + e.message); }
    try {
      const s = newSave({ name: '周道显', gender: '男', age: 24, role: '绸缎商之子', gregorianYear: 1636, month: 4, day: 10, place: '长沙府', polity: '明' });
      s.money.cash = null;
      s.money.pending = 0;
      CUR_RULING = null;
      applyReply(s, { reply: '柜上先垫了三十两，家底还没点清。', elapsedDays: 0, elapsedHours: 1, ledger: [{ item: '垫货', amount: -30 }] }, '先垫一笔');
      if (s.money.cash != null) bad.push('现钱还没定数就入账了：' + s.money.cash);
      if (s.money.pending !== -30) bad.push('挂着的进出不对：' + s.money.pending);
      applyReply(s, { reply: '点过柜上的银子，一共一百两。', elapsedDays: 0, elapsedHours: 1, setCash: 100 }, '点清家底');
      if (s.money.cash !== 70) bad.push('定了现钱没把先前的进出算进去：' + s.money.cash);
      if (s.money.pending) bad.push('挂账没清掉：' + s.money.pending);
    } catch (e) { bad.push('现钱挂账出错：' + e.message); }
    try {
      const s = newSave({ name: '路人乙', gender: '男', age: 30, role: '客商', gregorianYear: 932, month: 12, day: 1, place: '潭州', polity: '楚' });
      const R = realmsAt(932, 12);
      const chu = (R && R.list || []).find(x => x.name === '楚');
      if (!chu) bad.push('十二月找不到楚');
      else {
        const rr0 = regRuler(s, chu) || '';
        const bare = String(rr0).replace(/（.*$/, '').replace(/，又名.*$/, '');
        if (!bare) bad.push('楚主没写出来');
        else if (/已故/.test(rr0)) bad.push('还没记死就标了已故：' + rr0);
        else {
          s.people[bare] = { dead: true };
          const rr1 = regRuler(s, chu) || '';
          if (!/已故/.test(rr1)) bad.push('本局已死的君主还称在位：' + rr1);
          if (rr1.indexOf(bare) !== 0) bad.push('死了就把名字抹掉了：' + rr1);
          const me = newSave({ name: bare, gender: '男', age: 33, role: '楚王', gregorianYear: 932, month: 12, day: 1, place: '潭州', polity: '楚' });
          me.people[bare] = { dead: true };
          if (/已故/.test(regRuler(me, chu) || '')) bad.push('玩家自己不该被标成已故');
        }
      }
      const land = newSave({ name: '周道显', gender: '男', age: 24, role: '绸缎商之子', gregorianYear: 1636, month: 4, day: 10, place: '长沙府', polity: '明' });
      land.territory = [];
      for (let i = 0; i < 30; i++) land.territory.push({ place: '某处' + i });
      const html = factionPanel(land);
      if (!/据地30处/.test(html)) bad.push('地盘册上有三十处，面板没照着写：' + html.slice(0, 180));
    } catch (e) { bad.push('已故与据地出错：' + e.message); }
    try {
      const s = newSave({ name: '马希范', gender: '男', age: 33, role: '楚王', gregorianYear: 932, month: 6, day: 2, place: '潭州', polity: '楚' });
      s.household = [{ relation: '妻', name: '裴婉' }, { relation: '客', name: '周奎' }, { relation: '妹', name: '杨芷' }];
      CUR_RULING = null;
      applyReply(s, {
        reply: '问过家里，人还都在。',
        elapsedDays: 0, elapsedHours: 2,
        household: [
          { name: '裴婉', change: '拼死护着孩子' },
          { name: '周奎', change: '听说死了，其实是谣传过世' },
          { name: '杨芷', change: '不是病故，是嫁出' },
        ],
      }, '问问家里');
      const liu = s.household.find(x => x.name === '裴婉');
      const guang = s.household.find(x => x.name === '周奎');
      const mei = s.household.find(x => x.name === '杨芷');
      if (liu && liu.dead) bad.push('拼死被记成死了');
      if (guang && guang.dead) bad.push('谣传过世被记成死了');
      if (mei && mei.dead) bad.push('不是病故是嫁出被记成死了');
      if (mei && !mei.away) bad.push('嫁出没记成离家');
      applyReply(s, { reply: '裴婉病故，家里办丧。', elapsedDays: 0, elapsedHours: 2, household: [{ name: '裴婉', change: '病故' }] }, '料理后事');
      if (!s.household.find(x => x.name === '裴婉').dead) bad.push('病故没记上');
    } catch (e) { bad.push('家里人死活出错：' + e.message); }
    try {
      const own = (lon, lat, y, m) => { const R = realmsAt(y, m); const v = R && R.of(lon, lat); return v ? v.name : '没人'; };
      if (own(112.19, 30.35, 554, 11) !== '梁') bad.push('承圣三年十一月江陵不归梁：' + own(112.19, 30.35, 554, 11));
      if (own(112.19, 30.35, 554, 12) !== '西魏') bad.push('承圣三年十二月江陵不归西魏：' + own(112.19, 30.35, 554, 12));
      if (own(112.19, 30.35, 555, 1) !== '后梁（西梁）') bad.push('承圣四年正月江陵不归后梁：' + own(112.19, 30.35, 555, 1));
      if (own(112.19, 30.35, 560, 6) !== '后梁（西梁）') bad.push('天嘉元年江陵不归后梁：' + own(112.19, 30.35, 560, 6));
      if (own(118.78, 32.05, 560, 6) !== '陈') bad.push('天嘉元年建康不归陈：' + own(118.78, 32.05, 560, 6));
      if (own(118.78, 32.05, 550, 6) !== '侯景') bad.push('太清年间建康不归侯景：' + own(118.78, 32.05, 550, 6));
      if (own(118.78, 32.05, 553, 1) === '侯景') bad.push('承圣二年建康还归侯景');
      if (own(119.44, 32.39, 550, 6) === '侯景') bad.push('扬州被侯景盖住了');
      if (own(104.07, 30.66, 560, 6) !== '北周') bad.push('天嘉元年成都不归北周：' + own(104.07, 30.66, 560, 6));
    } catch (e) { bad.push('梁末地图出错：' + e.message); }
    try {
      const s = newSave({ name: '周文', gender: '男', age: 30, role: '江陵士人', gregorianYear: 12345, month: 6, day: 10, place: '江陵', polity: '梁' });
      s.hsPacks = [{ id: 't69', range: [12345, 12345], events: [
        { y: 12345, m: 6, text: '江陵城门昼闭，市井仍开', where: '江陵' },
        { y: 12345, m: 6, text: '梁帝下诏大赦天下', where: '建康' },
        { y: 12345, m: 6, text: '广州米价腾贵', where: '广州' },
      ]}];
      const r = plotDir(s);
      if (!/史事到点/.test(r) || !/江陵城门/.test(r)) bad.push('本地的史事没露出来');
      if (!/天下大事/.test(r) || !/大赦/.test(r)) bad.push('远处的大事没露出来');
      if (/广州米价/.test(r)) bad.push('不相干的第三件也塞进来了');
      if (plotDir(s)) bad.push('同一件史事又发了一遍');
      const s2 = newSave({ name: '周文', gender: '男', age: 30, role: '江陵士人', gregorianYear: 12345, month: 12, day: 8, place: '江陵', polity: '梁' });
      s2.hsPacks = [{ id: 't69b', range: [12345, 12345], events: [
        { y: 12345, m: 0, text: '江陵这一年无月可考的筑堤', where: '江陵' },
      ]}];
      if (!/筑堤/.test(plotDir(s2))) bad.push('没有写日子的史事，落到这个月也不露');
    } catch (e) { bad.push('史事露面出错：' + e.message); }
    try {
      const op = openingStoryInput('江陵的读书人', false, '', '');
      if (!/具体的时辰/.test(op) || !/等玩家答/.test(op) || !/正在做一件手头的事/.test(op)) bad.push('开场没有停在能接话的地方');
      if (!/开场不安排人来给主角派差事/.test(op)) bad.push('开场又给人派上差事了');
    } catch (e) { bad.push('开场交代出错：' + e.message); }
    try {
      const s = newSave({ name: '周文', gender: '男', age: 30, role: '士人', gregorianYear: 932, month: 4, day: 2, place: '潭州', polity: '楚' });
      s.turn = 3; s.settledAt = 0; s.costLog = [{ turn: 3, yuan: 0.26, cat: '写正文' }];
      if (!spendStopExtra(s, '街上走走')) bad.push('平常这一回过了两毛五还在加钱');
      s.costLog = [{ turn: 3, yuan: 0.2, cat: '写正文' }];
      if (spendStopExtra(s, '街上走走')) bad.push('没到两毛五就停了');
      s.costLog = [{ turn: 3, yuan: 0.3, cat: '写正文' }];
      if (spendStopExtra(s, '出兵攻城')) bad.push('打仗这一步三毛不该停');
      s.costLog = [{ turn: 3, yuan: 0.46, cat: '写正文' }];
      if (!spendStopExtra(s, '出兵攻城')) bad.push('打仗过了四毛五还在加');
      s.turn = 0; s.settledAt = null; s.costLog = [{ turn: 0, yuan: 1.4, cat: '后台' }];
      if (!spendStopBg(s)) bad.push('开局过了一块三还在往下查');
      s.costLog = [{ turn: 0, yuan: 0.8, cat: '后台' }];
      if (spendStopBg(s)) bad.push('开局还没到顶就停了查档');
      s.turn = 4; s.settledAt = 0; s.costLog = [{ turn: 0, yuan: 1.4, cat: '后台' }, { turn: 4, yuan: 0.1, cat: '写正文' }];
      if (spendStopBg(s)) bad.push('开局查完了，后面的回合不该再被开局的账卡住');
    } catch (e) { bad.push('花费封顶出错：' + e.message); }
    return bad;
  });
  if (errs.length) bad.push(...errs);
  console.log(bad.length ? 'ERRS ' + JSON.stringify(bad) : 'ok');
  await b.close();
  process.exit(bad.length ? 1 : 0);
})();
