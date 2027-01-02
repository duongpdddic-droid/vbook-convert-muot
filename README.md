# Convert mượt

Tiện ích dịch cho app đọc truyện vBook: dịch convert Trung sang Việt ngay trên máy, không cần mạng, không dùng AI. Nghĩa của từ lấy từ bộ từ điển có sẵn trong vBook; tiện ích tách từ lại, chọn nghĩa, đảo trật tự câu và chọn xưng hô.

## Cài

1. Trong vBook mở **⋮ → Phần mở rộng → ⋮ → Kho lưu trữ**, thêm đường dẫn này:

   ```
   https://raw.githubusercontent.com/duongpdddic-droid/vbook-convert-muot/main/plugin.json
   ```

2. Quay lại trang Phần mở rộng, tìm **Convert mượt** và bấm cài.
3. Ở cài đặt dịch, chọn ngôn ngữ dịch tiếng Việt, nguồn dịch **Convert mượt**, kiểu **Tự nhận loại truyện**. Nhận sai thì chọn tay **Tiên hiệp, cổ trang**, **Đô thị, hiện đại** hoặc **Đô thị, lời kể gọi hắn**.

vBook phải có sẵn từ điển trong phần **Quick translate** (VietPhrase, Phiên âm, Pronouns). Nếu màn đọc tô sai cụm khi bấm vào chữ, tắt **Bấm vào cụm từ để tra và sửa** trong trang tiện ích.

## Xưng hô

- Truyện cổ: ta, ngươi, hắn, nàng; với cha mẹ, sư phụ là con và người; vợ chồng là chàng, nàng, thiếp.
- Truyện hiện đại: lời kể là anh, cô; lời thoại chọn tôi, anh, cô, em, con, cháu… theo tiếng gọi trong câu, người nói và người nghe.
- Không đủ căn cứ thì dùng tôi, cậu. Hay thiếu căn cứ: thoại ba người trở lên, tên không rõ nam nữ, "chúng ta" hay "chúng tôi", đôi yêu nhau không có tiếng gọi thân mật (ra tôi, cô).
- Giới của nhân vật và loại truyện được nhớ trên máy theo từng truyện.

## Tình trạng

Mới thử trên phần giả lập (`cong-cu/gia-lap.js`) và trên Rhino 1.7.14, 1.9.1; chưa thử trong vBook thật. Câu văn cổ hoặc nhiều mệnh đề còn hay sai trật tự.

## Sửa và dựng lại

```bash
node cong-cu/dong-goi.js      # dựng dist/
node --test tests/*.test.js   # kiểm thử
```

Nén nội dung `dist/` thành `plugin.zip`. Ra bản mới thì tăng `version` ở cả `tien-ich/plugin.json` và `plugin.json`.

## Dò bản QT AI

`do-qt-ai/` là tiện ích chỉ để thử: hiện các bản dịch vBook đang giữ của chương đang đọc. Không dịch, không gọi mạng.

## Nguồn

- `du-lieu/tu-loai.txt` rút gọn từ `dict.txt` của [jieba](https://github.com/fxsjy/jieba), giấy phép MIT, xem `GIAY-PHEP-JIEBA.txt`.
- `du-lieu/nghia.txt`, `du-lieu/do-thi.txt` và mã là tự viết. Cách dời 的时候, 比…更, 最 tham khảo ý tưởng của [VietPhrase Browser](https://github.com/tessal-hub/vietphrase-browser) (MIT), không chép mã.
- Không kèm từ điển VietPhrase nào.
