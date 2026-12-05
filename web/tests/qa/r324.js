// R-314 照《六路改代码》查实的毛病（2026-12-05）：① 结尾不再强制停在「要主角拿主意」（R-302）；② 推演写「取消」的史事被收成「照史」；
// ③ 照史要到场的人被扣住了，写戏材料仍勒令「照史书砸下来」；④ 探子、传闻嘴上的「粮够」被当成账不对打回；⑤ 上一回刚用过的收尾路数这一回照用；
// ⑥ 信使还在路上，正文写对方回信到了；⑦ 「粮够吃到明年春，这个月只过到月底」钟拨到明年春；⑧ 家里人露面的提示里还带「病了」
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
(async () => {
  const b = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {}); const p = await b.newPage();
  const errs = []; p.on('pageerror', e => errs.push('page: ' + e.message));
  const play = path.resolve(process.env.PLAY || path.join(__dirname, '../../play.html'));
  await p.goto('file://' + play); await p.waitForFunction(() => typeof applyReply === 'function');
  const r = await p.evaluate(() => {
    const bad = [];
    S = newSave({ name: '司马乂', gender: '男', age: 26, role: '长沙王', real: true, gregorianYear: 302, month: 6, day: 1, place: '司州河南郡洛阳县', polity: '西晋' }); ID_MEMO = null; const s = S;
    // ①
    if (/结尾停在主角要拿主意的那一刻/.test(storyRules())) bad.push('写作规矩还强制结尾停在要主角拿主意处（R-302 已撤）');
    const long = '你在营中点了兵。'.repeat(20) + '\n日头偏西，营门外的旗子垂了下来，你回了帐。';
    if (draftFaults(s, '点兵', long, '').some(x => /结尾收死了/.test(x))) bad.push('结尾平平收住被当成「结尾收死了」打回');
    // ③
    s.people['司马越'] = { role: '东海王', status: '被你扣下，看押在营中', where: '洛阳', seen: s.turn };
    s.world = s.world || {}; s.world.upcoming = [{ y: 302, m: 6, text: '东海王司马越收长沙王送金墉城', who: ['司马越'], where: '洛阳', status: '照史', key: 'tst1' }];
    const mb = mainlineBeat(s, '守营', '');
    if (mb && mb.key === 'tst1') bad.push('司马越已被扣下，写戏材料仍挑「司马越收长沙王」当这一回的主线：' + mb.phase.slice(0, 30));
    // ④
    s.forces = [{ name: '长沙王部', owner: '你', leader: '司马乂', troops: 5000, grain: 300, at: '洛阳', status: '驻守' }];
    if (grainDenial(s, '探子回报：城里人都说粮够吃一个月。')) bad.push('探子嘴上说粮够也被当成账不对打回');
    if (!grainDenial(s, '营里照旧两餐，粮够。')) bad.push('营里亲眼的「粮够」跟账不符却没拦（改过头了）');
    // ⑤
    s.chat = [{ role: 'gm', text: '前文。门外驿卒浑身是泥闯进来，跪下喊：急报！' }];
    if (!endingBan(s, '').includes('急报快马闯进来')) bad.push('上一回刚用「急报闯进来」收尾，这一回没禁');
    // ⑥
    s.people['司马睿'] = { role: '琅邪王', where: '扬州丹杨郡建邺县' };
    const a = actNew(s, { type: '令', what: '遣使送信给司马睿', state: '在办' }); a.turn = s.turn; a.day = dayIdx(s.clock);
    const L = sentOut(s);
    if (!L.length) bad.push('派往建邺的信没进路程表');
    else if (!draftFaults(s, '等', '午后，司马睿的回信到了，信里说愿出兵相助。你看完把信收起。', '').some(x => /还在路上/.test(x))) bad.push('信使还在路上（约' + L[0].li + '里），正文写司马睿回信到了，交稿检查没拦');
    if (draftFaults(s, '等', '司马睿那边还没有回信，你在帐中坐了一夜。', '').some(x => /还在路上/.test(x))) bad.push('「还没有回信」被误当成回信到了');
    // ⑦
    const sm = spanMonths('', '粮够吃到明年春，这个月只过到月底'); if (!(sm <= 1.01)) bad.push('「粮够吃到明年春，这个月只过到月底」钟拨了 ' + sm + ' 个月');
    const as = aheadSeason(s, '粮够吃到明年春，这个月只过到月底'); if (as > 40) bad.push('「够吃到明年春」被当成要过到明年春（' + as + ' 天）');
    if (!(aheadSeason(s, '一直过到明年春') > 100)) bad.push('「一直过到明年春」不再拨钟（改过头了）');
    if (!(spanMonths('', '婚期定在开春，这个月照常练兵') <= 1.01)) bad.push('「婚期定在开春」拨了钟');
    return bad;
  });
  const src = fs.readFileSync(path.join(path.dirname(play), 'game.src.html'), 'utf8');
  // ② 推演写「取消」的照收
  if (!/status: \/取消\|不会\/\.test\(u\.status \|\| ''\) \? '取消' : \/变\//.test(src)) r.push('推演写「取消」的史事在没史料包那条路上被收成「照史」');
  // ⑧
  if (/闯了祸、病了、跟人起了争执/.test(src)) r.push('家里人露面的提示还带「病了」，跟禁「病危」的结尾打架');
  await b.close();
  if (r.length || errs.length) { console.log('不合格：\n' + r.concat(errs).join('\n')); process.exit(1); }
  console.log('r324 全部通过\nERRS []');
})();
