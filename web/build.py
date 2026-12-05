# 把真实农历月表嵌进网页，生成两份同样的页面：
#   web/index.html                 —— 发布到 claude.ai（用浏览者自己的 Claude）
#   rpg-kernel/public/index.html   —— 桌面版游戏的主页面（用玩家自己的 DeepSeek Key，存档在本机）
import json, pathlib, os, sys, re
# 完整测试（qa.sh）跑着的时候不许重新构建：测到一半页面被换掉，结果就作废了（qa.sh 自己开头那次构建在上锁之前）
try:
    _pid = int(open('/tmp/rpg-qa.lock').read().strip() or 0)
    if _pid and _pid != os.getppid() and not os.environ.get('RPG_BUILD_SANDBOX'):   # 打包把关测试在临时目录里另打一份，不碰正在测的页面
        os.kill(_pid, 0)
        print('完整测试（qa.sh，进程 %d）正在跑，不许重新构建；等它跑完或先停掉它' % _pid); sys.exit(2)
except (FileNotFoundError, ValueError, ProcessLookupError, PermissionError):
    pass
here = pathlib.Path(__file__).parent
# R-308：数据文件读坏了不再只打印一句 skip 就接着打包：错都攒起来，写产物之前有错就停（退出码 1），报出文件名
BUILD_ERRS = []
_untui = lambda t: re.sub(r'^推[:：]\s*', '', str(t))   # 「推：」是给审查看的出处标记，不进写戏材料（界面不露推演）
def skip(*a):
    print(*a); BUILD_ERRS.append(' '.join(str(x) for x in a))
cal = json.load(open(here.parent / 'rpg-kernel/data/calendar.json', encoding='utf8'))['years']
compact = json.dumps([[y, lens, leap] for y, _jd, lens, leap in cal], separators=(',', ':'))
# 内置史料：web/history/*.json（史事、君主年号、真人生卒官职）
hist = []
acts_pending = []
for f in sorted((here / 'history').glob('*.json')):
    if f.name in ('polities.json', 'acts-wudai.json', 'wudai-houses.json', 'milsys.json'): continue   # milsys.json 兵制表单独嵌（下面 milsys_js），不当史事包   # 政权总表、史事执行条目、王室世系单独嵌（下面 pollist、acts、houses）
    try:
        h = json.load(open(f, encoding='utf8'))
        if isinstance(h, list):
            # 裸数组（acts-wudai.json 这类「史事到点执行」的可执行条目）：当只有 acts 的史料包嵌进去，不再 skip；id/title 从文件名推
            # 不另立一段（另立一段会把同年的正式史料包挤掉，934 年认不出闵帝应顺、末帝清泰的先后），挂到年代相合的正式包上
            acts_pending.append((f, h))
        else:
            hist.append({k: h.get(k) for k in ('id', 'title', 'range', 'polities', 'rulers', 'events', 'figures', 'rulersOnly')})
    except Exception as e:
        skip('skip', f.name, e)
for f, h in acts_pending:
    for a in h:
        y = a.get('y') if isinstance(a, dict) else None
        if not isinstance(y, int): continue
        tgt = next((x for x in hist if x.get('rulers') and x.get('range') and x['range'][0] <= y <= x['range'][1] ), None)   # 挂到年代相合的第一段（原来写的「名字对得上 or True」恒真，照实删掉）
        if tgt is not None: tgt.setdefault('acts', []).append(a)
