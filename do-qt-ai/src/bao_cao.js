// Lần dò 1 cho biết vBook chỉ giữ bản gốc của chương. Lần 2: xem hàm dịch có sẵn ra chữ giống QT AI tới đâu,
// và tìm mã của QT AI trong tên truyện, tên chương đã dịch.
function thu(ham) { try { return String(ham()); } catch (e) { return "lỗi: " + e; } }
function dichCoSan(s, extra) {
    return thu(function () { var q = Qt.translate(s, "vp", extra); return q ? q.translateText : "không có kết quả"; });
}
function baoCao(text) {
    var ra = ["BẢN THỬ 2: HÀM DỊCH CÓ SẴN CÓ PHẢI LÀ QT AI KHÔNG"], info = null, i, k, d, chon = [];
    try { info = localBook.getInfo(); } catch (e) { ra.push("Lỗi đọc truyện: " + e); }
    if (!info) { ra.push("Không có truyện nào đang mở. Hãy mở từ một truyện."); return ra; }
    ra.push("Các bản của tên truyện: " + thu(function () { return khoaCua(info.name || {}).join(", "); }));
    ra.push("Các bản của tên chương: " + thu(function () {
        var ds = localBook.getTableOfContent(), co = {}, n = 0;
        for (var j = 0; j < ds.length; j++) for (var t in ds[j].title) { if (!co[t]) co[t] = 0; co[t]++; n++; }
        var v = []; for (t in co) v.push(t + " (" + co[t] + ")");
        return v.join(", ");
    }));
    if (!text) {
        var c = layChuong(Number(info.lastReadChapterIndex) || 0);
        text = c && c.raw ? sachChu(c.raw) : "";
    }
    d = dongCoChu(sachChu(text));
    // ưu tiên những dòng có đại từ, đủ dài để so
    for (i = 0; i < d.length && chon.length < 6; i++) if (/[他她]/.test(d[i]) && d[i].length >= 12 && d[i].length <= 90) chon.push(d[i]);
    for (i = 0; i < d.length && !chon.length; i++) if (d[i].length >= 12) chon.push(d[i]);
    for (i = 0; i < chon.length; i++) {
        ra.push("Câu " + (i + 1) + ": " + chon[i]);
        ra.push("Dịch: " + dichCoSan(chon[i], { first_capitalize: true }));
    }
    ra.push("Mở lại chương này bằng QT AI, tìm đúng các câu trên rồi gửi con cả trang này lẫn các câu đó.");
    return ra;
}
