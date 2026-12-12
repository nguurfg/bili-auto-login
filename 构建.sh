#!/bin/bash
set -e
cd "$(dirname "$0")"
mkdir -p 成品 账号池

node -e '
var fs = require("fs");
var path = require("path");
var dir = "账号池/原始";
var list = [];
function slim(o) {
  if (!o || typeof o !== "object") return o;
  if (o.cookie_info && o.cookie_info.cookies) {
    return {
      name: o.name || "",
      email: o.email || "",
      mid: o.mid || 0,
      cookie_info: { cookies: o.cookie_info.cookies }
    };
  }
  return o;
}
if (fs.existsSync(dir)) {
  var files = fs.readdirSync(dir).filter(function (f) { return /\.json$/i.test(f); });
  files.sort(function (a, b) {
    var ma = a.match(/账号(\d+)/);
    var mb = b.match(/账号(\d+)/);
    if (ma && mb) return parseInt(ma[1], 10) - parseInt(mb[1], 10);
    if (ma) return -1;
    if (mb) return 1;
    return a < b ? -1 : (a > b ? 1 : 0);
  });
  for (var i = 0; i < files.length; i++) {
    var f = files[i];
    try {
      var txt = fs.readFileSync(path.join(dir, f), "utf8").replace(/^\uFEFF/, "");
      var o = JSON.parse(txt);
      if (Object.prototype.toString.call(o) === "[object Array]") {
        for (var j = 0; j < o.length; j++) list.push(slim(o[j]));
      } else {
        list.push(slim(o));
      }
    } catch (e) {
      console.error("  跳过 " + f + " -> " + e.message);
    }
  }
}
fs.writeFileSync("账号池/账号池.js", "var BZ_ACCOUNTS = " + JSON.stringify(list, null, 2) + ";\n");
console.log("账号数: " + list.length + "（来自 账号池/原始）");
'

OUT="成品/B站自动登录.user.js"
cat 源码/头信息.txt > "$OUT"
printf '\n' >> "$OUT"
cat 账号池/账号池.js >> "$OUT"
printf '\n' >> "$OUT"
cat 源码/核心.js >> "$OUT"
printf '\n' >> "$OUT"

BYTES=$(wc -c < "$OUT")
LINES=$(wc -l < "$OUT")
echo "产物: $OUT"
echo "体积: $BYTES 字节 / $LINES 行"
node --check "$OUT" && echo "语法: 通过"
