// 任务八十一验收（R-305 九条，2026-12-06 核：九条上游 R-308 均已修，本测逐条点验）
// 用法：PLAY=…/play.html SRCPAGE=…/game.src.html node r305-八十一.js
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const bad = [];
  // 第一路：把源码文件当页面打开，拿整页文本做断言（不读文件系统）
  const b = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});
  const p = await b.newPage();
  await p.goto('file://' + path.resolve(process.env.SRCPAGE));
  const src = await p.content();
  // ① 转义函数转单引号
  const escLine = (src.match(/const esc = [^\n]+/) || [''])[0];
  if (!/&#39;/.test(escLine)) bad.push('① esc 不转单引号');
  // ② buildOrg 忙碌标记 try/finally 复原
  if (!/ORGING = true;[\s\S]{0,400}?\n  try \{[\s\S]{0,60000}?finally \{ ORGING = false; render\(\); \}/.test(src)) bad.push('② buildOrg 没有 try/finally 复原 ORGING');
  // ③ 编号不撞车：共用取号函数，别处不许再直接拿毫秒数
  if (!/let UID_N = 0; const uidT = /.test(src)) bad.push('③ 没有共用取号函数 uidT');
  if (/Date\.now\(\)\.toString\(36\)(?!\s*\+ \(UID_N)/.test(src)) bad.push('③ 还有直接拿毫秒数做编号的地方');
  // ④ 导入/导出守卫：忙时不动、坏文件中文提示、同编号导成副本不覆盖
  if (!/等写完再导入/.test(src)) bad.push('④ 忙时不导入的守卫没有');
  if (!/这个存档文件读不出来/.test(src)) bad.push('④ 坏文件没有中文提示');
  if (!/导成一个新副本/.test(src)) bad.push('④ 编号相同时没导成副本');
  // ⑤ 空回不烧回合
  if (!/空故事不带进重试/.test(src)) bad.push('⑤ 空故事会带进重试（白烧一回）');
  // ⑥ 401 记成 Key 失效；换备用模型再失败时两边原因都留
  if (!/Key 不对或已失效/.test(src)) bad.push('⑥ 401 没有 Key 失效提示');
  if (!/两边的原因都留着/.test(src)) bad.push('⑥ 换备用模型再失败会吞掉第一个原因');
  // ⑦ 本地模型轮询总超时
  if (!/十分钟没有动静/.test(src)) bad.push('⑦ 本地模型轮询没有总超时');
  // ⑧ 临门提醒超出部分有处看
  if (!/还有\$\{P\.length - 12\}件临门的事/.test(src)) bad.push('⑧ 第十三件起没处看');
  if (!/还有 \$\{A\.length - L\.length\} 件不那么急/.test(src)) bad.push('⑧ 临门条超出部分没有提示');
  // ⑨ 加载文案照实际（十六兆，实测 15.2MiB）：这句在静态载入页里，脚本跑起来会被冲掉，另开禁 JS 的上下文取
  const ctx0 = await b.newContext({ javaScriptEnabled: false });
  const p0 = await ctx0.newPage();
  await p0.goto('file://' + path.resolve(process.env.SRCPAGE));
  const srcStatic = await p0.content();
  if (!/约十六兆/.test(srcStatic)) bad.push('⑨ 加载文案没有照实际写');
  // 第二路：运行时点验 esc、uidT、DS_HINT 真行为
  const p2 = await b.newPage(); const errs = [];
  p2.on('pageerror', e => errs.push('page: ' + String(e.message || '').slice(0, 120)));
  await p2.goto('file://' + path.resolve(process.env.PLAY));
  await p2.waitForFunction(() => typeof eventsNow === 'function').catch(() => {});
  const rt = await p2.evaluate(() => {
    const o = [];
    try { if (esc("a'b") !== 'a&#39;b') o.push('esc 单引号没转：' + esc("a'b")); } catch (e) { o.push('esc 不可用'); }
    try { const a = uidT(); const c = uidT(); if (a === c) o.push('uidT 连续两次取到同一个号'); } catch (e) { o.push('uidT 不可用'); }
    try { if (!/Key 不对或已失效/.test(DS_HINT[401] || '')) o.push('DS_HINT[401] 话术不对'); } catch (e) { o.push('DS_HINT 不可用'); }
    return o;
  }).catch(e => ['页面跑不起来：' + String(e && e.message).slice(0, 120)]);
  errs.push(...rt, ...bad);
  console.log('ERRS', JSON.stringify(errs)); await b.close(); process.exit(errs.length ? 1 : 0);
})();
