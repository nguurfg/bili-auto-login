var fs = require('fs');
var vm = require('vm');
var path = require('path');

var root = path.join(__dirname, '..');
var coreSrc = fs.readFileSync(path.join(root, '源码/核心.js'), 'utf8');

var accountsSrc = 'var BZ_ACCOUNTS = ' + JSON.stringify([{
  name: '账号1',
  email: 'test@example.com',
  mid: 1802508163,
  cookie_info: {
    cookies: [
      { name: 'SESSDATA', value: 'a2b70987%2C1812626394%2C9506c1c1CjCo6kKSspFPy852FZDEZoJvZ' },
      { name: 'bili_jct', value: 'b430c1c274360dfa87e9bd4c8b681c82' },
      { name: 'DedeUserID', value: '1802508163' },
      { name: 'DedeUserID__ckMd5', value: '01f3fa71afeee9e9' },
      { name: 'sid', value: '53lokjcx' },
      { name: 'default_sites', value: '%5B%22CN%22%2C%22OVERSEAS%22%5D' }
    ]
  }
}]) + ';\n';

var jar = {};
var reloaded = null;
var blockWrite = false;
var xhrLog = [];
var xhrResult = { code: 0, message: 'OK', data: { isLogin: true, mid: 1802508163, uname: 'bili_65624024165' } };

function mkStore() {
  var m = {};
  return {
    getItem: function (k) { return Object.prototype.hasOwnProperty.call(m, k) ? m[k] : null; },
    setItem: function (k, v) { m[k] = String(v); },
    removeItem: function (k) { delete m[k]; },
    _dump: function () { return m; }
  };
}

var localStorage = mkStore();
var sessionStorage = mkStore();

var doc = {
  readyState: 'complete',
  body: null,
  cookie: '',
  addEventListener: function () {},
  getElementById: function () { return null; },
  createElement: function (tag) {
    return {
      tagName: tag,
      style: { cssText: '' },
      childNodes: [],
      firstChild: null,
      textContent: '',
      appendChild: function (c) { this.childNodes.push(c); this.firstChild = this.childNodes[0]; return c; },
      removeChild: function (c) { this.childNodes.pop(); this.firstChild = this.childNodes[0] || null; },
      setAttribute: function () {},
      onclick: null
    };
  }
};

Object.defineProperty(doc, 'cookie', {
  get: function () {
    var out = [];
    for (var k in jar) out.push(k + '=' + jar[k]);
    return out.join('; ');
  },
  set: function (v) {
    var first = String(v).split(';')[0];
    var i = first.indexOf('=');
    if (i < 0) return;
    var name = first.slice(0, i).replace(/^\s+|\s+$/g, '');
    var val = first.slice(i + 1);
    if (/expires=Thu, 01 Jan 1970/.test(v) || val === '') { delete jar[name]; return; }
    if (blockWrite && name === 'SESSDATA') return;
    jar[name] = val;
  }
});

function XHR() {
  this.readyState = 0;
  this.status = 0;
  this.responseText = '';
  this.withCredentials = false;
  this.timeout = 0;
  this.method = '';
  this.url = '';
  this.body = '';
}
XHR.prototype.open = function (m, u) {
  this.method = m;
  this.url = u;
  this.readyState = 1;
};
XHR.prototype.setRequestHeader = function () {};
XHR.prototype.send = function (b) {
  var self = this;
  this.body = b || '';
  xhrLog.push({ m: this.method, u: this.url, b: this.body });
  this.readyState = 4;
  this.status = 200;
  if (/login\/exit\/v2/.test(this.url)) {
    this.responseText = JSON.stringify({ code: 0, message: '0', ttl: 1, data: { redirectUrl: 'https://www.bilibili.com' } });
  } else {
    this.responseText = JSON.stringify(xhrResult);
  }
  setTimeout(function () {
    if (self.onreadystatechange) self.onreadystatechange();
  }, 0);
};

var sandbox = {
  console: console,
  setTimeout: setTimeout,
  Date: Date,
  Math: Math,
  JSON: JSON,
  RegExp: RegExp,
  String: String,
  Number: Number,
  parseInt: parseInt,
  isNaN: isNaN,
  decodeURIComponent: decodeURIComponent,
  XMLHttpRequest: XHR,
  localStorage: localStorage,
  sessionStorage: sessionStorage,
  location: {
    hostname: 'www.bilibili.com',
    href: 'https://www.bilibili.com/',
    replace: function (u) { reloaded = u; },
    reload: function () { reloaded = 'reload'; }
  }
};
sandbox.window = sandbox;
sandbox.document = doc;
sandbox.global = sandbox;

