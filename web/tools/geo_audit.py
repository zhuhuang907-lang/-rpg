# 舆图政区逐朝代体检（任务七十四，R-297）：geo.json 同名几段并成一段、改名前后两个都在、后代字眼前代出现。
# 只读不改：python -I web/tools/geo_audit.py  输出清单到 stdout（重定向落报告材料，不写进仓库其他地方）。
# geo.json 行格式：[名字, 类型序号(types), 上级序号(pn), 起年, 止年, 经度*1e4, 纬度*1e4]
import json, io, sys, math, collections

BASE = __file__.rsplit('/', 2)[0].replace('\\', '/') if '/' in __file__ else '.'
import os
BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
D = json.load(io.open(os.path.join(BASE, 'geo.json'), encoding='utf-8'))
TYPES, PN, ROWS = D['types'], D['pn'], D['rows']

# 年代抽样（任务书定的）：朝代名 → 年份列表
YEARS = [
 ('秦', [-210]), ('西汉', [-100]), ('东汉', [140]), ('三国', [230]), ('西晋', [290]),
 ('东晋十六国', [380]), ('南北朝', [500]), ('隋', [610]),
 ('唐', [650, 700, 780, 850]), ('五代', [930]), ('北宋', [1000, 1080]), ('南宋', [1180]),
 ('元', [1300]), ('明', [1400, 1580]), ('清', [1700, 1820]),
]

# 类型归类：同级比
COUNTY = {'县', '侨县', '县级', '土县', '羁縻县', '直隶县'}
Pref = {'州', '本州', '羁縻州', '军', '监', '御夷州'}
Fu = {'府', '直隶州', '土府', '军民府', '郡', '国', '王国', '侯国', '道'}
LEVEL_OF = {}
for i, t in enumerate(TYPES):
    if t in COUNTY: LEVEL_OF[i] = '县'
    elif t in Pref: LEVEL_OF[i] = '州'
    elif t in Fu: LEVEL_OF[i] = '府郡'
    else: LEVEL_OF[i] = '其他'

# 各类字眼最早出现年代（粗线条，照任务书：府/路/省 唐以前不该有；厅 宋以前；直隶 明以前）
def anachron(t, y):
    if y < 583 and t in ('府',): return '唐以前有「府」'
    if y < 960 and t in ('路',): return '宋以前有「路」'
    if y < 1280 and t in ('省', '行省'): return '元以前有「省/行省」'
    if y < 1720 and t in ('厅', '直隶厅'): return '清以前有「厅」'
    if y < 1368 and ('直隶' in t): return '明以前有「直隶」'
    if y < 583 and t in ('道',): return '隋以前有「道」'
    if y < 907 and t in ('军', '监'): return '唐以前有「军/监」（军监五代到元）'
    return None

def name_anachron(name, y):
    if y < 583 and name.endswith('府'): return '唐以前有「府」名'
    if y < 960 and name.endswith('路'): return '宋以前有「路」名'
    if y < 1271 and name.endswith('行省'): return '元以前有「行省」名'
    if y < 1720 and name.endswith('厅'): return '清以前有「厅」名'
    if y < 1368 and '直隶' in name: return '明以前有「直隶」名'
    return None

def active(r, y):
    return r[3] <= y <= r[4]

for era, ys in YEARS:
    print(f'== {era}')
    for y in ys:
        act = [r for r in ROWS if active(r, y)]
        # 1) 跨度超 400 年、今年在场的县/州/府
        long_spans = [r for r in act if (r[4] - r[3]) > 400 and LEVEL_OF.get(r[1]) in ('县', '州', '府郡')]
        # 2) 同点同年同级重名（经纬度差 < 0.05 度）
        dup = []
        for i in range(len(act)):
            for j in range(i + 1, len(act)):
                a, b = act[i], act[j]
                if LEVEL_OF.get(a[1]) != LEVEL_OF.get(b[1]) or LEVEL_OF.get(a[1]) not in ('县', '州', '府郡'): continue
                if a[0] == b[0]: continue
                if a[5] and b[5] and abs(a[5] - b[5]) < 500 and abs(a[6] - b[6]) < 500:
                    dup.append((a, b))
        # 3) 后代字眼
        ana_t = [(r, anachron(TYPES[r[1]], y)) for r in act if anachron(TYPES[r[1]], y)]
        ana_n = [(r, name_anachron(r[0], y)) for r in act if name_anachron(r[0], y)]
        print(f'-- {y}: 在场 {len(act)}')
        print(f'   跨度>400年: {len(long_spans)}')
        for r in long_spans[:400]:
            print(f'   L {r[0]} [{TYPES[r[1]]}] 上级={PN[r[2]] if 0 <= r[2] < len(PN) else "?"} {r[3]}..{r[4]} @({r[5]/1e4:.2f},{r[6]/1e4:.2f})')
        if dup:
            print(f'   同点同级两条: {len(dup)}')
            for a, b in dup[:200]:
                print(f'   D {a[0]}[{TYPES[a[1]]}]{a[3]}..{a[4]}  <->  {b[0]}[{TYPES[b[1]]}]{b[3]}..{b[4]}  @({a[5]/1e4:.2f},{a[6]/1e4:.2f})')
        for r, w in ana_t[:100]:
            print(f'   T {r[0]} [{TYPES[r[1]]}] {r[3]}..{r[4]} : {w}')
        for r, w in ana_n[:100]:
            print(f'   N {r[0]} [{TYPES[r[1]]}] {r[3]}..{r[4]} : {w}')
print('== done')