hist_js = json.dumps(hist, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')
# 大小政权总表：web/history/polities.json（任务五，62 国；是列表不是史料包，上面那段读不进，单独嵌：别称、都城、君主年号补内置史料没有的国，R-241）
try: pollist_js = json.dumps(json.load(open(here / 'history' / 'polities.json', encoding='utf8')), ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')
except Exception as e: skip('skip polities.json', e); pollist_js = '[]'
# 史事执行条目：web/history/acts-wudai.json（任务六十，R-259；756—906 五十八条＋五代条目）：引擎与写戏材料照此走，2026-11-21 接进构建
try: acts_js = json.dumps(json.load(open(here / 'history' / 'acts-wudai.json', encoding='utf8')), ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')
except Exception as e: skip('skip acts-wudai.json', e); acts_js = '[]'
# 王室世系：web/history/wudai-houses.json（五代十国各国君主、宗室、勋臣，含父子兄弟，2026-11-22）
try: houses_js = json.dumps(json.load(open(here / 'history' / 'wudai-houses.json', encoding='utf8')), ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')
except Exception as e: skip('skip wudai-houses.json', e); houses_js = '{"houses":[]}'
# 任职年表：web/tenure/*.json（开发时从哈佛库、原文库整理；游戏排朝堂、名册时照表先坐位子，任务六）
tenure = []
for f in sorted((here / 'tenure').glob('*.json')):
    if f.name.endswith('-ties.json') or f.name.startswith('county-'): continue   # 人物关系单独嵌（下面 ties）
    try:
        h = json.load(open(f, encoding='utf8'))
        tenure.append({k: h.get(k) for k in ('id', 'title', 'range', 'polity', 'source', 'figures')})
    except Exception as e:
        skip('skip', f.name, e)
# R-304 开局时主角自己的难处（zcode 任务七十九）：web/hooks/opening.json
try:
    ohooks_js = json.dumps([h for h in (lambda h: h if isinstance(h, list) else h.get('hooks', []))(json.load(open(here / 'hooks' / 'opening.json', encoding='utf8'))) if h.get('what') and h.get('range')], ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/') if (here / 'hooks' / 'opening.json').exists() else '[]'
except Exception as e:
    skip('skip hooks/opening.json', e); ohooks_js = '[]'
# R-304 州县官任期表（zcode 任务七十五）：web/tenure/county-*.json 是一条条任次，不是年表包，单独嵌；年表包循环里跳过
county = []
for f in sorted((here / 'tenure').glob('county-*.json')):
    try:
        for x in json.load(open(f, encoding='utf8')):
            if x.get('name') and x.get('post') and x.get('place') and isinstance(x.get('from'), int):
                c = {k: x.get(k) for k in ('name', 'post', 'place', 'from', 'to', 'exam')}
                m = re.match(r'^([^（(]+)[（(]([^）)]*)[）)]$', c['name'].strip())   # 「于成龙（汉军）」：名字去括号，括号里的另存（R-308）
                if m: c['name'], c['al'] = m.group(1).strip(), m.group(2).strip()
                if re.search(r'约|待核|待考|不详', str(x.get('note') or '') + str(x.get('src') or '')): c['ap'] = 1   # 起止是推的：进游戏标推算、不盖史料章（R-308）
                county.append(c)
    except Exception as e:
        skip('skip county', f.name, e)
county_js = json.dumps(county, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')
tenure_js = json.dumps(tenure, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')
# 朝廷数据：web/court/*.json（五代十国起，位子照官制、人分两档、用人来路；任务六、七，R-227）
court = []
for f in sorted((here / 'court').glob('*.json')):
    try: court.append(json.load(open(f, encoding='utf8')))
    except Exception as e: skip('skip', f.name, e)
court_js = json.dumps(court, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')
# 时代用语与错词表：web/vocab/*.json（任务十五；写戏时程序照错词表查正文，R-233）
eravocab = []
for f in sorted((here / 'vocab').glob('*.json')):
    try:
        h = json.load(open(f, encoding='utf8'))
        eravocab.append({'id': h.get('id'), 'range': h.get('range'), 'absent': [{'w': x.get('w'), 'say': x.get('say')} for x in h.get('absent') or []]})
    except Exception as e: skip('skip', f.name, e)
eravocab_js = json.dumps(eravocab, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')
# 时代世情库：web/roles/*.json（任务九、十二；游戏照主角此刻的活法取材料给裁定和写戏，不拦玩家，R-231、R-232）
roleslib = []
for f in sorted((here / 'roles').glob('*.json')):
    try:
        h = json.load(open(f, encoding='utf8'))
        roleslib.append({'id': h.get('period') or f.stem, 'range': h.get('range'), 'ways': [{'name': w.get('name'), 'kind': w.get('kind'), 'applies': w.get('applies'), 'what': w.get('what'),
            'doing': [d.get('what') for d in w.get('doing') or [] if d.get('what')][:3], 'happens': (w.get('happens') or [])[:8], 'names': w.get('names') or {},
            'leads': [d.get('to') for d in w.get('leads') or [] if d.get('to')][:3], 'absent': [(d.get('what') or '') + ('→' + d['instead'] if d.get('instead') else '') for d in w.get('absent') or []][:3]} for w in h.get('ways') or [] if w.get('name')]})
    except Exception as e: skip('skip', f.name, e)
roles_js = json.dumps(roleslib, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')
# 世事库：web/events/*.json（任务十四；这年代这类人可能碰上的事，写戏取材，不拦玩家，R-241 接进游戏）
evlib = []
# R-286：世事库的条目没有年份，只发生过一次的真事（海上之盟、柔福帝姬、阿云案）被塞进几十年前后的局里。照年号、史书真人、史书大事推出年份
_EVT = []
def _ev_dating():
    reigns, people, hev = [], {}, []
    for hf in sorted((here / 'history').glob('*.json')):
        try: H = json.load(open(hf, encoding='utf8'))
        except Exception: continue
        if not isinstance(H, dict): continue
        for r in H.get('rulers') or []:
            if not isinstance(r, dict): continue
            R = [x for x in (r.get('reigns') or []) if isinstance(x, list) and len(x) >= 2 and isinstance(x[1], int)]
            for i, rr in enumerate(R):
                nm, y0 = rr[0], rr[1]
                y1 = R[i + 1][1] if i + 1 < len(R) else (r.get('to') or y0 + 1)
                reigns.append((str(nm), y0, max(y0, y1)))
            if r.get('name') and isinstance(r.get('from'), int) and isinstance(r.get('to'), int): people.setdefault(r['name'], (r['from'] - 10, r['to']))
            if r.get('title') and isinstance(r.get('from'), int) and isinstance(r.get('to'), int): _EVT.append((str(r['title']), str(r.get('polity') or ''), r['from'], r['to']))
        for e in H.get('events') or []:
            if isinstance(e, dict) and isinstance(e.get('y'), int) and e.get('text'): hev.append((e['y'], str(e['text']), [str(w) for w in e.get('who') or []]))
    for ff in sorted((here / 'figures').glob('*.json')):
        try: F = json.load(open(ff, encoding='utf8'))
        except Exception: continue
        if not isinstance(F, dict): continue
        for p in F.get('people') or []:
            if not isinstance(p, dict) or not p.get('name'): continue
            ys = [x.get('from') for x in p.get('posts') or [] if isinstance(x.get('from'), int)] + [x.get('to') for x in p.get('posts') or [] if isinstance(x.get('to'), int)]
            b, d = p.get('born'), p.get('died')
            lo = min(ys) if ys else (b + 15 if isinstance(b, int) else None); hi = max(ys) if ys else d
            if isinstance(d, int): hi = min(hi, d) if isinstance(hi, int) else d
            if isinstance(lo, int) and isinstance(hi, int) and hi >= lo: people.setdefault(p['name'], (lo, hi))
    return reigns, people, hev
_EVR, _EVP, _EVH = _ev_dating()
_CN = {c: i for i, c in enumerate('〇一二三四五六七八九')}
def _cnum(t):
    if t == '元': return 1
    if t.startswith('十'): return 10 + (_CN.get(t[1:], 0) if t[1:] else 0)
    if '十' in t: a, b = t.split('十', 1); return _CN.get(a, 0) * 10 + (_CN.get(b, 0) if b else 0)
    return _CN.get(t, 0)
def _bigr(t): t = re.sub(r'[\s，,。；、：「」…！？]', '', t); return {t[i:i + 2] for i in range(len(t) - 1)}
_EVDY = [(r'宋史|长编|宋会要|梦华录|梦粱录|武林旧事|都城纪胜|宋刑统|清明集|夷坚志|系年要录|三朝北盟|东轩笔录|涑水|归田录|梦溪|鹤林|齐东|容斋|老学庵|宋大诏令|文献通考|挥麈|岳珂|鄂国金佗', '宋'), (r'辽史|契丹国志', '辽'), (r'金史|大金国志|归潜志|中州集', '金'), (r'元史|元典章|通制条格|南村辍耕|马可', '元'), (r'西夏|宋史·夏国', '夏')]
def ev_dy(e):
    src = str(e.get('src') or ''); hit = sorted({dy for rx, dy in _EVDY if re.search(rx, src)})
    if '夏' in hit and '宋' in hit and re.search(r'夏国', src): hit = [x for x in hit if x != '宋'] or hit
    return hit
def ev_years(e, rng):
    lo, hi = (rng or [-9999, 9999])[:2]
    w = e.get('when') or {}; need = ' '.join(str(x) for x in w.get('need') or []); title = str(e.get('title') or '')
    txt = title + ' ' + need
    for nm, y0, y1 in sorted(_EVR, key=lambda r: -len(r[0])):
        if len(nm) < 2 or not (lo - 5 <= y0 <= hi + 5): continue
        m = re.search(re.escape(nm) + r'([元一二三四五六七八九十]{1,3})年', txt)
        if m: y = y0 + _cnum(m.group(1)) - 1; return [y - 1, y + 3]
        if (nm in need or (title.startswith(nm) and not re.match(re.escape(nm) + r'[观灯节夜佳]', title))) and y1 - y0 <= 12: return [y0, y1]
    srcs = str(e.get('src') or '')
    for nm, y0, y1 in sorted(_EVR, key=lambda r: -len(r[0])):
        if len(nm) < 2 or not (lo - 5 <= y0 <= hi + 5): continue
        m = re.search(re.escape(nm) + r'([元一二三四五六七八九十]{1,3})年', srcs)
        if m: y = y0 + _cnum(m.group(1)) - 1; return [y - 1, y + 3]
    head = re.split(r'[，,、；]', title)[0]
    toks = [head] + ([re.sub(r'(之战|之变|之盟|之役|之乱|之祸|之围|之狱|兵变|起事|起兵|大战)$', '', head)] if re.search(r'(之战|之变|之盟|之役|之乱|之祸|之围|之狱|兵变|起事|起兵|大战)$', head) else [])
    for tk in toks:
        if len(tk) < 3 and tk == head: continue
        if len(tk) < 2: continue
        ys = sorted({y for y, t2, who in _EVH if lo - 5 <= y <= hi + 5 and tk in t2})
        if ys and ys[-1] - ys[0] <= 30: return [ys[0] - 1, ys[-1] + 4]
    B = _bigr(title)
    if len(B) >= 4:
        best = None
        for y, t2, who in _EVH:
            if not (lo - 5 <= y <= hi + 5): continue
            B2 = _bigr(t2); ov = len(B & B2) / len(B)
            if ov >= 0.55 and (best is None or ov > best[0]): best = (ov, y)
        if best: return [best[1] - 1, best[1] + 4]
    BOOK = [('新五代史', '五代'), ('旧五代史', '五代'), ('旧唐书', '唐'), ('新唐书', '唐'), ('南齐书', '齐'), ('北齐书', '齐'), ('后汉书', '汉'), ('汉书', '汉'), ('宋史', '宋'), ('宋书', '宋'), ('隋书', '隋'), ('晋书', '晋'), ('梁书', '梁'), ('陈书', '陈'), ('周书', '周'), ('魏书', '魏'), ('辽史', '辽'), ('金史', '金'), ('元史', '元'), ('明史', '明'), ('清史稿', '清'), ('三国志', '')]
    for bk, dy in BOOK:
        m = re.search(re.escape(bk) + r'[^；;]{0,12}?([\u4e00-\u9fff]{1,2}[帝宗祖王])纪', srcs)
        if not m: continue
        tn = m.group(1); C = [(a, b) for t, pol, a, b in _EVT if t.endswith(tn) and (not dy or dy in t or dy in pol) and a <= hi + 2 and b >= lo - 2]
        if C and max(a for a, b in C) <= min(b for a, b in C) + 1: return [max(min(a for a, b in C), lo), min(max(b for a, b in C) + 2, hi + 2)]
        break
    names = [str(n) for n in (e.get('cast') or []) + (w.get('who') or []) if isinstance(n, str) and len(n) >= 2 and n in _EVP]
    names = [n for n in names if lo - 30 <= _EVP[n][0] <= hi + 5]
    if names:
        a = max(_EVP[n][0] for n in names); b = min(_EVP[n][1] for n in names)
        if a <= b and b - a <= 30: return [a, b + 2]
    return None
for f in sorted((here / 'events').glob('*.json')):
    try:
        h = json.load(open(f, encoding='utf8'))
        evlib.append({'id': h.get('period') or f.stem, 'range': h.get('range'), 'events': [{'k': e.get('kind'), 't': e.get('title'), 'who': (e.get('when') or {}).get('who') or [], 'where': (e.get('when') or {}).get('where') or '',
            'p': [[x.get('name'), x.get('cost'), '、'.join(str(z) for z in (x.get('effect') or []))[:40]] for x in e.get('paths') or []][:3], 'id': e.get('id'), 'src': e.get('src'), **({'f': [[x.get('in'), x.get('what'), x.get('who') or ''] for x in e.get('follow') if isinstance(x, dict) and x.get('what') and isinstance(x.get('in'), int)][:3]} if isinstance(e.get('follow'), list) and e.get('follow') else {}), **({'bs': '推'} if e.get('basis') == '推' else {}), **({'dy': dd} if (dd := ev_dy(e)) and (h.get('range') or [0, 0])[1] >= 916 and (h.get('range') or [0, 0])[0] <= 1368 else {}), **({'y': e['years']} if isinstance(e.get('years'), list) else ({'y': yy} if (yy := ev_years(e, h.get('range'))) else {}))} for e in h.get('events') or [] if e.get('title')]})
    except Exception as e: skip('skip events', f.name, e)
evlib_js = json.dumps(evlib, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')
# 名臣预制包：web/figures/<段>.json（R-244，任务三十六至四十；重要真人带标签、出没地点年表，游戏照年表判断主角够不够得着；officials-*.json 是地方长官表，另读）
figlib = []
for f in sorted((here / 'figures').glob('*.json')) if (here / 'figures').exists() else []:
    if f.stem.startswith('officials-'): continue
    try:
        h = json.load(open(f, encoding='utf8'))
        figlib.append({'era': h.get('era') or f.stem, 'range': h.get('range'), 'people': [{'n': p.get('name'), 'tag': p.get('tag') or '', 't': p.get('tier') or 3, 'b': p.get('born'), 'd': p.get('died'),
            'w': [[x.get('from'), x.get('to'), x.get('place') or '', x.get('why') or ''] for x in p.get('where') or [] if x.get('place')],
            'po': [[x.get('office') or '', x.get('from'), x.get('to'), x.get('polity') or ''] for x in p.get('posts') or []][:12],
            'st': p.get('stats') or {}, 'tr': (p.get('traits') or [])[:3], 'f': p.get('faction') or '', 'br': p.get('brief') or '', 'src': p.get('src') or '', 'al': [a for a in (p.get('alias') or []) if a][:4], 'fa': p.get('fate') or '', **({'wa': _untui(p['want'])} if p.get('want') else {}), **({'se': _untui(p['secret'])} if p.get('secret') else {}), **({'lv': _untui(p['leverage'])} if p.get('leverage') else {}), **({'dm': p['diedM']} if p.get('diedM') else {}), **({'dd': p['diedD']} if p.get('diedD') else {})} for p in h.get('people') or [] if p.get('name')]})
    except Exception as e: skip('skip figures', f.name, e)
offlib = []   # 地方长官表 web/figures/officials-*.json（任务四十一、四十七）：地图上点一处看这年谁在任
for f in sorted((here / 'figures').glob('officials-*.json')) if (here / 'figures').exists() else []:
    try:
        h = json.load(open(f, encoding='utf8'))
        offlib.append({'era': h.get('era') or f.stem, 'range': h.get('range'), 'seats': [{'p': x.get('place') or '', 'o': x.get('office') or '', 'h': [[y.get('name'), y.get('from'), y.get('to'), y.get('how') or ''] for y in x.get('holders') or [] if y.get('name')]} for x in h.get('seats') or []]})
    except Exception as e: skip('skip officials', f.name, e)
offlib_js = json.dumps(offlib, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')
presetlib = []   # 开局底账 web/preset/*.json（任务四十二）：史料里有的米价、绢价和州郡户口；游戏照此直接填户口、给定价目当锚，查不到的照旧推
for f in sorted((here / 'preset').glob('*.json')) if (here / 'preset').exists() else []:
    try:
        h = json.load(open(f, encoding='utf8'))
        presetlib.append({'era': h.get('era') or f.stem, 'range': h.get('range'),
            'prices': [{k: x.get(k) for k in ('from', 'to', 'region', 'unit', 'rice', 'wage', 'landPrice', 'yield', 'rentRate', 'cloth', 'src')} for x in h.get('prices') or [] if any(x.get(k) is not None for k in ('rice', 'wage', 'landPrice', 'cloth'))],
            'pop': [{k: x.get(k) for k in ('year', 'place', 'households', 'mouths', 'src')} for x in h.get('pop') or [] if x.get('place') and (x.get('households') or x.get('mouths'))]})
    except Exception as e: skip('skip preset', f.name, e)
pn = here / 'preset' / 'placenames.json'   # 七段地名对照表（任务四十九）：地图名 ↔ 治所 ↔ 旧称别名
try: placenames = [[x.get('name') or '', x.get('seat') or '', x.get('aka') or [], x.get('from'), x.get('to')] for x in json.load(open(pn, encoding='utf8')).get('places') or [] if x.get('name')] if pn.exists() else []
except Exception as e: placenames = []; skip('skip preset/placenames.json', e)
placenames_js = json.dumps(placenames, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')
presetlib_js = json.dumps(presetlib, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')
figlib_js = json.dumps(figlib, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')
# 人物关系：web/tenure/*-ties.json（任务十；史书里两人之间的关系，写戏时朝中、身边的人照此相待，R-241 接进游戏）
ties = []
for f in sorted((here / 'tenure').glob('*-ties.json')):
    try: ties += [{k: x.get(k) for k in ('a', 'b', 'rel', 'year', 'src')} for x in json.load(open(f, encoding='utf8')) if x.get('a') and x.get('b')]
    except Exception as e: skip('skip ties', f.name, e)
ties_js = json.dumps(ties, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')
# 现代词 → 古代说法（rpg-kernel/core/eraVocab.js 的 MAP）
import subprocess
vocab = subprocess.run(['node', '-e', "process.stdout.write(JSON.stringify(require('./core/eraVocab.js').MAP.map(x=>[x.m,x.a])))"], cwd=str(here.parent / 'rpg-kernel'), capture_output=True, text=True, encoding='utf8').stdout or '[]'
inst = []
for f in sorted((here / 'inst').glob('*.json')):
    try:
        inst.append(json.load(open(f, encoding='utf8')))
    except Exception as e:
        skip('skip inst', f.name, e)
inst_js = json.dumps(inst, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')
# 兵制表（任务六十三，R-282、R-308）：各朝各段的编成、驻地、实有兵数；皇帝立国势时程序照它定兵马，模型只填统兵官的名字
try:
    milsys_js = json.dumps([{k: x.get(k) for k in ('dyn', 'from', 'to', 'sys', 'total', 'units')} for x in json.load(open(here / 'history' / 'milsys.json', encoding='utf8'))], ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')
except Exception as e:
    skip('skip history/milsys.json', e); milsys_js = '[]'
# 大势主线：web/arcs/*.json（每个年代按年月铺满的真实历史主线，分阶段）
arcs = []
for f in sorted((here / 'arcs').glob('*.json')):
    try:
        arcs.extend(json.load(open(f, encoding='utf8')).get('arcs', []))
    except Exception as e:
        skip('skip arcs', f.name, e)
arcs_js = json.dumps(arcs, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')
# R-300 戏型库：场面的节奏骨架，写戏照 scene.type 取用
scenes_p = here / 'scenes' / 'types.json'
try:
    scenes_js = json.dumps([{k: t.get(k) for k in ('name', 'fits', 'beats', 'pitfalls')} for t in json.load(open(scenes_p, encoding='utf8')).get('types', [])], ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')
except Exception as e:
    skip('skip scenes/types.json', e); scenes_js = '[]'
geo_p = here / 'geo.json'
geo_js = geo_p.read_text(encoding='utf8').replace('</', '<\\/') if geo_p.exists() else '{"rows":[],"types":[],"pn":[]}'
# R-297 地理库修订表（zcode 任务七十四）：同名几段并成一段的，照修订表拆回真有的年份；spans 为空的删掉
fix_p = here / 'atlas' / 'geo_fix.json'
if geo_p.exists() and fix_p.exists():
    try:
        _g = json.loads(geo_p.read_text(encoding='utf8')); _fx = json.loads(fix_p.read_text(encoding='utf8')); _rows = _g['rows']; _n = 0
        for f in _fx if isinstance(_fx, list) else []:
            nm, lon, lat, spans = f.get('name'), f.get('lon'), f.get('lat'), f.get('spans')
            if not nm or spans is None: continue
            hit = [r for r in _rows if r[0] == nm and (lon is None or abs(r[5] / 1e4 - lon) < 0.1) and (lat is None or abs(r[6] / 1e4 - lat) < 0.1)]
            if not hit and lon is not None and lat is not None:   # 表里没有这个名字（改名，如后梁大安府）：照同址的行复制一行改名补上（R-308）
                near = [r for r in _rows if abs(r[5] / 1e4 - lon) < 0.1 and abs(r[6] / 1e4 - lat) < 0.1]
                if near:
                    for a0, b0 in spans: r2 = list(near[0]); r2[0], r2[3], r2[4] = nm, int(a0), int(b0); _rows.append(r2)
                    _n += 1; continue
            if not hit: print('geo_fix 没对上', nm); continue
            # 行号不能动：路网（atlas/core.json 的 nodeRows）照行号找地点，删行会让后面的行全错位、路网整个读不进来（R-308）
            # 所以原有的行就地改年份，多出来的段接在表尾，用不上的行改成「从没存在过」（起年大于止年）
            tmpl = list(hit[0])
            for i, r in enumerate(hit):
                if i < len(spans): r[3], r[4] = int(spans[i][0]), int(spans[i][1])
                else: r[3], r[4] = 9999, -9999
            for a0, b0 in spans[len(hit):]:
                r2 = list(tmpl); r2[3], r2[4] = int(a0), int(b0); _rows.append(r2)
            _n += 1
        _orig = json.loads(geo_p.read_text(encoding='utf8'))['rows']   # 护栏：原有各行的位置、名字、坐标一行都不能变（路网照行号找点）
        if len(_rows) < len(_orig) or any(a[0] != b[0] or a[5:7] != b[5:7] for a, b in zip(_orig, _rows)): skip('geo_fix 挪动了地名表的行，路网会对不上', fix_p.name)
        geo_js = json.dumps(_g, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')
        print('geo_fix', _n)
    except Exception as e:
        skip('skip geo_fix', e)
terr_p = here / 'terrain.json'
terr_js = terr_p.read_text(encoding='utf8').replace('</', '<\\/') if terr_p.exists() else '{}'
# 地图引擎：路网、行军步调、CHGIS V4 1820/1911 省—府—县层、1820 年海岸（web/atlas/）
atlas_dir = here / 'atlas'
def atlas_rd(n, d='{}'):
    f = atlas_dir / n
    return f.read_text(encoding='utf8').replace('</', '<\\/') if f.exists() else d
atlas_js = atlas_rd('atlas.core.js', '')
atlas_core, atlas_e1820, atlas_e1911, atlas_coast = atlas_rd('core.json'), atlas_rd('era1820.json'), atlas_rd('era1911.json'), atlas_rd('coast1820.json')
import hashlib, re, datetime
SRC = (here / 'game.src.html').read_text(encoding='utf8')   # 源文件只读一次
face_js = (here / 'face.js').read_text(encoding='utf8') if (here / 'face.js').exists() else ''
src_all = SRC + milsys_js + face_js + hist_js + tenure_js + court_js + eravocab_js + roles_js + pollist_js + acts_js + houses_js + evlib_js + figlib_js + offlib_js + presetlib_js + placenames_js + ties_js + inst_js + arcs_js + geo_js + terr_js + atlas_js + atlas_core + atlas_e1820 + atlas_e1911 + atlas_coast + vocab
digest = hashlib.sha1(src_all.encode('utf8')).hexdigest()[:12]
api = int(re.search(r'const API_VER = (\d+)', (here.parent / 'rpg-kernel/server.js').read_text(encoding='utf8')).group(1))
vfile = here.parent / 'rpg-kernel/public/version.json'
try: old = json.load(open(vfile, encoding='utf8'))
except Exception: old = {}
build = old.get('build') if old.get('hash') == digest else datetime.datetime.now(datetime.timezone.utc).strftime('%Y%m%d%H%M%S')
gver = (re.search(r"const VERSIONS = \{ game: '([^']+)'", SRC) or [None, ''])[1]   # 三个版本显示同一个版本号
vfile.write_text(json.dumps({'build': build, 'hash': digest, 'api': api, 'game': gver}), encoding='utf8', newline='\n')

# 新舆图（R-283）：MapLibre 的样式表内嵌（claude.ai 版只许内嵌样式），数字标点字形内嵌；引擎本体桌面版拷一份到 public/vendor，网页版从 cdnjs 取
import base64, shutil
_vd = here / 'vendor'
glcss = (_vd / 'maplibre-gl.min.css').read_text(encoding='utf8').replace('</', '<\\/') if (_vd / 'maplibre-gl.min.css').exists() else ''
glglyph = json.dumps({f.stem: base64.b64encode(f.read_bytes()).decode() for f in sorted((_vd / 'glyphs').glob('*.pbf'))}) if (_vd / 'glyphs').exists() else '{}'
body = SRC.replace('__BUILD__', build).replace('__CAL__', compact).replace('__HIST__', hist_js).replace('__TENURE__', tenure_js).replace('__COURT__', court_js).replace('__ERAVOCAB__', eravocab_js).replace('__ROLESLIB__', roles_js).replace('__POLLIST__', pollist_js).replace('__ACTS__', acts_js).replace('__HOUSES__', houses_js).replace('__EVLIB__', evlib_js).replace('__FIGLIB__', figlib_js).replace('__OFFLIB__', offlib_js).replace('__PRESETLIB__', presetlib_js).replace('__PLACENAMES__', placenames_js).replace('__TIES__', ties_js).replace('__VOCAB__', vocab.replace('</', '<\\/')).replace('__INSTLIB__', inst_js).replace('__ARCS__', arcs_js).replace('__MILSYS__', milsys_js).replace('__SCENES__', scenes_js).replace('__COUNTY__', county_js).replace('__OHOOKS__', ohooks_js).replace('__GEO__', geo_js).replace('__TERRAIN__', terr_js).replace('__ATLAS_CORE__', atlas_core).replace('__ATLAS_E1820__', atlas_e1820).replace('__ATLAS_E1911__', atlas_e1911).replace('__ATLAS_COAST__', atlas_coast).replace('__ATLAS_JS__', atlas_js).replace('/*__FACE__*/', face_js).replace('/*__GLCSS__*/', glcss).replace('__GLGLYPH__', glglyph)
_toks = set(re.findall(r"replace\('(?:/\*)?(__[A-Z0-9_]+__)", pathlib.Path(__file__).read_text(encoding='utf8')))
_left = sorted(t for t in _toks if t in body)   # 该替换的占位符还留着（数据没接上）
_unk = sorted(set(re.findall(r'__[A-Z][A-Z0-9_]*__', SRC)) - _toks - {'__NOEDITSECTION__'})   # 源码里有、打包脚本不认识的占位符
if _left: BUILD_ERRS.append('产物里还留着没替换的占位符：' + '、'.join(_left))
if _unk: BUILD_ERRS.append('源码里有打包脚本不认识的占位符：' + '、'.join(_unk))
if BUILD_ERRS:
    print('打包没成：\n  ' + '\n  '.join(BUILD_ERRS)); sys.exit(1)
(here / 'index.html').write_text(body, encoding='utf8', newline='\n')
# 桌面版由本机服务直接发出，需要自己的文档外壳
page = ('<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta http-equiv="X-UA-Compatible" content="IE=edge"><meta name="renderer" content="webkit"><meta name="force-rendering" content="webkit">'
        '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"></head><body>' + body + '</body></html>')
(here.parent / 'rpg-kernel/public/index.html').write_text(page, encoding='utf8', newline='\n')
# 网页版：同一个页面，没有本机游戏程序时自动变成网页版（浏览器直接连 DeepSeek，只要填 Key）。在线打开、存到电脑上双击打开都行
(here / 'play.html').write_text(page, encoding='utf8', newline='\n')
print('ok', len(body), 'history eras:', len(hist), 'inst:', len(inst), 'arcs:', len(arcs))
print('各段大小（字）：' + '，'.join('%s %d' % (k, len(v)) for k, v in sorted({'源码': SRC, '史料': hist_js, '任期': tenure_js, '朝堂': court_js, '事件': evlib_js, '人物': figlib_js, '官员': offlib_js, '地名': placenames_js, '地理': geo_js, '地形': terr_js, '剧情': arcs_js, '制度': inst_js, '县官': county_js, '开场': ohooks_js}.items(), key=lambda kv: -len(kv[1]))))
# 构建完先查页面脚本的语法：有错就让构建失败（一个字写错整页打不开，不能等到测试才发现）
import tempfile, sys
_k = 0
import re as _re
for _m in _re.finditer(r'<script(\s[^>]*)?>([\s\S]*?)</script>', body):   # 每一段内联脚本都查（带属性的主脚本以前漏查了，一个注释吞掉半行代码整页打不开，构建还说 ok）
    if _m.group(1) and _re.search(r'\bsrc=|type="(application/json|text/plain)"', _m.group(1)): continue
    with tempfile.NamedTemporaryFile('w', suffix='.js', delete=False, encoding='utf8') as _f: _f.write(_m.group(2)); _tmp = _f.name
    _r = subprocess.run(['node', '--check', _tmp], capture_output=True, text=True, encoding='utf8')
    pathlib.Path(_tmp).unlink(missing_ok=True)
    if _r.returncode != 0:
        print('页面脚本有语法错误：\n' + (_r.stderr or '')[:800]); sys.exit(1)
# 新舆图引擎拷进桌面版（public/vendor），玩家电脑不联网也能用
_pv = here.parent / 'rpg-kernel/public/vendor'
if _vd.exists():
    _pv.mkdir(parents=True, exist_ok=True)
    for _f in ('maplibre-gl.min.js', 'LICENSE-maplibre.txt'):
        if (_vd / _f).exists(): shutil.copyfile(_vd / _f, _pv / _f)
