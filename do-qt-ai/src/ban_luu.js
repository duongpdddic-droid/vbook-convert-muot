// Đọc các bản dịch vBook đang giữ của chương. Chỉ đọc trên máy, không gọi mạng. ES5.
function sachChu(s) {
    return String(s || "").replace(/<br\s*\/?>|<\/(?:p|div|h\d)>/gi, "\n").replace(/<[^>]+>/g, "").replace(/&nbsp;|\u00a0|\u3000/g, " ").replace(/&quot;/g, "\"").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&").replace(/\r/g, "");
}
function dongCoChu(s) {
    var a = s.split("\n"), ra = [], i, d;
    for (i = 0; i < a.length; i++) { d = a[i].replace(/^\s+|\s+$/g, ""); if (d) ra.push(d); }
    return ra;
}
function boTrang(s) { return s.replace(/\s+/g, ""); }
function khoaCua(o) { var ra = [], k; for (k in o) ra.push(String(k)); return ra; }
// Các vị trí chương nên xem trước: chương đọc gần nhất rồi lan ra hai bên
function cacViTri(info, xa) {
    var g = Number(info && info.lastReadChapterIndex) || 0, ra = [g], i;
    for (i = 1; i <= xa; i++) { ra.push(g + i); if (g - i >= 0) ra.push(g - i); }
    return ra;
}
function layChuong(vt) {
    try { var c = localBook.getChapterContent(vt); return c && c.content ? c.content : null; } catch (e) { return null; }
}
// Chương có bản gốc chứa text; null nếu không thấy
function timChuong(text, info, xa) {
    var d = dongCoChu(sachChu(text)), i, c, vt = cacViTri(info, xa);
    if (!d.length) return null;
    var dau = boTrang(d[0]), cuoi = boTrang(d[d.length - 1]);
    for (i = 0; i < vt.length; i++) {
        c = layChuong(vt[i]);
        if (!c || !c.raw) continue;
        var g = boTrang(sachChu(c.raw));
        if (g.indexOf(dau) >= 0 && g.indexOf(cuoi) >= 0) return { viTri: vt[i], ban: c };
    }
    return null;
}
