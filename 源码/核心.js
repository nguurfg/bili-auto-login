(function () {
  'use strict';

  var RAW = (typeof BZ_ACCOUNTS !== 'undefined' && BZ_ACCOUNTS) ? BZ_ACCOUNTS : [];

  var K_IDX = 'bz_al_idx';
  var K_LAST = 'bz_al_last';
  var K_MODE = 'bz_al_mode';
  var K_FIXED = 'bz_al_fixed';
  var K_FORCE = 'bz_al_force';
  var K_KICK = 'bz_al_kick';
  var K_UI = 'bz_al_ui';
  var K_TOAST = 'bz_al_toast';
  var K_EXTRA = 'bz_al_extra';
  var K_GUARD = 'bz_al_guard';
  var S_STAGE = 'bz_al_stage';
  var S_TRIED = 'bz_al_tried';
  var S_CNT = 'bz_al_cnt';
  var S_KICKED = 'bz_al_kicked';
  var TAG = 'bz_al';
  var MAX_TRY = 8;
  var DAY = 86400000;
  var CK = ['SESSDATA', 'bili_jct', 'DedeUserID', 'DedeUserID__ckMd5', 'sid', 'default_sites'];

  function lsGet(k, d) {
    try {
      var v = localStorage.getItem(k);
      return (v === null || v === '') ? d : v;
    } catch (e) { return d; }
  }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function lsDel(k) { try { localStorage.removeItem(k); } catch (e) {} }
  function ssGet(k, d) {
    try {
      var v = sessionStorage.getItem(k);
      return (v === null || v === '') ? d : v;
    } catch (e) { return d; }
  }
  function ssSet(k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} }
  function ssDel(k) { try { sessionStorage.removeItem(k); } catch (e) {} }

  function ckGet(name) {
    var re = new RegExp('(?:^|;\\s*)' + name.replace(/([.*+?^${}()|\[\]\\])/g, '\\$1') + '=([^;]*)');
    var m = document.cookie.match(re);
    return m ? m[1] : '';
  }

  function ckSet(name, value) {
    var tail = '; expires=' + new Date(Date.now() + 180 * DAY).toUTCString() + '; path=/';
    document.cookie = name + '=' + value + tail + '; domain=.bilibili.com; SameSite=Lax';
  }

  function sameVal(a, b) {
    if (a === b) return true;
    try { return decodeURIComponent(a) === decodeURIComponent(b); } catch (e) { return false; }
  }

  function norm(raw, n) {
    if (!raw || typeof raw !== 'object') return null;
    if (raw.enable === false) return null;
    var o = { name: '', cookies: {}, src: 'file' };
    var i, k;
    if (raw.cookie_info && raw.cookie_info.cookies && raw.cookie_info.cookies.length) {
      var cs = raw.cookie_info.cookies;
      for (i = 0; i < cs.length; i++) {
        if (cs[i] && cs[i].name && cs[i].value !== undefined && cs[i].value !== null) {
          o.cookies[cs[i].name] = String(cs[i].value);
        }
      }
      if (!o.cookies.SESSDATA) return null;
      if (raw.name) o.name = String(raw.name);
      else if (raw.email) o.name = String(raw.email);
      else if (raw.mid) o.name = 'mid ' + raw.mid;
      else o.name = '账号 ' + (n + 1);
      return o;
    }
    for (i = 0; i < CK.length; i++) {
      k = CK[i];
      if (raw[k]) o.cookies[k] = String(raw[k]);
    }
    if (!o.cookies.SESSDATA) return null;
    if (raw.name) o.name = String(raw.name);
    else if (o.cookies.DedeUserID) o.name = 'mid ' + o.cookies.DedeUserID;
    else o.name = '账号 ' + (n + 1);
    return o;
  }

  var POOL = [];

  function rebuildPool() {
    POOL = [];
    var i, a;
    for (i = 0; i < RAW.length; i++) {
      a = norm(RAW[i], i);
      if (a) { a.idx = POOL.length; POOL.push(a); }
    }
    var extra = [];
    try { extra = JSON.parse(lsGet(K_EXTRA, '[]')); } catch (e) { extra = []; }
    if (!extra || extra.length === undefined) extra = [];
    for (i = 0; i < extra.length; i++) {
      a = norm(extra[i], POOL.length);
      if (a) { a.idx = POOL.length; a.src = 'extra'; POOL.push(a); }
    }
  }

  function applyAcc(acc) {
    var i, k, v;
    for (i = 0; i < CK.length; i++) {
      k = CK[i];
      v = acc.cookies[k];
      if (v) ckSet(k, v);
    }
    if (!sameVal(ckGet('SESSDATA'), acc.cookies.SESSDATA)) {
      var tail = '; expires=' + new Date(Date.now() + 180 * DAY).toUTCString() + '; path=/';
      for (i = 0; i < CK.length; i++) {
        k = CK[i];
        v = acc.cookies[k];
        if (v) document.cookie = k + '=' + v + tail;
      }
    }
    return sameVal(ckGet('SESSDATA'), acc.cookies.SESSDATA);
  }

  function pickIdx() {
    var n = POOL.length;
    if (!n) return -1;
    var mode = lsGet(K_MODE, 'random');
    if (mode === 'random') {
      if (n === 1) return 0;
      var last = parseInt(lsGet(K_LAST, '-1'), 10);
      if (isNaN(last) || last < 0 || last >= n) return Math.floor(Math.random() * n);
      var r = Math.floor(Math.random() * (n - 1));
      if (r >= last) r++;
      return r;
    }
    if (mode === 'fixed') {
      var f = parseInt(lsGet(K_FIXED, '0'), 10);
      if (isNaN(f)) f = 0;
      return ((f % n) + n) % n;
    }
    var i = parseInt(lsGet(K_IDX, '0'), 10);
    if (isNaN(i)) i = 0;
    return ((i % n) + n) % n;
  }

  function guardOk() {
    var now = Date.now();
    var o = { t: 0, n: 0 };
    try { o = JSON.parse(lsGet(K_GUARD, '{"t":0,"n":0}')); } catch (e) { o = { t: 0, n: 0 }; }
    if (!o || typeof o.t !== 'number' || typeof o.n !== 'number') o = { t: 0, n: 0 };
    if (now - o.t > 10000) o = { t: now, n: 0 };
    o.n = o.n + 1;
    lsSet(K_GUARD, JSON.stringify(o));
    return o.n <= MAX_TRY;
  }

  function navCheck(cb) {
    var done = false;
    function fin(ok, data) {
      if (done) return;
      done = true;
      cb(ok, data);
    }
    try {
      var x = new XMLHttpRequest();
      x.open('GET', 'https://api.bilibili.com/x/web-interface/nav?t=' + Date.now(), true);
      x.withCredentials = true;
      x.timeout = 8000;
      x.onreadystatechange = function () {
        if (x.readyState !== 4) return;
        if (x.status !== 200) { fin(true, null); return; }
        try {
          var d = JSON.parse(x.responseText);
          fin(!!(d && d.code === 0 && d.data && d.data.isLogin === true), d && d.data);
        } catch (e) { fin(false, null); }
      };
      x.ontimeout = function () { fin(true, null); };
      x.onerror = function () { fin(true, null); };
      x.send();
    } catch (e) { fin(true, null); }
  }

  function forceLogout(jct, cb) {
    if (typeof jct === 'function') { cb = jct; jct = ckGet('bili_jct'); }
    var done = false;
    function fin() { if (done) return; done = true; cb(); }
    if (!jct) { fin(); return; }
    try {
      var x = new XMLHttpRequest();
      x.open('POST', 'https://passport.bilibili.com/login/exit/v2', true);
      x.withCredentials = true;
      x.timeout = 8000;
      x.setRequestHeader('Content-Type', 'application/x-www-form-urlencoded');
      x.onreadystatechange = function () {
        if (x.readyState === 4) fin();
      };
      x.ontimeout = fin;
      x.onerror = fin;
      x.send('biliCSRF=' + encodeURIComponent(jct));
    } catch (e) { fin(); }
  }

  function reloadPage() {
    try { location.replace(location.href); } catch (e) { location.reload(); }
  }

  function inject() {
    if (!POOL.length) return false;
    if (!guardOk()) return false;

    var cnt = parseInt(ssGet(S_CNT, '0'), 10);
    if (isNaN(cnt)) cnt = 0;
    if (cnt >= MAX_TRY) { ssDel(S_CNT); ssDel(S_TRIED); ssDel(S_STAGE); return false; }

    var tried = [];
    try { tried = JSON.parse(ssGet(S_TRIED, '[]')); } catch (e) { tried = []; }
    if (!tried || tried.length === undefined) tried = [];
    if (tried.length >= POOL.length) { ssDel(S_CNT); ssDel(S_TRIED); ssDel(S_STAGE); return false; }

    var idx = pickIdx();
    if (idx < 0) return false;
    var g = 0;
    while (tried.indexOf(idx) >= 0 && g < POOL.length) {
      idx = (idx + 1) % POOL.length;
      g++;
    }
    if (tried.indexOf(idx) >= 0) return false;

    var acc = POOL[idx];
    var oldJct = ckGet('bili_jct');
    if (!applyAcc(acc)) {
      if (lsGet(K_KICK, '1') === '1' && ssGet(S_KICKED, '') !== '1') {
        ssSet(S_KICKED, '1');
        ssSet(S_STAGE, 'relogin');
        lsSet(K_LAST, String(idx));
        forceLogout(oldJct, function () {
          setTimeout(reloadPage, 300);
        });
        return true;
      }
      toast('Cookie 写入被 HttpOnly 拦截：先在 B 站点一次退出，或在面板关掉踢号后手动清站点数据');
      return false;
    }

    ssDel(S_KICKED);
    document.cookie = TAG + '=1; expires=' + new Date(Date.now() + 180 * DAY).toUTCString() + '; path=/; domain=.bilibili.com';

    tried.push(idx);
    ssSet(S_TRIED, JSON.stringify(tried));
    ssSet(S_CNT, String(cnt + 1));
    ssSet(S_STAGE, 'verify');
    lsSet(K_LAST, String(idx));

    reloadPage();
    return true;
  }

  function verify() {
    var done = false;
    var last = parseInt(lsGet(K_LAST, '0'), 10);
    if (isNaN(last) || last < 0 || last >= POOL.length) last = 0;

    function finish(ok, data) {
      if (done) return;
      done = true;
      if (ok) {
        ssDel(S_TRIED);
        ssDel(S_CNT);
        ssDel(S_STAGE);
        ssDel(S_KICKED);
        if (POOL.length && lsGet(K_MODE, 'random') === 'rotate') {
          lsSet(K_IDX, String((last + 1) % POOL.length));
        }
        if (lsGet(K_TOAST, '1') === '1') {
          toast('已自动登录 · ' + (POOL[last] ? POOL[last].name : ('#' + last)));
        }
        panel();
      } else {
        if (POOL.length) lsSet(K_IDX, String((last + 1) % POOL.length));
        toast('账号 ' + (last + 1) + ' 失效，切换下一个');
        setTimeout(function () { inject(); }, 500);
      }
    }

    navCheck(function (isLogin, data) {
      var ok = isLogin;
      if (ok && POOL[last] && POOL[last].cookies.DedeUserID && data) {
        if (String(data.mid) !== String(POOL[last].cookies.DedeUserID)) ok = false;
      }
      finish(ok, data);
    });
  }

  function toast(msg) {
    if (lsGet(K_TOAST, '1') !== '1') return;
    if (!document.body) return;
    var box = document.createElement('div');
    box.textContent = msg;
    box.style.cssText = 'position:fixed;right:16px;top:16px;z-index:2147483600;padding:8px 14px;background:rgba(0,0,0,.8);color:#fff;font:13px/1.6 system-ui,-apple-system,"PingFang SC",sans-serif;border-radius:8px;pointer-events:none;opacity:1;transition:opacity .4s;max-width:60vw;';
    document.body.appendChild(box);
    setTimeout(function () { box.style.opacity = '0'; }, 2400);
    setTimeout(function () {
      if (box.parentNode) box.parentNode.removeChild(box);
    }, 3000);
  }

  function mkBtn(text, bg, fg) {
    var b = document.createElement('button');
    b.type = 'button';
    b.textContent = text;
    b.style.cssText = 'border:0;border-radius:6px;padding:4px 10px;cursor:pointer;font:12px/1.4 system-ui,-apple-system,"PingFang SC",sans-serif;background:' + bg + ';color:' + fg + ';';
    return b;
  }

  function renderCard(card) {
    while (card.firstChild) card.removeChild(card.firstChild);

    var head = document.createElement('div');
    head.style.cssText = 'display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;font-weight:600;font-size:13px;';
    var t = document.createElement('span');
    t.textContent = 'B站账号池 · ' + POOL.length;
    head.appendChild(t);
    var x = mkBtn('×', '#f1f2f3', '#18191c');
    x.onclick = function () { card.style.display = 'none'; };
    head.appendChild(x);
    card.appendChild(head);

    if (!POOL.length) {
      var em = document.createElement('div');
      em.textContent = '账号池为空：编辑 accounts.js 重新打包，或点下方导入粘贴登录 JSON。';
      em.style.cssText = 'color:#9499a0;font-size:12px;padding:8px 0;line-height:1.6;';
      card.appendChild(em);
    }

    var last = parseInt(lsGet(K_LAST, '-1'), 10);

    for (var i = 0; i < POOL.length; i++) {
      var row = document.createElement('div');
      row.style.cssText = 'display:flex;align-items:center;padding:6px 4px;border-bottom:1px solid #f1f2f3;';

      var nm = document.createElement('span');
      nm.textContent = POOL[i].name;
      nm.title = POOL[i].name;
      nm.style.cssText = 'flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:12px;' + (i === last ? 'color:#00aeec;font-weight:600;' : '');
      row.appendChild(nm);

      var mid = document.createElement('span');
      mid.textContent = POOL[i].cookies.DedeUserID || '';
      mid.style.cssText = 'color:#9499a0;font-size:11px;margin:0 8px;white-space:nowrap;';
      row.appendChild(mid);

      (function (n) {
        var b = mkBtn('使用', n === last ? '#00aeec' : '#e3e5e7', n === last ? '#fff' : '#18191c');
        b.onclick = function () {
          var oldJct = ckGet('bili_jct');
          lsSet(K_FIXED, String(n));
          lsSet(K_MODE, 'fixed');
          lsSet(K_LAST, String(n));
          ssDel(S_KICKED);
          if (applyAcc(POOL[n])) {
            document.cookie = TAG + '=1; expires=' + new Date(Date.now() + 180 * DAY).toUTCString() + '; path=/; domain=.bilibili.com';
            reloadPage();
          } else if (lsGet(K_KICK, '1') === '1') {
            forceLogout(oldJct, function () {
              ssSet(S_STAGE, 'relogin');
              setTimeout(reloadPage, 300);
            });
          } else {
            toast('写入失败：浏览器里存在 HttpOnly 的 SESSDATA，先退出登录');
          }
        };
        row.appendChild(b);
      })(i);

      card.appendChild(row);
    }

    var bar = document.createElement('div');
    bar.style.cssText = 'display:flex;flex-wrap:wrap;margin-top:10px;';

    (function () {
      var NAMES = { random: '随机', rotate: '轮换', fixed: '固定' };
      var NEXT = { random: 'rotate', rotate: 'fixed', fixed: 'random' };
      var cur = lsGet(K_MODE, 'random');
      var b = mkBtn('模式 ' + (NAMES[cur] || '随机'), '#f1f2f3', '#18191c');
      b.style.marginRight = '6px';
      b.style.marginBottom = '6px';
      b.onclick = function () {
        lsSet(K_MODE, NEXT[cur] || 'random');
        renderCard(card);
      };
      bar.appendChild(b);
    })();

    (function () {
      var b = mkBtn('强制 ' + (lsGet(K_FORCE, '1') === '1' ? '开' : '关'), '#f1f2f3', '#18191c');
      b.style.marginRight = '6px';
      b.style.marginBottom = '6px';
      b.onclick = function () {
        lsSet(K_FORCE, lsGet(K_FORCE, '1') === '1' ? '0' : '1');
        renderCard(card);
      };
      bar.appendChild(b);
    })();

    (function () {
      var b = mkBtn('踢号 ' + (lsGet(K_KICK, '1') === '1' ? '开' : '关'), '#f1f2f3', '#18191c');
      b.style.marginRight = '6px';
      b.style.marginBottom = '6px';
      b.onclick = function () {
        lsSet(K_KICK, lsGet(K_KICK, '1') === '1' ? '0' : '1');
        renderCard(card);
      };
      bar.appendChild(b);
    })();

    (function () {
      var b = mkBtn('导入', '#00aeec', '#fff');
      b.style.marginRight = '6px';
      b.style.marginBottom = '6px';
      b.onclick = function () {
        var txt = window.prompt('粘贴登录返回的 JSON（完整对象或数组，可多行）');
        if (!txt) return;
        var n = importJSON(txt);
        toast(n ? ('导入 ' + n + ' 个账号') : '没解析出账号');
        renderCard(card);
      };
      bar.appendChild(b);
    })();

    (function () {
      var b = mkBtn('退出', '#f1f2f3', '#18191c');
      b.style.marginBottom = '6px';
      b.onclick = function () {
        clearCookies();
        toast('已清除注入的 Cookie');
      };
      bar.appendChild(b);
    })();

    card.appendChild(bar);

    var tip = document.createElement('div');
    tip.textContent = '控制台：BZLogin.list() / use(n) / mode() / force() / kick()';
    tip.style.cssText = 'margin-top:8px;color:#9499a0;font-size:11px;line-height:1.5;word-break:break-all;';
    card.appendChild(tip);
  }

  function panel() {
    if (lsGet(K_UI, '1') !== '1') return;
    if (document.getElementById('bz-al-wrap')) return;
    if (!document.body) return;

    var wrap = document.createElement('div');
    wrap.id = 'bz-al-wrap';
    wrap.style.cssText = 'position:fixed;left:12px;bottom:120px;z-index:2147483000;';

    var btn = document.createElement('div');
    btn.textContent = '号';
    btn.style.cssText = 'width:40px;height:40px;border-radius:50%;background:rgba(0,0,0,.55);color:#fff;text-align:center;cursor:pointer;user-select:none;font:14px/40px system-ui,-apple-system,"PingFang SC",sans-serif;box-shadow:0 2px 10px rgba(0,0,0,.35);';
    wrap.appendChild(btn);

    var card = document.createElement('div');
    card.style.cssText = 'position:absolute;left:48px;bottom:0;width:288px;max-height:70vh;overflow:auto;background:#fff;color:#18191c;border-radius:10px;box-shadow:0 8px 28px rgba(0,0,0,.28);padding:10px;box-sizing:border-box;';
    card.style.display = 'none';
    wrap.appendChild(card);

    btn.onclick = function () {
      if (card.style.display === 'none') {
        renderCard(card);
        card.style.display = 'block';
      } else {
        card.style.display = 'none';
      }
    };

    document.body.appendChild(wrap);
  }

  function clearCookies() {
    var dead = 'Thu, 01 Jan 1970 00:00:00 GMT';
    for (var i = 0; i < CK.length; i++) {
      document.cookie = CK[i] + '=; expires=' + dead + '; path=/; domain=.bilibili.com';
      document.cookie = CK[i] + '=; expires=' + dead + '; path=/';
    }
    document.cookie = TAG + '=; expires=' + dead + '; path=/; domain=.bilibili.com';
    document.cookie = TAG + '=; expires=' + dead + '; path=/';
  }

  function importJSON(txt) {
    var t = String(txt || '').replace(/^\s+|\s+$/g, '');
    if (!t) return 0;
    var arr = [];
    try {
      var one = JSON.parse(t);
      if (one && typeof one === 'object') arr = (one.length !== undefined) ? one : [one];
    } catch (e) {
      var lines = t.split(/\n+/);
      for (var i = 0; i < lines.length; i++) {
        var L = lines[i].replace(/^\s+|\s+$/g, '');
        if (!L) continue;
        try {
          var o = JSON.parse(L);
          if (o && typeof o === 'object') arr.push(o);
        } catch (e2) {}
      }
    }
    if (!arr.length) return 0;
    var extra = [];
    try { extra = JSON.parse(lsGet(K_EXTRA, '[]')); } catch (e) { extra = []; }
    if (!extra || extra.length === undefined) extra = [];
    var added = 0;
    for (var j = 0; j < arr.length; j++) {
      if (norm(arr[j], 0)) {
        extra.push(arr[j]);
        added++;
      }
    }
    if (added) lsSet(K_EXTRA, JSON.stringify(extra));
    rebuildPool();
    return added;
  }

  function onReady(fn) {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', fn, false);
    } else {
      setTimeout(fn, 0);
    }
  }

  function boot() {
    if (window.top !== window.self) return;
    var h = location.hostname;
    if (!/(^|\.)bilibili\.com$/.test(h)) return;
    if (/^(api|app|grpc|data|s1|i0|i1|i2|t1|t2)\./.test(h)) return;

    rebuildPool();

    if (!POOL.length) { onReady(panel); return; }

    var stage = ssGet(S_STAGE, '');

    if (stage === 'relogin') {
      ssDel(S_STAGE);
      ssDel(S_TRIED);
      inject();
      return;
    }

    if (stage === 'verify') {
      ssDel(S_STAGE);
      onReady(function () { setTimeout(verify, 700); });
      return;
    }

    var force = lsGet(K_FORCE, '1') === '1';
    var has = !!ckGet('SESSDATA');
    var ours = ckGet(TAG) === '1';

    if (!force && has && !ours) { onReady(panel); return; }

    if (!force && !has) {
      onReady(function () {
        navCheck(function (isLogin) {
          if (isLogin) { panel(); return; }
          inject();
        });
      });
      return;
    }

    if (inject()) return;
    onReady(panel);
  }

  try {
    window.BZLogin = {
      list: function () {
        var r = [];
        for (var i = 0; i < POOL.length; i++) {
          r.push({ idx: i, name: POOL[i].name, mid: POOL[i].cookies.DedeUserID || '', src: POOL[i].src });
        }
        return r;
      },
      use: function (n) {
        n = parseInt(n, 10);
        if (isNaN(n) || n < 0 || n >= POOL.length) return false;
        var oldJct = ckGet('bili_jct');
        lsSet(K_FIXED, String(n));
        lsSet(K_MODE, 'fixed');
        lsSet(K_LAST, String(n));
        ssDel(S_KICKED);
        if (!applyAcc(POOL[n])) {
          if (lsGet(K_KICK, '1') !== '1') return false;
          forceLogout(oldJct, function () {
            ssSet(S_STAGE, 'relogin');
            setTimeout(reloadPage, 300);
          });
          return true;
        }
        document.cookie = TAG + '=1; expires=' + new Date(Date.now() + 180 * DAY).toUTCString() + '; path=/; domain=.bilibili.com';
        reloadPage();
        return true;
      },
      next: function () {
        var n = POOL.length;
        if (!n) return false;
        var cur = parseInt(lsGet(K_LAST, '0'), 10);
        if (isNaN(cur)) cur = 0;
        return this.use((cur + 1) % n);
      },
      mode: function (m) {
        if (m === undefined) return lsGet(K_MODE, 'random');
        lsSet(K_MODE, String(m));
        return String(m);
      },
      force: function (v) {
        if (v === undefined) return lsGet(K_FORCE, '1') === '1';
        lsSet(K_FORCE, v ? '1' : '0');
        return !!v;
      },
      kick: function (v) {
        if (v === undefined) return lsGet(K_KICK, '1') === '1';
        lsSet(K_KICK, v ? '1' : '0');
        return !!v;
      },
      ui: function (v) {
        if (v === undefined) return lsGet(K_UI, '1') === '1';
        lsSet(K_UI, v ? '1' : '0');
        return !!v;
      },
      toast: function (v) {
        if (v === undefined) return lsGet(K_TOAST, '1') === '1';
        lsSet(K_TOAST, v ? '1' : '0');
        return !!v;
      },
      importJSON: importJSON,
      clear: clearCookies,
      panel: panel,
      logout: function () {
        forceLogout(function () { toast('已调用退出接口'); });
        return true;
      },
      reload: reloadPage,
      pool: function () { return POOL; },
      version: '1.1.0'
    };
  } catch (e) {}

  boot();
})();
