function execute() {
    return Response.success([
        { id: "tu-dong", name: "Tự nhận loại truyện", description: "Nhìn nội dung chương để chọn cổ đại hay hiện đại" },
        { id: "tien-hiep", name: "Tiên hiệp, cổ trang", description: "Ta, ngươi, hắn, nàng" },
        { id: "do-thi", name: "Đô thị, hiện đại", description: "Tôi, anh, cô, cậu theo người nói và người nghe" },
        { id: "do-thi-han", name: "Đô thị, lời kể gọi hắn", description: "Như kiểu hiện đại, nhân vật nam là hắn" }
    ]);
}
