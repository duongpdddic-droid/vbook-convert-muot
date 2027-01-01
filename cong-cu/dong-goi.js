// Dựng dữ liệu và đóng gói tiện ích.
//   node cong-cu/dong-goi.js tu <jieba/dict.txt>   tạo lại du-lieu/tu-loai.txt từ danh sách từ của jieba (MIT)
//   node cong-cu/dong-goi.js                       dựng thư mục dist/ (thư mục tiện ích hoàn chỉnh)
"use strict";
const fs = require("fs"), path = require("path");
const GOC = path.join(__dirname, "..");
const BANG_SO = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";
const LOAI = { n: "n", nz: "n", nt: "n", ng: "n", an: "n", nr: "N", nrt: "N", nrfg: "N", ns: "S", v: "v", vg: "v", vd: "v", vi: "v", vq: "v", vn: "w", a: "a", ag: "a", ad: "a", b: "b", z: "z", d: "d", dg: "d", df: "d", m: "m", mq: "m", mg: "m", q: "q", r: "r", rr: "r", rz: "r", rg: "r", f: "f", s: "s", t: "t", tg: "t", p: "p", c: "c", i: "i", l: "i", y: "y", e: "y", u: "u", ul: "u", uj: "u", uv: "u", uz: "u", ud: "u", ug: "u", j: "n", o: "i", k: "n", h: "b" };

function docMuc(tep) {
  const ra = [];
  for (const d of fs.readFileSync(path.join(GOC, "du-lieu", tep), "utf8").split("\n")) {
    if (d.startsWith("#")) continue;
    for (const m of d.split(";")) if (m.trim()) ra.push(m.trim());
  }
  return ra;
}

if (process.argv[2] === "tu") {
  const nhom = new Map();
  for (const d of fs.readFileSync(process.argv[3], "utf8").split("\n")) {
    const [w, f, t] = d.split(" ");
    const so = Number(f);
    if (!w || w.length > 4 || !/^[\u4e00-\u9fff]+$/.test(w)) continue;
    const ten = t === "nr" || t === "nrt" || t === "nrfg";
    if (w.length > 1 && so < (ten ? 300 : 20)) continue;
    if (!nhom.has(w[0])) nhom.set(w[0], []);
    const muc = BANG_SO[Math.min(61, Math.floor(Math.log(Math.max(so, 1)) * 3))];
    nhom.get(w[0]).push([w.slice(1), (LOAI[t] || "x") + muc, so]);
  }
  const ra = [...nhom.keys()].sort().map(k => k + nhom.get(k).sort((a, b) => a[0].length - b[0].length || b[2] - a[2]).map(x => x[0] + x[1]).join(""));
  fs.writeFileSync(path.join(GOC, "du-lieu", "tu-loai.txt"), ra.join("\n") + "\n");
  console.log("tu-loai.txt:", ra.length, "nhóm,", fs.statSync(path.join(GOC, "du-lieu", "tu-loai.txt")).size, "byte");
  process.exit(0);
}

function chuoi(s) { // chia chuỗi dài thành nhiều khúc ngắn cho máy chạy JavaScript trên điện thoại
  const k = [];
  for (let i = 0; i < s.length; i += 15000) k.push(JSON.stringify(s.slice(i, i + 15000)));
  return "[" + k.join(",\n") + "].join(\"\")";
}
const ra = path.join(GOC, "dist");
fs.rmSync(ra, { recursive: true, force: true });
fs.mkdirSync(path.join(ra, "src"), { recursive: true });
fs.copyFileSync(path.join(GOC, "tien-ich", "plugin.json"), path.join(ra, "plugin.json"));
fs.copyFileSync(path.join(GOC, "icon.png"), path.join(ra, "icon.png"));
for (const t of fs.readdirSync(path.join(GOC, "src"))) fs.copyFileSync(path.join(GOC, "src", t), path.join(ra, "src", t));
const trung = new Set();
const nghia = docMuc("nghia.txt").filter(m => {
  if (!/^[^=|]+=[^|]*\|.$/.test(m)) throw new Error("Mục sai dạng: " + m);
  const k = m.split("=")[0];
  if (trung.has(k)) return false;
  return trung.add(k);
});
fs.writeFileSync(path.join(ra, "src", "du_lieu.js"),
  "/*\n" + fs.readFileSync(path.join(GOC, "GIAY-PHEP-JIEBA.txt"), "utf8").trim() + "\n*/\n" +
  "var DU_LIEU_TU = " + chuoi(fs.readFileSync(path.join(GOC, "du-lieu", "tu-loai.txt"), "utf8").trim()) + ";\n" +
  "var DU_LIEU_NGHIA = " + chuoi(nghia.join(";")) + ";\n" +
  "var DU_LIEU_DO_THI = " + chuoi(docMuc("do-thi.txt").join(";")) + ";\n");
console.log("dist/ xong:", fs.statSync(path.join(ra, "src", "du_lieu.js")).size, "byte dữ liệu,", nghia.length, "mục nghĩa");
