#!/bin/bash
# 全套质量检测：每次改动、发布之前必须全部通过（任何一项不过就退出码非零）
#   bash web/tests/qa.sh            全套（约 30–40 分钟）
#   QUICK=1 bash web/tests/qa.sh    快速（护栏 + 规则回归 + 巡检 + 家业，约 5 分钟）
# 需要：python3、node、playwright（NODE_PATH 指到它的 node_modules）、Chromium（CHROMIUM 指到可执行文件，不填用 playwright 自带）
set -u
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"; QA="$ROOT/web/tests/qa"
WORK="$(mktemp -d)"; MOCK_PORT="${MOCK_PORT:-3741}"; GAME_PORT="${GAME_PORT:-8741}"; export MOCK_PORT GAME_PORT
FAIL=0; PIDS=()
say() { printf '\n== %s\n' "$*"; }
bad() { echo "!! 不合格：$*"; FAIL=1; }
stop_all() { for p in "${PIDS[@]:-}"; do [ -n "$p" ] && kill "$p" 2>/dev/null; done; PIDS=(); sleep 0.5; }
trap 'stop_all; rm -rf "$WORK"; rm -f /tmp/rpg-qa.lock' EXIT
start() {   # $1 = 模拟 AI 的脚本名
  stop_all
  rm -rf "$WORK/rk" && mkdir -p "$WORK/rk" "$WORK/mock"
  tar --exclude=./data --exclude=./node_modules -C "$ROOT/rpg-kernel" -cf - . | tar -C "$WORK/rk" -xf -
  mkdir -p "$WORK/rk/data"
  printf '{"selected":"deepseek","configs":{"deepseek":{"apiKey":"%s","model":"deepseek-v4-pro","baseUrl":"http://127.0.0.1:%s"}}}' "${KEYVAL-sk-test1234}" "${DEADDS:-$MOCK_PORT}" > "$WORK/rk/data/adapter-config.json"
  sed "s/MOCKPORT/$MOCK_PORT/g" "$QA/search.json" > "$WORK/rk/data/search.json"
  cp "$QA"/*.js "$WORK/mock/"
  (cd "$WORK/mock" && exec node "./$1" > "$WORK/mock.out" 2>&1) & PIDS+=($!)
  (cd "$WORK/rk" && BOCHA_BASE=http://127.0.0.1:$MOCK_PORT RPG_NO_UPDATE=1 PORT=$GAME_PORT WIKI_BASE=http://127.0.0.1:$MOCK_PORT WIKIDATA_BASE=http://127.0.0.1:$MOCK_PORT TGAZ_BASE=http://127.0.0.1:$MOCK_PORT CHGIS_BASE=http://127.0.0.1:$MOCK_PORT/chgis/ NO_PROXY=127.0.0.1 exec node ./server.js > "$WORK/srv.out" 2>&1) & PIDS+=($!)
  for i in $(seq 1 40); do curl -s "http://127.0.0.1:$GAME_PORT/api/health" >/dev/null && return 0; sleep 0.5; done
  bad "游戏服务起不来"; tail -20 "$WORK/srv.out"; return 1
}
run() {   # $1 = 名字，$2 = 超时秒，$3... = 命令；输出里必须没有「不合格」的标志
  local name="$1" t="$2"; shift 2
  say "$name"
  local out; out="$(cd "$WORK/mock" && timeout "$t" "$@" 2>&1)"; local rc=$?
  echo "$out" | tail -6
  [ $rc -ne 0 ] && { bad "$name（退出码 $rc）"; return; }
  echo "$out" | grep -qE 'ERRS \[\]|PAGE ERRORS 0|ESTATE OK|不合格 0' || bad "$name：没看到通过的标志"
  echo "$out" | grep -qE 'ERRS \[[^]]|PAGE ERRORS [1-9]|UI ERRORS [1-9]|STUCK \[[^]]|LEAKS [1-9]|INVARIANTS [1-9]|ESTATE FAIL' && bad "$name：有报错"
}
start ai.js
  run "扫描报告核实后修（R-296）：没办成不记办成、不是不记死、模型自称史料的官名要核、去掉往回看的正则、保举口碑正负号、招降真编入、共享站Key只存本标签页" 120 env PLAY="$ROOT/web/play.html" node r296.js
  run "行动单：玩家的话分问计请令试开单子、记账只报进展、三回没下文明写、没有令的兵和地不落账" 1000 node acts.js
  run "写戏顺手交账、程序自己记：【账】拆出来玩家看不到；照格式落账（过时、地点、钱、好感、行动单、摘要）；漏报新单、缺摘要的交回模型全套记；格式里不放示例数（R-243）" 60 env PLAY="$ROOT/web/play.html" node selfbook.js
  run "大人物照真官：隋唐尚书令照例不授、不起虚构的；三品以上查不到真人就空着待查、后台再查；小吏照旧起名；旧存档清掉大位子上的虚构名字；一方之主能破例除授、小官保举不了" 120 env PLAY="$ROOT/web/play.html" node officials.js
  run "草根线：拉队伍、招人看户口人缘与上限、操练升兵种、买粮发饷欠了就逃、行军遇事停步、打跑放说、俘虏收编卖放、村子帮工勒索洗劫、酒肆寻好汉请入伙忠心掉光就走、打听差事接下办成、占山立寨修寨每月出息、恶名到了官府派兵追来真打、扯旗称王接到一方之主、山大王说招安，全真点（R-147）" 200 env PLAY="$ROOT/web/play.html" node party.js
  run "起义流寇：李自成黄巢太平军照史书转战上图、义军逼近百姓官员各有应对、小兵立功升级逃投、首领裹挟开仓号令；皇帝起义宗室不应考、唐代门荫入幕流外；人事树不写待查；招贤本地名人照性子来；进士搜不到照史书列（真点按钮）" 120 env PLAY="$ROOT/web/play.html" node rebel.js
  run "身份转换照账接上：佃农落草招安做官（队伍编营、山寨散、恶名清、按钮收起）罢官交兵权再拉队伍；投军不能拉队伍、逃散成流民能拉；寨主称王队伍编军、山寨并地盘、主公了结；布商捐监生不是官、捐实官候补十月补缺，全真点（R-153）" 200 env PLAY="$ROOT/web/play.html" node shift.js
  run "统一身份：八种身份照账判定，总兵不是一方之主、寨主管不了县令、商人不是统治者、别人的官和兵不算自己的" 120 env PLAY="$ROOT/web/play.html" node identity.js
  run "统治者筹钱的路：加派预征卖官度牒借商括户减俸和籴，真点；到库打折扣看吏治威望；不能连办；后果按月到期（逃户民变、括户长赋、预征扣秋粮）（R-242）" 120 env PLAY="$ROOT/web/play.html" node fund.js
  run "政令有阻力要时间：真点赋税按钮，朝中各派照主张表态、反对的记怨；新令一两个月后才落地；吏治坏减赋好处落不到百姓；筹钱也有表态（R-242）" 90 env PLAY="$ROOT/web/play.html" node polstance.js
  run "不准有选项、十字军之王式（R-295）：正文下面不摆选项、结尾是还是打回、人物交往逐条来由真点、提醒条点开看详情" 120 env PLAY="$ROOT/web/play.html" node r295.js
  run "家室合常情：成年富户贵族照常情补上妻妾子女仆婢（标推算写依据、不写某），年岁不合常理的当场改" 600 node household.js
echo DONE $FAIL
