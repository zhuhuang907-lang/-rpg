// R-311 刘继元三十回实玩（2026-12-04）的根子毛病：① 斩了的人又跪在宫门外递状；② 结尾回回「某人病危，有一句话要当面说」；
// ③ 已下的条件令（五月底不下就强攻）又来请示；④ 吩咐报的几样（宋营、辽兵、天下大势）漏报；⑤ 抬头的日子、时辰跟正文对不上（到年底跳到次年三月、回回戌时）；
// ⑥ 下诏、遣使挂「没有下文」；⑦ 拟的名字撞了别朝名人（郭守敬）、杨业刘继业算两个人、官名带「（一作……）」、即位了还挂太原府尹；
// ⑧ 几年后的史事写成已发生（968 年写潘美下了贺州）；⑨ 正文开头吊半截括号、漏出账房话；⑩ 同一年号跨两朝君主时，后一朝的年号从头数（天会元年）
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {}); const p = await b.newPage();
  const errs = []; p.on('pageerror', e => errs.push('page: ' + e.message));
  await p.goto('file://' + path.resolve(process.env.PLAY || path.join(__dirname, '../../play.html'))); await p.waitForFunction(() => typeof applyReply === 'function');
  const r = await p.evaluate(() => {
    const bad = [], has = n => typeof window[n] === 'function' || (() => { try { return typeof eval(n) === 'function'; } catch (_) { return false; } })();
    S = newSave({ name: '刘继元', gender: '男', age: 30, role: '北汉皇帝', real: true, gregorianYear: 968, month: 9, day: 1, place: '河东道太原府太原县', polity: '北汉' }); ID_MEMO = null; const s = S;
    // ⑩ 年号
    try { const lb = eraLabel(s, 968); if (/天会元年/.test(lb)) bad.push('968 年北汉年号成了天会元年（应接着刘承钧的天会数）：' + lb); } catch (e) { bad.push('年号出错 ' + e.message); }
    // ① 死人
    s.people['侯霸荣'] = { role: '供奉官', status: '在押' };
    applyReply(s, { elapsedDays: 1, ledger: [], reply: '三月初四，侯霸荣押到市曹，午时斩首。', lifeEvents: [{ who: '侯霸荣', what: '于市曹斩首，刑前告太庙' }] }, '斩侯霸荣');
    if (!(s.people['侯霸荣'] || {}).dead) bad.push('年谱记了侯霸荣斩首，人物账上没记死');
    applyReply(s, { elapsedDays: 1, ledger: [], reply: '你起身。', presentNpcs: [{ name: '侯霸荣', role: '供奉官', status: '宫门外跪状求见', where: '宫门外' }] }, '退朝');
    if (!(s.people['侯霸荣'] || {}).dead || /跪状/.test(s.people['侯霸荣'].status || '')) bad.push('斩了的侯霸荣又被账房记成在宫门外求见');
    if (!deadOnStage(s, '宫门外，侯霸荣跪着递上一纸状子。').length) bad.push('死人跪在宫门外递状，交稿检查没拦');
    s.people['刘继业'] = { role: '建雄军节度使' };
    applyReply(s, { elapsedDays: 1, ledger: [], reply: '刘继业领了令。', lifeEvents: [{ who: '刘继业', what: '受命死守团柏谷，免死之议作罢' }] }, '');
    if ((s.people['刘继业'] || {}).dead) bad.push('「死守」「免死」被当成死了');
    // ② 结尾套路
    const endA = '……\n门外内侍来报：老太师刘继颙病危，说有一句话要当面跟陛下说。', endB = '……\n天黑时宗正寺来人，刘承嗣咳血不止，只求见陛下一面，有话要当面禀。';
    s.chat.push({ role: 'gm', text: '前文。' + endA }, { role: 'me', text: '去看看' }, { role: 'gm', text: '前文。' + endB });
    if (!/结尾不许再用的路数/.test(directorBlock(s, '上朝'))) bad.push('两回都拿「病危有一句话要当面说」收尾，写戏材料里没禁');
    if (!draftFaults(s, '上朝', '你上了朝。退朝时内侍说宗室刘继钦病重，有一句话要当面跟陛下说。', '').some(x => /结尾又用了/.test(x))) bad.push('第三回又用同样的结尾，交稿检查没拦');
    // 到此为止的旁枝
    s.people['周德'] = { role: '仓场书吏' }; s.chat.push({ role: 'me', text: '周德的事' }, { role: 'gm', text: '周德在狱中喊冤。' });
    s.turn += 1; noteDropped(s, '周德那桩到此为止，不再追究');
    if (!/周德/.test(directorBlock(s, '上朝'))) bad.push('说了到此为止，写戏材料没交代不再找上门');
    if (!draftFaults(s, '上朝', '午后，周德的老母跪在宫门外，替周德喊冤。你看了一眼。', '').some(x => /到此为止/.test(x))) bad.push('到此为止的旁枝又找上门，交稿检查没拦');
    // ③ 条件令
    const c = actNew(s, { type: '令', what: '告诉刘继业：五月底辽州还不下，就强攻', state: '在办' }); c.turn = s.turn;
    if (!/条件令[\s\S]*五月底辽州还不下/.test(directorBlock(s, '看奏章'))) bad.push('已下的条件令没写进材料，又会来请示');
    // ④ 报的几样
    const said4 = '派人去探宋营虚实、辽兵到了哪里，还有天下大势，一并报我';
    const rb = reportBlock(s, said4); if (!/宋营/.test(rb) || !/辽兵/.test(rb) || !/天下大势/.test(rb)) bad.push('要报的几样没逐项列出：' + rb.slice(0, 120));
    if (!draftFaults(s, said4, '探子回来说宋营扎在城南，连营十里。', '').some(x => /要报的没报/.test(x))) bad.push('漏报辽兵、天下大势，交稿检查没拦');
    // ⑤ 日子、时辰
    s.clock = { y: 968, m: 11, d: 3, h: 20 };
    if (lastStoryDay(s, '十一月十二，宋军到了城南。十一月廿八，雪下了一夜。') !== 25) bad.push('正文最后写到十一月廿八，钟没照它走');
    if (lastStoryDay(s, '诏下：定于三月初四行刑。十一月初五，雪停了。') !== 2) bad.push('「定于三月初四行刑」被当成时间走到了三月');
    if (storyHour('一直坐到天明。') !== 6) bad.push('正文写到天明，钟点不跟');
    { const s3 = { clock: { y: 183, m: 4, d: 10 } };   // 严象五十回：「第十一日」「十余日」不是十一号；「十一月末」的十一不是日子；「腊月里」这样只写月的也认
      if (lastStoryDay(s3, '此后十余日，三人北上。第七日过野王县。第十一日出了陉道。') != null) bad.push('「第十一日」被当成十一号');
      const k = lastStoryDay(s3, '八月里，小方又领了两个人。十一月末，有人敲门。腊月里，你把细册誊清。'); if (!(k > 200)) bad.push('正文写到腊月，钟只认到第 ' + k + ' 天'); }
    { const s2 = s; s2.clock = { y: 968, m: 11, d: 3, h: 20 }; applyReply(s2, { elapsedDays: 120, ledger: [], reply: '十一月十二，宋军到了城南。十一月廿八清晨，雪停了，你登上城楼。' }, '一直到年底，照常守城'); if (!(s2.clock.m === 11 && s2.clock.d === 28)) bad.push(`正文写到十一月廿八，抬头成了 ${s2.clock.m} 月 ${s2.clock.d} 日`); if (s2.clock.h !== 6) bad.push('正文写到清晨，抬头时辰是 ' + s2.clock.h); }
    // ⑥ 下诏不挂没有下文
    const A = ['下诏：太原府及诸州今冬田租减三成', '遣郑珙使辽，请明春出兵', '编天雄军三千']; for (const w of A) { const x = actNew(s, { type: '令', what: w, state: '在办' }); x.turn = s.turn; x.touched = s.turn; }
    s.turn += 4; applyActs(s, {}); for (const w of A) if ((arr(s.acts).find(x => x.what === w) || {}).state === '没有下文') bad.push(`「${w}」挂成没有下文`);
    // ⑦ 名字、官位
    if (!famousElsewhere('郭守敬', 968)) bad.push('968 年的人叫郭守敬（元朝人），没认出撞名');
    if (!famousElsewhere('李固', 183)) bad.push('李固 147 年已死，183 年还能当国相');
    if (!postClash('皇甫嵩', '长安县尉', '长安', 183)) bad.push('皇甫嵩 183 年是北地太守，局里成了长安县尉没拦');
    if (postClash('皇甫嵩', '北地太守', '北地', 183)) bad.push('皇甫嵩照年表任北地太守被错拦');
    if (!postClash('赵云', '常山太守', '常山', 183)) bad.push('赵云 183 年还没出仕，当了常山太守没拦');
    if (!famedName('吕布')) bad.push('拟名用吕布没认出是史书名人');
    mergeOffices(s, [{ post: '代州防御使', place: '代州', name: '郭守敬', src: '拟' }, { post: '枢密副使（一作宣徽使）', place: '太原府', name: '郑珙', src: '史料' }, { post: '太原府尹', place: '太原府', name: '刘继元', src: '史料' }]);
    if (arr(s.offices).some(o => o.name === '郭守敬')) bad.push('拟的郭守敬进了官位表');
    if (arr(s.offices).some(o => /一作/.test(o.post))) bad.push('官名里带「一作」考异注');
    if (arr(s.offices).some(o => o.name === '刘继元' && ofNow(s, o))) bad.push('已即位的刘继元还挂太原府尹');
    s.forces = [{ name: '建雄军', leader: '刘继业', troops: '5000' }, { name: '代州兵', leader: '杨业', troops: '3000' }]; s.people['刘继业'] = s.people['刘继业'] || {}; forcesDedupe(s);
    if (new Set(s.forces.map(f => f.leader)).size > 1) bad.push('杨业、刘继业在兵马表里还是两个人');
    if (!eraClash(s, '代州防御使郭守敬来了。').length && s.people && (s.people['郭守敬'] = {}, !eraClash(s, '代州防御使郭守敬来了。').length)) bad.push('正文里的郭守敬没被认出撞名');
    // ⑧ 未来的史事
    s.clock = { y: 968, m: 9, d: 2 };
    if (!futureLeak(s, '南边传来消息，潘美已下了贺州，南汉震动。', '').length) bad.push('968 年写潘美下贺州（史书 970 年），没拦');
    if (futureLeak(s, '只怕潘美日后取贺州。', '').length) bad.push('假设的话被当成写了未来');
    // ⑪ 玩家要过的日子里会到的大事（严象五十回：「一直到二月」，黄巾二月起事只写了前兆）
    { const S2 = newSave({ name: '严象', gender: '男', age: 20, role: '京兆书生', real: true, gregorianYear: 183, month: 12, day: 23, place: '冀州巨鹿郡平乡县', polity: '东汉' }); S2.place.polity = '东汉';
      const mb = mainlineBeat(S2, '过了年，照旧登记道众，一直到二月', null); if (mb && /黄巾|三十六方/.test(mb.text) && /前兆/.test(mb.phase) && !/砸下来/.test(mb.phase)) bad.push('玩家说过到二月，黄巾起事只叫写前兆：' + mb.phase.slice(0, 40));
      if (futureLeak(S2, '二月里，巨鹿张角三十六方同日起事，平乡亭的道众都裹了黄巾。', '过了年，一直到二月').length) bad.push('玩家要过到二月，写二月的黄巾起事被当成提前写未来'); 
      try { const lb = eraLabel(S2, 184); } catch (_) { } S2.clock = { y: 184, m: 2, d: 25 }; if (/中平/.test(eraLabel(S2, 184))) bad.push('184 年二月就叫中平（十二月才改元）'); }
    // ⑫ 本地本月的大事材料叫写发生，正文说还没到（严象五十回）
    { const s4 = s; s4.mainNow = { key: 'x', loc: true, upcoming: false, text: '184年2月：黄巾起义仍以张角三十六方同日起事', phase: '就在这个月：这一回写它发生、消息传来，落到主角身上' };
      if (!draftFaults(s4, '等起事', '张方说：「起事的事，日子还没到，渠帅没有明令下来。」', '').some(x => /大事没写它发生/.test(x))) bad.push('本月本地的黄巾起事写成「日子还没到」，交稿检查没拦');
      if (draftFaults(s4, '等起事', '二月初五夜里，张角三十六方同日起事，平乡亭的道众裹了黄巾，烧了亭舍。', '').some(x => /大事没写它发生/.test(x))) bad.push('写了起事还被当成没写'); s4.mainNow = null; }
    // ⑬ 出门在外的人不替家里付吃穿（严象五十回：游学冀州，月月替长安一家三口付钱，父亲饿病）
    { s.household = [{ relation: '父', name: '严彦', age: 48 }, { relation: '母', name: '严素云', age: 45 }]; s.at = '冀州巨鹿郡平乡县'; if (hhFeeds(s) !== 1) bad.push('出门在外，还在替家里几口人付吃穿'); s.at = ''; if (hhFeeds(s) !== 3) bad.push('在家时没照全家算'); s.household = []; }
    // ⑭ 玩家要过到几月，正文停在第二天的悬念上（严象五十回）
    { s.clock = { y: 184, m: 3, d: 1 }; if (!draftFaults(s, '打完这一仗，在渠帅帐下整编道众，一直到五月', '天亮前到了漳水旧渡。李司马站在河堤上望了一阵。远处一个探子疾驰而来。', '').some(x => /一直过到/.test(x))) bad.push('玩家说一直到五月，正文停在第二天，交稿检查没拦');
      if (draftFaults(s, '打完这一仗，在渠帅帐下整编道众，一直到五月', '仗打完了。此后两个月，你在营里整编道众。到了五月，营中已有八屯。', '').some(x => /一直过到/.test(x))) bad.push('写到五月了还被拦'); }
    // ⑮ 拿甲乙丙当人名（严象五十回：「道众甲」）
    if (!nameFaults(s, '道众甲往前站了半步，盯着你。').some(x => /甲乙丙/.test(x))) bad.push('「道众甲」当人名，交稿检查没拦');
    if (nameFaults(s, '他披甲上马，带甲士三百，甲子日出城。').some(x => /甲乙丙/.test(x))) bad.push('披甲、甲士、甲子被当成占位名');
    // ⑯ 玩家号令自己带一拨人，号令办成了，账上却没有他的兵（严象五十回）
    { const F0 = s.forces, P0 = s.protagonist, ID0 = ID_MEMO; s.protagonist = { ...P0, name: '严象', role: '京兆书生' }; ID_MEMO = null; s.forces = [{ name: '渠帅帐下两屯', leader: '李司马', troops: '396' }];
      const said = '我答：「新附那一曲二百人，加周什长二十三人，足矣。」然后整队出城往北，愿意走的跟我。';
      const f = ledForce(s, said, [{ type: '令', what: '整队出城往北', state: '办成' }]);
      if (!f || f.troops !== '223' || !myForce(s, f)) bad.push('带两百二十三人出城办成了，没立起主角统带的兵：' + JSON.stringify(f));
      if (ledForce(s, said, [{ type: '令', what: '整队出城往北', state: '办成' }])) bad.push('已有自家兵还重复立');
      s.forces = [{ name: '渠帅帐下两屯', leader: '李司马', troops: '396' }];
      if (ledForce(s, said, [{ type: '令', what: '整队出城往北', state: '受阻' }])) bad.push('号令受阻也立了兵');
      if (ledForce(s, '我带两个人去借粮', [{ type: '令', what: '借粮', state: '办成' }])) bad.push('带两个人也当成一支兵');
      s.forces = F0; s.protagonist = P0; ID_MEMO = ID0; }
    // ⑰ 整段括号包着的叙事（严象五十回）
    { const c3 = cleanStory('卢植看着你。\n\n（帐外忽然传来一阵急促的脚步声，一个军吏掀帘进来，手里捧着一片木牍，低声道：「将军，长安转来的。」）');
      if (/（帐外/.test(c3) || !/帐外忽然/.test(c3)) bad.push('整段括号叙事没解开：' + c3);
      if (!/（约三百人）/.test(cleanStory('他带了兵（约三百人）来。'))) bad.push('句中短括号被误删'); }
    // ⑱ 结尾回回是家里来信报病（严象五十回）
    if (!endKinds('……木牍上是你娘托人写的字，笔画歪斜，末尾一行：「你爹说，别为家里的事分心。」孙姓汉子还站在栅栏外，等你回话。').includes('家里来信、家人托人捎话')) bad.push('结尾家里来信没认出来');
    // ⑲ 段首只写月份「十月，」：抬头照那个月（严象五十回：正文打到十月，抬头还是九月廿三）
    { const C0 = s.clock; s.clock = { y: 184, m: 7, d: 10, h: 8 };
      const k1 = lastStoryDay(s, '九月中，营中传令，各部备云梯。\n\n十月，攻城的鼓从北边响起来。'), k0 = dayIdx({ y: 184, m: 10, d: 1 }) - dayIdx(s.clock);
      if (k1 !== k0) bad.push('段首「十月，」没认：' + k1 + ' 应 ' + k0);
      if (lastStoryDay(s, '他说十月，再议。') != null) bad.push('句中「十月，」被当成日子');
      s.clock = C0; }
    // ⑳ 家眷接到身边后又写原籍来信（严象五十回）
    { const H0 = s.household, P0 = s.protagonist, A0 = s.at; s.protagonist = { ...P0, name: '严象' }; s.at = '冀州钜鹿郡下曲阳县';
      s.household = [{ relation: '父', name: '严彦', age: 50 }, { relation: '母', name: '严素云', age: 46 }];
      if (kinFetched(s, '我带兵去打下曲阳', [{ type: '令', what: '打下曲阳', state: '办成' }], '城破了。')) bad.push('没接家眷也记成接来了');
      if (!kinFetched(s, '派周孝带十人去长安接我爹娘来营', [{ type: '令', what: '派周孝去长安接爹娘', state: '办成' }], '周孝领了过所走了。')) bad.push('接爹娘的令办成了没记家眷在身边');
      if (hhFeeds(s) !== hhMouths(s)) bad.push('家眷在身边，还只养主角一个');
      if (!draftFaults(s, '整训本部', '开春，军司马掀帘进来：「长安来的急书，严司马家里的。」他把木牍递过来。', '').some(x => /接到主角身边/.test(x))) bad.push('家眷在身边还写长安来信，交稿检查没拦');
      if (draftFaults(s, '整训本部', '帐里，母亲把药碗端到父亲跟前。', '').some(x => /接到主角身边/.test(x))) bad.push('当面写家里人也被拦');
      s.household = [{ relation: '父', name: '严彦', age: 50 }];
      if (!kinFetched(s, '整训本部', [], '腊月里，营门口来了一队牛车。父亲半卧在车斗里，到了营里，咳了一阵。')) bad.push('正文写爹到了营里，没记家眷在身边');
      s.household = H0; s.protagonist = P0; s.at = A0; }
    // ㉑ 正文写自家兵募到五百人，账上没跟（严象五十回）
    { const F0 = s.forces, P0 = s.protagonist, ID0 = ID_MEMO; s.protagonist = { ...P0, name: '严象', role: '京兆书生' }; ID_MEMO = null;
      s.forces = [{ name: '降众一曲', leader: '严象', owner: '你', troops: 237 }, { name: '渠帅帐下两屯', leader: '李司马', troops: 321 }];
      syncOwnTroops(s, '到四月中，京兆、扶风两处来投的乡里子弟，连原有的凑到五百人，每人一身冬衣。'); if (N0(s.forces[0].troops) !== 500) bad.push('正文写凑到五百人，账上没改：' + s.forces[0].troops);
      syncOwnTroops(s, '城里有守军三千人，满城都是人。'); if (N0(s.forces[0].troops) !== 500) bad.push('别人的兵数被当成自家的');
      s.forces = F0; s.protagonist = P0; ID_MEMO = ID0; }
    // ㉒ 「一直过到中平三年秋天」「到年底」：正文停在一夜要打回（严象五十回）
    { const C0 = s.clock; s.clock = { y: 185, m: 11, d: 6, h: 20, yearLabel: '中平二年' };
      const k = aheadSeason(s, '一直过到中平三年秋天，这期间的事都写出来'), k0 = dayIdx({ y: 186, m: 7, d: 1 }) - dayIdx(s.clock); if (k !== k0) bad.push('「到中平三年秋天」没算对：' + k + ' 应 ' + k0);
      if (aheadSeason(s, '一直过到明年开春') !== dayIdx({ y: 186, m: 1, d: 1 }) - dayIdx(s.clock)) bad.push('「到明年开春」没算对');
      if (!draftFaults(s, '守着父亲，一直过到中平三年秋天', '你跪在榻前，握住父亲的手。入夜，营东那边忽然起了动静。', '').some(x => /一直过到/.test(x))) bad.push('说过到中平三年秋，正文停在一夜，没拦');
      s.clock = C0; }
    // ㉓ 185 年的长安令写成张既（张既 220 年才任雍州刺史）（严象五十回）
    { const C0 = s.clock, O0 = s.offices; s.clock = { ...C0, y: 185, m: 12, d: 5 };
      if (!postClash('张既', '长安令', '京兆尹长安县', 185)) bad.push('185 年的长安令张既没拦');
      if (postClash('张既', '雍州刺史', '雍州', 221)) bad.push('221 年的雍州刺史张既被误拦');
      s.offices = [{ post: '长安令', place: '京兆尹长安县', name: '张既', src: '推断' }, { post: '京兆尹', place: '京兆尹', name: '盖勋', src: '史料' }];
      officeSweep(s); if (s.offices.some(o => o.name === '张既')) bad.push('官位表里早先混进的长安令张既没清掉'); if (!s.offices.some(o => o.name === '盖勋')) bad.push('史料里的人被误清');
      s.clock = C0; s.offices = O0; }
    // ㉔ 「转过年来，中平三年开春」：抬头换到新年（严象五十回）
    { const C0 = s.clock; s.clock = { y: 185, m: 11, d: 7, h: 20, yearLabel: '中平二年' };
      const k = lastStoryDay(s, '十一月十五，父亲没了。\n\n腊月里，长安来了文书。\n\n转过年来，中平三年开春，你带本部五百人往扶风去。'), k0 = dayIdx({ y: 186, m: 1, d: 1 }) - dayIdx(s.clock);
      if (k !== k0) bad.push('「转过年来，中平三年开春」抬头没换年：' + k + ' 应 ' + k0);
      if (lastStoryDay(s, '他说开春再议。') != null && lastStoryDay(s, '「开春再说。」他道。') != null) bad.push('台词里的开春被当成日子');
      s.clock = C0; }
    // ㉕ 时间倒回去（严象五十回）
    { const C0 = s.clock; s.clock = { y: 185, m: 12, d: 5, h: 20, yearLabel: '中平二年' };
      if (!draftFaults(s, '守陈仓道', '到中平四年秋，本部凑到七百出头。\n\n中平三年正月，营里起了疫。', '').some(x => /时间倒回去了/.test(x))) bad.push('先写中平四年秋、又写中平三年正月，没拦');
      if (draftFaults(s, '守陈仓道', '中平三年正月，营里起了疫。\n\n到中平四年秋，本部凑到七百出头。', '').some(x => /时间倒回去了/.test(x))) bad.push('顺着写的被误拦');
      s.clock = C0; }
    // ㉖ 「一直过到中平五年冬天」三年：不当成「五年」，也要打回停在一天的正文（严象五十回）
    { const C0 = s.clock; s.clock = { y: 186, m: 1, d: 1, h: 8, yearLabel: '中平三年' };
      const said = '照旧守陈仓道、屯田、操练。一直过到中平五年冬天，凉州叛军若来攻陈仓，写到那一仗打起来为止。';
      if (spanAsked('', said) >= 48) bad.push('「中平五年」被当成过五年：' + spanAsked('', said));
      if (!/约(2|3)年|约3[0-9]个月/.test(jumpBlock(s, '', said))) bad.push('写戏没收到「日子往前走约三年」：' + jumpBlock(s, '', said).slice(0, 40));
      if (!draftFaults(s, said, '白叔宝具了结。周孝扶着帐柱说了一番话。', '').some(x => /一直过到/.test(x))) bad.push('三年的日子写成一天，没拦');
      s.clock = C0; }
    // ㉗ 「中平四年秋……转过年来，中平五年秋……到了冬月」：抬头到中平五年冬月（严象五十回）
    { const C0 = s.clock; s.clock = { y: 186, m: 1, d: 30, h: 14, yearLabel: '中平三年' };
      const k = lastStoryDay(s, '开春，赵平沿城墙挖壕。\n\n中平四年秋，董卓处来了文书。\n\n转过年来，中平五年秋，西边风声一日紧似一日。\n\n到了冬月，陈仓道上的烽燧白日里就点起了烟。'), k0 = dayIdx({ y: 188, m: 11, d: 1 }) - dayIdx(s.clock);
      if (k !== k0) bad.push('中平五年冬月没算对：' + k + ' 应 ' + k0);
      s.clock = C0; }
    if (!/「皇甫将军已受命」/.test(stutterFix(s, '麴义接了一句：「皇皇甫将军已受命」。'))) bad.push('复姓叠字「皇皇甫」没收回');
    // ㉘ 换了年号：「一直过到初平元年冬天」「初平元年春」（严象五十回）
    { const C0 = s.clock; s.clock = { y: 189, m: 8, d: 1, h: 8, yearLabel: '永汉元年' };
      const k = aheadSeason(s, '一直过到初平元年冬天'), k0 = dayIdx({ y: 190, m: 10, d: 1 }) - dayIdx(s.clock); if (k !== k0) bad.push('「到初平元年冬天」没算对：' + k + ' 应 ' + k0);
      const k2 = lastStoryDay(s, '九月，董卓废了少帝。\n\n初平元年春，董卓迁都长安。'), k3 = dayIdx({ y: 190, m: 1, d: 1 }) - dayIdx(s.clock); if (k2 !== k3) bad.push('「初平元年春」抬头没换：' + k2 + ' 应 ' + k3);
      if (!draftFaults(s, '一直过到初平元年冬天', '入了冬，洛阳的消息一阵紧似一阵。过了半月，县寺来人了。\n\n腊月里，长安来人。', '').some(x => /一直过到/.test(x))) bad.push('要过到初平元年冬，正文停在腊月，因「过了半月」被放过');
      s.clock = C0; }
    // ㉙ 乱世里带着自家一千多兵的守将，被参两个月后不悄悄革职（严象五十回）
    { const C0 = s.clock, P0 = s.protagonist, CA = s.career, F0 = s.forces, I0 = s.impeach, ID0 = ID_MEMO, O0 = s.off;
      s.clock = { y: 190, m: 3, d: 1, h: 8, yearLabel: '初平元年' }; s.protagonist = { ...P0, name: '严象', role: '军司马' }; ID_MEMO = null; s.career = { office: '军司马', post: '守陈仓道' };
      s.forces = [{ name: '降众一曲', leader: '严象', owner: '你', troops: 1200 }]; s.impeach = { by: '御史', charge: '结党营私', ym: Math.floor(ymOf(s.clock)) - 3 }; if (s.off) s.off.ym = null;
      const L = offMonthly(s); if (!s.career.office || /罢官/.test(s.protagonist.role)) bad.push('乱世里带一千二百兵的守将被参就悄悄革了职：' + L.join('；'));
      s.clock = C0; s.protagonist = P0; s.career = CA; s.forces = F0; s.impeach = I0; ID_MEMO = ID0; s.off = O0; }
    // ㉚ 「冯宽听你说完，慢条斯理：「……」」是别人答话，不当主角编的台词删（严象五十回）
    { const x = '冯家坞上，冯宽听你说完，慢条斯理：「我冯家与明廷同族。明廷若应，我应。」'; if (stripOwnLines('我去冯家坞说合', x) !== x) bad.push('别人听完答的话被当成主角的台词删了：' + stripOwnLines('我去冯家坞说合', x)); }
    // ㉛ 没准的升官整段删，不留后半截（严象五十回）
    { const P0 = s.protagonist; s.protagonist = { ...P0, name: '严象' };
      const tx = '营里粮紧，你照旧守着散关的卡，赵安按月送账来。\n\n过了半月，长安来了诏书，授你为校尉，守陈仓道如故。诏书末尾附一句相国府的札付：兵籍粮饷自筹。周孝把诏书捧回营里，念了一遍。\n\n入冬，坏钱的风声到了陈仓，市上粟价一日涨一回，营里人心浮动。';
      const r = stripFacts(s, '守陈仓，屯田练兵', tx, null); if (r.cut.length && /札付|捧回营里/.test(r.text)) bad.push('升官那句删了，后半截「诏书末尾……」还挂着：' + r.text);
      s.protagonist = P0; }
    // ㉝ 履历写了新官、官职栏没给：照履历补（严象第47回，李傕承制许校尉，抬头还是军司马）
    { const C0 = s.clock, P0 = s.protagonist, CA = s.career, ID0 = ID_MEMO; s.clock = { y: 193, m: 1, d: 1, h: 8, yearLabel: '初平四年' }; s.protagonist = { ...P0, name: '严象', role: '军司马' }; ID_MEMO = null; s.career = { office: '军司马', post: '守陈仓道' };
      applyReply(s, { elapsedDays: 30, ledger: [], reply: '二月中，主簿传话：「李将军说了，严司马守道有功，许以校尉之号，承制拜官。」周孝领了话，回来报。', careerEvents: [{ what: '李傕承制许校尉之号，表闻天子未下', office: '校尉' }], actResults: [] }, '派周孝去长安见李傕，上表称臣，请朝廷给我一个名分——扶风都尉，或者至少一个校尉');
      if (!/校尉/.test(String((s.career || {}).office || ''))) bad.push('长安许了校尉，官职还是 ' + (s.career || {}).office);
      s.clock = C0; s.protagonist = P0; s.career = CA; ID_MEMO = ID0; }
    { const x = stutterFix(s, '周孝在车车骑将军府门前递了表，司司徒府也去过，老太太守着门。'); if (x !== '周孝在车骑将军府门前递了表，司徒府也去过，老太太守着门。') bad.push('官名叠字没改：' + x); }
    // ㉟ 官职账换了，抬头身份跟着换（严象第48回：官职校尉，抬头还是军司马）
    { const P0 = s.protagonist, CA = s.career; s.protagonist = { ...P0, role: '军司马（真除），守陈仓道' }; s.career = { office: '校尉（李傕承制）' }; roleSync(s);
      if (s.protagonist.role !== '校尉（李傕承制），守陈仓道') bad.push('官职成了校尉，抬头还是 ' + s.protagonist.role);
      s.protagonist = { ...P0, role: '北汉皇帝' }; s.career = { office: '太原尹' }; roleSync(s); if (s.protagonist.role !== '北汉皇帝') bad.push('皇帝的身份被官职盖了');
      s.protagonist = P0; s.career = CA; }
    // ㊱ 审稿误报：照玩家吩咐说的话不算改话；同一年早先的事不当成几年后的事（严象第48回）
    { if (quoteFaults('校尉的名分到了，我拿着文书到县寺调张猛：「张县尉，散关缺人，这回有文书了。」他要是还不去，就以抗命论，先夺了他手下的县兵，人留在县寺吃闲饭。陈仓到长安的粮道就得「查一查」郑家的商队。', '张猛不去。你说：「县兵我今日就点。你人留在县寺，闲住。」')) bad.push('照玩家吩咐说的话被当成改了原话');
      if (!quoteFaults('我对他说：「把粮先运过来，钱后面再算。」', '你说：「我们明日就拔营东去，粮不要了。」')) bad.push('真改了原话没拦');
      const C0 = s.clock; s.clock = { y: 193, m: 6, d: 5, h: 8, yearLabel: '初平四年' }; const fl = futureLeak(s, '六月末，长安传来消息：袁术在淮南杀了扬州刺史陈温，占了寿春。', '写信给张鲁');
      if (fl.some(x => /称帝|僭号/.test(x))) bad.push('袁术据寿春被当成四年后称帝：' + fl.join('；')); s.clock = C0; }
    // ㊲ 「营中兵练到一千八百余」照改自家兵数（严象第49回：账上还是一千一百九十五）
    { const F0 = s.forces, P0 = s.protagonist; s.protagonist = { ...P0, name: '严象' }; s.forces = [{ name: '降众一曲', leader: '严象', owner: '你', troops: '1195' }];
      syncOwnTroops(s, '营中马二十余匹，不够分。\n\n十一月，营中兵练到一千八百余，骑射的能上马放箭的，不过百来人。'); if (String(s.forces[0].troops) !== '1800') bad.push('营中兵练到一千八百，账上是 ' + s.forces[0].troops);
      s.forces = F0; s.protagonist = P0; }
    // ㊳ 新引出来的小官撞了史书真人（严象第50回：郿县令「姓李，名唤李肃」，李肃 192 年已死；本地史料表里有的才拦得住，测试用表里有的鲍信）
    { const C0 = s.clock; s.clock = { y: 194, m: 6, d: 5, h: 8, yearLabel: '兴平元年' }; const nm = eraClash(s, '先到郿县。郿县令姓鲍，名唤鲍信，是个五十来岁的老吏。武功县令姓王，名唤王昌，是个硬气的。');
      if (!nm.some(x => /鲍信/.test(x))) bad.push('郿县令起名鲍信没拦：' + JSON.stringify(nm)); { const n2 = eraClash(s, '郿县令姓李，名唤李肃，是个老吏。'); if (!n2.some(x => /李肃/.test(x))) bad.push('李肃（192年死）当郿县令没拦'); } if (nm.some(x => /王昌/.test(x))) bad.push('王昌不是这时候的名人，不该拦'); s.clock = C0; }
    // ㊴ 号令收几个县办成了、正文写到那几县交粮开仓：记进地盘（严象第50回：三县都交了粮，地盘账一条没有）
    { const T0 = s.territory, P0 = s.protagonist; s.protagonist = { ...P0, name: '严象' }; s.territory = [];
      const rc = [{ type: '试', what: '趁长安顾不上西边，带一千人东进郿县、武功、雍县，收县寺、换不认者，自称行右扶风事', state: '办成' }];
      const got = takeLand(s, rc, '先到郿县。郿县令见你到，叫人开了仓，点出粟八百石。武功县令把县兵集合在城头，不肯。第二日，武功遣人出城，说愿交粮五百石。雍县最顺，县令叫人把仓簿捧出来。');
      if (got.length !== 3) bad.push('三县都认了，地盘只记了：' + got.join('、'));
      { const C0 = s.clock, F0 = s.forces, M0 = s.idm, CA = s.career; s.clock = { y: 194, m: 6, d: 1, h: 8, yearLabel: '兴平元年' }; s.forces = [{ name: '降众一曲', leader: '严象', owner: '你', troops: '1800' }]; s.career = { office: '校尉（李傕承制）' }; s.protagonist.role = '校尉（李傕承制），守陈仓道'; s.territory = []; s.idm = ''; ID_MEMO = null;
        takeLand(s, rc, '郿县令开了仓。武功愿交粮五百石。雍县县令把仓簿捧出来。'); ID_MEMO = null; const d0 = identityOf(s); if (d0.power !== 'independent') bad.push('乱世里带兵收了三县，身份还是 ' + d0.power);
        s.clock = C0; s.forces = F0; s.idm = M0; s.career = CA; ID_MEMO = null; }
      s.territory = []; if (takeLand(s, [{ ...rc[0], state: '受阻' }], '郿县开了仓').length) bad.push('受阻的也记了地盘');
      s.territory = T0; s.protagonist = P0; }
    // ㊵ 在做的事业不再攒四十条：同一件事并成一条，二十回没人提的搁下（严象五十回）
    { const L = [{ name: '整编降众二百二十三人入官营', status: '在做', at: 18 }, { name: '城西荒地屯田', status: '在做', at: 47 }, { name: '城西荒地屯田（新兵半种半操）', status: '在做', at: 49 }, { name: '接父母来营', status: '成了', at: 30 }, { name: '整军练骑射至两千', status: '在做', at: 50 }, { name: '旧账', status: '在做' }];
      const r = projTidy(L, 51), nm = r.map(x => x.name).join('、');
      if (r.some(x => /整编降众|旧账/.test(x.name)) || r.filter(x => /城西荒地/.test(x.name)).length !== 1 || !/练骑射/.test(nm) || !/接父母/.test(nm)) bad.push('在做的事业没理清：' + nm); }
    // ㊶ 兵马表里八年前的别家兵撤掉；押车回来的自家一支算回营（严象五十回）
    { const F0 = s.forces, P0 = s.protagonist, T0 = s.turn, PL = s.place, M0 = s.idm, ID0 = ID_MEMO; s.protagonist = { ...P0, name: '严象', role: '校尉（李傕承制），守陈仓道' }; s.idm = ''; ID_MEMO = null; s.turn = 51; s.place = { ...PL, full: '右扶风陈仓' };
      s.forces = [{ name: '渠帅帐下两屯', leader: '李司马', troops: '321', at: '漳水旧渡', status: '休整', src: 'AI记账', seen: 12 }, { name: '降众一曲', leader: '严象', owner: '你', troops: '1195', at: '陈仓城西', status: '驻守', src: 'AI记账', seen: 51 }, { name: '周孝所部', leader: '周孝', owner: '你', troops: '181', at: '长安道', status: '行军', src: 'AI记账', seen: 47 }, { name: '马腾部', leader: '马腾', troops: '9000', status: '驻守', src: 'AI记账', seen: 45 }];
      forcesFade(s, { presentNpcs: [{ name: '周孝', where: '陈仓营中' }] }); const nm = s.forces.map(f => f.name + ':' + f.status).join('、');
      if (/渠帅帐下/.test(nm) || !/马腾部/.test(nm) || !/周孝所部:驻守/.test(nm)) bad.push('兵马表没理清：' + nm);
      s.forces = F0; s.protagonist = P0; s.turn = T0; s.place = PL; s.idm = M0; ID_MEMO = ID0; }
    // ㊷ 新起的人名不用郡名（严象五十回：陈仓县令叫「冯翊」）
    { const PP = s.people; s.people = { ...(PP || {}) }; delete s.people['冯翊'];
      if (!nameFaults(s, '你进了县寺。县令冯翊把笔搁下，说：「校尉来了。」').some(x => /郡名/.test(x))) bad.push('县令叫冯翊没拦');
      if (nameFaults(s, '你进了县寺。县令冯宽把笔搁下，说：「校尉来了。」').some(x => /郡名/.test(x))) bad.push('冯宽也被当成郡名');
      s.people['冯翊'] = { name: '冯翊' }; if (nameFaults(s, '县令冯翊把笔搁下。').some(x => /郡名/.test(x))) bad.push('人物账上已有的冯翊也被拦'); s.people = PP; }
    // ㊸ 同一个人一回里换了名字（严象第50回：武功县令王昌，后文成了王方）
    { const tx = '武功县令姓王，名唤王昌，是个硬气的，说：「我王方守土有责，不敢从命。」\n\n第二日，王方遣人出城，说愿交粮五百石。';
      if (!nameDrift(s, tx).length) bad.push('王昌成了王方没拦');
      if (nameDrift(s, '武功县令姓王，名唤王昌。第二日，王昌遣人出城，他弟王平也跟着。').length) bad.push('名字一致也被拦'); if (nameDrift(s, '美阳县令姓陈，名唤陈平，口头应了。周孝从陈仓回来，进帐就报。').some(x => /陈仓/.test(x))) bad.push('地名陈仓当成换了名'); }
      if (!postClash('赵温', '右扶风太守', '槐里', 196)) bad.push('赵温196年是司徒，却能当右扶风太守');
      { const s2 = Object.assign({}, s, { clock: { y: 196, m: 1, d: 20 }, offices: [] }); if (!titleAddr(s2, '冯翊先开口：「将军，钟司隶这话，是应了，还是推了？」').length) bad.push('196年叫钟繇钟司隶没拦'); if (titleAddr(s2, '赵司徒遣人来，荀侍中回书').length) bad.push('赵温这年正是司徒，也被拦'); }
      { const s3 = Object.assign({}, s, { clock: { y: 196, m: 5, d: 1 }, offices: [{ post: '北地太守', place: '北地郡', name: '傅燮', src: '史书', basis: '傅燮任汉阳太守在灵帝末；北地郡光和六年无载，虚拟' }, { post: '广汉太守', place: '广汉郡', name: '张任', src: '史书', basis: '广汉郡光和六年无载；张任为汉末刘璋将' }, { post: '陈仓主簿', place: '陈仓', name: '刘干', src: '拟', basis: '无史料可查，按县主簿例拟名刘干（幽州人），到任一年余。' }] }); officeSweep(s3);
        const left = s3.offices.map(o => o.name).join(); if (/傅燮|张任/.test(left)) bad.push('官位表自认虚拟的真人还留着：' + left); if (!/刘干/.test(left)) bad.push('拟名的小吏被误删'); }
      { const s4 = Object.assign({}, s, { clock: { y: 196, m: 6, d: 1 }, offices: [{ post: '议郎（后坐事免，本年复为议郎）', place: '洛阳', name: '曹操', src: '史料', since: '183' }, { post: '折冲校尉？不确；以公族子弟居', place: '洛阳', name: '袁术', src: '史料', since: '196' }, { post: '司徒', place: '许', name: '赵温', src: '史料', since: '195' }] }); officeSweep(s4);
        const left = s4.offices.map(o => o.name).join(); if (/曹操|袁术/.test(left)) bad.push('十几年前的史料官、拿不准的官名还挂着：' + left); if (!/赵温/.test(left)) bad.push('这一年在任的史料官被误删'); }
      if (narDaysFloor('信往陈仓送去，第三日冯翊遣人回话。白叔宝歇满十日，带人进山。') < 12) bad.push('正文歇满十日、第三日回话，钟只走两天');
      if (narDaysFloor('使者限三日交齐，次日一早动身。') !== 0) bad.push('限期当成过了的日子');
      if (tidyText('陈仓、郿、武功、雍陈仓、郿、武功、雍四县县寺门口一并贴。') !== '陈仓、郿、武功、雍四县县寺门口一并贴。') bad.push('一串地名连写两遍没去掉');
      if (tidyText('一步一步走，张三、李四都来了。') !== '一步一步走，张三、李四都来了。') bad.push('正常叠词被误删');
      { const s5 = Object.assign({}, s, { clock: { y: 196, m: 6, d: 1 }, offices: [{ post: '郡功曹/名士', place: '汝南', name: '许劭', src: '史料', since: '196' }] }); officeSweep(s5); if (s5.offices.length) bad.push('「郡功曹/名士」这种拿不准的官还挂着'); }
      { const s6 = Object.assign({}, s, { clock: { y: 196, m: 8, d: 1, yearLabel: '建安元年' } }); const tx = '七月末，探子从长安回来，报说天子已出了长安，往东去，李傕、郭汜的兵在长安城里相攻。';
        if (!staleNews(s6, tx).length) bad.push('建安元年八月还把天子出长安当新消息'); if (staleNews(s6, '去年天子出了长安往东去，如今听说已到了洛阳。').length) bad.push('回溯旧事也被拦'); }
      { const s7 = Object.assign({}, s, { turn: 63, protagonist: Object.assign({}, s.protagonist, { name: '严象' }), forces: [{ name: '降众一曲', owner: '严象', leader: '严象', troops: '2206', status: '驻守', prevT: { turn: 62, n: 2206 } }] });
        const r = syncOwnTroops(s7, '十月末，营里又添了流民一百余口，青壮四十余，编进营里操练。白叔宝打下漆县北山，降了六十余，编进营里。'); if (!r || s7.forces[0].troops !== '2306') bad.push('添了青壮、降卒编进营里，兵数没加：' + s7.forces[0].troops);
        const s8 = Object.assign({}, s7, { forces: [{ name: '降众一曲', owner: '严象', leader: '严象', troops: '2306', status: '驻守', prevT: { turn: 62, n: 2206 } }] }); syncOwnTroops(s8, '青壮四十余，编进营里。降了六十余，编进营里。'); if (s8.forces[0].troops !== '2306') bad.push('账房已加过又重复加：' + s8.forces[0].troops); }
      { const s13 = Object.assign({}, s, { turn: 74, protagonist: Object.assign({}, s.protagonist, { name: '严象' }), forces: [{ name: '降众一曲', owner: '严象', leader: '严象', troops: '2206', status: '驻守', prevT: { turn: 73, n: 2206 } }] });
        syncOwnTroops(s13, '白叔宝的骑卒在前，一路清散兵，收降三十余人。使者回来：「将军，城下散兵听说愿归的编营，来投的二百余人，都带兵器。」流民来投的一百余口，给地给种。'); { const s14 = Object.assign({}, s, { clock: { y: 198, m: 7, d: 5 }, territory: [{ place: '槐里县', ruler: '严象' }], protagonist: Object.assign({}, s.protagonist, { name: '严象' }) });
        const got = takeLand(s14, [{ text: '带一千五百人东进，先收槐里以东、渭水南北几个没人管的县', state: '办成' }], '七月十二，点兵一千五百，出槐里往东。七月十五到池阳，城门开着，几个大族的坞主出城相见，愿归营里节制。', '我就带一千五百人东进，先收槐里以东、渭水南北几个没人管的县。');
        { const s15 = Object.assign({}, s, { clock: { y: 198, m: 9, d: 1 }, territory: [{ place: '右扶风陈仓县', pop: 2100 }, { place: '道中亭障', pop: 800 }, { place: '美阳县' }, { place: '池阳县' }], forces: [{ name: '降众一曲', troops: '2436' }], dossiers: {}, people: {}, money: { cash: 0 } });
          if (logicFaults(s15).some(x => /超过地盘户口/.test(x))) bad.push('新收的县没记户口，就说兵比户口多'); }
        if (!got.includes('池阳')) bad.push('号令只说「几个没人管的县」，正文到池阳归附了，地盘没记：' + got.join('、')); }
      if (s13.forces[0].troops !== '2436') bad.push('收降、来投的散兵没算进兵数（或把流民家口也算了）：' + s13.forces[0].troops); }
      { const s9 = Object.assign({}, s, { clock: { y: 196, m: 11, d: 5, h: 6, yearLabel: '建安元年' } }); const v = lastStoryDay(s9, '十一月十五，母亲挑了日子。婚期定在开春二月。\n\n十一月二十，你回槐里。\n\n十二月廿三，陈仓来人。');
        if (!(v > 40 && v < 60)) bad.push('「婚期定在开春」当成过了年，钟跳了一年：' + v); const v2 = lastStoryDay(s9, '十二月里雪大。\n\n到了开春，营里又下地。'); if (!(v2 > 50)) bad.push('「到了开春」不再走钟：' + v2); }
      { const s10 = Object.assign({}, s, { clock: { y: 197, m: 2, d: 3, h: 8, yearLabel: '建安二年' } }); const a = aheadSeason(s10, '然后一直过到三月底，各县春耕，屯田的兵全下地。'); if (a > 0) bad.push('「过到三月底」当成过到年底：' + a);
        if (staleNews(s10, '上表的事，不报李傕——长安那边自己都顾不上了，我们直接报许县。').length) bad.push('主角自己说的话当成旧消息'); }
      if (tidyText('白叔宝的骑队补了马料。a203、a244两桩拖着的事，这月里也有了着落。') !== '白叔宝的骑队补了马料。两桩拖着的事，这月里也有了着落。') bad.push('内部编号漏进正文：' + tidyText('a203、a244两桩拖着的事'));
      { const s11 = Object.assign({}, s, { clock: { y: 198, m: 1, d: 3 }, territory: [{ place: '陈仓县', ruler: '严象' }], protagonist: Object.assign({}, s.protagonist, { name: '严象' }) });
        const got = takeLand(s11, [{ text: '正月初亲带一千五百人，白叔宝骑卒开路，逐县收粮，先借县仓粮打券', state: '办成' }], '初四到美阳。当日开仓，借粟八百石，立券。正月十七到好畤，好畤令出城迎，借粟四百石。营里粮开仓接上了，营中开仓支马料。', '右扶风还有美阳、漆县、汧县、杜阳、好畤五县没正经交过粮。正月初我亲带一千五百人，一县一县去。');
        { const s12 = Object.assign({}, s, { clock: { y: 198, m: 5, d: 30, yearLabel: '建安三年' }, fateSaved: {} }); const da = deadActing(s12, '周孝来报：李傕府的移文又到了。长安城里，李傕、郭汜的兵在街上抢人。');
        if (!da.some(x => /郭汜/.test(x)) || !da.some(x => /李傕/.test(x))) bad.push('已死的李傕、郭汜还在行事没拦：' + da.join('、')); if (deadActing(s12, '李傕的旧部散在长安，郭汜死后余众投了段煨。').length) bad.push('提到旧部、死后也被拦'); }
      if (got.some(x => /粮|营/.test(x))) bad.push('「逐县收粮」拆出了粮县、营县：' + got.join('、')); if (!got.includes('美阳') || !got.includes('好畤') || got.includes('漆县')) bad.push('原话里点名的县借了粮、立了券，地盘没记（或没去的也记了）：' + got.join('、')); }
    // ㊹ 成稿里还留着几年后的史事：删那一句（严象第49回：初平四年腊月写李傕郭汜又相攻）
    { const C0 = s.clock; s.clock = { y: 193, m: 7, d: 5, h: 8, yearLabel: '初平四年' }; const said = '就这么一直过到兴平元年春天';
      const tx = '十一月，营中兵练到一千八百余。十二月，长安传来消息：李傕、郭汜又相攻，城中大乱，天子东迁之意甚急。驿书到陈仓，字句含糊。\n\n转过年来，营门口来了一个人。';
      const r = futureCut(s, said, tx); if (/又相攻/.test(r.text) || !/营门口来了一个人/.test(r.text) || !/一千八百/.test(r.text)) bad.push('几年后的史事没删干净或删多了：' + r.text); s.clock = C0; }
    { const x = tidyText('追兵没再來。他們點了頭。'); if (x !== '追兵没再来。他们点了头。') bad.push('繁体字没改：' + x); }
    { if (commandFaults('校尉的名分到了，我拿着承制文书到县寺调张猛。', '你拿着承制文书进了县寺，当着冯翊调张猛。')) bad.push('「名分到了」被当成吩咐'); if (!commandFaults('我去县寺调张猛，再派人去汉中送信。', '你进了县寺调张猛。')) bad.push('漏写的吩咐没拦'); }
    // ㊺ 审稿摘句差几个字也认（严象第51回：死了的李肃出场，审稿查出了，摘句跟正文不一字不差，整条丢了）
    { const tx = '周孝把竹简摊在案上：「郿县李肃交得爽快，册上数目打了折。」'; if (!quoteNear(tx, '郿县李肃遣人来报')) bad.push('摘句差几个字就不认'); if (quoteNear(tx, '洛阳城里大火三日不灭')) bad.push('不相干的摘句也认了'); }
    // ㊻ 史料表里有任职年表的真人，此时任别处的官，不认他在这儿的官（严象第52回：195 年麴义还是陈仓扶风都尉）
    { const r = postClash('麴义', '扶风都尉（驻陈仓）', '右扶风陈仓县', 195); if (!r) bad.push('麴义 195 年当扶风都尉没拦'); }
    // ㊼ 军头立国势：账上已有自家兵就不再照编制拆出一堆；「（推）」标记去掉（严象第52回）
    { const F0 = s.forces, P0 = s.protagonist; s.protagonist = { ...P0, name: '严象' }; s.forces = [{ name: '降众一曲', leader: '严象', owner: '你', troops: '2300', src: 'AI记账' }];
      const G = [{ name: '陈仓道屯戍（军候部）', leader: '（推）军候张苞', troops: 400 }, { name: '守捉兵', leader: '李义（推，军候）', troops: 200 }];
      if (realmForces(s, G, false).length) bad.push('账上已有自家兵，立国势又拆出兵马');
      s.forces = []; const r = realmForces(s, G, false); if (r.some(f => /推/.test(f.leader))) bad.push('统兵人名里留着推字：' + r.map(f => f.leader).join('、'));
      s.forces = F0; s.protagonist = P0; }
    // ㉞ 要过好几个月：收尾几句不许再叫「时间只推进到这一步做完」「停在压力最紧的那一刻」「写完这件事就停」（严象第48回停在开头一个月）
    { const C0 = s.clock; s.clock = { y: 193, m: 6, d: 5, h: 8, yearLabel: '初平四年' }; const said = '写信给张鲁。就这么一直过到兴平元年春天。';
      const t = jumpFix(s, said, IRON_TAIL + '\n【字数】正文六百到一千字，不超出；写完这件事就停（要交账的）') + jumpFix(s, said, '照这一折写成一场戏，停在压力最紧的那一刻。');
      if (/时间只推进到这一步做完|写完这件事就停/.test(t) || !/末尾演/.test(t)) bad.push('要过好几个月，收尾还叫写完这件事就停：' + t.slice(-200));
      if (jumpFix(s, '写信给张鲁', IRON_TAIL) !== IRON_TAIL) bad.push('没要过日子也改了收尾');
      s.clock = C0; }
    // ㉜ 要过的日子里的大事写错了年份（严象五十回：董卓初平三年被诛，写成初平二年）
    { const C0 = s.clock, H0 = s.place; s.clock = { y: 190, m: 10, d: 1, h: 8, yearLabel: '初平元年' };
      const said = '一直过到初平三年夏天', bad1 = '腊月里，营里粮只够三日。\n\n转过年初平二年，关东的兵散了。四月里，长安传来消息：董卓入朝，为吕布所杀，王允录尚书事。';
      if (!draftFaults(s, said, bad1, '').some(x => /史事的年份写错了/.test(x))) bad.push('董卓之死写在初平二年，没拦：' + JSON.stringify(eventYearWrong(s, bad1, said)));
      const ok1 = '转过年初平二年，关东的兵散了。\n\n初平三年四月，长安传来消息：董卓入朝，为吕布所杀。';
      if (draftFaults(s, said, ok1, '').some(x => /史事的年份写错了/.test(x))) bad.push('年份写对了也被拦');
      s.clock = C0; }
    // 正文借进来的粮没进随军粮（严象七十一至七十五回：月月断粮，士气归零、起疫、哗变）
    { const F0 = s.forces, P0 = s.protagonist, T0 = s.turn, ID0 = ID_MEMO; s.protagonist = { ...P0, name: '严象' }; ID_MEMO = null;
      s.forces = [{ name: '降众一曲', leader: '严象', owner: '你', troops: 2400, grain: 0 }];
      if (typeof syncOwnGrain !== 'function') bad.push('正文借进来的粮不记进随军粮（没有入粮结算）');
      else { syncOwnGrain(s, '王闳与两个坞主低声议了一阵。王闳转回来：「将军，某家借粟四百石。李家借三百石。」\n\n五县一县一县借了粮，共借粟两千二百石，运到槐里入了仓。');
        if (N0(s.forces[0].grain) !== 2900) bad.push('借粟四百、三百、两千二百石，随军粮应是 2900，实是 ' + s.forces[0].grain);
        s.turn += 1; syncOwnGrain(s, '池阳借的九百石粟，运到槐里，路上损耗了些。营中减食，每人一月吃一石。秋后要还四百石。');
        if (N0(s.forces[0].grain) !== 2900) bad.push('提旧账、每月吃、要还的粮也被记成收进来：' + s.forces[0].grain);
        s.turn += 1; syncOwnGrain(s, '冯则叫人送来秋粮三成，共一千二百石。');
        if (N0(s.forces[0].grain) !== 4100) bad.push('郡府送来一千二百石没记进：' + s.forces[0].grain);
        s.turn += 1; s.forces[0].grain = '1000'; delete s.forces[0].prevG;
        syncOwnGrain(s, '池阳三坞的粟，王闳早备好了，九百石。\n\n周孝回槐里报账：「五县加池阳，收上来的，美阳三百石、汧县一百八十石，池阳九百石。合计一千三百八十石，路上损耗了些，入仓一千三百石上下。」\n\n苏信回来：「段都尉只肯按一匹换粟二十石，二十匹换了一百六十石。」');
        if (Math.abs(N0(s.forces[0].grain) - 1000 - 1460) > 100) bad.push('逐县数加合计、一匹二十石的价钱都算进去，收进应约 1460 石，记成 ' + (N0(s.forces[0].grain) - 1000)); }
      s.forces = F0; s.protagonist = P0; s.turn = T0; ID_MEMO = ID0; }
    // 「够吃到开春」被当成过了年，后面「腊月三十」算成第二年腊月（严象七十六回：抬头从建安三年跳到建安五年，十三个月的饷粮一次扣光）
    { const C0 = s.clock; s.clock = { ...C0, y: 198, m: 11, d: 28, leap: false, yearLabel: '建安三年' };
      const k = lastStoryDay(s, '腊月廿八，营里操练照旧。营仓的粮照周孝走前算的，够吃到开春。\n\n腊月三十，陈仓城里的爆竹声稀稀落落。');
      if (!(k != null && k <= 35)) bad.push('「够吃到开春」之后写腊月三十，算成过了 ' + k + ' 天（应一个月）');
      s.clock = C0; }
    // 钱、文当成两种货币，物价表作废；现钱发不出、营里有粮，账上月月欠饷（严象七十五回：士气归零、哗变）
    { const F0 = s.forces, P0 = s.protagonist, E0 = s.econ, M0 = s.money, ID0 = ID_MEMO; s.protagonist = { ...P0, name: '严象' }; ID_MEMO = null;
      s.money = { unit: '钱', cash: 0, hist: [] }; s.econ = { unit: '文', rice: 2800, wage: 40, y: s.clock.y, v: 2, unitChk: 1, wageChk: 1 };
      if (!econOf(s)) bad.push('现钱记「钱」、物价表记「文」，物价表被当成别的货币作废');
      s.forces = [{ name: '降众一曲', leader: '严象', owner: '你', troops: 2400, grain: 3000, morale: 50, raised: true }];
      try { armyMonthly(s, 1); } catch (e) { bad.push('月结出错：' + e.message); }
      const f = s.forces[0]; if (N0(f.owed) > 0) bad.push('营里有三千石粮，现钱发不出就记欠饷 ' + f.owed + '（应折粮发饷）');
      s.forces = F0; s.protagonist = P0; s.econ = E0; s.money = M0; ID_MEMO = ID0; }
    // 「降的六十余人，编进队里」没加兵（严象七十六回）
    { const F0 = s.forces, P0 = s.protagonist, T0 = s.turn, ID0 = ID_MEMO; s.protagonist = { ...P0, name: '严象' }; ID_MEMO = null;
      s.forces = [{ name: '降众一曲', leader: '严象', owner: '你', troops: 2436, prevT: { turn: s.turn - 1, n: 2436 } }];
      syncOwnTroops(s, '白叔宝掀帘进来：「将军，池阳北界降的六十余人，编进队里，可营仓的粮只够半月。不降的三十来个往北走了。」');
      if (N0(s.forces[0].troops) !== 2496) bad.push('降的六十余人编进队里，兵数应 2496，实是 ' + s.forces[0].troops);
      s.forces = F0; s.protagonist = P0; s.turn = T0; ID_MEMO = ID0; }
    // 正文收进的粮要在按月吃粮之前入账（严象七十七回：正月收进一千七百石，月结先判了断粮，士气掉十二）
    { const F0 = s.forces, P0 = s.protagonist, C0 = s.clock, T0 = s.turn, ID0 = ID_MEMO; s.protagonist = { ...P0, name: '严象' }; ID_MEMO = null;
      const M0 = s.money; s.money = { ...(M0 || {}), cash: 10000000 }; s.clock = { ...C0, y: 198, m: 12, d: 29, leap: false, yearLabel: '建安三年' };
      s.forces = [{ name: '降众一曲', leader: '严象', owner: '你', troops: 2000, grain: '100', morale: 50, raised: true, at: s.protagonist.at || '' }];
      try { applyReply(s, { elapsedDays: 32, ledger: [], reply: '正月二十，周孝回营报账：「五县收上来的粮，合计一千七百石，入仓一千七百石。」' }, '派周孝去五县收粮'); } catch (e) { bad.push('applyReply 出错：' + e.message); }
      const f = s.forces.find(x => x.name === '降众一曲') || {}; if ((num(f.morale) ?? 50) < 45 || !(N0(f.grain) > 0)) bad.push('正文收进一千七百石，月结仍判断粮：粮 ' + f.grain + '，士气 ' + f.morale);
      s.forces = F0; s.protagonist = P0; s.clock = C0; s.turn = T0; s.money = M0; ID_MEMO = ID0; }
    // 记账把自家随军粮写成 0（严象七十六回：两千六百石一回没了，下一月断粮）
    { const F0 = s.forces, P0 = s.protagonist, ID0 = ID_MEMO; s.protagonist = { ...P0, name: '严象' }; ID_MEMO = null;
      s.forces = [{ name: '降众一曲', leader: '严象', owner: '你', troops: 2436, grain: '1136' }];
      const d = { forces: [{ name: '降众一曲', leader: '严象', troops: 2436, grain: 0 }] }; ledgerGuard(s, d, null);
      if (N0(d.forces[0].grain) !== 1136) bad.push('记账把自家随军粮 1136 石改成 ' + d.forces[0].grain);
      s.forces = F0; s.protagonist = P0; ID_MEMO = ID0; }
    // 原话里顺带提到的地名（告到华阴、带去许县）记成自家地盘，还多出「的县」（严象七十八回）
    { const T0 = s.territory, P0 = s.protagonist, ID0 = ID_MEMO; s.protagonist = { ...P0, name: '严象' }; ID_MEMO = null;
      s.territory = [{ place: '池阳县', ruler: '严象' }, { place: '美阳县', ruler: '严象' }];
      const said = '冯则告到长安、华阴，我不跟他打笔墨官司。我写信给冯则：五县、池阳的三成粮，是县寺立券、营里画押收的。抄一份送段煨，一份让苏信带去许县。\n趁开春，周孝带五百人去长安城西细柳一带——那里没人管——招抚流民，编成屯户，收成营里与当地县寺三七分。';
      const rc = [{ text: '周孝带五百人去长安城西细柳一带招抚流民，编成屯户，开荒屯田，收成与当地县寺三七分。', state: '办成' }, { text: '回信冯则：五县、池阳三成粮是县寺立券收的', state: '办成' }];
      const got = takeLand(s, rc, '写毕，抄一份送华阴段都尉，一份封好，交苏信带去许县。\n\n二月廿八，苏信从许县回来。周孝在细柳招抚了二百来户。', said);
      if (got.length) bad.push('顺带提到的地名记成了自家地盘：' + got.join('、'));
      s.territory = T0; s.protagonist = P0; ID_MEMO = ID0; }
    // 新人物跟已故的母亲重名（严象七十八回：「远房侄女，名叫素云」，母亲严素云）
    { const H0 = s.household; s.household = [{ relation: '母', name: '严素云', dead: true }];
      if (typeof kinNameReuse !== 'function' || !kinNameReuse(s, '妇人道：「这是老夫人的远房侄女，名叫素云，家里没人了。」').length) bad.push('新人物跟已故母亲严素云重名，交稿检查没拦');
      else if (kinNameReuse(s, '母亲严素云的坟前，柳发了芽。名叫阿满的小厮在扫地。').length) bad.push('提到母亲本人也被当成重名');
      s.household = H0; }
    // 「裁撤（老弱五百出营编屯户）」把整支兵马裁没了（严象七十九回）
    { const F0 = s.forces, P0 = s.protagonist, ID0 = ID_MEMO; s.protagonist = { ...P0, name: '严象' }; ID_MEMO = null;
      s.forces = [{ name: '降众一曲', leader: '严象', owner: '你', troops: '2496' }];
      applyArmy(s, { armyResults: [{ act: '裁撤', force: '降众一曲', ok: true, why: '老弱五百出营编屯户，名册除掉' }] });
      const f = s.forces.find(x => x.name === '降众一曲'); if (!f || N0(f.troops) !== 1996) bad.push('裁老弱五百，整支两千五的兵马成了 ' + (f ? f.troops : '没了'));
      s.forces = F0; s.protagonist = P0; ID_MEMO = ID0; }
    // 账上快断粮，正文照旧两餐（严象七十八、七十九回）
    { const F0 = s.forces, P0 = s.protagonist, ID0 = ID_MEMO; s.protagonist = { ...P0, name: '严象' }; ID_MEMO = null;
      s.forces = [{ name: '降众一曲', leader: '严象', owner: '你', troops: '1996', grain: '300' }];
      if (typeof grainDenial !== 'function' || !grainDenial(s, '二月廿八夜，营里照旧两餐。周孝进来。')) bad.push('账上粮只够几天，正文写「照旧两餐」没拦');
      else if (grainDenial(s, '营里照旧两餐，可粥一日比一日稀。') || grainDenial(s, '周孝借得粟一千五百石，运回入仓，营里照旧两餐。')) bad.push('写了缺粮、或写了新借进粮，也被拦');
      s.forces = F0; s.protagonist = P0; ID_MEMO = ID0; }
    // 「钟尚书郎」「尚书郎钟繇」（建安三年钟繇是侍中、尚书仆射）
    { const C0 = s.clock; s.clock = { ...C0, y: 198, m: 9, d: 1, yearLabel: '建安三年' };
      if (typeof addrWrong !== 'function' || !addrWrong(s, '苏信说：「钟尚书郎问了一句。」后来尚书郎钟繇又说。').length) bad.push('建安三年叫钟繇「钟尚书郎」「尚书郎钟繇」没拦');
      else if (addrWrong(s, '钟仆射问了一句，荀令君没接话。侍中钟繇在旁。').length) bad.push('建安三年叫「钟仆射」「荀令君」「侍中钟繇」也被拦：' + addrWrong(s, '钟仆射问了一句，荀令君没接话。侍中钟繇在旁。').join('；'));
      s.clock = C0; }
    // 割据一方后公家的钱被扔掉，公库一直是零、兵饷发不出（严象一局）
    { const F0 = s.forces, P0 = s.protagonist, T0 = s.territory, R0 = s.realm, I0 = s.idm, ID0 = ID_MEMO; s.protagonist = { ...P0, name: '严象' };
      s.idm = 'warlord'; s.forces = [{ name: '降众一曲', leader: '严象', owner: '你', troops: '2000' }]; s.territory = [{ place: '槐里县', ruler: '严象' }, { place: '郿县', ruler: '严象' }]; s.realm = { treasury: '0', granary: 0 }; ID_MEMO = null;
      if (isRuler(s)) { const d = { ledger: [{ item: '五县秋粮折钱入营', amount: 5000, note: '赋税' }] }; windfallGuard(s, d, '收五县秋粮', '');
        if (N0(s.realm.treasury) !== 5000) bad.push('一方之主收的赋税钱没进公库：' + s.realm.treasury); }
      s.forces = F0; s.protagonist = P0; s.territory = T0; s.realm = R0; s.idm = I0; ID_MEMO = ID0; }
    // 国势里混进字，方略把握算成「不是数」，回回判败（r310 偶发三十回全败）
    { const G0 = s.gov; s.gov = { scope: 'realm', stats: { 吏治: '中', 民心: '平', 腐败: '少' } }; let fail = 0;
      for (let i = 0; i < 20; i++) { const q = { name: '修渠', state: '推行', feasible: 100, month: 0, steps: [{ m: 1, who: '张三', what: '挖渠' }], effects: [], done: [], log: [], applied: [], actors: [], cost: { months: 1 } }; s.plans = [q]; try { planMonthly(s, 1); } catch (_) { } if (q.done[0] && !q.done[0].ok) fail++; }
      if (fail > 5) bad.push('国势里混进字，把握十成的方略 20 回败了 ' + fail + ' 回'); s.gov = G0; s.plans = []; }
    // 「精壮一千五百上下，编五曲，每曲四百上下」数目对不上（严象八十回）
    if (typeof splitMath !== 'function' || !splitMath('赵平把降众点过，精壮一千五百上下，编五曲，每曲四百上下。').length) bad.push('一千五编五曲每曲四百，数目对不上没拦');
    else if (splitMath('精壮两千上下，编五曲，每曲四百上下。').length) bad.push('两千编五曲每曲四百也被拦');
    // ⑨ 漏字
    const cl = cleanStory('九月初二天明）你起身更衣。三司说道是公家的钱，不记进现钱。');
    if (/天明）|不记进现钱/.test(cl)) bad.push('正文开头半截括号、账房话没删：' + cl);
    { const c2 = cleanStory('他说，「道里都称渠帅（按本局设定），你随众叫便是。」'); if (/本局|设定/.test(c2)) bad.push('「（按本局设定）」内部标记进了正文：' + c2); }
    return bad;
  });
  // 书签接 Key：网址带「#dskey=…」打开就接上、地址栏抹掉；设置里有「免填 Key 书签」链接，真点它打开照样接上
  { const url = 'file://' + path.resolve(process.env.PLAY || path.join(__dirname, '../../play.html'));
    await p.goto('about:blank'); await p.goto(url + '#dskey=sk-bookmark12345678'); await p.waitForFunction(() => typeof applyReply === 'function');
    const st = await p.evaluate(() => ({ k: lsGet('hrpg:dskey'), h: location.hash, has: typeof keyBookmark === 'function' }));
    if (!st.has || st.k !== 'sk-bookmark12345678') r.push('网址带 #dskey= 打开没接上 Key：' + JSON.stringify(st));
    else { if (st.h) r.push('Key 留在地址栏里没抹掉：' + st.h);
      await p.evaluate(() => { KEY_OPEN = true; webKeyRefresh(); render(); }); await p.waitForTimeout(200);
      const a = await p.$('#aKeyBm'); if (!a) r.push('设置里看不到「免填 Key 书签」链接');
      else { await p.evaluate(() => { lsSet('hrpg:dskey', null); }); const href = await a.getAttribute('href'); if (!/#dskey=sk-bookmark12345678$/.test(href)) r.push('书签链接不对：' + href);
        await a.click(); await p.waitForTimeout(300); await p.reload(); await p.waitForFunction(() => typeof applyReply === 'function').catch(() => {});
        const k2 = await p.evaluate(() => lsGet('hrpg:dskey')); if (k2 !== 'sk-bookmark12345678') r.push('点「免填 Key 书签」打开后没接上 Key：' + k2); } }
    await p.evaluate(() => { try { localStorage.clear(); sessionStorage.clear(); } catch (_) { } }); }
  /* 点了按钮当场刷新、再存盘（完整测试满负荷：存盘慢，点完「入会馆」那个按钮过一会儿才消失，一排按钮往左挪，接着点的「赊货」落到「添雇伙计」上，赊账没落账） */
  { await p.evaluate(() => { S = newSave({ name: '江春', gender: '男', age: 30, role: '扬州盐商', gregorianYear: 1758, month: 3, day: 1, place: '扬州', polity: '清' }); S.chat = [{ role: 'gm', text: '开场。' }]; S.money = { cash: 5000, unit: '两' }; BUSY = false; S.econ = { v: 2, y: 1758, pl: geoCenter(S), unit: '两', rice: 1.2, wage: 0.05, landPrice: 8, yield: 2, rentRate: 0.5, caravan: 300, ransom: 500, protect: 20, cloth: 1.5, interest: 0.03, juan: 108, pay: 1.8, payOff: 6, feast: 3, opera: 0.5, incense: 0.3, doctor: 0.8 };
      window.__sv = store.save; const sv = store.save.bind(store); store.save = x => new Promise(r => setTimeout(r, 1500)).then(() => sv(x)); TAB = 'board'; VIEW = 'game'; SIDE_FOLD = false; render0(); });
    if (!(await p.$('button[data-merc="guild"]'))) r.push('商人面板没出来');
    else { await p.click('button[data-merc="guild"]'); const m = await p.evaluate(() => ({ guild: !!(S.merc && S.merc.guild), btn: !!document.querySelector('button[data-merc="guild"]') }));
      if (!m.guild || m.btn) r.push('存盘慢时点了按钮画面没当场更新（按钮过一会儿才变、一排按钮挪位，接着点的落到别的按钮上）：' + JSON.stringify(m)); }
    await p.waitForTimeout(1600); await p.evaluate(() => { store.save = window.__sv; }); }
  await b.close();
  const all = r.concat(errs);
  if (all.length) { console.log('FAIL r323'); for (const x of all) console.log(' - ' + x); process.exit(1); }
  console.log('PASS r323 刘继元实玩的根子毛病'); console.log('ERRS []');   // 完整测试认的通过标志
})();
