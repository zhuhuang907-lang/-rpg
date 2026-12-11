// 舆图不挡屏幕、点了有反应、仕途不写占位、版面跟着窗口（R-280）
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  const errs = []; p.on('pageerror', e => errs.push('page: ' + e.message));
  await p.goto('file://' + path.resolve(process.env.PLAY || path.join(__dirname, '../../play.html')));
  await p.waitForFunction(() => typeof mapTab === 'function' && typeof shituAct === 'function');
  const bad = [];
  const openMap = () => p.evaluate(() => {
    S = newSave({ name: '王审知', gender: '男', age: 45, role: '闽王', gregorianYear: 930, month: 6, day: 1, place: '福州', polity: '闽' });
    S.chat = [{ role: 'gm', text: '开场' }]; VIEW = 'game'; TAB = 'map'; SIDE_FOLD = false;
    MAPZ.inited = false; MAPZ.big = null; MAPZ.mode = 'world'; MAPC.k = ''; render0();
    return { big: !!document.querySelector('.mapwrap.big'), auto: /innerWidth\s*>=\s*1000/.test(mapTab.toString()), send: !!document.querySelector('#bSend') };
  });
  const opened = await openMap();
  if (opened.auto) bad.push('宽屏一开舆图仍会按窗口宽度自动铺满');
  if (opened.big) bad.push('一开舆图就铺满，挡住屏幕');
  if (!opened.send) bad.push('开了舆图就找不到发出');
  const bigBtn = await p.$('button[data-mapbig]'); if (!bigBtn) bad.push('没有大图按钮');
  else {
    await p.click('button[data-mapbig]');
    const on = await p.evaluate(() => ({
      wrap: !!document.querySelector('.mapwrap.big'),
      info: !!document.querySelector('.mapwrap.big #mapInfo'),
      back: !!document.querySelector('.mapwrap.big button[data-mapbig]'),
      lay: !!document.querySelector('.mapwrap.big [data-maplay]')
    }));
    if (!on.wrap) bad.push('点了大图没铺开');
    if (!on.info) bad.push('大图里看不到点中这一处');
    if (!on.back) bad.push('大图里没有收回');
    if (!on.lay) bad.push('大图里没有图层');
    const hit = await p.evaluate(() => {
      const el = document.querySelector('.mapmain [data-mapu]');
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return { n: el.getAttribute('data-mapu'), x: r.x + Math.min(r.width, 24) / 2, y: r.y + Math.min(r.height, 24) / 2 };
    });
    if (!hit) bad.push('大图上没有能点的地方');
    else {
      await p.mouse.click(hit.x, hit.y);
      const info = await p.evaluate(n => {
        const box = document.querySelector('.mapwrap.big #mapInfo');
        if (!box) return { miss: true };
        const r = box.getBoundingClientRect();
        return { text: box.innerText.slice(0, 120), vis: r.width > 40 && r.height > 12 && r.top < window.innerHeight && r.bottom > 0, has: box.innerText.includes(n) };
      }, hit.n);
      if (info.miss || !info.vis) bad.push('点了地方，详情不在眼前');
      else if (hit.n && !info.has) bad.push('点了' + hit.n + '，详情里没有这一处');
    }
    await p.click('.mapwrap.big button[data-mapbig]');
    if (await p.$('.mapwrap.big')) bad.push('点收回没收回');
  }
  const zoom = await p.evaluate(() => MAPZ.span);
  const plus = await p.$('button[data-mapzoom="in"]'); if (!plus) bad.push('没有放大');
  else { await p.click('button[data-mapzoom="in"]'); const sp = await p.evaluate(() => MAPZ.span); if (!(sp < zoom)) bad.push('点放大没放大'); }
  await p.click('button[data-mapview="near"]');
  const followed = await p.evaluate(() => MAPZ.follow === true && MAPZ.mode === 'near');
  if (!followed) bad.push('点跟着我没回到自己这儿');
  const far = await p.evaluate(() => {
    const sv = document.querySelector('.smap'); if (!sv) return ['没图'];
    const out = [];
    for (const t of sv.querySelectorAll('text.arealbl')) {
      const n = t.getAttribute('data-mapu');
      const seat = sv.querySelector('g[data-mapu="' + n + '"]');
      if (!seat) continue;
      const a = t.getBoundingClientRect(), c = seat.getBoundingClientRect();
      const dx = (a.left + a.width / 2) - (c.left + c.width / 2), dy = (a.top + a.height / 2) - (c.top + c.height / 2);
      if (Math.hypot(dx, dy) > 220) out.push(n);
    }
    return out;
  });
  if (far.length) bad.push('地名离治所太远：' + far.slice(0, 6).join('、'));
  await p.setViewportSize({ width: 1440, height: 900 });
  await p.evaluate(() => { SIDE_FOLD = false; TAB = 'board'; render0(); });
  const wide = await p.evaluate(() => {
    const de = document.documentElement, said = document.querySelector('#said'), send = document.querySelector('#bSend');
    const out = [];
    if (de.scrollWidth > de.clientWidth + 8) out.push('宽窗口横向冒出屏幕');
    for (const [n, el] of [['输入框', said], ['发出', send]]) {
      if (!el) { out.push('找不到' + n); continue; }
      const r = el.getBoundingClientRect();
      if (r.right > window.innerWidth + 4 || r.left < -4 || r.width < 8) out.push(n + '不在窗口里');
    }
    const side = document.querySelector('.side'), chat = document.querySelector('.chat');
    if (side && chat && side.getBoundingClientRect().width < 200) out.push('册子栏太窄');
    return out;
  });
  bad.push(...wide);
  await p.setViewportSize({ width: 390, height: 740 });
  await p.evaluate(() => { SIDE_FOLD = false; TAB = 'map'; MAPC.k = ''; render0(); });
  const narrow = await p.evaluate(() => {
    const de = document.documentElement, out = [];
    if (de.scrollWidth > de.clientWidth + 8) out.push('窄窗口横向冒出屏幕');
    const close = document.querySelector('#bCloseSide'), big = document.querySelector('button[data-mapbig]');
    for (const [n, el] of [['回到正文', close], ['大图', big]]) {
      if (!el) { out.push('窄窗口找不到' + n); continue; }
      const r = el.getBoundingClientRect();
      if (r.width < 2 || r.right > window.innerWidth + 4 || r.left < -4 || r.top > window.innerHeight) out.push('窄窗口里' + n + '不在眼前');
    }
    return out;
  });
  bad.push(...narrow);
  const close = await p.$('#bCloseSide'); if (close) await close.click();
  await p.setViewportSize({ width: 1280, height: 900 });
  await p.evaluate(() => {
    S = newSave({ name: '张咏', gender: '男', age: 40, role: '知县', gregorianYear: 930, month: 6, day: 1, place: '福州', polity: '闽' });
    S.chat = [{ role: 'gm', text: '开场' }]; S.money = { cash: 800, unit: '贯' };
    S.career = { office: '知县', rank: '', superior: '待查', sinceY: 928 };
    S.offices = [{ post: '知府', place: '福州', name: '张某', src: '拟', superior: '未详' }];
    S.promo = null; TAB = 'career'; VIEW = 'game'; SIDE_FOLD = false; render0();
  });
  const career = await p.evaluate(() => document.querySelector('.side').innerText);
  if (/张某|待查|未详|不详|下一回就有|过一两回合/.test(career)) bad.push('仕途页还有占位或下一回：' + (career.match(/张某|待查|未详|不详|下一回就有|过一两回合/) || [])[0]);
  if (!/升迁|司马|刺史|节度|县令|知州/.test(career)) bad.push('仕途页没有下一步怎么升');
  await p.fill('#shAmt', '50');
  await p.click('button[data-shitu="gift"]');
  await p.click('button[data-shitu="ask"]');
  const asked = await p.evaluate(() => ({ msg: ORGMSG, to: S.shitu && S.shitu.ask && S.shitu.ask.to, off: S.career.office, sup: S.career.superior, saved: !!(S.promo && S.promo.next && S.promo.next.length) }));
  if (/某|待查|未详|正在照史料整理/.test(asked.msg || '')) bad.push('求保举仍是占位：' + asked.msg);
  if (!asked.to || !/迁|保举/.test(asked.msg || '')) bad.push('求保举没有下一步：' + JSON.stringify(asked));
  if (!asked.saved) bad.push('升迁路子没写进存档');
  if (/某|待查|未详/.test(String(asked.sup || '') + String(asked.off || ''))) bad.push('上司或本官仍是占位');
  const kept = await p.evaluate(() => {
    S.promo = { key: promoKey(S), office: '知县', rank: '正七品', superior: '福州刺史', tenureY: 3, next: [{ post: '刺史', rank: '从三品', how: '考满' }], limits: [], entry: [], unsure: [], rules: [] };
    promoFill(S); return S.promo.next[0].post;
  });
  if (kept !== '刺史') bad.push('已经写好的升迁被改掉了');
  console.log('ERRS', JSON.stringify(bad.concat(errs)));
  await b.close();
  process.exit(bad.concat(errs).length ? 1 : 0);
})().catch(e => { console.log('ERRS', JSON.stringify(['崩了：' + e.message])); process.exit(1); });
