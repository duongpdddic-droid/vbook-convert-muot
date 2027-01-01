load("du_lieu.js");
load("bo_dich.js");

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
        kq = dichVan(text, String(style || "tien-hiep"), tuRieng());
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
