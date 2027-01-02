load("ban_luu.js");
load("bao_cao.js");

// Hiện kết quả dò ngay trong trang đọc, thay cho nội dung chương.
function execute(text, from, to, source, model, style) {
    if (String(source || "") !== "chapterContent") return Response.success(String(text || ""));
    return Response.success(baoCao(String(text || "")).join("\n\n"));
}
