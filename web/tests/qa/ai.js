// 捣乱的假 AI（OpenAI 兼容 + 假搜索）：多数时候给像样的回复，约两成故意出各种岔子；记下每次调用的提示长度
const http = require('http'); const fs = require('fs');
let n = 0; const LOG = 'calls.log'; fs.writeFileSync(LOG, '');
const R = a => a[Math.floor(Math.random() * a.length)];
const chance = p => false;
const names = ['程立德', '周四', '汪方氏', '卢见曾', '高恒', '韩掌柜', '赵书吏', '李二'];
const PAS = [
 '程立德把账本摊在案上，用镇纸压住两角，却不先开口。你看他额上那层细汗，知道不是好事。\n「东家，」他终于说，「仪征掣验所报上来，上月那批引盐，秤下短了二百引。」\n「短了？」\n「掣验的大使说是卤耗。可小的去年也押过一回船，从没短过这么多。」他顿了顿，声音压得更低，「船户里有个叫周四的，前天在钞关那边喝醉了，说漏了嘴，说是有人在瓜洲就把盐卸了一截。」\n窗外起了风，院里那棵老槐沙沙地响。你问他，这话还有谁听见。\n「就钞关上两个巡丁。」程立德抬起眼，「东家要不要小的去把周四找来？」',
 '你到运司衙门门房时，已过了巳时。门上的书吏认得你，起身作了个揖，却说卢运使一早去了天宁寺，陪几位翰林看新刻的诗集，今日怕是不回衙了。\n「那高二爷呢？」\n书吏笑了一笑：「高二爷在后头签押房，汪老爷要见，小的去通禀一声。不过——」他把手往袖里一揣，「今儿个找高二爷的人多。」\n你会意，让跟班的韩福递过去一个小纸包。书吏掂也不掂，揣进怀里，转身进了二门。\n等了约莫一盏茶的工夫，里头出来个穿石青袍子的中年人，正是高恒手下管掣验的高二。他见了你，先拱手道喜，说听说令郎今春进了学，又问汪老太太的眼疾可好些了。寒暄了三四句，才把话头往盐上引：「汪老爷是为仪征那二百引来的吧？」',
 '一连下了半个月的雨，运河涨了两尺。东关街上的米铺把价牌改了两回，一石糙米从一两五钱涨到一两八钱，买米的人排到了街口。\n家里倒还安稳。承裕每日去梅花书院听讲，回来便关在书房里。老太太说他瘦了，叫厨房每晚给他炖一盅鸡汤。\n月半那天，程立德从仪征回来，说周四找着了，在瓜洲一个远亲家躲着。人是带回来了，可死活不肯开口，只说要见东家本人。\n「他怕什么？」\n「怕江家。」程立德说，「他说那截盐，是卸给江家的船的。」',
];
let pi = 0;
function story(talk) {
  if (talk) return '【戏外】\n乾隆二十年前后，两淮一引盐在场上收价不过一两出头，加上课银、杂费、运脚，到汉口岸上卖出去，好年景一引能有一两上下的赚头。不过这是账面，打点运司、掣验所的规费另算。';
  const t = PAS[pi++ % PAS.length];
  return t + '\n【幕后】周四其实收了江家二十两银子。';
}
function ledger(p) { if (process.env.LEDGER_DUMP) fs.appendFileSync(process.env.LEDGER_DUMP, (p.match(/【行动单[^\n]*\n[^\n]*/) || ["NOACT"])[0].slice(0, 300) + "\n"); const r0 = ledger0(p); try { const o = JSON.parse(r0); const m = p.match(/(t\d|a\d+)「(问|计|请|令|试|询问|谋划|申请|下令|尝试)」/); if (m && !o.actResults) { o.actResults = [{ id: m[1], state: /越权/.test(p) ? '受阻' : '办成', why: '照办了', changed: '没改' }]; } if (/假装多出兵/.test(p)) o.forces = [{ name: '亲军', leader: (p.match(/【主角】([^，]+)/) || [])[1] || '', troops: 99999 }]; return JSON.stringify(o); } catch (_) { try { fs.appendFileSync('ledger_cut.log', 'x\n'); } catch (__) {} return r0; } }
function ledger0(p) {
  if (/主角这回下的军令/.test(p) || /【玩家这回说】[^\n]*处置「/.test(p)) { const r = p.match(/募编(\S+?)(\d+)营/), f = p.match(/下令：给(\S+?)募编/), q = p.match(/【玩家这回说】[^\n]*处置「(.+?)」/); return JSON.stringify({ elapsedDays: 31, turnSummary: '军令', govChanges: [{ key: '民心', delta: 3, why: '赈济' }, { key: '国库', delta: -5000, why: '拨银' }], armyResults: r ? [{ force: f ? f[1] : '', act: '募编', ok: true, n: +r[2], tpl: r[1], why: '募得' }] : [], affairResults: q ? [{ title: q[1], result: '解决', why: '处置得当' }] : [] }); }
  if (/【朝局待办（主角这回/.test(p)) { const pq = p.slice(p.search(/【朝局待办（主角这回/)), m = pq.match(/任命(\S{2,4}?)为(\S+?)[（。]/), q = pq.match(/颁行「(.+?)」/); return JSON.stringify({ elapsedDays: 31, turnSummary: '下令', orgResults: m ? [{ office: m[2], person: m[1], result: '到任', why: '奉旨赴任' }] : [], policyResults: q ? [{ name: q[1], result: '颁行', why: '诏下' }] : [] }); }
  if (/【玩家这回说】[^\n]*坐船去苏州/.test(p)) return JSON.stringify({ elapsedDays: 3, nowAt: '苏州府吴县', turnSummary: '到苏州办货', presentNpcs: [{ name: '沈牙人', role: '牙行' }] });
  if (/【玩家这回说】[^\n]*回扬州家里/.test(p)) return JSON.stringify({ elapsedDays: 3, nowAt: '扬州府江都县', turnSummary: '回家' });
  if (/【玩家这回说】[^\n]*去京师/.test(p)) return JSON.stringify({ elapsedDays: 30, nowAt: '京师', turnSummary: '进京' });
  if (/【玩家这回说】[^\n]*告状/.test(p)) return JSON.stringify({ elapsedDays: 1, cases: [{ name: '周四盗盐案', kind: '盗案', role: '苦主', stage: '报案', facts: '瓜洲卸盐二百引', suspects: '江家管事', next: '县里派捕快拘周四', deadline: '十日' }], turnSummary: '告状' });
  if (/【玩家这回说】[^\n]*开铺/.test(p)) return JSON.stringify({ elapsedDays: 2, ledger: [{ item: '盘铺面', amount: -800 }], business: [{ name: '汪记盐栈', kind: '铺面', capital: 800, stock: '盐三百引', credit: '赊给镇江客商一百两', revenue: 400, cost: 150, partners: '掌柜程立德' }], turnSummary: '开铺' });
  if (/【玩家这回说】[^\n]*入漕帮/.test(p)) return JSON.stringify({ elapsedDays: 1, circles: [{ name: '扬州漕帮', kind: '帮会', leader: '翁老大', stance: '观望', tie: '递了门槛' }], turnSummary: '入帮' });
  if (/【玩家这回说】[^\n]*被抓/.test(p)) return JSON.stringify({ elapsedDays: 1, jail: { in: true, where: '江都县监', charge: '私贩官盐', cost: 30 }, cases: [{ name: '周四盗盐案', stage: '审讯', facts: '周四反咬一口' }], turnSummary: '收押' });
  if (/【玩家这回说】[^\n]*熬日子/.test(p)) return JSON.stringify({ elapsedDays: 40, turnSummary: '熬' });
  if (/【玩家这回说】[^\n]*托人保释/.test(p)) return JSON.stringify({ elapsedDays: 3, jail: { out: true }, cases: [{ name: '周四盗盐案', stage: '结案' }], turnSummary: '出监' });
  if (/【玩家这回说】[^\n]*纳/.test(p)) return JSON.stringify({ elapsedDays: 3, ledger: [{ item: '纳妾聘礼', amount: -200 }], household: [{ change: '纳妾', relation: '妾', name: '柳氏', age: 19 }], estate: { income: [{ item: '典铺利钱', amount: 150 }] }, turnSummary: '纳妾' });
  if (/【玩家这回说】[^\n]*有喜/.test(p)) return JSON.stringify({ elapsedDays: 1, household: [{ change: '有孕', relation: '妾', name: '柳氏' }], policies: [{ name: '盐引加课', since: '乾隆二十二年', what: '每引加银三钱', onYou: '三千引每年多出九百两', perMonth: -75 }], turnSummary: '有喜' });
  if (/【玩家这回说】[^\n]*过日子/.test(p)) return JSON.stringify({ elapsedDays: 95, turnSummary: '过日子' });
  if (/【玩家这回说】[^\n]*募/.test(p)) return JSON.stringify({ elapsedDays: 10, ledger: [{ item: '募勇安家银', amount: -600 }], forces: [{ name: '乡勇', leader: '汪景和', troops: 400, grain: 2000, quality: '新', at: '江都县', status: '统带' }], prices: [{ item: '米', price: 900, per: '石' }], turnSummary: '募勇' });

  if (p.includes('【玩家这回说】') && /闽王|王延钧|长乐府|长兴元年/.test(p) && !/扬州|盐运使|盐商/.test(p)) return minLedger930(p);
  const TCH = p.includes('【玩家这回说】') ? { touches: [{ event: '乾隆帝第二次南巡', lever: '盐商报效', how: '联络总商拒绝报效', weight: '重' }] } : {};
  const IDC = p.includes('【玩家这回说】去运司衙门找人') ? { identity: { role: '两淮盐运司幕僚', identityModule: 'official', why: '受卢见曾延聘入幕', meters: [{ 项: '官声', 值: '初入幕府' }, { 项: '幕中人脉', 值: '3 人' }] } } : {};
  const d = { ...TCH, ...IDC, elapsedDays: R([0, 1, 3, 10, 30, 90, 365]), yearLabel: '', ledger: [{ item: '杂费', amount: -R([5, 20, 300]) }],
    meters: [{ 项: '名声', 值: R(['尚可', '渐起', '受损']), 变: '↑', 因: '' }], groups: [{ 人群: '盐商', 值: Math.floor(Math.random() * 100) }],
    presentNpcs: [{ name: R(names), role: '账房', favor: Math.floor(Math.random() * 200) - 100, personality: '精细', goal: '攒钱置田', plan: '下月告假', knows: '东家亏空' }],
    estate: chance(0.3) ? { assets: [], income: [{ item: '盐利', amount: R([3000, 2500, '约三千两']) }], expense: [] } : undefined,
    lifeEvents: chance(0.3) ? [{ who: R(names), what: '生了一场病' }] : [], household: chance(0.1) ? [{ change: '添丁', relation: '孙', name: '汪小' + n, age: 0 }] : [],
    orders: [{ who: R(names), what: '去查账', status: R(['在办', '办妥', '办砸']), result: '' }],
    deeds: [{ what: '查盐栈' + n, effect: '众人警惕', later: '' }], deedsDone: [''], canon: chance(0.3) ? ['约定' + n] : [], canonDone: [''],
    places: [{ name: '地' + (n % 40), now: '某地', belong: '某府', from: '东五十里' }], worldEvents: chance(0.2) ? [{ y: 1757, m: 5, text: '某事', changed: true }] : [],
    powers: chance(0.2) ? [{ name: '清廷', leader: '乾隆', troops: '数十万' }] : [], career: chance(0.2) ? { office: '候选州同', titles: [''], nextSteps: [{ to: '', need: '' }] } : undefined,
    careerEvents: [], lookups: ['高恒 乾隆' + n], localFigures: chance(0.3) ? [{ name: R(names), role: '本地士绅', y: 1757 }] : [], almanac: [{ cat: R(['人物', '物价', '风俗', '乱类']), text: '某事实' + n + '：米价一石一两六钱', src: '某志' }],
    fixes: chance(0.2) ? [{ wrong: '东家', right: '东翁', why: '称谓' }] : [], gmNotes: [''], gmNotesDone: [''], hints: ['再看看', '戏外：问问行情'], goals: n % 4 === 0 ? [{ term: '眼下', text: '查清仪征那二百引盐的去向', status: '达成' }, { term: '眼下', text: '找江家对质' + n, status: '新' }, { term: '今年', text: '保住三千引窝单', status: '在做' }, { term: '长远', text: '让承裕考中举人', status: '在做' }] : [{ term: '眼下', text: '查清仪征那二百引盐的去向', status: '在做' }, { term: '今年', text: '保住三千引窝单', status: '在做' }, { term: '长远', text: '让承裕考中举人', status: '在做' }], worldShift: chance(0.15) ? '牵动盐政' : '', turnSummary: '第' + n + '回' };
  if (chance(0.05)) d.meters.push(null);
  if (chance(0.04)) d.succession = { died: R(['是', '', '汪景和']), heir: '汪承裕', heirRole: '少东', heirAge: 18 };
  let s = JSON.stringify(d);
  const f = Math.random();
  if (f < 0.05) s = s.slice(0, Math.floor(s.length * 0.6));            // 截断
  else if (f < 0.08) s = '好的，下面是账：\n```json\n' + s + '\n```';     // 包了代码块
  else if (f < 0.10) s = '抱歉，我无法完成。';                          // 不给 JSON
  else if (f < 0.12) s = s.replace('"杂费"', '"他说"好"的杂费"');        // 未转义的引号
  return s;
}
/* 930 闽王这一局：假 AI 也得照这个年代回（2026-11-24 项目主人：拿乾隆盐商的假回复去测五代闽国，满嘴卢见曾、68岁，纯属瞎说）。
   只在提示里认出「闽/王延钧/930/长兴」时走这一支；别的局照旧用盐商那一套。 */
