// node --test tests/   (chạy trên phần giả lập với từ điển nhỏ tự viết, không phải vBook thật)
"use strict";
const test = require("node:test"), assert = require("node:assert"), path = require("path"), fs = require("fs");
require("child_process").execFileSync(process.execPath, [path.join(__dirname, "..", "cong-cu", "dong-goi.js")]);
const { taoQt, napTienIch } = require("../cong-cu/gia-lap.js");
const Qt = taoQt(path.join(__dirname, "tu-dien-nho")), DIST = path.join(__dirname, "..", "dist");
const t = napTienIch(DIST, Qt);
const dich = (s, kieu, nguon) => { const r = t.execute(s, "zh", "vi", nguon || "chapterContent", "", kieu || ""); assert.equal(r.code, 0); return r.data.text === undefined ? r.data : r.data.text; };

const CAU = {
  "他的剑很锋利。": "Kiếm của hắn rất sắc bén.",
  "这是我师父留下的剑。": "Đây là kiếm mà sư phụ ta lưu lại.",
  "那个穿着白衣的女子走了。": "Nữ tử mặc áo trắng kia đi.",
  "他被长老打伤了。": "Hắn bị trưởng lão đả thương.",
  "他把丹药放在桌子上。": "Hắn đặt đan dược trên bàn.",
  "林动对师兄说道：“你知道吗？”": "Lâm Động nói với sư huynh: “Ngươi biết không?”",
  "这把剑比那把剑更加锋利。": "Thanh kiếm này sắc bén hơn thanh kiếm kia.",
  "当他回到村子的时候，天已经黑了。": "Khi hắn trở lại thôn, trời đã tối.",
  "他跑得很快。": "Hắn chạy rất nhanh.",
  "如果你不走，我就杀了你。": "Nếu ngươi không đi, thì ta giết ngươi.",
  "他心中充满了愤怒。": "Trong lòng hắn tràn ngập phẫn nộ.",
  "除了他之外，没有人知道。": "Ngoài hắn ra, không có ai biết.",
  "你怎么知道？": "Sao ngươi biết?"
};
for (const [c, d] of Object.entries(CAU)) test(c, () => assert.equal(dich(c), d));

test("kiểu đô thị đổi xưng hô", () => assert.equal(dich("我不知道他在哪里。", "do-thi"), "Tôi không biết anh ở nơi nào."));
// Xưng hô: mỗi đoạn tự nhận loại truyện, không chọn kiểu
const coChu = (s, ds) => { const v = dich(s); for (const d of ds) assert.ok(v.includes(d), d + " không có trong: " + v); };
test("truyện cổ giữ ta, ngươi, hắn, nàng", () => coChu("少女拔出长剑，她冷冷地说道：“你是谁？”\n“我是谁不重要。”黑衣人说，他笑了。", ["nàng", "“Ngươi là ai", "“Ta ", "hắn cười"]));
test("truyện hiện đại: nam gọi nữ là cô, nữ gọi nam là anh", () => coChu("陈宇走进办公室，他放下手机。秦雪看着陈宇。\n“你怎么在这里？”他对秦雪问道。\n“我等你。”她说。", ["Sao cô", "chờ anh", "Tôi "]));
test("con gọi mẹ, mẹ gọi con", () => coChu("“妈，我回来了。”陈浩放下手机。\n母亲说道：“你吃饭了吗？”", ["Mẹ, con ", "“Con "]));
test("chọn tay thắng tự nhận", () => { assert.match(dich("他放下手机。", "tien-hiep"), /^Hắn /); assert.match(dich("他拔出长剑。", "do-thi"), /^Anh /); assert.match(dich("他放下手机。", "do-thi-han"), /^Hắn /); });
test("chương mập mờ theo loại của cả truyện", () => {
  const kho = {}, u = napTienIch(DIST, Qt, { localBook: { getInfo: () => ({ id: 7, name: { raw: "x" } }), getNames: () => ({}), getQtNames: () => ({}), getQtVietPhrases: () => ({}) }, localStorage: { getItem: k => kho[k] || null, setItem: (k, v) => { kho[k] = v; } } });
  const d = s => u.execute(s, "zh", "vi", "chapterContent", "", "tu-dong").data.text;
  assert.match(d("他走了。"), /^Hắn /); d("公司的电梯里，手机响了，总裁接了电话。"); assert.match(d("他走了。"), /^Anh /);
});
test("tiêu đề chương", () => assert.equal(dich("第三百二十一回", "", "tableOfContent"), "Hồi 321"));
test("giữ số dòng", () => assert.equal(dich("他走了。\n\n我也走。").split("\n").length, 3));
test("tên người chưa có trong từ điển được viết hoa", () => assert.match(dich("楚枫看着我。楚枫笑了。"), /^Sở Phong nhìn ta\. Sở Phong cười/));
test("vị trí từng cụm khớp câu dịch", () => {
  const s = "林动对师兄说道：“这把剑很锋利。”", r = t.execute(s, "zh", "vi", "chapterContent", "", "").data;
  let truoc = 0;
  for (const x of r.segments) { assert.ok(x.trans_start >= truoc && x.src_len > 0 && x.src_start + x.src_len <= s.length); truoc = x.trans_start + x.trans_len; assert.ok(truoc <= r.text.length); }
  const ten = r.segments[0]; assert.equal(s.substr(ten.src_start, ten.src_len), "林动"); assert.equal(r.text.substr(ten.trans_start, ten.trans_len), "Lâm Động");
});
test("từ sửa riêng trong truyện thắng từ điển", () => {
  const u = napTienIch(DIST, Qt, { localBook: { getNames: () => ({}), getQtNames: () => ({ "林动": "Lâm Đông" }), getQtVietPhrases: () => ({ "丹药": "viên thuốc" }) } });
  assert.equal(u.execute("林动吃丹药。", "zh", "vi", "chapterContent", "", "").data.text, "Lâm Đông ăn viên thuốc.");
});
test("vBook chưa có từ điển thì báo rõ", () => assert.equal(napTienIch(DIST, { translate: () => null }).execute("你好", "zh", "vi", "", "", "").code, 1));
test("chỉ dùng cú pháp Rhino đọc được, load() không nằm trong tệp được nạp", () => {
  for (const f of fs.readdirSync(path.join(DIST, "src"))) {
    const ma = fs.readFileSync(path.join(DIST, "src", f), "utf8");
    if (f !== "du_lieu.js") assert.doesNotMatch(ma, /=>|`|\?\.[a-z]|\?\?|\basync\b|\(\?<|\.\.\.[a-zA-Z\[]/);
    if (f !== "translate.js") assert.doesNotMatch(ma, /load\(/);
  }
});
