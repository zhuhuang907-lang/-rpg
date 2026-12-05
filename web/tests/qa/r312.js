// Claude 接手的任务八十四（R-308）：打包把关——数据文件读坏了打包要停（退出码非零、报出文件名、不写半截产物）；
// 源码里有打包脚本不认识的占位符也要停；正常打包照旧成、打印各段大小
const { execFileSync, spawnSync } = require('child_process');
const path = require('path'), fs = require('fs'), os = require('os');
const ROOT = path.resolve(process.env.ROOT || path.join(__dirname, '../../..')), BUILD = process.env.BUILD || path.join(ROOT, 'web/build.py');
const errs = [], T = fs.mkdtempSync(path.join(os.tmpdir(), 'r312-'));
try {
  fs.mkdirSync(path.join(T, 'rpg-kernel/data'), { recursive: true });
  execFileSync('tar', ['-C', ROOT, '--exclude=./web/tests', '--exclude=./web/index.html', '--exclude=./web/play.html', '-cf', path.join(T, 'w.tar'), './web']); execFileSync('tar', ['-C', T, '-xf', path.join(T, 'w.tar')]);
  execFileSync('tar', ['-C', ROOT, '--exclude=./rpg-kernel/node_modules', '--exclude=./rpg-kernel/data', '-cf', path.join(T, 'k.tar'), './rpg-kernel']); execFileSync('tar', ['-C', T, '-xf', path.join(T, 'k.tar')]);
  fs.copyFileSync(path.join(ROOT, 'rpg-kernel/data/calendar.json'), path.join(T, 'rpg-kernel/data/calendar.json'));
  fs.copyFileSync(BUILD, path.join(T, 'web/build.py'));
  const run = () => spawnSync('python3', [path.join(T, 'web/build.py')], { encoding: 'utf8', cwd: T, env: Object.assign({}, process.env, { RPG_BUILD_SANDBOX: '1' }) });
  let r = run(); if (r.status !== 0) errs.push('正常打包没成：' + (r.stdout + r.stderr).slice(-300));
  if (!/各段大小/.test(r.stdout)) errs.push('打包没打印各段数据大小');
  const play = path.join(T, 'web/play.html'), t0 = fs.existsSync(play) ? fs.statSync(play).mtimeMs : 0;
  const hf = fs.readdirSync(path.join(T, 'web/history')).filter(f => f.endsWith('.json') && f !== 'polities.json')[0], hp = path.join(T, 'web/history', hf), keep = fs.readFileSync(hp);
  fs.writeFileSync(hp, '{坏了'); r = run();
  if (r.status === 0) errs.push('数据文件读坏了打包照样成（' + hf + '）'); else if (!(r.stdout + r.stderr).includes(hf)) errs.push('打包停了但没报出坏的文件名');
  if (fs.existsSync(play) && fs.statSync(play).mtimeMs !== t0) errs.push('数据坏了还写了产物');
  fs.writeFileSync(hp, keep);
  const sp = path.join(T, 'web/game.src.html'), src = fs.readFileSync(sp, 'utf8'); fs.writeFileSync(sp, src.replace('const BUILD', 'const ZZ_X = "__ZZTEST__"; const BUILD')); r = run();
  if (r.status === 0) errs.push('源码里有不认识的占位符打包照样成');
  fs.writeFileSync(sp, src); r = run(); if (r.status !== 0) errs.push('恢复以后打包没成');
} catch (e) { errs.push('测试本身出错：' + e.message); }
finally { fs.rmSync(T, { recursive: true, force: true }); }
console.log('ERRS', JSON.stringify(errs)); process.exit(errs.length ? 1 : 0);
