var N = 26;
var ROUNDS = 26000;

function pick(last) {
  if (N === 1) return 0;
  if (last < 0 || last >= N) return Math.floor(Math.random() * N);
  var r = Math.floor(Math.random() * (N - 1));
  if (r >= last) r++;
  return r;
}

var cnt = {};
var last = -1;
var prev = -1;
var dup = 0;
var hist = {};

for (var i = 0; i < ROUNDS; i++) {
  var r = pick(last);
  if (r === prev) dup++;
  if (hist[last] === undefined) hist[last] = {};
  hist[last][r] = (hist[last][r] || 0) + 1;
  prev = r;
  last = r;
  cnt[r] = (cnt[r] || 0) + 1;
}

var min = ROUNDS, max = 0, sum = 0;
for (var k = 0; k < N; k++) {
  var c = cnt[k] || 0;
  if (c < min) min = c;
  if (c > max) max = c;
  sum += c;
}

var expect = ROUNDS / N;
var dev = ((max - min) / expect * 100).toFixed(1);

console.log('样本 ' + ROUNDS + ' 次 / ' + N + ' 个号');
console.log('期望每个号 ' + expect.toFixed(0) + ' 次');
console.log('实际最少 ' + min + '，最多 ' + max);
console.log('极差占期望 ' + dev + '%');
console.log('连续重复次数 ' + dup);
console.log('总和 ' + sum + '（应等于样本数）');

var pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('  PASS  ' + name); }
  else { fail++; console.log('  FAIL  ' + name + (extra ? ('  -> ' + extra) : '')); }
}

ok('每个号都被选中过', min > 0, 'min=' + min);
ok('分布均匀（极差 < 期望的 10%）', (max - min) / expect < 0.1, dev + '%');
ok('从不连续重复', dup === 0, 'dup=' + dup);
ok('总次数正确', sum === ROUNDS, sum + ' vs ' + ROUNDS);

var selfDup = 0;
for (var a in hist) {
  if (hist[a][a]) selfDup += hist[a][a];
}
ok('转移矩阵对角为 0（不可能选回自己）', selfDup === 0, 'self=' + selfDup);

var first = hist[0] || {};
var keys = Object.keys(first);
ok('从任意号出发都能到其余 ' + (N - 1) + ' 个号', keys.length === N - 1, 'keys=' + keys.length);

console.log('');
console.log('总计: PASS ' + pass + ' / FAIL ' + fail);
process.exit(fail ? 1 : 0);
