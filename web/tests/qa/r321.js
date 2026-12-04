// R-310 史朝清实玩查出的正文毛病（2026-12-04）：① 审稿把批注「（保留，指燕军大胜）」当改法换进正文；② 审稿改玩家自己的原话；
// ③ 叠字「康康孝忠」「帐下帐下」；④ 主角自立为帝，年号用了史书上对头史朝义的「显圣」；⑤ 即位后人人还叫他「留守」
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {}); const p = await b.newPage();
  const errs = []; p.on('pageerror', e => errs.push('page: ' + e.message));
  await p.goto('file://' + path.resolve(process.env.PLAY || path.join(__dirname, '../../play.html'))); await p.waitForFunction(() => typeof applyReply === 'function');
  const r = await p.evaluate(() => {
    const bad = [];
    const mk = (role, idm) => { S = newSave({ name: '史朝清', gender: '男', age: 20, role, real: true, gregorianYear: 761, month: 3, day: 28, place: '河北道幽州范阳县', polity: '大燕' }); S.idm = idm; ID_MEMO = null; return S; };
    const s = mk('大燕皇帝史思明少子，范阳留守', 'warlord');
    s.people['康孝忠'] = { role: '燕将' }; s.people['骆悦'] = { role: '怀王亲将' };
    // ① ② 审稿的改法
    const said = '回长史：邙山大胜，范阳加紧备粮秣丁壮支应前线。';
    const txt = '你转过来道：邙山大胜，范阳加紧备粮秣丁壮支应前线。李怀仁应了。';
    let f = applyFixes(txt, [{ wrong: '邙山大胜', right: '（保留，指燕军大胜）', why: '玩家原话' }], said);
    if (/保留|指燕军/.test(f.text)) bad.push('审稿批注露进正文：' + f.text);
    f = applyFixes(txt, [{ wrong: '邙山大胜', right: '邙山燕军大胜', why: '易生歧义' }], said);
    if (!f.text.includes('邙山大胜，范阳')) bad.push('审稿改了玩家自己的原话：' + f.text);
    f = applyFixes('李怀仁应了。张三来了。', [{ wrong: '张三来了', right: '张守忠来了', why: '' }], said);
    if (!f.text.includes('张守忠来了')) bad.push('正常的改法不照改了');
    // ③ 叠字
    const t3 = typeof stutterFix === 'function' ? stutterFix(s, '他舅父在康康孝忠府上做门客。带队的是他帐下帐下亲将骆悦。') : '';
    if (/康康孝忠|帐下帐下/.test(t3) || !t3) bad.push('叠字没收：' + t3);
    // ④ 自立为帝的年号
    { const s2 = mk('大燕皇帝（范阳），据幽州自立', 'emperor'); const e1 = newEraName(s2); if (e1 === '显圣') bad.push('新年号照搬了史朝义的「显圣」'); S = s; }
    const d = { elapsedDays: 1, ledger: [], identity: { role: '大燕皇帝（范阳），据幽州自立', identityModule: 'emperor', changed: '是', why: '灵前即位' }, reply: '你直起身，扬声：「我今日在先帝灵前即位，改元，改元显圣。」' };
    applyReply(s, d, '在灵前即皇帝位，改元');
    if (!s.eraName || s.eraName === '显圣') bad.push('自立为帝后年号是「' + s.eraName + '」');
    const last = arr(s.chat).filter(c => c.role === 'gm').pop() || {};
    if (/改元显圣/.test(last.text || '')) bad.push('正文里还写着「改元显圣」');
    if (/显圣/.test(s.clock.yearLabel || '')) bad.push('年份抬头成了 ' + s.clock.yearLabel);
    // ⑤ 称呼
    const ab = addrBlock(s);
    if (!/范阳留守/.test(ab) || !/不再用/.test(ab)) bad.push('即位后称谓没交代旧称呼不再用：' + ab.slice(0, 200));
    return bad;
  });
  console.log('ERRS', JSON.stringify(errs.concat(r))); await b.close(); process.exit(errs.length || r.length ? 1 : 0);
})();
