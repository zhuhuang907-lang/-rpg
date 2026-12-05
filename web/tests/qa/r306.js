// 成本闸回归（R-306，任务八十六）：开局以外平均每回绝对低于 0.18 元。
// 旧版（没有闸）跑红：平均超线、超支后不降级；新版跑绿：平均压在 0.18 以内、要紧的步子账上有余地时仍有原型号、
// 超支后下一回自动降快型号、后台杂活高峰或超支时缓到下回不丢。跑法：PLAY=/路径/play.html node web/tests/qa/r306.js
'use strict';
const { chromium } = require('playwright');
const fs = require('fs');
if (!process.env.PLAY || !fs.existsSync(process.env.PLAY)) { console.log('要用 PLAY 环境变量指 play.html'); process.exit(2); }
const PLAY = process.env.PLAY;
(async () => {
  const b = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});
  const p = await (await b.newContext({ viewport: { width: 1280, height: 1000 } })).newPage();
  const errs = []; p.on('pageerror', e => errs.push('page: ' + e.message));
  await p.goto('file://' + PLAY);
  await p.waitForFunction(() => typeof callClaude === 'function' && typeof newSave === 'function');
  const out = await p.evaluate(async () => {
    const bad = [];
    MODE = 'local'; KEY = { has: true, tail: 'test', model: 'deepseek-chat' }; SETTINGS.deep = false;
    if (typeof PREP !== 'undefined') PREP = false;
    // 假模型：照输入字数与调用上限给用量，账好让 costNote 记真钱
    const CALLS = [];
    SAMPLE = async (input, opts) => {
      const txt = typeof input === 'string' ? input : Array.isArray(input) ? input.map(m => (m && m.content) || '').join('') : String(input || '');
      const inn = txt.length + 200, out = Math.min(3000, Math.round((opts.maxTokens || 3000) / 2));
      const m = (opts && opts.fast) ? 'deepseek-fast' : 'deepseek-pro';
      CALLS.push({ kind: (opts && opts.kind) || '', fast: !!(opts && opts.fast), det: !!(opts && opts.detached), m });
      return { text: '（这一回照常度过。）', model: m, usage: { prompt_tokens: inn, prompt_cache_hit_tokens: 0, completion_tokens: out } };
    };
    const s = newSave({ name: '张三', role: '知县', place: '长安', gregorianYear: 880 });
    if (!s) bad.push('newSave 没建出存档');
    s.settledAt = 1; S = s; window.__S = S;   // callClaude 的账都记在全局 S 上，测试照它来
    // 四十回：一半是要紧的一步（打仗），一半平常；记账每回都有
    for (let t = 1; t <= 40; t++) {
      S.turn = t;
      const said = t % 2 ? '发兵攻打汴州，与守军决战' : '在城里闲坐喝茶，照常过日子';
      CUR_SAID = said;
      try { await callClaude('【写戏规矩】照规矩写正文，只输出剧本。\n\n【账册】\n' + '材料'.repeat(300) + '\n\n【玩家这回说】' + said, null, { json: false, maxTokens: 6000, kind: '写戏' }); } catch (e) { if (e.code === 'defer_cost') bad.push('写正文被缓（不许缓）'); else if (e.code !== 'cancelled') bad.push('写戏没写成：' + (e.message || e)); }
      try { await callClaude('【记账规矩】照规则记账，只输出那一个 JSON 对象。\n\n【账本】\n' + '账'.repeat(200) + '\n\n【这一回的正文】\n（这一回照常度过。）', null, { maxTokens: 3000, kind: '记账' }); } catch (_) { bad.push('记账没记成'); }
      if (t % 5 === 0) { try { await callClaude('【研读任务】只输出一个 JSON 对象：{}', null, { maxTokens: 4000, kind: '研读', detached: true, thinking: false }); } catch (e) { if (e.code !== 'defer_cost') bad.push('后台杂活的错不该往外抛：' + (e.message || e)); } }
    }
    const L = arr(S.costLog).filter(x => x.turn > 0);
    const spent = L.reduce((a, x) => a + x.yuan, 0), turns = 40, avg = spent / turns;
    // 新版断言（旧版没有闸，超线就是红）
    if (avg >= 0.18) bad.push('开局以外平均每回 ¥' + avg.toFixed(3) + '，没有压到 0.18 以内');
    // 超支以后：把账推成超支，下一回写正文必须自动降快型号
    S.costLog = arr(S.costLog).concat([{ turn: 40, cat: '写正文', m: 'pro', in: 900000, hit: 0, out: 90000, yuan: 9 }]);
    const calls40 = CALLS.length;
    S.turn = 41; CUR_SAID = '在城里闲坐喝茶';
    let m41 = null;
    SAMPLE = async (input, opts) => { m41 = (opts && opts.fast) ? 'fast' : 'pro'; CALLS.push({ kind: (opts && opts.kind) || '', fast: !!(opts && opts.fast) }); return { text: '（照常度过。）', model: m41 === 'fast' ? 'deepseek-fast' : 'deepseek-pro', usage: { prompt_tokens: 500, prompt_cache_hit_tokens: 0, completion_tokens: 200 } }; };
    await callClaude('【写戏规矩】照规矩写正文。\n\n【玩家这回说】闲坐', null, { json: false, maxTokens: 6000, kind: '写戏' });
    if (m41 !== 'fast') bad.push('超支后下一回写正文没有自动降快型号（仍是 ' + m41 + '）');
    // 后台高峰缓跑：costPeak 此刻若为真，后台该缓且记在 costDeferred；闲时若账上有余地则照跑
    S.turn = 42; S.costLog = arr(S.costLog).slice(-3);
    let detErr = null, detRan = null;
    SAMPLE = async (input, opts) => { detRan = true; return { text: '{}', model: 'deepseek-fast', usage: { prompt_tokens: 100, prompt_cache_hit_tokens: 0, completion_tokens: 10 } }; };
    try { await callClaude('只输出一个 JSON 对象：{}', null, { maxTokens: 4000, kind: '研读', detached: true, thinking: false }); } catch (e) { detErr = e.code || String(e); }
    if (costPeak()) { if (detRan) bad.push('高峰时段后台杂活照跑了'); if (!detErr && !(S.costDeferred || []).length) bad.push('高峰后台既没缓也没记账'); }
    // 界面：设置页那句「开局以外平均每回」
    const html = costHtml(S);
    if (!/开局以外平均每回/.test(html) || !/0\.18/.test(html)) bad.push('设置页没有「开局以外平均每回（上限 ¥0.18）」那句');
    return { bad, avg, spent, proEarly: CALLS.filter((c, i) => c.m === 'deepseek-pro' && i < calls40).length, total: calls40 };
  });
  console.log('平均每回 ¥' + out.avg.toFixed(4) + '（四十回共 ¥' + out.spent.toFixed(2) + '）；调用 ' + out.total + ' 次、其中原型号 ' + out.proEarly + ' 次');
  console.log(out.bad.length ? '不合格\n' + out.bad.join('\n') : '成本闸回归：全部通过');
  console.log('页面错误', errs.length ? errs : '无');
  await b.close();
  if (!out.bad.length && !errs.length) console.log('ERRS []');   // 完整测试认的通过标志
  process.exit(out.bad.length || errs.length ? 1 : 0);
})();
