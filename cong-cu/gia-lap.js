// Giả lập phần vBook mà tiện ích cần, để chạy thử trên máy tính. ĐÂY KHÔNG PHẢI vBook thật:
// Qt.translate ở đây chỉ khớp cụm dài nhất từ trái sang phải như QuickTranslator, với từ điển đưa vào.
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm");

function napTep(tep) {
  const m = new Map();
  if (!fs.existsSync(tep)) return m;
  for (const d of fs.readFileSync(tep, "utf8").replace(/^\ufeff/, "").split(/\r?\n/)) {
    const i = d.indexOf("=");
    if (i > 0 && !d.startsWith("#") && !m.has(d.slice(0, i))) m.set(d.slice(0, i), d.slice(i + 1).split("/")[0].split("¦")[0].trim());
  }
  return m;
}

function taoQt(thuMuc) {
  const VP = napTep(path.join(thuMuc, "Vietphrase.txt")), N = napTep(path.join(thuMuc, "Names.txt"));
  const P = napTep(path.join(thuMuc, "Pronouns.txt")), HV = napTep(path.join(thuMuc, "ChinesePhienAmWords.txt"));
  return {
    translate(text, to, ex) {
      ex = ex || {};
      if (ex.convert_simplified) return { translateText: text };
      let o = "", hoa = !!ex.first_capitalize;
      const segments = [];
      const them = (v, i, L, k) => {
        if (v) {
          if (o && !/[\s“(\n]$/.test(o)) o += " ";
          if (hoa) { v = v[0].toUpperCase() + v.slice(1); hoa = false; }
        }
        segments.push({ srcStart: i, srcLen: L, transStart: o.length, transLen: v.length, type: k });
        o += v;
      };
      for (let i = 0; i < text.length;) {
        const c = text[i];
        if (!/[\u3400-\u9fff]/.test(c)) {
          o = o.trimEnd() + (c === "“" ? " " : "") + ({ "，": ", ", "。": ". ", "！": "! ", "？": "? ", "：": ": ", "、": ", ", "；": "; " }[c] || c);
          if (/[。！？：\n“]/.test(c)) hoa = true;
          i++; continue;
        }
        if (to === "hv") { them(HV.get(c) || c, i, 1, 3); i++; continue; }
        let d = 0;
        for (let L = Math.min(12, text.length - i); L >= 1 && !d; L--) {
          const w = text.substr(i, L);
          if (L > 1 && N.has(w)) { them(N.get(w), i, L, 2); d = L; }
          else if (VP.has(w)) { them(VP.get(w), i, L, 1); d = L; }
          else if (P.has(w)) { them(P.get(w), i, L, 1); d = L; }
        }
        if (!d) { them(HV.get(c) || c, i, 1, 3); d = 1; }
        i += d;
      }
      return { translateText: o.trim(), segments };
    }
  };
}

function napTienIch(thuMuc, Qt, them) {
  const doc = t => fs.readFileSync(path.join(thuMuc, "src", t), "utf8");
  const ma = doc("translate.js").replace(/load\("([^"]+)"\);/g, (m, t) => doc(t));
  const mt = Object.assign({
    Qt, Log: { log: x => console.error("[log]", x) }, tra_tung_cum: "true",
    Response: { success: d => ({ code: 0, data: d }), error: m => ({ code: 1, data: m }) }
  }, them || {});
  vm.createContext(mt);
  vm.runInContext(ma, mt);
  return mt;
}
module.exports = { taoQt, napTienIch };

// node cong-cu/gia-lap.js <thư mục từ điển> <tệp chữ Trung, mỗi dòng một câu> [tien-hiep|do-thi]  -> in bảng so sánh
if (require.main === module) {
  const Qt = taoQt(process.argv[2]), t = napTienIch(path.join(__dirname, "..", "dist"), Qt);
  const dong = fs.readFileSync(process.argv[3], "utf8").trim().split("\n");
  const r = t.execute(dong.join("\n"), "zh", "vi", "chapterContent", "", process.argv[4] || "");
  if (r.code) { console.error(r); process.exit(1); }
  const moi = r.data.text.split("\n");
  console.log("| Câu gốc | Khớp cụm dài nhất | Tiện ích |\n| --- | --- | --- |");
  dong.forEach((d, i) => console.log("| " + d + " | " + Qt.translate(d, "vp", { first_capitalize: true }).translateText + " | " + moi[i] + " |"));
}