var ctx = vm.createContext(sandbox);

function run() {
  vm.runInContext(accountsSrc, ctx, { filename: 'accounts.js' });
  vm.runInContext(coreSrc, ctx, { filename: 'core.js' });
}

var pass = 0;
var fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('  PASS  ' + name); }
  else { fail++; console.log('  FAIL  ' + name + (extra ? ('  -> ' + extra) : '')); }
}

console.log('--- 第一轮：首次进入，应注入 cookie 并触发 reload ---');
run();

var list = ctx.window.BZLogin.list();
ok('账号池解析出 1 个账号', list.length === 1, JSON.stringify(list));
ok('账号名取到 账号1', list[0] && list[0].name === '账号1', list[0] && list[0].name);
ok('mid 解析正确', list[0] && list[0].mid === '1802508163', list[0] && list[0].mid);
ok('SESSDATA 已写入', /^a2b70987%2C1812626394%2C/.test(jar.SESSDATA || ''), jar.SESSDATA && jar.SESSDATA.slice(0, 30));
ok('bili_jct 已写入', jar.bili_jct === 'b430c1c274360dfa87e9bd4c8b681c82', jar.bili_jct);
ok('DedeUserID 已写入', jar.DedeUserID === '1802508163', jar.DedeUserID);
ok('标记 cookie 已写入', jar.bz_al === '1', jar.bz_al);
ok('触发了 location.replace', reloaded === 'https://www.bilibili.com/', String(reloaded));
ok('stage 置为 verify', sessionStorage.getItem('bz_al_stage') === 'verify', sessionStorage.getItem('bz_al_stage'));
ok('已试列表记录 idx=0', sessionStorage.getItem('bz_al_tried') === '[0]', sessionStorage.getItem('bz_al_tried'));

console.log('--- 第二轮：模拟 reload 后，应走 verify 并通过 ---');
reloaded = null;
run();

