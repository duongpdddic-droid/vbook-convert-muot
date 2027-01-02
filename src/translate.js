load("du_lieu.js");
load("bo_dich.js");
load("xung_ho.js");

function tuRieng() {
    // Từ người đọc sửa riêng cho truyện đang đọc luôn được ưu tiên.
    var ra = {};
    function gom(ds, loai) {
        if (!ds) return;
        for (var k in ds) {
            var v = ds[k];
            if (v) ra[String(k)] = [String(v).split("/")[0], loai];
        }
    }
    try { gom(localBook.getQtVietPhrases(), ""); } catch (e1) { }
    try { gom(localBook.getNames(), "N"); } catch (e2) { }
    try { gom(localBook.getQtNames(), "N"); } catch (e3) { }
    return ra;
}

// Điều đã biết về truyện đang đọc (cổ đại hay hiện đại, ai là nam ai là nữ), giữ trên máy để các chương khớp nhau.
function docNho() {
    var r = { c: 0, h: 0, g: {}, khoa: "", goiY: "" };
    try {
        var b = localBook.getInfo();
        if (!b) return r;
        r.khoa = "xh_" + String(b.id);
        try { r.goiY = JSON.stringify([b.name, b.description]); } catch (e0) { }
        var s = localStorage.getItem(r.khoa);
        if (s) { var o = JSON.parse(String(s)); r.c = Number(o.c) || 0; r.h = Number(o.h) || 0; r.g = o.g || {}; }
    } catch (e) { }
    return r;
}
function ghiNhoTruyen(r) {
    if (!r.khoa) return;
    try {
        var ds = [], g = {}, k;
        for (k in r.g) if (co(r.g, k)) ds.push(k);
        ds.sort(function (a, b) { return r.g[b][0] + r.g[b][1] - r.g[a][0] - r.g[a][1]; });
        for (k = 0; k < ds.length && k < 60; k++) g[ds[k]] = r.g[ds[k]];
        localStorage.setItem(r.khoa, JSON.stringify({ c: Math.round(r.c * 10) / 10, h: Math.round(r.h * 10) / 10, g: g }), true);
    } catch (e) { }
}

function dichSan(text, source) {
    // Cách dịch có sẵn của vBook, dùng cho tên truyện, thẻ loại và khi có lỗi.
    var r = Qt.translate(text, "vp", { first_capitalize: true, chapter_name: source === "tableOfContent" && text.indexOf("\n") < 0 });
    return r ? String(r.translateText || "") : "";
}

function execute(text, from, to, source, model, style) {
    text = String(text || "");
    if (!text) return Response.success("");
    if (to && String(to) !== "vi") return Response.error("Tiện ích này chỉ dịch sang tiếng Việt");
    source = String(source || "");
    if (source === "discovery" || (source === "detail" && text.length <= 24 && !/[，。！？\n]/.test(text))) {
        var ngan = dichSan(text, source);
        if (ngan) return Response.success(ngan);
    }
    var kq = null;
    try {
        var nho = docNho();
        kq = dichVan(text, String(style || "tu-dong"), tuRieng(), nho, nho.goiY);
        if (source === "chapterContent") ghiNhoTruyen(nho);
    } catch (e) {
        Log.log("Lỗi bộ dịch, dùng cách dịch có sẵn: " + e);
    }
    if (!kq || !kq.text) {
        var san = dichSan(text, source);
        if (san) return Response.success(san);
        return Response.error("vBook chưa có từ điển dịch. Vào phần Quick translate của vBook để cài từ điển trước.");
    }
    var vt = true;
    try { vt = String(tra_tung_cum) !== "false"; } catch (e4) { }
    return Response.success(vt ? kq : kq.text);
}
