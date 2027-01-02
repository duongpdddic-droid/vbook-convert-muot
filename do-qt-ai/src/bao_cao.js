function phanTramGiong(a, b) {
    // tỉ lệ từ giống nhau theo thứ tự, không kể hoa thường và dấu câu
    function tach(s) { return s.toLowerCase().replace(/[.,!?:;“”"'‘’…()\-]/g, " ").replace(/\s+/g, " ").replace(/^ | $/g, "").split(" "); }
    var x = tach(a), y = tach(b), truoc = [], i, j;
    x = x.slice(0, 200); y = y.slice(0, 200);
    for (j = 0; j <= y.length; j++) truoc[j] = 0;
    for (i = 1; i <= x.length; i++) {
        var nay = [0];
        for (j = 1; j <= y.length; j++) nay[j] = x[i - 1] === y[j - 1] ? truoc[j - 1] + 1 : Math.max(truoc[j], nay[j - 1]);
        truoc = nay;
    }
    return Math.round(200 * truoc[y.length] / (x.length + y.length));
}
function baoCao(text) {
    var ra = ["BẢN THỬ: VBOOK ĐANG GIỮ NHỮNG BẢN DỊCH NÀO"], info = null, i, k, c, ds, thay = false;
    try { info = localBook.getInfo(); } catch (e) { ra.push("Lỗi đọc truyện: " + e); }
    if (!info) { ra.push("Không có truyện nào đang mở. Hãy mở từ một truyện."); return ra; }
    ra.push("Chương đọc gần nhất: " + info.lastReadChapterIndex + " / " + info.totalChapter);
    if (text) {
        var t = timChuong(text, info, 5);
        ra.push("Đoạn nhận vào: " + text.length + " chữ, " + dongCoChu(sachChu(text)).length + " dòng; khớp chương: " + (t ? t.viTri : "không thấy"));
    }
    var vt = cacViTri(info, 2);
    for (i = 0; i < vt.length; i++) {
        c = layChuong(vt[i]);
        if (!c) { ra.push("Chương " + vt[i] + ": vBook không giữ bản nào"); continue; }
        ds = khoaCua(c);
        ra.push("Chương " + vt[i] + ": " + ds.length + " bản");
        var goc = c.raw ? dongCoChu(sachChu(c.raw)) : [], mau = goc.slice(0, 6).join("\n"), san = "";
        if (mau) try { var q = Qt.translate(mau, "vp", { first_capitalize: true }); san = q ? String(q.translateText || "") : ""; } catch (e2) { }
        for (k = 0; k < ds.length; k++) {
            var d = dongCoChu(sachChu(c[ds[k]]));
            if (ds[k] !== "raw") thay = true;
            ra.push("- Khóa [" + ds[k] + "]: " + d.length + " dòng. " + (d[0] || "").substring(0, 40) + " … " + (d[1] || "").substring(0, 40));
            if (ds[k] !== "raw" && san) ra.push("  Giống bản QT có sẵn: " + phanTramGiong(d.slice(0, 6).join(" "), san) + "%");
        }
    }
    ra.push(thay ? "KẾT LUẬN: đọc được bản dịch đã lưu. Gửi con ảnh chụp trang này." : "KẾT LUẬN: chưa thấy bản dịch nào được lưu. Mở chương bằng QT AI, chờ dịch xong rồi thử lại.");
    return ra;
}