function minOpening930() {
  return JSON.stringify({
    setup: { name: '王延钧', gender: '男', age: 40, role: '闽王', identityModule: 'emperor', yearLabel: '长兴元年', gregorianYear: 930, month: 6, day: 1, place: '福州', polity: '闽', unit: '贯', cash: 20000,
      household: [{ relation: '妻', name: '刘氏', age: 36 }, { relation: '子', name: '王继鹏', age: 15 }] },
    world: { overview: '后唐长兴元年。中原以后唐最强；闽据福、建、泉、漳、汀五州，北邻吴越，西接吴与南汉。', events: [], upcoming: [] },
    meters: [{ 项: '国库', 值: '十二万贯' }, { 项: '民心', 值: '尚可' }, { 项: '威望', 值: '初立' }, { 项: '军心', 值: '中' }],
    groups: [{ 人群: '闽中士民', 值: 55 }, { 人群: '泉州海商', 值: 60 }, { 人群: '建州山民', 值: 45 }],
    estate: { assets: [{ name: '闽王宫', qty: 1, value: 20000 }], income: [{ item: '五州赋税', amount: 7500 }], expense: [{ item: '军饷', amount: 6000 }], projects: [] },
    prices: [{ item: '米', price: 400, per: '石' }, { item: '绢', price: 800, per: '匹' }, { item: '盐', price: 200, per: '斗' }],
    presentNpcs: [{ name: '王继鹏', role: '子' }, { name: '陈金凤', role: '妾' }, { name: '王延羲', role: '弟' }],
    places: [{ name: '福州', now: '闽王宫', belong: '闽', from: '治所' }, { name: '建州', now: '建州城', belong: '闽', from: '北三百里' }, { name: '泉州', now: '泉州港', belong: '闽', from: '南四百里' }],
    powers: [{ name: '后唐', leader: '李嗣源', troops: '二十万' }, { name: '吴', leader: '杨溥', troops: '八万' }, { name: '吴越', leader: '钱镠', troops: '五万' }, { name: '楚', leader: '马殷', troops: '五万' }, { name: '南汉', leader: '刘岩', troops: '四万' }, { name: '荆南', leader: '高从诲', troops: '一万' }],
    territory: [{ place: '福州', pop: 80000, troops: 6000, grain: 60000, loyalty: 60 }, { place: '建州', pop: 50000, troops: 5000, grain: 40000, loyalty: 55 }, { place: '泉州', pop: 70000, troops: 5000, grain: 40000, loyalty: 60 }, { place: '漳州', pop: 30000, troops: 3000, grain: 20000, loyalty: 55 }, { place: '汀州', pop: 20000, troops: 2000, grain: 15000, loyalty: 50 }],
    forces: [{ name: '威武军', leader: '王延钧', troops: 12000, grain: 8000, quality: '中', at: '福州', status: '驻守' }, { name: '泉州镇军', leader: '王延美', troops: 4000, grain: 3000, quality: '中', at: '泉州', status: '驻守' }],
    realm: { treasury: 120000, granary: 300000, army: 30000, revenue: 90000, outlay: 80000, capital: '福州' },
    career: { office: '闽王', titles: ['威武军节度使'], powers: '军政民政', superior: '后唐（名义上）', nextSteps: [] },
    hints: ['先安五州：福州、建州、泉州是根本', '泉州海商供了财赋大半', '北边吴越、西边吴与南汉，都盯着闽'],
    goals: [{ term: '长远', text: '保闽五州，伺机向北取信、婺', why: '闽地偏狭，守得住才谈得上图远', status: '新' }],
    turnSummary: '开场'
  });
}
function minLedger930(p) {
  const last = String((p.match(/【玩家这回说】([^\n]*)/) || [])[1] || '');
  const d = {
    elapsedDays: /月/.test(last) ? 30 : /年/.test(last) ? 365 : 2,
    yearLabel: /年/.test(last) ? '长兴二年' : '长兴元年',
    turnSummary: last ? last.slice(0, 20) + '，照办了' : '过了两日',
    meters: [{ 项: '民心', 值: '尚可', 变: '平', 因: '境内无事' }, { 项: '威望', 值: '渐起', 变: '↑', 因: '处置得宜' }],
    groups: [{ 人群: '闽中士民', 值: 56 }, { 人群: '泉州海商', 值: 61 }],
    presentNpcs: [{ name: '王继鹏', role: '子', favor: 20, personality: '好文', goal: '继位', plan: '结好军中', knows: '父王近来多病' }],
    places: [{ name: '福州', now: '闽王宫', belong: '闽' }],
    powers: [], worldEvents: [], forces: [], household: [], orders: [], deeds: [], canon: [], localFigures: [], almanac: [], fixes: [], gmNotes: [], hints: [], goals: []
  };
  if (/募兵|征兵|扩军/.test(last)) d.armyResults = [{ force: '威武军', act: '募编', ok: true, n: 2, tpl: '牙兵', why: '闽中丁壮应募' }];
  if (/修仓|积粮|粮/.test(last)) d.ledger = [{ item: '修仓积粮', amount: -800 }];
  if (/遣使|修好|结盟|联姻/.test(last)) d.turnSummary = '遣使往来，邻国回书';
  return JSON.stringify(d);
}
function opening(p) {
  if (/930|闽王|王延钧|长乐府|长兴元年/.test(String(p || ''))) return minOpening930();
  return JSON.stringify({ setup: { name: '汪景和', gender: '男', age: 41, role: '扬州两淮盐商', identityModule: 'commoner', yearLabel: '乾隆二十二年', gregorianYear: Number(process.env.YEAR || 1757), month: 3, day: 6, place: '扬州府江都县', polity: '清', unit: '两', cash: 80000, household: [{ relation: '子', name: '汪承裕', age: 16 }] },
    world: { overview: '乾隆中期。', events: [], upcoming: [] }, meters: [{ 项: '家资', 值: '80000两' }], groups: [{ 人群: '盐商', 值: 50 }],
    estate: { assets: [{ name: '窝单', qty: '三千引', value: 30000 }], income: [{ item: '盐利', amount: 3000 }], expense: [{ item: '家用', amount: 300 }], projects: [] }, hints: ['去仪征'], goals: [{ term: '眼下', text: '查清仪征那二百引盐的去向', why: '不查清，年底运司对账要赔', status: '新' }, { term: '今年', text: '保住三千引窝单', why: '窝单是汪家的根本', status: '新' }, { term: '长远', text: '让承裕考中举人', why: '盐商之家要出个读书人才算站稳', status: '新' }], turnSummary: '开场' });
}
function lastLineAfter(p, mk) { const a = String(p || '').split(mk); if (a.length < 2) return ''; return (a[a.length - 1].split(String.fromCharCode(10)).find(x => String(x).trim()) || '').trim(); }
function minStory930(p) {
  const said = lastLineAfter(p, '【玩家这回说】') || lastLineAfter(p, '【玩家】');   /* 先取这一回的，取不到再取提示里最后一条旧话 */
  const t = said ? `你吩咐下去：「${said.slice(0, 40)}」。` : '你照常过了一日。';
  const dip = /遣使|修好|结盟|联姻|称臣/.test(said) ? '\n使者带了土物，取道温、台往杭州去；吴越那边钱镠年事已高，儿子们正暗中较劲。' : '';
  const court = /上朝|听政|钱粮|各州/.test(said) ? '\n五州的丁口、粮饷一册册摊开：福州八万口，建州五万，泉州七万，漳、汀各两三万；泉州船税是今年最大的一笔进项。' : '';
  const army = /整训|练兵|兵马|军务/.test(said) ? '\n威武军的将校到了阶下，甲叶上还带着海边的潮气；你让他们按月操练，不得扰民。' : '';
  return `长兴元年六月，福州。闽江口的海风穿过王宫的廊庑，案上摊着五州的丁口与粮饷。\n${t}${court}${dip}${army}\n北边的吴越、西边的吴与南汉，都有人在边境上探头。你把要办的事一件件吩咐下去，宫中安静下来。`;
}
function answer930(p, last) {
  if (/一局极其讲究史实的中国历史模拟游戏要开局/.test(p)) return JSON.stringify({ y: 930, m: 6, d: 1, yearLabel: '长兴元年', polity: '闽', place: '福州', placeShort: '福州', name: '王延钧', real: true, gender: '男', age: 40, role: '闽王', sentencePlace: '', sentenceRole: '闽王', native: '光州固始', whereBasis: '《新五代史·闽世家》：王延钧，王审知次子，天成元年嗣位', traces: ['《新五代史·闽世家》：王延钧，王审知次子也。'], inferred: [], adjust: [], people: ['王继鹏', '陈金凤', '王延羲'], queries: [] });
  if (p.includes('【开局】') && /账房兼史官|账房（短记账单）/.test(p)) return minOpening930();
  if (p.includes('【开局】')) return minStory930(p);
  if (/账房兼史官|账房（短记账单）/.test(p)) return minLedger930(p);
  if (p.includes('照规则写正文')) return minStory930(p);
  if (p.includes('的国势账')) return JSON.stringify({ unit: '贯', realm: { treasury: 120000, granary: 300000, army: 30000, revenue: 90000, outlay: 80000, note: '五州赋税，泉州海舶为大宗' },
    territory: [{ place: '福州', pop: 80000, troops: 6000, grain: 60000, loyalty: 60, note: '王都' }, { place: '建州', pop: 50000, troops: 5000, grain: 40000, loyalty: 55 }, { place: '泉州', pop: 70000, troops: 5000, grain: 40000, loyalty: 60 }, { place: '漳州', pop: 30000, troops: 3000, grain: 20000, loyalty: 55 }, { place: '汀州', pop: 20000, troops: 2000, grain: 15000, loyalty: 50 }],
    forces: [{ name: '威武军', leader: '王延钧', troops: 12000, grain: 8000, quality: '中', at: '福州', status: '驻守' }, { name: '泉州镇军', leader: '王延美', troops: 4000, grain: 3000, quality: '中', at: '泉州', status: '驻守' }], privy: { cash: 20000, note: '内帑' }, standing: '闽地偏狭，海舶之利为命脉' });
  if (p.includes('天下各家的兵力')) return JSON.stringify({ realms: [
    { name: '后唐', leader: '李嗣源', seat: '河南府', troops: 200000, why: '《旧五代史·唐明宗纪》', stance: '宗主（名义）', note: '中原最强，方与两川相持' },
    { name: '吴', leader: '杨溥', seat: '江都府', troops: 80000, why: '《新五代史·吴世家》', stance: '邻境，时通使', note: '徐温秉政，吴主守成' },
    { name: '吴越', leader: '钱镠', seat: '杭州', troops: 60000, why: '《十国春秋·吴越》', stance: '通使，曾结姻', note: '钱镠年老，诸子争立' },
    { name: '楚', leader: '马殷', seat: '潭州', troops: 50000, why: '《十国春秋·楚》', stance: '通使', note: '据湖南，兼有桂管' },
    { name: '南汉', leader: '刘岩', seat: '广州', troops: 50000, why: '《十国春秋·南汉》', stance: '邻境，时相侵', note: '新得交州' },
    { name: '荆南', leader: '高从诲', seat: '江陵府', troops: 15000, why: '《十国春秋·荆南》', stance: '弱小，通使', note: '三州之地，事大以求存' },
    { name: '定难军', leader: '李仁福', seat: '夏州', troops: 20000, why: '《宋史·夏国传》', stance: '不相关', note: '据夏绥银宥' },
    { name: '静海军', leader: '曲承美', seat: '交州', troops: 10000, why: '《资治通鉴》卷277', stance: '不相关', note: '交州土豪，南汉正图之' }] });
  if (p.includes('定出此时此地各衙门在任的人')) return JSON.stringify({ officials: [
    { post: '威武军节度使', place: '福州', name: '王延钧', since: '926', until: '935', src: '《新五代史·闽世家》' },
    { post: '建州刺史', place: '建州', name: '王延政', since: '930', until: '943', src: '《十国春秋·闽》' },
    { post: '泉州刺史', place: '泉州', name: '王延美', since: '930', until: '935', src: '《十国春秋·闽》' },
    { post: '漳州刺史', place: '漳州', name: '王继鹏', since: '930', until: '935', src: '推：宗室领州' }] });
  if (p.includes('列出这一年在他身边、和他有往来的人')) return JSON.stringify({ people: [
    { name: '王继鹏', tie: '子', role: '琅琊王', where: '福州', source: '《十国春秋·闽》' },
    { name: '陈金凤', tie: '妾', role: '淑妃', where: '福州', source: '《十国春秋·闽》' },
    { name: '王延羲', tie: '弟', role: '建王', where: '福州', source: '《十国春秋·闽》' },
    { name: '王延政', tie: '弟', role: '建州刺史', where: '建州', source: '《十国春秋·闽》' }] });
  if (p.includes('开「天下名录」')) return JSON.stringify({ realms: [
    { realm: '闽', people: [{ name: '王延钧', post: '闽王', since: 926, source: '《新五代史·闽世家》' }, { name: '王继鹏', post: '琅琊王', since: 930, source: '《十国春秋·闽》' }, { name: '王延政', post: '建州刺史', since: 930, source: '《十国春秋·闽》' }] },
    { realm: '吴', people: [{ name: '徐温', post: '大丞相', since: 909, source: '《新五代史·吴世家》' }, { name: '严可求', post: '右仆射', since: 920, source: '《十国春秋·严可求传》' }] }] });
  if (p.includes('国策书：照这个政权')) return JSON.stringify({ policies: [
    { id: 'p1', area: '经济', name: '通海舶', desc: '招徕泉州海商，抽解舶税', cost: 3, need: [], real: '闽国以海舶之利立国', effect: '国库增收，海商得利' },
    { id: 'p2', area: '军事', name: '整牙兵', desc: '选泉州、建州丁壮补牙兵', cost: 4, need: [], real: '五代藩镇皆以牙兵为腹心', effect: '兵额增，军饷亦增' },
    { id: 'p3', area: '内政', name: '劝农桑', desc: '福州、建州兴修陂塘', cost: 3, need: [], real: '闽中多山，陂塘为命', effect: '民心涨，田赋增' }] });
  if (p.includes('整理主角这一路仕途')) return JSON.stringify({ office: '闽王', rank: '', superior: '后唐（名义）', review: '朝贡不失', tenure: '世袭', next: [], limits: ['闽地五州，难以中原争衡'], appoint: '父死子继', entry: [], basis: '《新五代史·闽世家》' });
  if (p.includes('核实几位官员')) return JSON.stringify({ people: [] });
  if (p.includes('只管查资料')) return JSON.stringify({ results: [] });
  if (p.includes('整理出确实写在资料里')) return JSON.stringify({ almanac: [{ cat: '物价', text: '闽中米一石约四百文', src: '推' }, { cat: '风俗', text: '泉州海舶岁至，抽解为赋', src: '推' }] });
  if (p.includes('压成一段四百字以内')) return '王延钧据闽五州，北事吴越，西邻吴与南汉，泉州海舶之利为赋税大宗。';
  if (p.includes('常理审查')) return JSON.stringify({ fixes: [] });
  if (p.includes('这样的人在这个年代不可能没有')) return JSON.stringify({ add: [], single: true });
  if (p.includes('敌国之主') || p.includes('大臣和将领')) return JSON.stringify({ orders: [], memorials: [], generals: [] });
  if (p.includes('推年岁') || p.includes('年岁')) return JSON.stringify({ people: [] });
  if (p.includes('兵种')) return JSON.stringify({ units: [
    { name: '牙兵', desc: '藩镇亲军，披甲持槊', size: 500, atk: 6, def: 6, shock: 6, mob: 4 },
    { name: '弩手', desc: '闽中多山，弩手守隘', size: 400, atk: 5, def: 5, shock: 4, mob: 5 },
    { name: '水军', desc: '泉州海舶，习水战', size: 300, atk: 4, def: 4, shock: 3, mob: 7 }] });
  return '{}';
}
function answer(p, last, json) {
  if (/闽王|王延钧|长乐府|长兴元年|长兴二年|930年/.test(p)) return answer930(p, last);
  // 敌国之主、手下大臣由 DeepSeek 扮演（R-145）：敌国照战局进攻主角离他最近的城，大臣请犒军，将领固守
  if (p.includes('你扮演跟主角交战的各家之主')) { const pw = (p.match(/· ([^：\n]+)：主事的/) || [])[1] || '', city = ((p.match(/主角的城池：([^、\n]+)/) || [])[1] || '').replace(/等$/, ''); return JSON.stringify({ orders: pw ? [{ power: pw, act: city ? '进攻' : '按兵', target: city, share: 0.3, term: '', general: '', why: '趁其不备' }] : [] }); }
  if (p.includes('照这个官这个月真会落到他头上的公事')) return JSON.stringify({ duties: [{ kind: '断案', title: '审一桩争田的案子', who: '王秀才', why: '积了半年' }], bribe: { who: '', ask: '', kind: '' } });   // 臣子线（R-149）
  if (p.includes('来寻好汉入伙')) return JSON.stringify({ heroes: [{ name: '赵大刀', from: '逃兵', wu: 7, tong: 4, mou: 3, yi: 1, temper: '豪爽', wish: '有口饱饭' }] });   // 草根线（R-147）
  if (p.includes('在当地打听有没有活计')) { const tg = ((p.match(/只能从这些地方里挑：([^、；\n]+)/) || [])[1] || '').trim(); return JSON.stringify({ quests: tg ? [{ type: '送信', giver: '王乡老', target: tg, why: '家书' }] : [] }); }
  if (p.includes('说一门门当户对的亲事') || p.includes('挑一位驸马')) return JSON.stringify({ name: '张承业', family: '本地殷实人家，读书出身', why: '门当户对' });   // 女子说亲（R-153）
  if (p.includes('在宫廷里的处境')) return JSON.stringify({ favor: '中', faction: '低', suspect: '中', why: '史载其时不甚得宠' });   // 真人宗室处境（R-157）
  if (p.includes('把主角关起来的')) return JSON.stringify({ verdict: '允', reply: '看你是条汉子，钱少些也罢。', why: '贪钱' });   // 江湖：被俘当面说（R-152）
  if (p.includes('路上撞见主角一伙')) return JSON.stringify({ verdict: '不允', reply: '少废话！', why: '不信' });
  if (p.includes('听主角当面（或主角的使者）跟你说话')) return JSON.stringify({ verdict: '不允', reply: '容某再思之。', why: '未见其利' });   // 当面说（R-148）
  if (p.includes('你扮演主角手下的大臣和将领')) { const who = (p.match(/大臣：([^（；\n]+)（/) || [])[1] || ''; return JSON.stringify({ memorials: who && who !== '无' ? [{ who, act: '犒军', target: '', share: 0, why: '将士辛苦，宜加犒赏' }] : [], generals: [] }); }
  if (p.includes('替接下来一两个月备六件')) { fs.appendFileSync('hooks.log', 'x\n'); return JSON.stringify({ hooks: [{ kind: '时事', title: '盐引加课传到扬州', who: '两淮盐运司书吏程立德', what: '运司出了告示，今年每引加课三钱，商总召集各家议事。', why: '乾隆二十二年两淮盐政加课', basis: '史载', choices: ['去商总家议事', '先托人打听底细'], months: 2 }, { kind: '人物', title: '同乡来借钱', who: '歙县同乡汪伯庸', what: '同乡汪伯庸生意折本，上门来借三百两。', why: '徽商同乡相济的常情', basis: '推', choices: ['借给他', '婉拒'], months: 1 }, { kind: '家事', title: '儿子议亲', who: '汪承裕', what: '媒人上门给汪承裕说亲。', why: '到了议亲年纪', basis: '推', choices: ['见见媒人', '先缓一缓'], months: 2 }] }); }
  if (p.includes('评定主角的各项')) return JSON.stringify({ attrs: { 体魄: { v: 5, why: '推：常人' }, 灵巧: { v: 5, why: '推' }, 智识: { v: 7, why: '推：精于算计' }, 魅力: { v: 6, why: '推' }, 心志: { v: 6, why: '推' } }, skills: { 经商: { v: 55, why: '推：三代行盐' }, 理财: { v: 60, why: '推：掌家中账目' }, 交际: { v: 45, why: '推：应酬盐政' }, 文墨: { v: 30, why: '推：读过几年私塾' }, 武艺: { v: 0, why: '推：商人不习武' } }, renown: 60, traits: { 信: 1 }, basis: '三代盐商' });
  if (p.includes('整理三样') && p.includes('门客')) { fs.appendFileSync('local.log', 'x\n'); const far = /苏州/.test(p.slice(0, 300)); return JSON.stringify({ goods: [{ item: '淮盐', unit: '引', price: far ? 9 : 4, basis: '推算：乾隆中期两淮盐价' }, { item: '绸缎', unit: '匹', price: far ? 2 : 3.5, basis: '《扬州画舫录》' }, { item: '米', unit: '石', price: 1.8, basis: '推算' }], quests: [{ giver: '程立德', giverRole: '账房', title: '追讨盐栈欠银', desc: '瓜洲盐栈欠银二百两，托你去讨', reward: '酬银二十两', months: 2, skill: '交际' }], recruits: [{ name: '沈默之', skill: '文墨', lv: 50, wage: 2, note: '落第秀才' }, { name: '某甲', skill: '武艺', lv: 40, wage: 1, note: '无名' }] }); }
  if (p.includes('整理一件真实大事的细节')) { fs.appendFileSync('detail.log', 'x\n'); return JSON.stringify({ timeline: [{ when: '三月初九', what: '卢见曾在运司衙门升堂DETAILMARK' }], people: [{ name: '卢见曾', role: '两淮盐运使', did: '主持接驾' }], numbers: '盐商报效银三十万两', orders: '谕旨：南巡沿途不得扰民', talk: '街上都在议论', reach: '扬州盐商家家出钱' }); }
  // 推年岁：照要推的人一个一个给岁数、依据（假的 DeepSeek：长辈比主角大、儿女比主角小、其余照身份给个不一样的数）
  if (p.includes('替一局历史游戏推定下面这些人此刻')) { const me = +((p.match(/主角：[^，]+，(\d+)岁/) || [])[1] || 40); const L = [...p.matchAll(/^· ([^：\n]+)：([^\n]*)$/gm)]; let k = 0;
    return JSON.stringify({ people: L.map(m => { k++; const r = m[2]; const age = /母|父|伯|叔|姑|舅/.test(r) ? me + 20 + k : /子|女/.test(r) && !/妻|妾/.test(r) ? Math.max(1, me - 20 - k) : /妻|室/.test(r) ? me - 3 : 25 + (k * 7) % 30; return { name: m[1], age, about: true, why: '推：照' + (r.slice(0, 10) || '身份') + '和主角的年纪推' }; }) }); }
  // 综合审稿（史实、情理与人物、常理与连贯合一）：拿不准的那步照旧；常理审查、审读的旧日志照记
  if (p.includes('综合审稿') && p.includes('逐条判断')) return JSON.stringify({ fixes: [{ wrong: '运司那边', right: '运使衙门那边', why: '查证' }] });
  if (p.includes('综合审稿')) { fs.appendFileSync('logic.log', 'x\n'); const bad = Math.random() < 0.3; fs.appendFileSync('critic.log', (bad ? 'bad' : 'ok') + '\n'); if (chance(0.05)) return 'oops';
    const hard = p.match(/【程序查出的硬伤（必须给改法）】(\S+?)年岁写成(\d+)/), body = p.split('【正文】').pop(), maj = body.includes('卢运使一早') && !body.includes('MAJORDONE');
    return JSON.stringify({ result: maj || bad ? 'REVISE' : 'UNCERTAIN', severity: maj || bad ? 'major' : 'minor', historicalIssues: [], characterIssues: bad ? [{ quote: '卢运使一早去了天宁寺', problem: 'CRITICMARK 巧合太多', fix: '写出前因' }] : [], continuityIssues: maj ? [{ quote: '卢运使一早去了天宁寺', problem: 'MAJORDONE 测试', fix: '改写' }] : [],
      fixes: [{ wrong: '东家', right: '东翁', why: '称谓' }], doubts: [{ quote: '运司那边', query: '两淮运司 乾隆', why: '不确定' }], ledgerFixes: hard ? [{ target: 'people', name: hard[1], field: 'age', value: 60, why: '年岁不合常理' }] : [] }); }
  if (p.includes('挑剔的历史小说编辑')) { const bad = Math.random() < 0.5; fs.appendFileSync('critic.log', (bad ? 'bad' : 'ok') + '\n'); return JSON.stringify(bad ? { score: 5, problems: [{ item: 2, quote: '卢运使一早去了天宁寺', why: 'CRITICMARK 巧合太多', fix: '写出前因' }] } : { score: 9, problems: [] }); }
  // 故意在名单外多塞一个唐人李白：测程序照生卒退人、真人档案不显示古人（R-209）
  if (p.includes('立一份档案')) return JSON.stringify({ people: [{ name: '卢见曾', real: true, born: 1690, died: 1768, native: '山东德州', identity: '两淮盐运使，好文，主持红桥修禊', state: '在世', age: 68, post: '两淮盐运使', where: '扬州府', doing: '在任', ties: '与扬州盐商、文士往来', reach: '盐商可经总商引见' }, { name: '李白', real: true, born: 701, died: 762, identity: '唐代诗人', state: '已故', where: '', doing: '' }] });
  if (p.includes('还没给玩家看') && !p.includes('逐条判断') && p.includes('卢运使一早') && !p.includes('MAJORDONE')) return JSON.stringify({ major: [{ problem: '「卢运使一早去了天宁寺」：MAJORDONE 测试', fix: '改写' }], fixes: [], doubts: [] });
  if (p.includes('还没给玩家看') && p.includes('逐条判断')) return JSON.stringify({ fixes: [{ wrong: '运司那边', right: '运使衙门那边', why: '查证' }] });
  if (p.includes('还没给玩家看')) return chance(0.1) ? 'oops' : JSON.stringify({ fixes: [{ wrong: '东家', right: '东翁', why: '称谓' }], doubts: [{ quote: '运司那边', query: '两淮运司 乾隆', why: '不确定' }] });
  if (p.includes('「本地志」')) return chance(0.1) ? '{' : JSON.stringify({ admin: '扬州府治江都、甘泉二县同城', officials: [{ post: '两淮盐运使', name: '卢见曾', note: '好文', sure: true }, null], economy: '盐业', families: '江、汪诸家', places: '东关街、天宁寺', customs: '好园林', current: '南巡余波', counties: ['江都县', '甘泉县', '无此县'] });
  if (p.includes('先把玩家的设定落到真实历史里') && /930|闽王|王延钧|长乐府/.test(p)) { fs.appendFileSync('resolve.log', 'M ' + p.slice(0, 200).split(String.fromCharCode(10)).join(' '));
    return JSON.stringify({ y: 930, m: 6, d: 1, yearLabel: '长兴元年', polity: '闽', place: '福州', placeShort: '福州', name: '王延钧', real: true, gender: '男', age: 40, role: '闽王',
      native: '光州固始', whereBasis: '《新五代史·闽世家》：王审知据福州，子延钧嗣位', traces: ['《新五代史·闽世家》：延钧，审知次子，审知卒，延翰立，延钧杀之而自立'], inferred: ['年岁史书未载，照其父王审知生年与兄弟次序推约四十岁'], adjust: [],
      people: ['王继鹏', '陈金凤', '王延羲', '王延政'], queries: ['福州 长兴元年 闽王 王延钧'] }); }
  if (p.includes('先把玩家的设定落到真实历史里') && (/姓名：|人物：|知府|盐运使/.test(p.split('要求：')[0]))) { fs.appendFileSync('resolve.log', 'P ' + p.slice(0, 300).replace(/\n/g, ' ') + '\n');
    const head = p.split('要求：')[0], nm = (head.match(/姓名：([^（\n]+)/) || [])[1], wantReal = /人物：必须是史书上/.test(head), fake = /人物：虚构/.test(head);
    const base = { y: 1757, m: 3, d: 6, yearLabel: '乾隆二十二年', polity: '清', place: '江南扬州府江都县', placeShort: '扬州', gender: '男', age: 41, adjust: [], people: [], queries: [] };
    if (/史书查无此人/.test(head)) return JSON.stringify({ ...base, name: '卢见曾', real: true, role: '两淮盐运使', age: 68 });
    if (nm) return JSON.stringify({ ...base, name: nm, real: !fake && (wantReal || nm !== '汪景和'), role: '扬州盐商' });
    if (/知府/.test(head)) return JSON.stringify({ ...base, name: '假知府', real: true, role: '扬州知府' });
    return JSON.stringify({ ...base, name: '卢见曾', real: true, role: '两淮盐运使', age: 68 }); }
  // 人事树空着的要紧位子：DeepSeek 只从博查材料里认人（钱不存是材料里没有的假名字，必须被丢掉）
  if (p.includes('这些职位上在任的真人')) { const m = p.match(/(\d+)\. 户部尚书/); return JSON.stringify({ fills: m ? [{ i: +m[1], name: '蒋溥', why: '资料' }, { i: +m[1] + 1, name: '钱不存', why: '' }] : [] }); }
  // 后宅与人情：家里各房心思、贪墨、情分、生意（张不在是没列着的人，必须丢掉）
  if (p.includes('替一局历史游戏推主角家里和身边这个月的事')) return JSON.stringify({ inner: [{ who: '汪承禄', wants: '想争家里盐引的份额', visible: '近来常往账房跑，向管事打听引窝', hidden: '生母撺掇他抢在长兄前头分产', tell: 30, due: 2, ignore: '兄弟失和', effects: [{ key: '家宅和睦', delta: -8 }] }, { who: '张不在', visible: '来闹事', due: 1 }], graft: [{ who: '钱管家', how: '虚报修宅工料', amount: 50, clue: '修宅的账比上月多出一截' }], hearts: [{ who: '钱管家', toward: '主角', feel: '怨', why: '月钱减了', shows: '面上恭敬，回话拖拉' }], biz: [{ what: '盐引', delta: 200, why: '春掣盐价好' }], harmony: 62, harmonyWhy: '兄弟面和心不和' });
  // 临门的事：史书上这个月的大事落到主角头上、身边的人出手（没写出处的史事要丢掉）
  if (p.includes('替一局历史游戏推这个月落到主角头上的事')) { fs.appendFileSync('press.log', 'x\n'); return JSON.stringify({ hits: [{ event: '乾隆帝南巡将至', source: '《清高宗实录》', reach: '两淮盐政衙门发下传单', demand: '各总商摊认接驾报效银', due: 2, chance: '办得体面可得圣眷', ignore: '被盐政参办差不力', effects: [{ key: '名声', delta: -10 }], choices: [{ text: '认捐接驾报效银', effects: [{ key: '名声', delta: 6 }, { key: '现钱', delta: -100 }], risk: '家底吃紧' }, { text: '托病推辞', effects: [{ key: '好感:高恒', delta: -15 }], risk: '得罪盐政' }] }, { event: '天降祥瑞', source: '', reach: '', demand: '庆贺', due: 1 }], moves: [{ who: '高恒', stake: '要盐商多报效好讨好皇帝', visible: '笑着请你到盐政衙门吃酒', hidden: '想当席逼你多认报效银', tell: 30, due: 1, ignore: '被他记恨，窝单上卡你', effects: [{ key: '好感:高恒', delta: -20 }] }] }); }
  // 开科：照博查查到的这一科进士名录认人（假进士是材料里没有的名字，必须丢掉）
  if (p.includes('这一科殿试取中的进士')) return JSON.stringify({ jinshi: [{ name: '蔡以台', jia: '一甲', ming: '状元', jiguan: '浙江嘉善', source: '丁丑科殿试一甲第一名' }, { name: '假进士', jia: '二甲', ming: '', jiguan: '', source: '' }], zuoshi: ['刘统勋'] });
  // 探报：照史料估城下守军
  if (p.includes('照史料估此时') && p.includes('守军')) return JSON.stringify({ troops: 2000, quality: '中', general: '', terrain: '城池', why: '推：照本朝驻防' });
  if (p.includes('替一局历史游戏推演主角提出的方略')) { fs.appendFileSync('plan.log', 'x\n'); return JSON.stringify({ name: '清丈田亩', kind: '经济', situation: '盐务亏空，朝廷正要整顿', morality: '清丈合乎均平之义，士林多称善，但扰民之议难免', feasibility: '书吏人手够，三个月能丈完一县', can: '能做主', need: '', actors: [{ who: '刘统勋', stake: '主张整顿赋役，借此立威', front: '赞成', says: '此举利国，当速行', really: '真心支持', act: '真心支持', tell: 80 }, { who: '扬州士绅', stake: '隐田要被查出', front: '反对', says: '恐扰民', really: '护自家隐田', act: '真心反对', tell: 90 }, { who: '户房书吏', stake: '经手的隐田怕被翻出', front: '赞成', says: '小的一定尽力', really: '怕清出自己经手的隐田，暗中拖延', act: '阳奉阴违', tell: 20 }], feasible: 45, feasibleSeen: 65, cost: { money: 3000, grain: 0, months: 3, other: '得罪地方士绅' }, steps: [{ m: 1, what: '派员清丈', who: '户房', risk: '士绅阻挠' }, { m: 2, what: '造册', who: '书吏', risk: '' }], effects: [{ key: '民心', delta: 5, inMonths: 2, why: '赋役均平' }, { key: '国库', delta: 2000, inMonths: 3, why: '隐田入册' }], risks: ['士绅串联上告'], precedent: '明张居正万历九年清丈，田亩大增，然身后遭清算', verdict: '可行，须防士绅' }); }
  // 真人肯不肯来：王猛（已委身前秦苻坚）不肯，其余肯
  if (p.includes('照他这一年的真实遭遇和心态判断他肯不肯来')) return JSON.stringify(/史书真人王猛/.test(p) ? { ok: false, why: '王猛此时为前秦苻坚所倚重，不会改投' } : { ok: true, why: '闲居待用' });
  // 这个月手头的事
  if (p.includes('替主角理一理这个月手头的事')) { fs.appendFileSync('agenda.log', 'x\n'); return JSON.stringify({ items: [{ kind: '生计', text: '去盐运司衙门缴这一季的盐课', why: '春季开纲，盐课照例这个月缴', who: '卢见曾' }, { kind: '家事', text: '给汪承裕议亲', why: '儿子到了议亲的年纪', who: '汪承裕' }, { kind: '人情', text: '回江春的帖子，赴他的诗会', why: '江春前日送了帖子', who: '江春' }] }); }
  // 真人核查：博查搜到了照博查判；没搜到时只认测试用的几个真人（模拟 DeepSeek 举得出正史出处），其余一律查无此人
  if (p.includes('是不是史书上确有其人')) { const nm = (p.match(/判断「([^」]+)」/) || [])[1] || ''; fs.appendFileSync('pchk.log', nm + '\n'); const web = p.includes('【联网查到的】'), known = ['汪景和', '江春', '卢见曾', '高恒'].includes(nm), real = web || known; return JSON.stringify({ real, who: real ? '清乾隆时人' : '', born: null, died: null, identity: '', source: web ? '博查' : known ? '《清史稿》卷一百二十三' : '', why: web ? '博查有其人' : known ? '正史有传' : '博查、检索都查不到' }); }
  if (p.includes('先把玩家的设定落到真实历史里')) { fs.appendFileSync('resolve.log', p.slice(0, 400).replace(/\n/g, ' ') + '\n'); return chance(0.1) ? 'nope' : JSON.stringify({ y: 1757, m: 3, d: 6, yearLabel: '乾隆二十二年', polity: '清', place: '江南扬州府江都县', placeShort: '扬州', name: '汪景和', real: false, gender: '男', age: 41, role: '扬州盐商', adjust: [], people: ['卢见曾'], queries: ['扬州 盐商 乾隆二十二年'] }); }
  if (p.includes('给一局极其讲究史实的历史模拟游戏补史料')) { const mm = p.match(/要补的月份：(-?\d+)年(\d+)月/), src = (p.match(/\[1\] 查「[^」]*」：([^\n]*)/) || [])[1] || ''; const nm = (src.match(/[\u4e00-\u9fff]{3}/) || ['无名氏'])[0];
    fs.appendFileSync('sync.log', JSON.stringify({ y: mm && mm[1], m: mm && mm[2], nm }) + '\n');
    return chance(0.1) ? '{"events":[' : JSON.stringify({ events: [{ y: +mm[1], m: +mm[2], d: 7, gz: '甲子', text: nm + '有一件确凿的事' + n, where: '', who: [nm], scope: '天下', tag: '政局', from: 1 }, { y: +mm[1], m: +mm[2], d: 0, gz: '乙未X', text: '凭空编的事' + n, where: '火星', who: ['张三丰'], from: 1 }] }); }
  if (p.includes('整理一段史料')) { const m = p.match(/公元 (-?\d+) 年到 (-?\d+) 年/); const a = +m[1], b = +m[2];
    if (chance(0.1)) return '{"events":[';
    return JSON.stringify({ rulers: [{ polity: '清', name: '爱新觉罗·颙琰', title: '清仁宗', reigns: [['嘉庆', 1796]], from: 1796, to: 1820 }], events: Array.from({ length: 30 }, (_, i) => ({ y: a + (i % (b - a + 1)), m: i % 13, text: '自建史事' + i + '：某地某事', who: ['某甲'], src: R(['检索', '记忆']) })).concat([{ y: a - 50, m: 1, text: '超出范围的事' }]), figures: [{ name: '某甲', born: a - 40, died: b + 5, posts: [[a, b, '某官']] }, { name: '坏人', born: 1900, died: 1800 }] }); }
  if (p.includes('这局历史模拟游戏的推演人') && p.includes('最近几回的场面')) fs.writeFileSync('shape_prompt.txt', p);
  if (p.includes('这局历史模拟游戏的推演人') && /【玩家这回说】[^\n]*守城/.test(p)) return JSON.stringify({ steps: [{ what: '上城', who: '你', ok: '能', why: '' }], risks: [], search: [], places: ['扬州府'], battle: { fight: '是', enemy: '盐枭王二', enemyTroops: 600, enemyQuality: '弱', place: '扬州府', terrain: '城池', attacker: '敌', surprise: '无', ourForces: [], ourTroops: 1500, ourSide: '守城兵民', ourQuality: '中', basis: '探报' }, realPeople: [] });
  if (p.includes('这局历史模拟游戏的推演人') && /【玩家这回说】[^\n]*带乡勇去打/.test(p)) return JSON.stringify({ steps: [{ what: '出兵', who: '你', ok: '能', why: '' }], risks: [], search: [], places: ['仪征县'], battle: { fight: '是', enemy: '盐枭王二', enemyTroops: 300, enemyQuality: '弱', place: '仪征县', terrain: '平原', attacker: '我', surprise: '有', ourForces: ['乡勇'], basis: '探报' }, realPeople: [] });
  if (p.includes('这局历史模拟游戏的推演人')) return chance(0.1) ? 'x' : JSON.stringify({ acts: (() => { const t = (p.match(/【玩家这回说】([^\n]*)/) || [])[1] || ''; return [{ tmp: 't1', type: /调.*兵|越权/.test(t) ? '试' : /[吗？?]$/.test(t) ? '问' : '令', what: t.slice(0, 20) || '办事', who: '', ok: /调.*兵|越权/.test(t) ? '越权' : '能' }]; })(), steps: [{ what: '派人去办', who: R(names), cost: '二十两', time: '三日', ok: /越权|调.*兵|办不到|不能/.test((p.match(/【玩家这回说】([^\n]*)/) || [])[1] || '') ? '不能' : R(['能', '难']), why: '他手里有人' }], risks: ['走漏风声'], alt: '', search: ['某人 乾隆' + n, '扬州 盐商 ' + n], places: ['苏州府', '仪征'], brief: { institutions: '运司衙门、掣验所', people: '运使卢见曾', terms: '窝单、掣验', interests: '总商要保窝本', details: '仪征掣验所的秤' }, realPeople: ['卢见曾', '李白'], scene: { where: '东关街汪宅账房，午后下雨', cast: [{ name: '程立德', want: '想把事压下去，怕被牵连' }], offstage: '江家的管事去了一趟运司', beats: ['程立德支吾', '你逼问', '他说出瓜洲'], end: '程立德等你拿主意', type: '书房' } });
  if (p.includes('深明因果')) fs.writeFileSync('world_prompt.txt', p);
  if (p.includes('深明因果')) return chance(0.15) ? '{"overview":' : JSON.stringify({ overview: '大势' + n, upcoming: [{ key: '', y: 1760, m: 3, text: '新出之事' + n, status: '新出', why: '因你' }], figures: [{ name: '傅恒', alive: chance(0.1) ? false : true, post: '首席军机大臣' }], ripples: [{ cause: '你查盐栈', effect: '运司警觉' + n, when: '一月' }], outside: [{ y: 1757, m: 4, where: '苏州府', text: '苏州织造衙门催缴丝税OUTSIDEMARK' + n }, { y: 1757, m: 4, where: '江宁府', text: '两江总督尹继善巡视江宁' + n }], npcMoves: (() => { const L = [...String((p.match(/【身边的人（这次要推的要紧人物[^】]*】([^\n]*)/) || [])[1] || '').matchAll(/(?:^|；)([^（；]{2,6})（/g)].map(x => x[1]); const a = L[0] || R(names), b = L[1]; return [{ name: a, op: '结交', with: '运司书吏', did: '托人打听你的底细' + n, why: '提防', cause: '怕你抢了生意', open: false, plan: '再看看' }].concat(b ? [{ name: b, op: '迁', where: '仪征县', did: '去仪征盐栈办货' + n, cause: '盐栈催货', open: true }] : []).concat([null]); })(), factions: [{ name: '盐商公所', leader: '江春', members: '八大总商', aims: '保窝单', stance: '观望', strength: '强' }], upcoming: [{ key: '', y: 1830, m: 3, text: '新出' + n, status: '新出', why: '因你', needs: '盐价不跌' }] });
  if (p.includes('的国势账')) return JSON.stringify({ unit: '贯', realm: { treasury: 5000000, granary: 3000000, army: 800000, revenue: 60000000, outlay: 58000000, note: '财赋大半养兵' }, territory: [{ place: '开封府', pop: 260000, troops: 100000, grain: 1000000, loyalty: 60, tax: 0, ruler: '', note: '京畿' }, { place: '河间府', pop: 90000, troops: 30000, grain: 200000, loyalty: 50 }], forces: [{ name: '殿前司禁军', leader: '王宗濋', troops: 70000, grain: 500000, quality: '中', at: '开封', status: '驻守' }], privy: { cash: 300000, note: '内藏库' }, standing: '金兵南下在即' });
  if (p.includes('立主角的家底')) { fs.appendFileSync('estate.log', (p.includes('上一次的毛病') ? 'retry' : 'first') + '\n'); const poor = /流民|乞丐/.test(p.slice(0, 1400)); if (poor && !p.includes('上一次的毛病')) return JSON.stringify({ unit: '文', cash: 80000, standing: '富户', assets: [{ name: '良田', qty: '300亩', value: 900000 }], income: [], expense: [] }); return JSON.stringify(poor ? { unit: '文', cash: 37, cashNote: '贴身缝着三十几文铜钱', standing: '城外流民，无田无屋', assets: [{ name: '破棉袄', qty: '一件', value: 30, note: '补丁摞补丁' }, { name: '口粮', qty: '糠饼两个', value: 6, note: '撑两天' }], income: [{ item: '城外打短工', amount: 300, note: '有活才有' }], expense: [{ item: '口粮', amount: 450, note: '米价腾贵' }], debts: [] } : { unit: '两', cash: 80000, cashNote: '银库存银', standing: '扬州总商之一', assets: [{ name: '东关街宅院', qty: '三进', value: 12000, note: '祖宅' }, { name: '窝单', qty: '三千引', value: 60000, note: '世业' }], income: [{ item: '盐利', amount: 3000, note: '按引计' }], expense: [{ item: '家用', amount: 400, note: '' }], debts: [{ to: '运库', amount: 5000, note: '南巡垫款' }] }); }
  if (p.includes('定出此时此地各衙门在任的人')) { fs.writeFileSync('off_prompt.txt', p); return JSON.stringify({ officials: [{ post: '两淮盐运使', place: '扬州府', name: '卢见曾', since: '1753.5', until: '1757.6', src: '史料' }, { post: '扬州知府', place: '扬州府', name: '高恒', since: '1756.2', until: '1757.11', src: '推断', basis: '博查：1756年到任，1757年冬调任' }, { post: '江都知县', place: '江都县', name: '某某', src: '拟' }, { post: '甘泉知县', place: '江都县', name: '沈廷芳', since: '1757.1', src: '拟' }] }); }
  if (p.includes('精通历代职官制度')) return JSON.stringify({ era: '清', summary: '省府县', ladder: [{ tier: '地方', posts: [{ name: '知县', rank: '正七品', duty: '一县' }] }], paths: [], fixes: [], unsure: [] });
  if (p.includes('要把它写成一部书')) { fs.appendFileSync('book.log', (p.includes('浅近文言') ? 'hist' : 'novel') + '\n'); return (p.includes('浅近文言') ? '卷一　乾隆二十二年' : '第一回　钞关前问引价　运司里说盐法') + '\n' + '汪景和至钞关问引价，书吏言今岁引价腾贵。'.repeat(20); }
  if (p.includes('你是历史地理检索员')) { fs.appendFileSync('geoalias.log', 'x\n'); return JSON.stringify(/「京师」/.test(p) ? { county: '大兴县', pref: '顺天府', modern: '北京' } : { county: '', pref: '' }); }
  if (p.includes('核定公元') && p.includes('一、这一年天下有哪些政权')) { fs.appendFileSync('admin.log', 'A\n'); return JSON.stringify(p.includes('公元950年') ? { split: true, regimes: [
      { name: '后汉', ruler: '隐帝刘承祐', capital: '开封府', basis: '史载', provs: [{ name: '河南道', type: '道', seat: '开封府' }, { name: '关内道', type: '道', seat: '京兆府' }, { name: '河北道', type: '道', seat: '魏州' }] },
      { name: '南唐', ruler: '元宗李璟', capital: '江宁府', basis: '史载', provs: [{ name: '江南', type: '道', seat: '江宁府' }] },
      { name: '吴越', ruler: '忠懿王钱俶', capital: '杭州', basis: '史载', provs: [{ name: '两浙', type: '道', seat: '杭州' }] },
      { name: '后蜀', ruler: '孟昶', capital: '成都府', basis: '史载', provs: [{ name: '剑南', type: '道', seat: '成都府' }] },
      { name: '五代', provs: [] }] }
    : { split: false, regimes: [{ name: '清', ruler: '高宗弘历', capital: '顺天府', basis: '史载', provs: [{ name: '江苏', type: '省', seat: '江宁府' }, { name: '安徽', type: '省', seat: '安庆府' }, { name: '浙江', type: '省', seat: '杭州府' }, { name: '直隶', type: '省', seat: '保定府' }, { name: '陕西', type: '省', seat: '西安府' }, { name: '四川', type: '省', seat: '成都府' }] }] }); }
  if (p.includes('各辖哪些二级政区')) { fs.appendFileSync('admin.log', 'B\n'); const T = { 江苏: ['江宁府', '苏州府', '松江府', '常州府', '镇江府', '扬州府', '淮安府', '徐州府', '海州'], 安徽: ['安庆府', '庐州府', '凤阳府', '徽州府', '宁国府', '池州府', '太平府', '颍州府'], 浙江: ['杭州府', '嘉兴府', '湖州府', '宁波府', '绍兴府', '台州府', '金华府', '衢州府', '严州府', '温州府', '处州府'], 直隶: ['顺天府', '保定府', '正定府', '河间府', '天津府', '大名府', '永平府', '宣化府'], 陕西: ['西安府', '凤翔府', '汉中府', '延安府', '同州府', '商州'], 四川: ['成都府', '重庆府', '保宁府', '顺庆府', '夔州府', '叙州府', '潼川府'], 河南道: ['开封府', '河南府', '郓州', '青州', '徐州', '宋州', '许州'], 关内道: ['京兆府', '同州', '华州', '凤翔府'], 河北道: ['魏州', '镇州', '邢州', '沧州'], 江南: ['江宁府', '扬州', '洪州', '鄂州', '寿州', '庐州', '宣州', '歙州', '池州'], 两浙: ['杭州', '越州', '苏州', '湖州', '明州', '台州', '温州', '福州'], 剑南: ['成都府', '梓州', '兴元府', '秦州', '夔州', '利州'] };
    const names = [...p.matchAll(/^- [^·\n]+·([^（\n]+)（/gm)].map(x => x[1]); return JSON.stringify({ provs: names.map(n => ({ name: n, units: (T[n] || []).map(u => ({ name: u, type: /府$/.test(u) ? '府' : '州', seat: u, basis: '史载' })) })) }); }
  if (p.includes('境内的州县、交通')) { fs.appendFileSync('admin.log', 'C\n'); return JSON.stringify(p.includes('江苏境内') ? { units: [{ name: '扬州府', counties: [{ name: '江都县' }, { name: '甘泉县' }, { name: '仪征县' }, { name: '高邮州', type: '散州' }, { name: '泰州', type: '散州' }, { name: '宝应县' }] }, { name: '江宁府', counties: [{ name: '上元县' }, { name: '江宁县' }, { name: '句容县' }, { name: '六合县' }] }, { name: '镇江府', counties: [{ name: '丹徒县' }, { name: '丹阳县' }, { name: '金坛县' }] }, { name: '常州府', counties: [{ name: '武进县' }, { name: '无锡县' }, { name: '江阴县' }] }], roads: [{ name: '扬州至江宁驿道', via: ['江都县', '仪征县', '六合县', '江宁县'], basis: '史载' }], passes: [{ name: '瓜洲渡口', near: '江都县', guards: '扼江北渡江之路', basis: '史载' }], ferries: [{ name: '瓜洲渡', near: '江都县', river: '长江' }] } : { units: [], roads: [], passes: [], ferries: [] }); }
  if (p.includes('在下一回之前把史实梳理一遍')) { fs.appendFileSync('facts.log', 'x\n'); return JSON.stringify({ facts: [{ cat: '君主', text: '乾隆二十二年，高宗弘历在位，是年第二次南巡', src: '内置史料' }], ranges: [{ item: '米', unit: '两/石', low: 1.2, high: 2.2, why: '乾隆中期江南米价' }], errors: [{ where: '户部', wrong: '从一品', right: '从一品（满汉各一）', why: '会典' }] }); }
  if (p.includes('替一局历史游戏定') && p.includes('的家底')) return JSON.stringify({ stats: Object.fromEntries(Object.entries({ 国库: 2000000, 内帑: 500000, 太仓粮: 3000000, 民心: 55, 腐败: 45, 威望: 62, 通货: 50, 边患: 40, 灾情: 30, 存银: 20000, 仓粮: 30000, 治安: 60, 积案: 30, 吏治: 50 }).map(([k, v]) => [k, k === '通货' ? { v: 50, basis: '大致如此' } : { v, basis: '据《测试实录》' + k + '条' }])), classes: [{ name: '士绅', sat: 60, size: '少', want: '少纳粮' }, { name: '佃户', sat: 35, size: '多', want: '减租' }] });
  if (p.includes('拟「时政」')) return JSON.stringify({ affairs: [{ title: '江北水灾饥民', desc: '淮扬一带大水，饥民聚集', who: '漕运总督、扬州府', stakes: '民变', months: 2, area: '民生' }, { title: '两淮盐课积欠', desc: '盐商积欠课银', who: '两淮盐政', stakes: '国库短绌', months: 3, area: '经济' }] });
  if (p.includes('召见臣下商议')) { const names = [...p.matchAll(/^\d+\. (\S+?)，/gm)].map(x => x[1]); return JSON.stringify({ replies: names.map(n => ({ name: n, say: n + '奏：臣以为当先开仓赈济，再图根本。', plan: '开仓放赈，蠲免本年钱粮', hidden: '想借此邀名' })) }); }
  if (p.includes('评定人物的各项')) { fs.appendFileSync('judge.log', 'x\n'); const names = [...p.matchAll(/^· (\S+?)：(史书真人|虚构人物)/gm)].map(m => m[1]); return JSON.stringify({ people: names.map((n, i) => ({ name: n, stats: { 武艺: { v: 30 + i, why: '推：文官' }, 统兵: { v: 40, why: '推' }, 谋略: { v: 60, why: '据史：善谋' }, 理政: { v: 70, why: '据史：历任要职' }, 理财: { v: 55, why: '推' }, 文墨: { v: 65, why: '进士出身' }, 交际: { v: 50, why: '推' }, 忠诚: { v: 50, why: '推：初识' }, 操守: { v: 60, why: '推' } }, summary: n + '：老成练达，长于政务', traits: ['勤勉', '圆滑', '不存在的特质'] })) }); }
  if (p.includes('精通历代兵制')) { const ask = [...p.matchAll(/^\d+\. (\S+?)：/gm)].map(x => x[1]); const L = ask.length ? ask : ['绿营步兵', '绿营马兵', '八旗马甲']; return JSON.stringify({ types: L.map((n, i) => ({ name: n, desc: '测试兵种', size: 500, atk: 40 + i * 10, def: 50, shock: 30 + i * 10, org: 50, mob: 40 + i * 5, pay: 1.5 + i, grain: 0.5, months: 3, basis: i === 0 ? '据内置制度库·兵制' : '', judge: '测试' })) }); }
  if (p.includes('只照上面的资料和你确知的正史明文记载整理')) { const y = +((p.match(/公元(\d+)年/) || [])[1] || 1757);
    if (p.includes('整理两样：一、他的身份')) return JSON.stringify({ ident: { zi: '景和', hao: '松溪', jiguan: '徽州歙县', chushen: '歙县汪氏盐商', gongming: '监生', jue: '', career: [{ y: 1740, post: '两淮总商' }], source: '《两淮盐法志》卷四十六' }, family: [{ relation: '母', name: '吴氏', born: null, source: '《歙县志》列女传：汪某妻吴氏' }, { relation: '祖父', name: '汪廷璋', born: y - 80, died: y - 20, source: '《歙县志》' }, { relation: '兄', name: '汪景明', born: y - 45, source: '百度百科' }, { relation: '弟', name: '汪假人', born: y - 30, source: '《歙县志》' }] });
    if (p.includes('整理他的妻妾')) return JSON.stringify({ family: [{ relation: '子', name: '汪承裕', born: y - 16, died: null, source: '《两淮盐法志》汪氏条' }, { relation: '妻', name: '程婉贞', born: null, source: '推：常情' }, { relation: '四子', name: '汪承禧', born: y + 2, died: null, mother: '吴氏', source: '《汪氏族谱》' }] });
    return JSON.stringify({ family: [] }); }
  if (p.includes('列出这一年在他身边、和他有往来的人')) return JSON.stringify({ people: [{ name: '江春', tie: '同僚', role: '两淮总商', where: '扬州', source: '《扬州画舫录》' }, { name: '程晋芳', tie: '幕僚', role: '幕客', where: '扬州', source: '《清史稿·程晋芳传》' }, { name: '编造部将', tie: '部将', role: '把总', where: '扬州', source: '《清史稿》' }] });
  if (p.includes('开「天下名录」')) return JSON.stringify({ realms: [{ realm: '清', people: [{ name: '爱新觉罗·允禄', post: '庄亲王', since: 1723, note: '康熙帝第十六子', source: '《清史稿·诸王传》' }, { name: '傅恒', post: '保和殿大学士、领班军机大臣', since: 1749, source: '《清史稿·傅恒传》' }, { name: '某大臣', post: '尚书', source: '推算' }, { name: '编造大员', post: '户部尚书', source: '《清史稿》' }, { name: '尹继善', post: '两江总督', since: 1753, source: '《清史稿·尹继善传》' }] }] });   // 照史书各家一表；编造大员博查核不上、某大臣没出处，都得丢
  if (p.includes('这样的人在这个年代不可能没有')) { fs.appendFileSync('family.log', 'x\n'); return JSON.stringify({ add: [{ relation: '正室', name: '程氏婉贞', age: 25, note: '歙县程姓大族之女', basis: '推算：徽州大族多与同乡联姻' }, { relation: '妾', name: '柳氏素娥', age: 19, note: '扬州贫家女', basis: '推算：殷实人家多纳妾' }, { relation: '嫡子', name: '汪承某', age: 6, mother: '程氏婉贞', basis: '推算' }, { relation: '管家', name: '汪福', age: 50, basis: '推算：大户有管家' }], single: false }); }
  if (p.includes('常理审查')) { fs.appendFileSync('logic.log', 'x\n'); const bad = p.match(/【程序查出的硬伤（必须给改法）】(\S+?)年岁写成(\d+)/); return JSON.stringify({ fixes: bad ? [{ target: 'people', name: bad[1], field: 'age', value: 60, why: '年岁不合常理' }] : [] }); }
  if (p.includes('整理「中枢」这一路')) { fs.appendFileSync('org.log', 'A\n'); return JSON.stringify({ nodes: [{ key: '军机处', name: '军机处', parent: 'ROOT', level: '中枢', duty: '承旨办理军国大事', posts: [{ title: '军机大臣', rank: '', quota: 6, holders: ['傅恒'] }] }, { key: '户部', name: '户部', parent: 'ROOT', level: '部', duty: '掌天下钱粮', posts: [{ title: '尚书', rank: '从一品', quota: 2, holders: [] }, { title: '侍郎', rank: '正二品', quota: 4, holders: ['钱维城'] }] }, { key: '江南清吏司', name: '江南清吏司', parent: '户部', level: '司', duty: '核江南钱粮', posts: [{ title: '郎中', rank: '正五品', quota: 2, holders: ['张某'] }] }] }); }
  if (p.includes('整理「地方」这一路')) { fs.appendFileSync('org.log', 'B\n'); return JSON.stringify({ nodes: [{ key: '两江总督', name: '两江总督衙门', parent: 'ROOT', level: '省', duty: '总督江南江西', path: true, posts: [{ title: '总督', rank: '正二品', quota: 1, holders: [] }] }, { key: '江苏巡抚', name: '江苏巡抚衙门', parent: '两江总督', level: '省', path: true, posts: [{ title: '巡抚', rank: '从二品', quota: 1 }] }, { key: '扬州府', name: '扬州府署', parent: '江苏巡抚', level: '府', path: true, posts: [{ title: '知府', rank: '从四品', quota: 1 }, { title: '同知', rank: '正五品', quota: 1 }] }, { key: '江都县', name: '江都县署', parent: '扬州府', level: '县', path: true, posts: [{ title: '知县', rank: '正七品', quota: 1 }, { title: '典史', rank: '未入流', quota: 1 }] }, { key: '江都县六房', name: '江都县吏房户房等六房', parent: '江都县', level: '吏役', path: true, posts: [{ title: '经制典吏', rank: '', quota: 12 }] }, { key: '保甲', name: '江都县乡里保甲', parent: '江都县', level: '乡里', path: true, posts: [{ title: '保正', rank: '', quota: 40 }] }] }); }
  if (p.includes('整理「军事」这一路')) { fs.appendFileSync('org.log', 'C\n'); return JSON.stringify({ nodes: [{ key: '江南提督', name: '江南提督', parent: 'ROOT', level: '提标', posts: [{ title: '提督', rank: '从一品', quota: 1 }] }, { key: '扬州营', name: '扬州营', parent: '江南提督', level: '营', path: true, posts: [{ title: '游击', rank: '从三品', quota: 1 }, { title: '把总', rank: '正七品', quota: 4 }] }] }); }
  if (p.includes('国策书：照这个政权')) return JSON.stringify({ policies: [{ id: 'p1', area: '经济', name: '清查盐课', desc: '清查两淮盐商积欠', cost: 3, need: [], real: '乾隆三十三年两淮盐引案', effect: '国库增收，盐商怨' }, { id: 'p2', area: '经济', name: '改行票盐', desc: '废纲盐行票盐', cost: 6, need: ['p1'], real: '道光年间陶澍', effect: '盐价降，总商失势' }] });
  if (p.includes('整理主角这一路仕途')) { fs.appendFileSync('promo.log', 'x\n'); return JSON.stringify({ office: '知县', rank: '正七品', superior: '知府', review: '三年大计', tenure: '三年俸满', next: [{ post: '同知', rank: '正五品', how: '俸满考称职，督抚题升，吏部议准' }, { post: '知州', rank: '从五品', how: '卓异保举' }], limits: ['不得本籍为官'], appoint: '吏部铨选，给文凭，限期赴任', entry: ['科举', '捐纳'], unsure: [], basis: '清会典' }); }
  if (p.includes('核实几位官员')) { fs.appendFileSync('tenure.log', 'x\n'); return JSON.stringify({ people: /1\. 傅恒：/.test(p) ? [{ name: '傅恒', still: false, why: '调任经略', successor: '来保', basis: '测试' }] : [] }); }
  // 不用博查以后（R-253）人物、当年当地由 DeepSeek 检索补：假检索员照原来假博查的那几条资料答（江春、钱维城、王守仁、进士、户部尚书、汪景和）
  if (p.includes('只管查资料')) { const qs = [...p.matchAll(/^\d+\. (.+)$/gm)].map(m => m[1]); for (const q of qs) fs.appendFileSync('dsq.log', q + '\n');
    const know = q => { const nm = ['江春', '卢见曾', '高恒', '傅恒', '爱新觉罗·允禄'].find(n => q.includes(n)); if (nm) return [{ title: nm, snippet: nm + '，清代乾隆年间人，生于康熙末年，官至两淮。', src: '清史稿' }];
      if (/钱维城/.test(q)) return [{ title: '钱维城', snippet: '钱维城，乾隆年间官户部侍郎，工书画。', src: '清史稿' }];
      if (/王守仁/.test(q)) return [{ title: '王守仁', snippet: '王守仁（1472年—1529年），字伯安，号阳明，明代思想家、军事家，官至南京兵部尚书。', src: '明史' }];
      if (/进士|殿试|会试/.test(q)) return [{ title: '乾隆二十二年丁丑科进士', snippet: '乾隆二十二年丁丑科殿试，蔡以台一甲第一名（状元），浙江嘉善人。会试总裁刘统勋。', src: '清秘述闻' }];
      if (/户部/.test(q) && /尚书/.test(q)) return [{ title: '蒋溥', snippet: '蒋溥，乾隆年间官户部尚书，掌天下钱粮。', src: '清史稿' }];
      if (/汪景和/.test(q)) return [{ title: '汪景和', snippet: '汪景和，字景和，号松溪，徽州歙县人，清代扬州盐商，两淮总商。祖父汪廷璋。母吴氏。子汪承裕；乾隆二十四年四子汪承禧生。兄汪景明。', src: '扬州画舫录' }, { title: '扬州画舫录·汪景和条', snippet: '汪景和与江春同为两淮总商，幕中有程晋芳，常相唱和。', src: '扬州画舫录' }];
      if (/编造|假人|无名|钱不存/.test(q)) return [];   // 真 DeepSeek 举不出编出来的人：假检索员也不给
      return [{ title: q.split(' ')[0], snippet: q + '：据通行史书所载的一条事实', src: '通行史书' }]; };
    return JSON.stringify({ results: qs.map(q => ({ q, items: know(q) })) }); }
  if (p.includes('整理出确实写在资料里')) return JSON.stringify({ almanac: [{ cat: '物价', text: '米价一石一两六钱', src: '志' }] });
  if (p.includes('压成一段四百字以内')) return '较早的经过：查账、置产、结亲。';
  if (p.includes('账房兼史官') && p.includes('【开局】')) return opening(p);
  if (/账房兼史官|账房（短记账单）/.test(p)) return ledger(p);
  if (p.includes('【开局】')) { fs.writeFileSync('open_prompt.txt', p); } if (p.includes('【开局】')) return '乾隆二十二年三月初六，扬州。\n你叫汪景和，四十一岁，祖籍徽州歙县，在扬州行盐已是第三代。家里住在东关街北边的老宅，三进院子，前头是账房，后头住着老母亲和独子承裕。\n这一年的扬州还没从去年皇上南巡的热闹里缓过来。天宁寺的行宫刚拆了彩棚，瘦西湖边那几座为接驾赶修的亭子还新得发亮。盐商们为这趟南巡捐了不少银子，如今运司衙门正逐家催还垫款。\n早饭刚撤下去，账房程立德就抱着账本进来了。';
  if (p.includes('照规则写正文')) { fs.appendFileSync('dir.log', JSON.stringify({ seed: /这一回的历史主线/.test(p), ban: /不许再写的题材/.test(p), redo: p.includes('上一稿的毛病') }) + '\n'); if (!p.includes('上一稿的毛病') && !p.includes('戏外：') && Math.random() < 0.6) return PAS[pi++ % PAS.length] + '\n程立德躬身请示：「此事如何是好，还请老爷示下。」账房又来请示，问怎么办才好，盘账盘到半夜。'; }
  return story(/戏外|多少|几天/.test(last) && chance(0.7));
}
var BOCHA_N = 0;
http.createServer((req, res) => {
  let b = ''; req.on('data', c => b += c); req.on('end', async () => {
    if (process.env.SLOW && (req.url.startsWith('/w/api.php') || req.url.startsWith('/search'))) await new Promise(r => setTimeout(r, 30000));
    // 真人核查：维基按条目名取、维基数据查是不是「人」
    const REALP = { 汪景和: [1717, 1790, '清代扬州盐商（测试用真人）'], 江春: [1720, 1789, '清代扬州盐商，两淮总商'], 卢见曾: [1690, 1768, '清朝官员，两淮盐运使'], 高恒: [null, 1768, '清朝官员，两淮盐政'] };
    if (req.url.startsWith('/w/api.php') && /[?&](titles|action=wbsearchentities|action=wbgetentities|list=search)/.test(req.url)) {
      const sp = new URL('http://x' + req.url).searchParams; res.writeHead(200, { 'content-type': 'application/json' });
      fs.appendFileSync('wiki.log', decodeURIComponent(req.url) + '\n');
      if (sp.get('titles')) { const t = sp.get('titles'), r = REALP[t]; return res.end(JSON.stringify({ query: { pages: r ? { '9': { pageid: 9, title: t, fullurl: 'https://zh.wikipedia.org/wiki/' + encodeURIComponent(t), extract: `${t}，${r[2]}。生于${r[0] || '?'}年，卒于${r[1]}年。` } } : { '-1': { title: t, missing: '' } } } })); }
      if (sp.get('list') === 'search') { const q = sp.get('srsearch') || ''; return res.end(JSON.stringify({ query: { search: /安禄山/.test(q) ? [{ pageid: 64765, title: '安祿山', snippet: '安祿山，營州柳城胡也，本姓康。天寶中為范陽、平盧、河東三鎮節度使。' }] : q ? [{ pageid: 1000 + q.length, title: q.split(' ')[0] + '（条目）', snippet: q + '：维基条目正文，记这一年这一地的大事。' }] : [] } })); }   // 真维基搜什么都有几条：假的也给一条（以前测试连真维基，史事同步靠它跑完）
      if (sp.get('action') === 'wbsearchentities') { const t = sp.get('search'); return res.end(JSON.stringify({ search: REALP[t] ? [{ id: 'Q' + t.charCodeAt(0), label: t }] : [] })); }
      if (sp.get('action') === 'wbgetentities') { const E = {}; for (const id of String(sp.get('ids')).split('|')) { const t = Object.keys(REALP).find(k => 'Q' + k.charCodeAt(0) === id); if (!t) continue; const r = REALP[t], tm = y => y == null ? [] : [{ mainsnak: { datavalue: { value: { time: '+' + y + '-00-00T00:00:00Z' } } } }]; E[id] = { id, descriptions: { 'zh-cn': { value: r[2] } }, claims: { P31: [{ mainsnak: { datavalue: { value: { id: 'Q5' } } } }], P569: tm(r[0]), P570: tm(r[1]) }, sitelinks: { zhwiki: { title: t } } }; } return res.end(JSON.stringify({ entities: E })); }
    }
    if (req.url.startsWith('/w/api.php')) {
      const q = new URL('http://x' + req.url).searchParams.get('gsrsearch') || '';
      res.writeHead(200, { 'content-type': 'application/json' });
      if (chance(0.15)) return res.end(JSON.stringify({ batchcomplete: '' }));
      return res.end(JSON.stringify({ query: { pages: { '1': { title: q + '（条目）', fullurl: 'https://zh.wikipedia.org/wiki/x', extract: q + '：维基正文。'.repeat(60) } } } }));
    }
    if (req.url.startsWith('/chgis/')) { const z = require('./polyfix.js')(req.url.split('/').pop()); if (!z) { res.writeHead(404); return res.end(); } res.writeHead(200, { 'content-type': 'application/zip' }); return res.end(z); }
    if (req.url.startsWith('/tgaz/placename')) {
      const q = new URL('http://x' + req.url).searchParams, n = q.get('n') || '', ip = q.get('ipar') || '';
      const P = { 江苏: [['扬州府', 119.42, 32.39], ['江宁府', 118.78, 32.05], ['镇江府', 119.45, 32.2], ['常州府', 119.95, 31.78], ['苏州府', 120.6, 31.3]],
        扬州府: [['江都县', 119.43, 32.39], ['甘泉县', 119.40, 32.41], ['仪征县', 119.18, 32.27], ['高邮州', 119.45, 32.78], ['泰州', 119.9, 32.49], ['宝应县', 119.31, 33.24]],
        江宁府: [['上元县', 118.8, 32.06], ['江宁县', 118.77, 32.03], ['句容县', 119.16, 31.95]], 镇江府: [['丹徒县', 119.45, 32.19], ['丹阳县', 119.57, 32.0]],
        常州府: [['武进县', 119.95, 31.78], ['无锡县', 120.3, 31.57]], 苏州府: [['吴县', 120.6, 31.3], ['长洲县', 120.62, 31.32]] };
      const mk = (name, lon, lat, parent) => ({ sys_id: 'hvd_' + name, name, 'feature type': /县$/.test(name) ? '县' : /州$/.test(name) ? '州' : '府', 'parent name': parent, 'xy coordinates': lon + ', ' + lat, years: '1724 ~ 1911' });
      let out = [];
      if (ip && P[ip]) out = P[ip].map(([a, b, c]) => mk(a, b, c, ip));
      else if (n) for (const [par, xs] of Object.entries(P)) for (const [a, b, c] of xs) if (a === n || a.startsWith(n)) out.push(mk(a, b, c, par));
      res.writeHead(200, { 'content-type': 'application/json' }); return res.end(JSON.stringify({ 'count of total results': out.length, placenames: out }));
    }
    if (req.url.startsWith('/search?')) {
      if (chance(0.1)) { res.writeHead(500); return res.end('err'); }
      const q = decodeURIComponent((req.url.split('q=')[1] || '').split('&')[0]);
      res.writeHead(200, { 'content-type': 'application/json' }); return res.end(JSON.stringify({ results: [{ title: q + ' - 百度百科', url: 'https://baike.baidu.com/x', content: q + '：乾隆年间……'.repeat(8) }, { title: q + ' 小说全文阅读', url: 'http://novel/x', content: '虚构' }] }));
    }
    // 试 Key：sk-bad 开头的当成无效 Key；博查：bk-bad 开头的无效（博查无效时 HTTP 照样 200，错在 code 里）
    if (/Bearer sk-bad/.test(req.headers.authorization || '') && !req.url.startsWith('/v1/web-search')) { res.writeHead(401, { 'content-type': 'application/json' }); return res.end('{"error":{"message":"Authentication Fails"}}'); }
    // 博查：搜汪景和（测试用真人）给出他的家谱、身边人的资料（家谱、身边人只靠博查，不问维基）
    // 博查偶尔抽风（每五次有一次 503）：程序要自己重试，不能就此报错、关掉搜索
    if (req.url.startsWith('/v1/web-search') && !/Bearer bk-bad/.test(req.headers.authorization || '') && (BOCHA_N = (typeof BOCHA_N === 'number' ? BOCHA_N : 0) + 1) % 5 === 0) { res.writeHead(503, { 'content-type': 'application/json' }); return res.end('{"code":503,"message":"busy"}'); }
    if (req.url.startsWith('/v1/web-search') && !/Bearer bk-bad/.test(req.headers.authorization || '')) { { let q = ''; try { q = JSON.parse(b).query || ''; } catch (_) {} fs.appendFileSync('bocha.log', (req.headers.authorization || '') + ' ' + q + '\n');
      res.writeHead(200, { 'content-type': 'application/json' });
      { const nm = ['江春', '卢见曾', '高恒', '傅恒', '爱新觉罗·允禄'].find(n => q.includes(n)); if (nm) return res.end(JSON.stringify({ code: 200, data: { webPages: { value: [{ name: nm + ' - 百度百科', url: 'https://baike.baidu.com/item/' + nm, summary: nm + '，清代乾隆年间人，生于康熙末年，官至两淮。' }] } } })); }
      if (/钱维城/.test(q)) return res.end(JSON.stringify({ code: 200, data: { webPages: { value: [{ name: '钱维城 - 百度百科', url: 'https://baike.baidu.com/item/钱维城', summary: '钱维城，乾隆年间官户部侍郎，工书画。' }] } } }));
      if (/王守仁/.test(q)) return res.end(JSON.stringify({ code: 200, data: { webPages: { value: [{ name: '王守仁 - 百度百科', url: 'https://baike.baidu.com/item/王守仁', summary: '王守仁（1472年—1529年），字伯安，号阳明，明代思想家、军事家，官至南京兵部尚书。' }] } } }));
      if (/进士|殿试|会试/.test(q)) return res.end(JSON.stringify({ code: 200, data: { webPages: { value: [{ name: '乾隆二十二年丁丑科进士', url: 'https://baike.baidu.com/item/丁丑科', summary: '乾隆二十二年丁丑科殿试，蔡以台一甲第一名（状元），浙江嘉善人。会试总裁刘统勋。' }] } } }));
      if (/户部/.test(q) && /尚书/.test(q)) return res.end(JSON.stringify({ code: 200, data: { webPages: { value: [{ name: '蒋溥 - 百度百科', url: 'https://baike.baidu.com/item/蒋溥', summary: '蒋溥，乾隆年间官户部尚书，掌天下钱粮。' }] } } }));
      if (/汪景和/.test(q)) return res.end(JSON.stringify({ code: 200, data: { webPages: { value: [{ name: '汪景和 - 百度百科', url: 'https://baike.baidu.com/item/汪景和', summary: '汪景和，字景和，号松溪，徽州歙县人，清代扬州盐商，两淮总商。祖父汪廷璋。母吴氏。子汪承裕；乾隆二十四年四子汪承禧生。兄汪景明。' }, { name: '扬州画舫录·汪景和条', url: 'https://ctext.org/x', summary: '汪景和与江春同为两淮总商，幕中有程晋芳，常相唱和。' }] } } }));
      return res.end(JSON.stringify({ code: 200, data: { webPages: { value: [{ name: '苏轼 - 博查', url: 'https://baike.baidu.com/item/苏轼', summary: '苏轼，字子瞻，北宋文学家。'.repeat(5) }] } } })); } }
    if (req.url.startsWith('/v1/web-search')) { res.writeHead(200, { 'content-type': 'application/json' }); if (/Bearer bk-bad/.test(req.headers.authorization || '')) return res.end('{"code":401,"message":"Invalid API KEY"}'); fs.appendFileSync('bocha.log', (req.headers.authorization || '') + '\n'); return res.end(JSON.stringify({ code: 200, data: { webPages: { value: [{ name: '苏轼 - 博查', url: 'https://baike.baidu.com/item/苏轼', summary: '苏轼，字子瞻，北宋文学家。'.repeat(5) }] } } })); }
    if (req.url.includes('/models')) { res.writeHead(200, { 'content-type': 'application/json' }); return res.end(JSON.stringify({ data: [{ id: 'deepseek-v4-pro' }, { id: 'deepseek-v4-flash' }] })); }
    const body = JSON.parse(b || '{}'); const msgs = body.messages || []; if (!msgs.length) { res.writeHead(404); return res.end("{}"); }
    const p = msgs.map(m => m.content).join('\n'); n++; if (p.includes('照规则写正文')) fs.writeFileSync('last_story_prompt.txt', p);
    const kind = p.includes('综合审稿') ? 'review' : p.includes('挑剔的历史小说编辑') ? 'critic' : p.includes('还没给玩家看') ? 'verify' : p.includes('「本地志」') ? 'gaz' : p.includes('整理一段史料') ? 'histbuild' : p.includes('推演人') ? 'ruling' : /账房兼史官|账房（短记账单）/.test(p) ? 'ledger' : p.includes('深明因果') ? 'world' : p.includes('职官') ? 'inst' : p.includes('资料里') ? 'digest' : p.includes('四百字') ? 'memory' : 'story';
    if (process.env.PLEN_LOG) fs.appendFileSync(process.env.PLEN_LOG, kind + ' ' + p.length + '\n');   // 量一量每类调用的材料有多长（太长了 AI 又慢又糊涂）
    fs.appendFileSync(LOG, `${n}\t${kind}\t${p.length}\t${msgs.length}\t${(msgs[0]||{}).role}	${req.url}\t${body.temperature}\t${JSON.stringify(body.thinking||null)}\t${body.model}\n`);
    // LAT=1：照真实 DeepSeek 的慢（按十分之一缩短：写正文带思考约 9 秒，其他 3–6 秒），测一回要等多久
    if (process.env.LAT) { const ms = { story: 9000, ruling: 4000, ledger: 6000, verify: 4000, critic: 3000, world: 6000 }[kind] || 3000; const t0 = Date.now(); await new Promise(r => setTimeout(r, ms * Number(process.env.LAT))); fs.appendFileSync('timeline.log', `${t0}\t${Date.now()}\t${kind}\t${String(msgs[msgs.length - 1].content).slice(0, 36).replace(/\s/g, ' ')}\n`); }
    if (kind === 'world' || kind === 'gaz') await new Promise(r => setTimeout(r, Number(process.env.WORLD_DELAY || 0)));
    if ((body.max_tokens || 9999) < 100) { res.writeHead(200, { 'content-type': 'application/json' }); return res.end(JSON.stringify({ choices: [{ message: { content: '正常' }, finish_reason: 'stop' }] })); }
    if (chance(0.04)) { res.writeHead(R([500, 503, 429])); return res.end('{"error":{"message":"busy"}}'); }
    if (chance(0.02)) { await new Promise(r => setTimeout(r, 8000)); }
    const content = chance(0.02) ? '' : answer(p, msgs[msgs.length - 1].content, !!body.response_format);
    if (body.stream) {
      res.writeHead(200, { 'content-type': 'text/event-stream' });
      const parts = content.match(/[\s\S]{1,40}/g) || []; let i = 0;
      const t = setInterval(() => { if (i < parts.length) res.write('data: ' + JSON.stringify({ choices: [{ delta: { content: parts[i++] } }] }) + '\n\n'); else { res.write('data: ' + JSON.stringify({ choices: [{ delta: {}, finish_reason: chance(0.03) ? 'length' : 'stop' }] }) + '\n\n'); res.write('data: [DONE]\n\n'); res.end(); clearInterval(t); } }, 5);
      return;
    }
    res.writeHead(200, { 'content-type': 'application/json' }); res.end(JSON.stringify({ choices: [{ message: { content }, finish_reason: 'stop' }], usage: {} }));
  });
}).listen(Number(process.env.MOCK_PORT || 3418), () => console.log('good 3418'));
