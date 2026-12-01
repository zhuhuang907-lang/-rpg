// 朝局：一方之主看得到政治经济民生军事总览、人事树、国策书；在树上委任（写成下一步命令、花国策点），记账回报到任就落到树上；颁行国策；死人委任不了；身份低的只能看；久不来往的人照关系淡出、不删
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {}); const p = await b.newPage();
  const errs = []; p.on('pageerror', e => errs.push('page: ' + e.message)); p.on('dialog', d => d.accept());
  const bad = m => errs.push(m);
  const idle = async (ms = 300000) => { try { await p.waitForFunction(() => !BUSY && !BG && !document.querySelector('.thinking'), null, { timeout: ms, polling: 200 }); return true; } catch (_) { return false; } };
  await p.goto('http://127.0.0.1:' + (process.env.GAME_PORT || 8793) + '/'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(1500);
  await p.fill('#qText', '乾隆二十二年扬州的盐商'); await p.click('#bStart');
  if (!(await idle()) || !(await p.$('#said'))) { bad('开局没出来'); console.log('ERRS', JSON.stringify(errs)); await b.close(); process.exit(1); }
  // 身份低（盐商）：只能看
  const v0 = await p.evaluate(() => permLevel(S));
  if (v0 !== 'view') bad('盐商竟能改人事：' + v0);
  // 不同身份不同面板：盐商没有朝局、军务；知县有衙署、没有军务；武官有军务；皇帝都有
  const tabs = await p.evaluate(() => { const save = { idm: S.idm, role: S.protagonist.role, career: S.career, forces: S.forces }; const k = () => tabsFor(S).map(x => x[0]).join(','); const r = {};
    r.merchant = k(); S.career = { office: '江都县知县', rank: '正七品' }; r.local = k() + '|' + tabsFor(S).find(x => x[0] === 'court')?.[1];
    S.career = { office: '扬州营游击', rank: '从三品' }; r.mil = k(); S.career = { office: '户部主事', rank: '正六品' }; r.court = k();
    S.career = save.career; S.idm = 'emperor'; S.protagonist.role = '皇帝'; r.ruler = k(); S.idm = save.idm; S.protagonist.role = save.role; return r; });
  if (/court|army/.test(tabs.merchant)) bad('盐商也有朝局或军务：' + tabs.merchant);   /* 读书人以上才看得到朝局，商人、百姓看不到（台账 R-136，2026-11-05 玩家定） */
  if (!/court/.test(tabs.local) || !/army/.test(tabs.local) || !/衙署/.test(tabs.local)) bad('知县的面板不对：' + tabs.local);   /* 2026-11-01 起知县能招乡勇民壮，有军务页（CLAUDE.md「各种身份管得到什么」） */
  if (!/army/.test(tabs.mil)) bad('武官没有军务：' + tabs.mil);
  if (!/court/.test(tabs.court) || /army/.test(tabs.court)) bad('京官的面板不对：' + tabs.court);
  if (!/court/.test(tabs.ruler) || !/army/.test(tabs.ruler)) bad('皇帝的面板不全：' + tabs.ruler);
  if (await p.$('[data-tab="court"]')) bad('盐商的侧栏上有朝局');
  // 眼下的事：每个月理一回，合常情，摆在输入框上面，点了写进框里（CLAUDE.md「剧情」）
  { const ag = await p.evaluate(async () => { S.agenda = null; await buildAgenda(S); TAB = 'board'; render(); const g = { innerText: alertsList(S).map(x => x.k + '：' + x.t + ' ' + x.d).join('|') }; return { n: arr(S.agenda && S.agenda.items).length, ui: g.innerText };   /* R-295 眼下的事上提醒条 */ });
    if (ag.n < 3 || !/盐课/.test(ag.ui)) bad('这个月手头的事没理出来、或没摆在输入框上面：' + JSON.stringify(ag));
    /* R-295：眼下的事不再摆成点了就写进框里的选项，改在提醒条上，点开看详情 */ { const al = await p.$('.alerts .alert'); if (!al) bad('眼下的事没上提醒条'); else { await p.evaluate(() => { const t = document.querySelector('#said'); if (t) t.value = ''; }); await al.click(); await p.waitForTimeout(150); if (await p.inputValue('#said')) bad('点提醒把字写进了输入框'); } } }
  // 势力着色：做个盐商，督标、商帮这些不占地盘的不画到图上（只有一方之主、割据的才画地盘）
  { const ow = await p.evaluate(() => { const k = S.powers; S.powers = [{ name: '两江督标', leader: '尹继善', seat: '江宁府', land: '苏州府' }]; const m = mapOwners(S); S.powers = k; return [...m.keys()]; });
    if (ow.length) bad('不占地盘的势力也画了地盘：' + ow.join()); }
  // 当成一方之主
  await p.evaluate(async () => { await api('/api/quick-key', { bochaKey: 'bk-good1234' }); await refreshKey(); SEARCH_OFF = ''; SEARCH_DOWN = 0; });
  await p.evaluate(async () => { S.idm = 'emperor'; S.protagonist.role = '皇帝'; S.dossiers = { ...(S.dossiers || {}), 年羹尧: { real: true, born: 1679, died: 1726 }, 刘统勋: { real: true, born: 1698, died: 1773 }, 傅恒: { real: true, born: 1720, died: 1770 }, 来保: { real: true } }; while (ORGING) await new Promise(r => setTimeout(r, 200)); S.org = null; ECON_Q = { turn: -1, bg: 0, ds: 0 }; /* 不用博查以后（R-253）大官由 DeepSeek 检索员找；平常回合检索每回一批（R-239），这里当新的一回重排人事树 */ await buildOrg(S); });
  const o = await p.evaluate(() => ({ n: S.org && S.org.nodes.length, pols: arr(S.polBook).length, pts: S.polPts, fake: S.org && S.org.nodes.some(n => n.posts.some(x => /某/.test(x.holder))) }));
  if (!o.n || o.pols < 2) bad('人事树、国策书没整理出来：' + JSON.stringify(o));
  if (o.fake) bad('人事树里填了「某」这种编的名字');
  // 人事树真人优先：要紧位子空着的，先大量博查、DeepSeek 只从材料里认人；材料里没有的名字（钱不存）不收（CLAUDE.md「人事与职权」人事树先填真人）
  { const r = await p.evaluate(() => { const q = S.org.nodes.find(n => n.name === '户部').posts.find(x => x.title === '尚书'); return { h: q.holder, src: q.src, fake: S.org.nodes.some(n => n.posts.some(x => x.holder === '钱不存' || arr(x.others).includes('钱不存'))), mg: S.org.nodes.some(n => n.posts.some(x => x.manage !== undefined)) }; });
    if (r.h !== '蒋溥' || !/DeepSeek检索|原文库|史/.test(r.src || '')) bad('户部尚书空着时没有找真人（不用博查以后由 DeepSeek 检索、原文库补，R-253）：' + JSON.stringify(r)); if (r.fake) bad('材料里没有的名字被填进人事树'); }
  const deep = await p.evaluate(() => ({ max: Math.max(...S.org.nodes.map(n => n.depth || 0)), vac: S.org.nodes.filter(n => n.id !== 'root').some(n => n.posts.some(x => !x.holder && ((orgMajor(n, x) || x.noGrant) ? !/出缺|史载|不授|虚衔/.test(x.status || '') : x.status !== '照额'))), fz: S.org.nodes.find(n => /保甲/.test(n.name)).posts[0], fs: fictionSet(S).size }));
  if (deep.max < 4) bad('人事树没有一路通到基层：最深 ' + deep.max + ' 层');
  // 2026-11-02 大人物照真官：大位子查不到真人就空着写待查，小官照旧起名
  if (deep.vac) bad('还有空着没起名的小官位子，或空着的大位子没写出缺、照例不授');
  if (deep.fz.holder || deep.fz.status !== '照额') bad('保正这类丙等位子只写员额、不起虚构名字（2026-11-05 玩家定）：' + JSON.stringify(deep.fz));
  if (!deep.fs) bad('虚构的官员没标虚拟');
  await p.click('[data-tab="court"]'); await p.waitForTimeout(500);
  const t0 = await p.evaluate(() => document.querySelector('.side, #side, body').innerText);
  for (const w of ['政治', '经济', '民生', '军事', '人事树', '国策书', '户部', '尚书', '国策点', '线路：', '江都县署', '保正', '虚拟', '扬州营']) if (!t0.includes(w)) bad('朝局页上没有：' + w);
  // 人事树不铺得老长：只摊开中枢最上两层、你这一路、你管得到的；每个官写「管」谁；离你远的收进「其余」（CLAUDE.md「人事与职权」人事树缩短）
  { await p.evaluate(() => { S.org.nodes.push({ id: 'Z9', name: '远处某司', tier: '中枢', parent: S.org.nodes.find(n => n.name === '江南清吏司').id, depth: 3, posts: [{ title: '主事', holder: '王守成', src: '拟', quota: 1 }] }); render(); }); await p.waitForTimeout(600);
    const v = await p.evaluate(() => { const t = document.querySelector('.side, #side, body').innerText; const f = [...document.querySelectorAll('details.ofold')].map(d => d.querySelector('summary').textContent + (d.open ? '|open' : '')); return { t: /职权/.test(t) && /管：/.test(t), f, has: !!document.body.innerHTML.includes('远处某司') }; });
    if (!v.t || !v.f.some(x => /其余/.test(x) && !/open/.test(x))) bad('人事树没写职权管谁、离得远的没收起：' + JSON.stringify(v));
    await p.evaluate(() => { S.org.nodes = S.org.nodes.filter(n => n.id !== 'Z9'); }); }
  // 国策书和「落到你身上的政令」分开存：重整人事树不能把政令冲掉，政令也不能混进国策书
  { const pc = await p.evaluate(async () => { S.policies = arr(S.policies).concat([{ name: '盐引加课', since: '本年', what: '每引加银', onYou: '多出', perMonth: -3 }]); while (ORGING) await new Promise(r => setTimeout(r, 200)); await buildOrg(S); return { dec: arr(S.policies).some(x => x.name === '盐引加课'), book: arr(S.polBook).length, mixed: arr(S.polBook).some(x => x.name === '盐引加课') }; });
    if (!pc.dec || !pc.book || pc.mixed) bad('国策书和政令又混在一起了：' + JSON.stringify(pc)); }
  // 势力页：别家的兵马不算「你的兵马」
  { const fz = await p.evaluate(() => { const k = S.forces; S.forces = [{ name: '亲军', leader: S.protagonist.name, troops: '3000', at: '京师' }, { name: '准噶尔骑兵', leader: '阿睦尔撒纳', owner: '准噶尔', troops: '20000', at: '伊犁' }]; S.powers = arr(S.powers).concat([{ name: '准噶尔', leader: '阿睦尔撒纳' }]); TAB = 'power'; render(); const t = document.body.innerText; S.forces = k; S.powers = S.powers.filter(x => x.name !== '准噶尔'); TAB = 'court'; render(); return { mine: /你能调的总兵力 3,000人/.test(t), other: /别家的兵马/.test(t) }; });
    if (!fz.mine || !fz.other) bad('势力页把别家的兵马算成你的：' + JSON.stringify(fz)); }
  // 人事树先填真人：史料里这一年在任的（1757 年陕甘总督黄廷桂；杨应琚 1759 年才接，任务四照清史稿卷170、卷12 核正）换掉虚构的
  { const fr = await p.evaluate(() => { S.org.nodes.push({ id: 'T1', name: '陕甘总督衙门', tier: '地方', parent: 'root', depth: 1, posts: [{ title: '陕甘总督', holder: '王守成', src: '拟', quota: 1 }] }); orgFillReal(S); const q = S.org.nodes.find(n => n.id === 'T1').posts[0]; return { h: q.holder, src: q.src, fake: fictionSet(S).has(q.holder) }; });
    if (fr.h !== '黄廷桂' || fr.fake) bad('史料里有在任的真人，人事树上还是虚构的：' + JSON.stringify(fr)); }
  // 人选只能是开科、招贤来的人、身边的门客幕僚、已在官的人；凭空写个名字不行；开科取的下一回才到；真人照真实处境肯不肯来（王猛不会给别人当官）
  { const tl = await p.evaluate(async () => { const n = S.org.nodes.find(x => x.id === 'A2'); const r = {}; ORGMSG = ''; orgAct(S, 'appoint', { node: n, pi: 0, person: '张三丰' }); r.free = ORGMSG;
      S.examDone = []; S.talent = { y: S.clock.y, list: arr(S.talent && S.talent.list).filter(t => t.name !== '蔡以台') }; S.polPts = Math.max(S.polPts || 0, 6);
      ECON_Q = { turn: -1, bg: 0, ds: 0 };   /* 不用博查以后进士名录由 DeepSeek 检索员查（R-253），平常回合每回限批（R-239）：这里当新的一回开科 */
      const got = await recruit(S, 'exam'); ORGMSG = ''; orgAct(S, 'appoint', { node: n, pi: 0, person: got[0] }); r.wait = ORGMSG; r.got = got.length; r.fake = got.filter(x => !talentOf(S, x).real).every(x => fictionSet(S).has(x)); r.real = got.filter(x => talentOf(S, x).real); r.noFake = !got.includes('假进士'); r.cai = (talentOf(S, '蔡以台') || {}).qual || null; r.allQual = got.every(x => talentOf(S, x).qual && talentOf(S, x).qual.max != null);
      S.talent.list.push({ name: '王猛', real: true, from: '查访', where: '长安', situation: '前秦丞相', will: '不肯' }); const w = await willCheck(S, '王猛', '户部尚书'); r.wm = w; return r; });
    if (!/不在人选里/.test(tl.free)) bad('凭空写个名字也能委任：' + tl.free);
    if (tl.got < 3 || !tl.fake) bad('开科取士没来人、或来的人没标虚构：' + JSON.stringify(tl));
    if (!/还在路上/.test(tl.wait)) bad('开科取的人当回就能用：' + tl.wait);
    if (tl.wm.ok) bad('王猛竟肯来：' + JSON.stringify(tl.wm));
  // 选官之制（CLAUDE.md「人事与职权」出身资格）：开科照这一科真实的进士名录先用真人；人人有出身资格；资格不够不能授官，一方之主再点一次才是特旨破格（多花两点）；现任大员照史料现任品级可以调
    if (!tl.real.includes('蔡以台') || !tl.noFake || !tl.cai || tl.cai.ch !== '进士' || !tl.allQual) bad('开科没先用这一科真实的进士、或收了材料里没有的人、或人选没有出身资格：' + JSON.stringify(tl).slice(0, 300));
    const q = await p.evaluate(() => { const n = S.org.nodes.find(x => x.id === 'A2'), r = {};
      const t = talentList(S).find(x => !x.real && x.qual && x.qual.ch === '进士'); t.arrive = S.turn; r.qual = t.qual;
      ORGMSG = ''; SPECIAL_ASK = ''; const pts0 = S.polPts; r.l1 = orgAct(S, 'appoint', { node: n, pi: 0, person: t.name }); r.m1 = ORGMSG;
      r.l2 = orgAct(S, 'appoint', { node: n, pi: 0, person: t.name }); r.pts = pts0 - S.polPts;
      S.orgPending = arr(S.orgPending).filter(x => x.who !== t.name); n.posts[0].pending = ''; n.posts[0].status = ''; S.polPts = pts0; t.used = false;
      r.liu = qualOf(S, '刘统勋'); r.liuOk = qualCheck(S, '刘统勋', n, n.posts[0]).ok; return r; });
    if (!/资格不够/.test(q.m1) || q.l1) bad('三甲进士直接当户部尚书没被拦下：' + JSON.stringify(q).slice(0, 300));
    if (!/特旨破格任命/.test(q.l2 || '') || q.pts !== 3) bad('一方之主再点一次没成特旨破格、或没多花两点：' + JSON.stringify(q).slice(0, 300));
    if (!q.liuOk) bad('照史料现任协办大学士的刘统勋调户部尚书被拦了：' + JSON.stringify(q.liu)); }
  // 真人优先（CLAUDE.md「人事与职权」真人优先）：DeepSeek 报的名字一个都不先扔，全部拿博查核，核得上的用真人
  { const v = await p.evaluate(() => { const q = S.org.nodes.find(n => n.name === '户部').posts.find(x => x.title === '侍郎'); return { h: q.holder, src: q.src, where: S.org.nodes.flatMap(n => n.posts.filter(z => z.holder === '钱维城' || arr(z.others).includes('钱维城')).map(z => n.name + z.title + ':' + z.src)), dz: (S.dossiers || {})['钱维城'] }; });
    if (v.h !== '钱维城' || /拟|虚/.test(v.src || '')) bad('DeepSeek 报的真人没核、当场换成了虚构的：' + JSON.stringify(v)); }
  // 虚构的不许和史书人物同名：一批联网查，撞了就改名（以前一次只查三个）
  { const v = await p.evaluate(async () => { const n = S.org.nodes.find(x => x.name === '户部'); n.posts.push({ title: '笔帖式', rank: '', quota: 1, holder: '王守仁', src: '拟' }); S.clashOK = {}; await fictionClash(S); const h = n.posts[n.posts.length - 1].holder; n.posts.pop(); return h; });
    if (v === '王守仁') bad('虚构的官员和王守仁同名没改'); }
  // 时间走到了照史书调人（CLAUDE.md「人事与职权」照史书调动）：履历里这个月升户部尚书，树上就到那个位子；你自己任命的位子不动
  { const v = await p.evaluate(() => { const c = JSON.parse(JSON.stringify(S)), y = c.clock.y, m = c.clock.m; const n = c.org.nodes.find(x => x.name === '户部'), sh = n.posts.find(x => x.title === '尚书'), sl = n.posts.find(x => x.title === '侍郎');
      sl.holder = '测官甲'; sl.quota = 1; sh.holder = '旧尚书乙'; sh.quota = 1; sh.byPlayer = false; c.dossiers = c.dossiers || {}; c.dossiers['测官甲'] = { real: true, careerQ: true, career: [{ y: y - 2, post: '户部侍郎' }, { y, m, post: '户部尚书' }] }; c.carApplied = {};
      const out = histTick(c); const a = { sh: sh.holder, sl: sl.holder, out };
      const c2 = JSON.parse(JSON.stringify(S)), n2 = c2.org.nodes.find(x => x.name === '户部'), sh2 = n2.posts.find(x => x.title === '尚书'), sl2 = n2.posts.find(x => x.title === '侍郎'); sl2.holder = '测官甲'; sh2.holder = '你任的人'; sh2.quota = 1; sh2.byPlayer = true; c2.dossiers = { 测官甲: { real: true, career: [{ y, m, post: '户部尚书' }] } }; c2.carApplied = {};
      const o2 = histTick(c2); a.kept = sh2.holder; a.o2 = o2; return a; });
    if (v.sh !== '测官甲' || v.sl === '测官甲' || !v.out.some(t => /照史书/.test(t))) bad('履历里到了日子，人事树没照史书调：' + JSON.stringify(v).slice(0, 300));
    if (v.kept !== '你任的人' || !v.o2.some(t => /史事已改/.test(t))) bad('照史书调人把你任命的人挤掉了：' + JSON.stringify(v).slice(0, 300)); }
  // 科举照史书的日子自己举行：乾隆二十二年四月殿试，到了就照真实名录记进人选；恩科花三点，下一科的真人可能提前取中
  { const v = await p.evaluate(async () => { const c = JSON.parse(JSON.stringify(S)); c.clock.m = 4; c.examDone = []; c.talent = { y: c.clock.y, list: arr(c.talent && c.talent.list).filter(t => t.name !== '蔡以台') }; const due = examDue(c); await examTick(c);
      const L = c.talent.list.filter(t => t.y === c.clock.y && /科举/.test(t.from || '')); const a = { due, real: L.filter(t => t.real).map(t => t.name), fake: L.filter(t => !t.real).length, nf: L.some(t => t.name === '假进士'), news: c.examNews, done: c.examDone.includes(c.clock.y) };
      c.polPts = 5; await recruit(c, 'exam'); a.pts = c.polPts; a.en = c.talent.list.filter(t => /恩科/.test(t.from || '')).length; return a; });
    if (!v.due || !v.real.includes('蔡以台') || v.nf || !v.done || !/殿试取中/.test(v.news || '')) bad('到了殿试的日子没照史书开科、没记上真实进士：' + JSON.stringify(v).slice(0, 300));
    if (v.pts !== 2 || !v.en) bad('恩科没花三点、或没来人：' + JSON.stringify(v).slice(0, 300)); }
  // 军务真能打仗（CLAUDE.md「舆图」行军交战）：出征记成行军，照日子走，到了照守军结算一仗；不知守军的派探报再打；敌军来攻也结算
  { const v = await p.evaluate(async () => { const c = JSON.parse(JSON.stringify(S)), me = c.protagonist.name; c.battles = []; c.territory = [];
      c.forces = [{ name: '亲军', leader: me, troops: 3000, at: '江宁府', quality: '中', grain: 100000, morale: 60 }, { name: '测敌守军', owner: '测敌', leader: '敌首', at: '扬州府', troops: 1000, quality: '弱' }];
      c.powers = [{ name: '测敌', leader: '敌首', seat: '扬州府' }, { name: '测二', leader: '二首', seat: '镇江府' }];
      c.campaigns = [{ force: '亲军', mode: '攻', target: '扬州府', from: '江宁府', li: 120, turn: c.turn - 1, state: '待发' }];
      const a0 = campaignTick(c, 0), st0 = c.campaigns[0].state, a1 = campaignTick(c, 10), st1 = c.campaigns[0].state; a1.push(String(siegeAct(c, '亲军', '强攻') || '') + arr(c.campNews).join('；'));   /* 到了先围城，再强攻（R-139） */ const r = { st0, a1, st1, nb: c.battles.length, en: c.forces[1].troops };
      c.campaigns = [{ force: '亲军', mode: '攻', target: '镇江府', from: c.forces[0].at, li: 60, turn: c.turn - 1, state: '待发' }]; campaignTick(c, 0); campaignTick(c, 5); r.st2 = c.campaigns[0].state; await campScout(c); if (c.campaigns[0].state === '围城') siegeAct(c, '亲军', '强攻'); r.st3 = c.campaigns[0].state; r.nb2 = c.battles.length;
      c.forces[0].at = '江宁府'; c.forces.push({ name: '来犯军', owner: '测敌', at: '江宁府', status: '进犯', troops: 500, quality: '弱' }); const a3 = campaignTick(c, 1); r.atk = a3.some(t => /来攻/.test(t)); r.nb3 = c.battles.length; r.blk = campBlock(c); return r; });
    if (v.st0 !== '行军' || v.st1 !== '围城' || v.nb !== 1 || !v.a1.some(t => /扬州府/.test(t)) || !(v.en < 1000)) bad('出征没照日子走到、没结算一仗：' + JSON.stringify(v).slice(0, 400));
    if (v.st2 !== '待探报' || v.nb2 !== 2 || !/得手|败回|围城/.test(v.st3)) bad('不知守军没派探报、或探报回来没打：' + JSON.stringify(v).slice(0, 400));
    if (!v.atk || v.nb3 !== 3 || !/军报/.test(v.blk)) bad('敌军来攻没结算、或军报没进写戏材料：' + JSON.stringify(v).slice(0, 400)); }
  // 皇帝：全国官员名册（名录和人事树合一、可搜）；诏令发出→传递→收到→执行→回报，忠诚操守差、记恨的会拖延打折虚报抗命（CLAUDE.md「人事与职权」全国名册、诏令五步）
  { const v = await p.evaluate(() => { TAB = 'court'; render(); const t = document.body.innerText; const c = JSON.parse(JSON.stringify(S));
      c.people['忠臣甲'] = { favor: 60, stats: { 忠诚: { v: 90 }, 操守: { v: 90 }, 理政: { v: 70 } } }; c.people['奸臣乙'] = { favor: -80, stats: { 忠诚: { v: 10 }, 操守: { v: 10 }, 理政: { v: 40 } } };
      const a1 = actNew(c, { type: '令', what: '清查甲省仓粮' }), a2 = actNew(c, { type: '令', what: '清查乙省仓粮' });
      const e1 = edictNew(c, { what: '清查甲省仓粮', who: '忠臣甲', place: '苏州府', aid: a1.id }), e2 = edictNew(c, { what: '清查乙省仓粮', who: '奸臣乙', place: '苏州府', aid: a2.id });
      const mid = (e1.day0 = dayIdx(c.clock) - 1, e2.day0 = dayIdx(c.clock) - 1, edictTick(c, 0), [e1.stage, e2.stage]); e1.day0 -= 200; e2.day0 -= 200; edictTick(c, 0); edictTick(c, 0);
      return { name: /全国官员名册/.test(t), fu: /傅恒/.test(t), mid, s1: e1.stage, o1: e1.out, s2: e2.stage, o2: e2.out, a1: a1.state, a2: a2.state, blk: edictBlock(c), pr: arr(c.press).some(x => /回奏可疑/.test(x.title)) }; });
    if (!v.name || !v.fu) bad('皇帝看不到全国官员名册：' + JSON.stringify(v).slice(0, 200));
    if (v.mid[0] !== '传递' || v.s1 !== '回报' || v.o1 !== '照办' || v.a1 !== '办成') bad('诏令没走传递、回报，或忠臣没照办：' + JSON.stringify(v).slice(0, 300));
    if (v.o2 === '照办' || (v.s2 !== '抗命' && !v.pr && v.o2 !== '拖延')) bad('奸臣也照实办了、或虚报没留破绽：' + JSON.stringify(v).slice(0, 300)); }
  // 十字军之王式（CLAUDE.md「剧情」人物特质、事件抉择、臣属离心）：评人物带特质（只收单子上的）；临门的事带抉择，挑了哪条了结时照那条落账；手握兵马、怨深有野心的臣属会起兵，成了别家来攻的敌军
  { const v = await p.evaluate(async () => { const c = JSON.parse(JSON.stringify(S)); c.people['评特质丁'] = { role: '幕僚', seen: c.turn }; await judgePeople(c, ['评特质丁']); const tr = traitsOf(c, '评特质丁');
      c.press = []; delete c.pressAt; await buildPress(c); const x = c.press.find(z => z.kind === '史事' && arr(z.choices).length); const r = { tr, nch: x ? x.choices.length : 0 };
      if (x) { c.money = c.money || {}; c.money.cash = 1000; c.renown = 10; x.picked = 0; applyPress(c, { pressResults: [{ title: x.title, result: '了结', why: '认捐了' }] }); r.cash = c.money.cash; r.ren = c.renown; }
      c.forces = [{ name: '镇军', leader: '叛将丙', troops: 5000, at: '江宁府' }]; c.people['叛将丙'] = { favor: -90, traits: ['野心'], tie: '部将', role: '总兵', seen: c.turn, warned: true, warnYM: Math.floor(ymOf(c.clock)) - 2 };   /* 起兵前先有密报（CLAUDE.md 吩咐有回音、后果要合理）：这里当已密报过两个月 */ c.powers = [];
      const mine0 = myForce(c, c.forces[0]); const o = vassalTick(c, 3); r.mine0 = mine0; r.mine1 = myForce(c, c.forces[0]); r.o = o; r.pw = arr(c.powers).some(p => /叛军/.test(p.name)); r.pr = arr(c.press).some(z => /起兵反叛/.test(z.title) && arr(z.choices).length); return r; });
    if (!v.tr.includes('勤勉') || v.tr.includes('不存在的特质')) bad('评人物没带特质、或收了单子外的特质：' + JSON.stringify(v.tr));
    if (v.nch < 2 || v.cash !== 900 || v.ren !== 16) bad('临门的事没有抉择、或挑的那条了结时没落账：' + JSON.stringify(v).slice(0, 300));
    if (!v.mine0 || v.mine1 || !v.pw || !v.pr || !v.o.some(t => /起兵/.test(t))) bad('怨深有野心的臣属没起兵、或起兵后还算你的兵：' + JSON.stringify(v).slice(0, 300)); }
  // 本事真起作用（CLAUDE.md「人事与职权」本事与派系）：户部尚书理财高国库涨、操守差腐败涨；没评定本事的不算
  { const om = await p.evaluate(() => { const c = JSON.parse(JSON.stringify(S)); for (const n of c.org.nodes) for (const q of n.posts) q.attr = null; c.people = {};
      const n = c.org.nodes.find(x => x.name === '户部'), q = n.posts.find(x => x.title === '尚书'); q.holder = '钱能干'; q.sinceYm = 0;
      const run = (cai, lian) => { c.people['钱能干'] = cai == null ? {} : { stats: { 理财: { v: cai }, 操守: { v: lian } } }; c.gov = { scope: 'realm', keys: ['国库', '腐败'], stats: { 国库: 1000000, 腐败: 30 }, hist: [] }; officeMonthly(c, 1); return { gk: c.gov.stats['国库'], fb: c.gov.stats['腐败'], news: c.offNews }; };
      return { a: run(90, 20), b: run(90, 80), z: run(null) }; });
    if (!(om.a.gk > 1000000) || !(om.a.fb > om.b.fb) || om.z.gk !== 1000000) bad('官员本事没落到国势上、或没评定的也算了：' + JSON.stringify(om).slice(0, 300)); }
  // 换人有恩怨：被换下的人和他那一派记恨，进派系账（每月推演照此出手）
  { const fa = await p.evaluate(() => { const n = S.org.nodes.find(x => x.name === '户部'), q = n.posts.find(x => x.title === '侍郎'), keep = q.holder; const old = '旧侍郎甲'; q.holder = old; S.people[old] = { favor: 0, role: '户部侍郎', seen: S.turn };
      S.factions = arr(S.factions).concat([{ name: '测派', leader: '测首', members: old }]); onAppointed(S, n, q, old, '', '罢免'); const f = S.factions.find(x => x.name === '测派'), r = { fav: S.people[old].favor, log: (arr(S.facLog).slice(-1)[0] || {}).text || '', gr: f.grudge, blk: facBlock(S) };
      S.factions = S.factions.filter(x => x.name !== '测派'); q.holder = keep; delete S.people[old]; return r; });
    if (!(fa.fav <= -25) || !fa.gr || !/被换下/.test(fa.log) || !/记着怨/.test(fa.blk)) bad('换人没记恩怨、派系账：' + JSON.stringify(fa).slice(0, 300)); }
  // 死人委任不了
  const unfold = () => p.evaluate(() => document.querySelectorAll('details').forEach(d => { d.open = true; }));
  await unfold(); await p.fill('[data-oin="A2_0"]', '年羹尧'); await p.click('[data-org="appoint"][data-n="A2"][data-p="0"]'); await p.waitForTimeout(300);
  if (!/去世/.test(await p.evaluate(() => ORGMSG))) bad('委任已死的人没拦下');
  // 委任刘统勋为户部尚书：写进输入框，花一点国策点
  await unfold(); await p.fill('[data-oin="A2_0"]', '刘统勋'); await p.click('[data-org="appoint"][data-n="A2"][data-p="0"]'); await p.waitForFunction(() => !/正在看/.test(ORGMSG), null, { timeout: 60000 }).catch(() => bad('看刘统勋肯不肯来卡住了'));
  const said = await p.inputValue('#said'), pts1 = await p.evaluate(() => S.polPts);
  if (!/下令：任命刘统勋为户部尚书/.test(said)) bad('委任没写进下一步：' + said);
  if (pts1 !== o.pts - 1) bad(`国策点没扣：${o.pts} → ${pts1}`);
  // 颁行国策：有前置的先不能行
  await p.evaluate(() => { const q = S.polBook.find(x => x.id === 'p2'); orgAct(S, 'policy', { pol: q }); });
  if (!/要先推行/.test(await p.evaluate(() => ORGMSG))) bad('有前置的国策没拦下');
  await unfold(); await p.click('[data-org="policy"][data-pol="p1"]'); await p.waitForTimeout(300);
  await p.click('#bSend'); if (!(await idle())) bad('下令那一回卡住');
  const r = await p.evaluate(() => ({ h: S.org.nodes.find(n => n.id === 'A2').posts[0].holder, pol: S.polBook.find(x => x.id === 'p1').state, log: arr(S.org.log).length, pend: arr(S.orgPending).length, pts: S.polPts }));
  if (r.h !== '刘统勋') bad('记账回报到任了，人事树上没换人：' + JSON.stringify(r));
  if (r.pol !== '已行') bad('国策颁行了，国策书上没标已行：' + JSON.stringify(r));
  if (!r.log) bad('人事与施政记录是空的');
  if (r.pend) bad('结过账的待办还挂着');
  // 国策点：照上次结算到的月份，过一个月涨三点（不靠这一回假 AI 写过了几天）
  const acc = await p.evaluate(() => { const a = S.polPts; S.polYM = Math.floor(ymOf(S.clock)) - 1; applyReply(S, { reply: '日子照常过去。', mode: 'play', elapsedDays: 0 }, '歇着'); return [a, S.polPts]; });
  if (acc[1] !== Math.min(30, acc[0] + 3)) bad('过了一个月国策点没涨三点：' + JSON.stringify(acc));
  // 职权照辖区和品级：知县只管得到自己的县衙——吏役自己辟用，县丞这些朝廷命官只能详请保举；别的衙门、设官定员、国策都轮不到他
  { const sc = await p.evaluate(() => { const keep = { idm: S.idm, role: S.protagonist.role, career: S.career }; S.idm = 'official'; S.protagonist.role = '江都县知县'; S.career = { office: '江都县知县', rank: '正七品' };
      const hx = S.org.nodes.find(n => n.name === '江都县署'); hx.posts[0].holder = S.protagonist.name; const sub = S.org.nodes.find(n => n.parent === hx.id && /房|班/.test(n.name)) || hx;
      const staff = sub.posts.find(q => /吏|役|班|房|书|快|皂|壮/.test(sub.name + q.title)) || sub.posts[0], zf = hx.posts.find(q => /县丞|主簿|典史/.test(q.title)), hb = S.org.nodes.find(n => n.id === 'A2');
      const r = { lv: orgScope(S).lv, other: orgCan(S, hb, hb.posts[0], 'appoint'), staff: orgCan(S, sub, staff, 'appoint'), zf: zf ? orgCan(S, hx, zf, 'appoint') : 'none', node: orgCan(S, hx, null, 'addNode'), pol: orgCan(S, null, null, 'policy') };
      ORGMSG = ''; orgAct(S, 'appoint', { node: hb, pi: 0, person: '刘统勋' }); r.msg = ORGMSG;
      hx.posts[0].holder = ''; S.idm = keep.idm; S.protagonist.role = keep.role; S.career = keep.career; return r; });
    if (sc.lv !== 'scoped' || sc.other || sc.node || sc.pol) bad('小官管得着别的衙门、设官、国策：' + JSON.stringify(sc));
    if (sc.staff !== 'hire') bad('知县不能自己辟用吏役：' + JSON.stringify(sc));
    if (sc.zf !== 'none' && sc.zf !== 'propose') bad('知县竟能直接任命县丞：' + JSON.stringify(sc));
    if (!/不归你管/.test(sc.msg)) bad('知县委任户部尚书没拦下：' + sc.msg); }
  // 知县详请保举县丞：准不准由程序照资格、上司好感、派系定，写进待办给正文照写；记账时照定的落到树上（CLAUDE.md「人事与职权」保举准驳）
  { const pr = await p.evaluate(() => { const keep = { idm: S.idm, role: S.protagonist.role, career: S.career }; S.idm = 'official'; S.protagonist.role = '江都县知县'; S.career = { office: '江都县知县', rank: '正七品' };
      const hx = S.org.nodes.find(n => n.name === '江都县署'); hx.posts[0].holder = S.protagonist.name; const zi = hx.posts.findIndex(q => /县丞|主簿/.test(q.title)), r = { zi };
      if (zi >= 0) { const zf = hx.posts[zi]; if (!zf.rank) zf.rank = '正八品'; const t = { name: '保举测试乙', real: false, from: '科举', qual: { ch: '举人', lv: '', max: 7, txt: '举人' }, jiguan: '浙江', arrive: S.turn, kind: 'exam', y: S.clock.y }; S.talent.list.push(t);
        ORGMSG = ''; r.line = orgAct(S, 'appoint', { node: hx, pi: zi, person: t.name }); r.msg = ORGMSG; const x = arr(S.orgPending).slice(-1)[0] || {}; r.res = x.res; r.odds = x.odds; r.blk = orgPendingBlock(S);
        applyOrgResults(S, { orgResults: [] }); r.h = zf.holder; r.st = zf.status; S.talent.list = S.talent.list.filter(z => z.name !== t.name); zf.holder = ''; zf.status = ''; }
      hx.posts[0].holder = ''; S.idm = keep.idm; S.protagonist.role = keep.role; S.career = keep.career; return r; });
    if (pr.zi >= 0) { if (!/保举/.test(pr.line || '') || !pr.res || pr.odds == null || !/程序已定/.test(pr.blk)) bad('保举没由程序定准驳：' + JSON.stringify(pr).slice(0, 300));
      if (pr.res === '准' ? pr.h !== '保举测试乙' : pr.st !== '保举被驳') bad('程序定的准驳没落到人事树上：' + JSON.stringify(pr).slice(0, 300)); } }
  // 逐年核人事：查到调走、有接任真人的就换上，记进人事记录；名册里查定的真人换掉虚构的
  const rf = await p.evaluate(async () => { S.org.checkedY = null; const n = await orgRefresh(S); const jj = S.org.nodes.find(x => x.id === 'A1').posts[0]; return { n, h: jj.holder, log: arr(S.org.log).some(x => /傅恒/.test(x.text) && /来保/.test(x.text)) }; });
  if (rf.h !== '来保' || !rf.log) bad('逐年核人事没把调走的人换掉：' + JSON.stringify(rf));
  // 提前梳理：照资料定常见量级，账上离谱的物价临时拉回量级（标待核），人事树上的错当场改；朝局页看得到
  const fx = await p.evaluate(async () => { S.prices = [{ item: '米', price: 30, per: '石' }]; await buildFacts(S); return { p: S.prices[0], rank: S.org.nodes.find(n => n.id === 'A2').posts[0].rank, facts: S.factSheet && S.factSheet.facts.length, blk: factBlock(S).length, doubt: dataDoubts(S).some(x => /待核|临时改为/.test(x)) }; });
  if (!fx.facts) bad('提前梳理没做出来');
  if (fx.p.price !== 2.2 || fx.p.note !== '待核') bad('离谱的米价没临时拉回量级：' + JSON.stringify(fx.p));
  if (!/满汉/.test(fx.rank)) bad('梳理挑出的人事树错误没改：' + fx.rank);
  if (!fx.blk) bad('梳理没进写正文的材料');
  if (!fx.doubt) bad('临时改过的数没交给记账去定准');
  await p.click('[data-tab="court"]'); await p.waitForTimeout(300);
  if (/史实梳理/.test(await p.evaluate(() => document.body.innerText))) bad('查证用的史实梳理露给玩家看了（不把查证原文、内部标记露给玩家看）');
  // 久不来往的人：萍水相逢的过几回断，家人不断；不删
  const f = await p.evaluate(() => { S.people['卖饼的王二'] = { role: '小贩', tie: '路人', seen: S.turn - 5 }; S.people['周先生'] = { role: '塾师', tie: '老师', seen: S.turn - 5 }; S.people['汪承裕'] = { role: '儿子', tie: '儿子', seen: S.turn - 99 }; fadePeople(S); return { a: !!S.people['卖饼的王二'].faded, b: !!S.people['周先生'].faded, c: !!S.people['汪承裕'].faded, kept: '卖饼的王二' in S.people, live: livePeople(S).some(([k]) => k === '卖饼的王二') }; });
  if (!f.a) bad('萍水相逢的过了几回还没断');
  if (f.b) bad('老师才几回没见就断了');
  if (f.c) bad('儿子竟然断了来往');
  if (!f.kept) bad('断了来往的人被删了');
  if (f.live) bad('断了来往的人还在往材料里塞');
  await p.click('[data-tab="people"]'); await p.waitForTimeout(400);
  if (!/断了来往的旧识/.test(await p.evaluate(() => document.body.innerText))) bad('人物页没有「断了来往的旧识」');
  // 方略：提出政治策略要有推演（能不能办、谁赞成反对、代价、步骤、影响、史例），推行后按月结算落到国势（CLAUDE.md「剧情」方略）
  { const sw = await p.evaluate(() => [stratWant('推行清丈田亩，查出隐田'), stratWant('去账房看看')]); if (!sw[0] || sw[1]) bad('认不出玩家提的方略：' + JSON.stringify(sw)); }
  await p.evaluate(() => { TAB = 'board'; render(); document.querySelector('#said').value = '推行清丈田亩，查出隐田，均平赋役'; });
  // 推演在后台做，不摆给玩家看（2026-10-30 玩家：「推演应该自己在后台……出现的时候造成影响」）：没有推演按钮、正文下面没有推演卡；推演的结果照样记下、按月结算
  if (await p.evaluate(() => !!document.querySelector('#bPlan'))) bad('输入框旁还有推演按钮');
  { const d = await p.evaluate(async () => { const P = await planAnalyze(S, '推行清丈田亩，查出隐田，均平赋役'); return { P: !!P, t: JSON.stringify(P || {}) }; }); if (!d.P || !/刘统勋/.test(d.t) || !/扬州士绅/.test(d.t) || !/张居正/.test(d.t)) bad('后台推演没给出能否、赞成反对、史例：' + d.t.slice(0, 300)); }
  await p.evaluate(() => { document.querySelector('#said').value = '推行清丈田亩，查出隐田，均平赋役'; });
  await p.click('#bSend'); if (!(await idle())) bad('推行方略那一回卡住');
  { const t = await p.evaluate(() => ({ live: arr(S.plans).filter(x => x.state === '推行').length, ui: document.querySelectorAll('.plan').length, odds: /把握约|方略推演/.test(document.body.innerText) }));
    if (!t.live) bad('提了方略，没在后台记下推行：' + JSON.stringify(t)); if (t.ui || t.odds) bad('推演卡、把握几成还摆给玩家看：' + JSON.stringify(t)); }
  // 推演照局势、利害、当代道德、可行性；各人嘴上说的不一定是心里想的：心腹看得穿，城府深的看不透（看个人等级）；推行时阳奉阴违的人办的那一步更难成（CLAUDE.md「剧情」方略要有推演）
  // 推演的内容照旧推全（局势、时论、可行、各人当面说的和心里的），存在后台给结算和写正文用，只是不摆给玩家
  { const d = await p.evaluate(() => ({ t: JSON.stringify(arr(S.plans).filter(x => x.state === '推行').slice(-1)[0] || {}), ui: document.body.innerText }));
    for (const w of ['户房书吏', '小的一定尽力', '真心支持']) if (!d.t.includes(w)) bad('后台推演没推出：' + w + ' ' + d.t.slice(0, 300));
    if (/暗中拖延|小的一定尽力/.test(d.ui)) bad('推演里各人的说辞、心里话摆给玩家看了'); }
  { const f = await p.evaluate(() => { const s = JSON.parse(JSON.stringify(S)); s.gov = null; const R = Math.random; Math.random = () => 0.1; const mk = bad => ({ id: 'y', name: '测二', state: '推行', month: 0, feasible: 20, actors: bad ? [{ who: '户房书吏', act: '阳奉阴违' }] : [], steps: [{ m: 1, what: '清丈', who: '户房书吏' }], effects: [], cost: { months: 1 }, log: [], done: [], applied: [] }); s.plans = [mk(false)]; planMonthly(s, 1); const a = s.plans[0].done[0].ok; s.plans = [mk(true)]; planMonthly(s, 1); const b = s.plans[0].done[0].ok; Math.random = R; return { a, b, nf: planAdopt(s, { can: '能做主', feasible: null, cost: {} }) }; });
    if (!f.a || f.b || f.nf) bad('阳奉阴违的人办的那一步没有更难、或没推出把握也推行了：' + JSON.stringify(f)); }
  // 临门的事：史书上这个月真发生的大事要实打实落到主角头上、身边的人照利害出手；正文必须写到；到期不应对照后果记账（CLAUDE.md「剧情」史事要临门、功能要有后果）
  { const r = await p.evaluate(async () => { S.press = []; delete S.pressAt; S.people = S.people || {}; S.people['高恒'] = { role: '两淮盐政', favor: 0, seen: S.turn }; const add = await buildPress(S); render(); await new Promise(r => setTimeout(r, 300));
      const bar = alertsList(S).map(x => x.k + '：' + x.t + ' ' + x.d).join('|'), blk = pressBlock(S), tip = [...document.querySelectorAll('.alerts .alert')].map(b => b.title + b.innerText).join('|');
      const hg = S.press.find(x => x.who === '高恒'), sb = S.press.find(x => x.kind === '史事'); const ym = Math.floor(ymOf(S.clock));
      const r1 = applyPress(S, { pressResults: [{ title: sb.title, result: '了结', why: '认了报效' }] }); hg.due = ym - 1; const r2 = applyPress(S, {});
      return { n: add.length, fake: S.press.some(x => /祥瑞/.test(x.title)), bar, blk, tip, st: [sb.state, hg.state], fav: S.people['高恒'].favor, r1, r2, ruling: rulingInput(S, '去盐政衙门').includes('临门的事') }; });
    if (r.n !== 2 || r.fake) bad('临门的事没推出来、或没出处的史事也收了：' + JSON.stringify(r).slice(0, 300));
    if (!/南巡/.test(r.bar) || !/高恒/.test(r.bar) || !/限/.test(r.bar)) bad('输入框上没摆临门的事：' + r.bar);
    if (!/必须正面写到/.test(r.blk) || !r.ruling) bad('临门的事没交给推演和写正文：' + r.blk.slice(0, 200));
    if (/逼你多认/.test(r.tip)) bad('城府深的人背后打算直接给玩家看了');
    if (r.st[0] !== '了结' || r.st[1] !== '误期' || r.fav !== -20) bad('临门的事了结、误期没照后果记账：' + JSON.stringify(r).slice(0, 300)); }
  // 后宅、贪墨、情分、生意每月推一回，落到家宅和睦、好感、现钱上；颁行的国策交给方略推演按月结算；没有辖区的人方略也能落到名声上（CLAUDE.md「剧情」细处都要合理模拟）
  { const r = await p.evaluate(async () => { const pn = S.protagonist.name; S.household = arr(S.household).concat([{ relation: '次子', name: '汪承禄', age: 15 }]); S.people['钱管家'] = { role: '管家', favor: 0, seen: S.turn }; S.money = S.money || {}; S.money.cash = 1000; S.press = []; delete S.homeAt;
      await buildHome(S); const c1 = S.money.cash, ks = S.press.map(x => x.kind + ':' + x.who), fav = S.people['钱管家'].favor, hm = S.home && S.home.harmony; render(); await new Promise(r => setTimeout(r, 300)); const bar = alertsList(S).map(x => x.k + '：' + x.t + ' ' + x.d).join('|');
      const g = S.press.find(x => x.kind === '破绽'); applyPress(S, { pressResults: [{ title: g.title, result: '了结', why: '查出来了' }] }); const c2 = S.money.cash;
      const t = JSON.parse(JSON.stringify(S)); t.gov = null; t.renown = 10; t.plans = [{ id: 'q', name: '刊刻家集', state: '推行', month: 0, feasible: 100, steps: [], effects: [{ key: '名声', delta: 6, inMonths: 1, why: '文名' }], cost: { months: 1 }, log: [], done: [], applied: [] }]; planMonthly(t, 1);
      const o = JSON.parse(JSON.stringify(S)); o.polBook = [{ id: 'p9', name: '清理积欠', desc: '', need: [], state: '' }]; o.org = o.org || { nodes: [], log: [] }; o.polQueue = []; try { applyOrgResults(o, { orgResults: [], policyResults: [{ name: '清理积欠', result: '颁行' }] }); } catch (e) { return { err: String(e) }; }
      return { c1, c2, ks, fav, hm, bar, ren: t.renown, q: o.polQueue, blk: homeBlock(S) }; });
    if (r.err) bad('颁行国策出错：' + r.err);
    if (r.c1 !== 1150 || r.c2 !== 1175) bad('贪墨、生意、追回没落到现钱上：' + JSON.stringify(r).slice(0, 300));
    if (!r.ks.includes('家事:汪承禄') || !r.ks.includes('破绽:钱管家') || r.ks.some(k => /张不在/.test(k))) bad('后宅的事、账上破绽没记上或收了没列着的人：' + JSON.stringify(r.ks));
    if (r.fav !== -5 || r.hm !== 62 || !/家宅和睦/.test(r.blk)) bad('情分、家宅和睦没落账：' + JSON.stringify(r).slice(0, 300));
    if (!/破绽/.test(r.bar) || /虚报/.test(r.bar)) bad('账上破绽没摆出来、或真相直接露给玩家：' + r.bar);
    if (r.ren !== 16) bad('没有辖区的人推的事没落到名声上：' + r.ren);
    if (!(r.q || []).includes('p9')) bad('颁行的国策没交给方略推演结算：' + JSON.stringify(r.q)); }
  // 别家的兵数看身份：一方之主照数，小官只知约数，百姓只有风闻（CLAUDE.md「人物」可以有看不到的数据）
  { const z = await p.evaluate(() => { const c = JSON.parse(JSON.stringify(S)); c.idm = ''; c.protagonist.role = '书生'; c.career = {}; c.territory = []; c.forces = []; return [fuzzN(S, 12345, '人'), fuzzN(c, 12345, '人')]; });
    if (/约/.test(z[0]) || !/风闻约/.test(z[1])) bad('别家兵数没照身份分实数、风闻：' + JSON.stringify(z)); }
  { const m = await p.evaluate(() => { const R0 = Math.random; Math.random = () => 0.5; const s = JSON.parse(JSON.stringify(S)); s.gov = { scope: 'local', stats: { 民心: 50, 存银: 1000 } }; s.plans = [{ id: 'x', name: '测', state: '推行', month: 0, feasible: 100, steps: [{ m: 1, what: '派员', who: '' }], effects: [{ key: '民心', delta: 5, inMonths: 2, why: '均平' }], cost: { months: 2 }, log: [], done: [], applied: [] }]; const out = planMonthly(s, 2); Math.random = R0; return { mx: s.gov.stats['民心'], st: s.plans[0].state, out, blk: planBlock(s) }; });
    if (m.mx !== 55 || m.st !== '成' || !m.out.length || !/方略/.test(m.blk)) bad('方略按月结算没落到国势上：' + JSON.stringify(m).slice(0, 300)); }
  console.log('COURT', JSON.stringify({ o, r, f }));
  console.log('ERRS', JSON.stringify(errs));
  await b.close(); process.exit(errs.length ? 1 : 0);
})();
