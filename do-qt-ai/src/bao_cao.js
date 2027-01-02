// Lần dò 2 cho biết tên chương có lưu bản "qt_ai". Lần 3: so bản đó với hàm dịch có sẵn,
// và tìm xem có chương nào được lưu cả nội dung do QT AI dịch không. Chỉ đọc trên máy.
var KHOA_AI = "qt_ai";
function tachTu(s) { return s.toLowerCase().replace(/[.,!?:;“”"'‘’…()\-]/g, " ").replace(/\s+/g, " ").replace(/^ | $/g, "").split(" "); }
function phanTramGiong(a, b) {
    // tỉ lệ từ giống nhau theo thứ tự, không kể hoa thường và dấu câu
    var x = tachTu(a), y = tachTu(b), truoc = [], nay, i, j;
    for (j = 0; j <= y.length; j++) truoc[j] = 0;
    for (i = 1; i <= x.length; i++) {
        nay = [0];
        for (j = 1; j <= y.length; j++) nay[j] = x[i - 1] === y[j - 1] ? truoc[j - 1] + 1 : Math.max(truoc[j], nay[j - 1]);
        truoc = nay;
    }
    return Math.round(200 * truoc[y.length] / (x.length + y.length));
}
function dichCoSan(s, extra) {
    try { var q = Qt.translate(s, "vp", extra); return q ? String(q.translateText || "") : ""; } catch (e) { return ""; }
}
function soTenChuong(ra, g) {
    var ds = localBook.getTableOfContent(), i, n = 0, tong = 0, trung = 0;
    for (i = Math.max(0, g - 20); i < ds.length && n < 30; i++) {
        var t = ds[i].title || {}, goc = String(t.raw || ""), ai = String(t[KHOA_AI] || "");
        if (!/[\u4e00-\u9fff]{3}/.test(goc) || !ai) continue;
        var san = dichCoSan(goc, { chapter_name: true, first_capitalize: true }), p = phanTramGiong(ai, san);
        n++; tong += p; if (p === 100) trung++;
        if (n <= 6) ra.push(goc + "\n- QT AI: " + ai + "\n- Hàm có sẵn: " + san + (t.qt ? "\n- QT thường: " + t.qt : ""));
    }
    ra.push(n ? "So " + n + " tên chương: giống trung bình " + Math.round(tong / n) + "%, giống hệt " + trung : "Không có tên chương nào do QT AI dịch.");
}
function timNoiDung(ra, g, tongChuong) {
    var dem = {}, co = [], co0 = 0, i, c, k, a = Math.max(0, g - 60), b = Math.min(tongChuong || g + 60, g + 60);
    for (i = a; i <= b; i++) {
        c = layChuong(i);
        if (!c) continue;
        co0++;
        for (k in c) { dem[k] = (dem[k] || 0) + 1; if (k === KHOA_AI) co.push(i); }
    }
    var v = []; for (k in dem) v.push(k + " (" + dem[k] + ")");
    ra.push("Nội dung chương " + a + " đến " + b + ": " + co0 + " chương có trên máy, các bản: " + (v.join(", ") || "không có"));
    ra.push(co.length ? "Chương có nội dung QT AI: " + co.slice(0, 20).join(", ") : "Chưa chương nào lưu nội dung QT AI.");
}
function baoCao(text) {
    var ra = ["BẢN THỬ 3: SO QT AI VỚI HÀM DỊCH CÓ SẴN"], info = null;
    try { info = localBook.getInfo(); } catch (e) { ra.push("Lỗi đọc truyện: " + e); }
    if (!info) { ra.push("Không có truyện nào đang mở. Hãy mở từ một truyện."); return ra; }
    var g = Number(info.lastReadChapterIndex) || 0;
    ra.push("Chương đọc gần nhất: " + g + ". Chữ nhận vào: " + text.length);
    try { soTenChuong(ra, g); } catch (e1) { ra.push("Lỗi so tên chương: " + e1); }
    try { timNoiDung(ra, g, Number(info.totalChapter) || 0); } catch (e2) { ra.push("Lỗi tìm nội dung: " + e2); }
    ra.push("HẾT. Gửi con cả trang này.");
    return ra;
}