setTimeout(function () {
  ok('第二轮未再次 reload（不会死循环）', reloaded === null, String(reloaded));
  ok('verify 通过后清空 tried', sessionStorage.getItem('bz_al_tried') === null, sessionStorage.getItem('bz_al_tried'));
  ok('verify 通过后清空 cnt', sessionStorage.getItem('bz_al_cnt') === null, sessionStorage.getItem('bz_al_cnt'));
  ok('随机模式不写轮换索引', localStorage.getItem('bz_al_idx') === null, String(localStorage.getItem('bz_al_idx')));
  ok('当前账号记录为 0', localStorage.getItem('bz_al_last') === '0', localStorage.getItem('bz_al_last'));
  ok('默认模式是随机', ctx.window.BZLogin.mode() === 'random', ctx.window.BZLogin.mode());

  console.log('--- 第三轮：导入第二个账号（简化对象格式） ---');
  var n = ctx.window.BZLogin.importJSON(JSON.stringify({
    name: '测试号B',
    SESSDATA: 'zzz%2C9999999999%2Cabcdef',
    bili_jct: 'deadbeef',
    DedeUserID: '999999'
  }));
  ok('importJSON 返回 1', n === 1, String(n));
  var list2 = ctx.window.BZLogin.list();
  ok('账号池变成 2 个', list2.length === 2, JSON.stringify(list2));
  ok('第二个账号名正确', list2[1] && list2[1].name === '测试号B', list2[1] && list2[1].name);
  ok('第二个账号来源标记 extra', list2[1] && list2[1].src === 'extra', list2[1] && list2[1].src);

  console.log('--- 第四轮：导入完整登录 JSON（含 cookie_info） ---');
  var n2 = ctx.window.BZLogin.importJSON(JSON.stringify({
    email: 'c@d.com',
    mid: 123,
    cookie_info: { cookies: [
      { name: 'SESSDATA', value: 'full%2C111%2C222' },
      { name: 'bili_jct', value: 'jc1' },
      { name: 'DedeUserID', value: '123' }
    ] }
  }));
  ok('完整 JSON 导入成功', n2 === 1, String(n2));
  ok('账号池变成 3 个', ctx.window.BZLogin.list().length === 3, String(ctx.window.BZLogin.list().length));

  console.log('--- 第五轮：坏数据不应污染池 ---');
  var n3 = ctx.window.BZLogin.importJSON('{"foo":"bar"}');
  ok('无 SESSDATA 被拒', n3 === 0, String(n3));
  ok('账号池仍是 3 个', ctx.window.BZLogin.list().length === 3, String(ctx.window.BZLogin.list().length));

  console.log('--- 第六轮：切号 use(1) 应写第二个号并 reload ---');
  reloaded = null;
  ctx.window.BZLogin.use(1);
  ok('SESSDATA 换成测试号B', jar.SESSDATA === 'zzz%2C9999999999%2Cabcdef', jar.SESSDATA);
  ok('DedeUserID 换成 999999', jar.DedeUserID === '999999', jar.DedeUserID);
  ok('触发 reload', reloaded !== null, String(reloaded));

  console.log('--- 第七轮：nav 返回失效，应换下一个号 ---');
  jar = {};
  sessionStorage = mkStore();
  sandbox.sessionStorage = sessionStorage;
  reloaded = null;
  xhrResult = { code: -101, message: '账号未登录', data: { isLogin: false } };
  sessionStorage.setItem('bz_al_stage', 'verify');
  localStorage.setItem('bz_al_last', '0');
  localStorage.setItem('bz_al_idx', '0');
  run();
  setTimeout(function () {
    ok('失效后未写回被拒账号的 cookie', jar.SESSDATA !== 'a2b70987%2C1812626394%2C9506c1c1', jar.SESSDATA);
    ok('失效后推进了索引', localStorage.getItem('bz_al_idx') !== '0', localStorage.getItem('bz_al_idx'));
    ok('失效后触发 reload 换号', reloaded !== null, String(reloaded));

    console.log('--- 第八轮：HttpOnly 冲突 -> 调退出接口 -> relogin ---');
    jar = { bili_jct: 'oldjct123' };
    blockWrite = true;
    xhrLog = [];
    reloaded = null;
    sessionStorage = mkStore();
    sandbox.sessionStorage = sessionStorage;
    localStorage.setItem('bz_al_kick', '1');
    localStorage.setItem('bz_al_idx', '0');
    localStorage.removeItem('bz_al_stage');
    localStorage.removeItem('bz_al_last');
    run();
    setTimeout(function () {
      var hit = null;
      for (var i = 0; i < xhrLog.length; i++) {
        if (/login\/exit\/v2/.test(xhrLog[i].u)) hit = xhrLog[i];
      }
      ok('调用了退出接口', !!hit, JSON.stringify(xhrLog));
      ok('退出接口用的是旧 bili_jct', hit && hit.b === 'biliCSRF=oldjct123', hit ? hit.b : '');
      ok('stage 置为 relogin', sessionStorage.getItem('bz_al_stage') === 'relogin', sessionStorage.getItem('bz_al_stage'));
      ok('踢号后触发 reload', reloaded !== null, String(reloaded));

      console.log('--- 第九轮：面板 DOM 渲染不应抛异常 ---');
      blockWrite = false;
      localStorage.setItem('bz_al_ui', '1');
      localStorage.setItem('bz_al_last', '0');
      doc.body = doc.createElement('body');
      var panelErr = null;
      try { ctx.window.BZLogin.panel(); } catch (e) { panelErr = e.message; }
      ok('panel() 不抛异常', panelErr === null, String(panelErr));
      var wrap = doc.body.childNodes[0];
      ok('面板容器已挂到 body', !!wrap && wrap.id === 'bz-al-wrap', wrap ? wrap.id : 'null');
      var cardErr = null;
      try {
        if (wrap && wrap.childNodes[0] && wrap.childNodes[0].onclick) wrap.childNodes[0].onclick();
      } catch (e2) { cardErr = e2.message; }
      ok('点击展开渲染卡片不抛异常', cardErr === null, String(cardErr));
      var card = wrap ? wrap.childNodes[1] : null;
      ok('卡片渲染出节点', !!card && card.childNodes.length > 0, card ? String(card.childNodes.length) : 'null');

      console.log('');
      console.log('总计: PASS ' + pass + ' / FAIL ' + fail);
      process.exit(fail ? 1 : 0);
    }, 1000);
  }, 1600);
}, 1300);
