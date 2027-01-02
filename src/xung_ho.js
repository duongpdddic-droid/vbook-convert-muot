// Chọn xưng hô: nhận loại truyện, tìm ai nói với ai, rồi chọn nghĩa cho 我 你 您 他 她 và số nhiều.
// Không đủ căn cứ thì giữ cách gọi chung của loại truyện, không đoán liều. ES5, không gọi mạng.

// ---------- loại truyện ----------
var RE_CO = /修炼|修为|修士|灵气|灵石|灵力|丹药|丹田|宗门|师尊|师兄|师弟|师妹|师姐|长老|真气|法宝|法器|剑气|元婴|筑基|金丹|公子|王爷|王妃|王府|陛下|皇上|皇帝|皇后|太子|娘娘|贵妃|丫鬟|奴婢|本座|本王|本宫|在下|老夫|贫道|江湖|武林|客栈|银子|掌柜|衙门|马车|娘子|夫君|相公|臣妾|妾身|朕|侍卫|圣旨|府里|妖兽|魔教|仙子|长剑|拱手|抱拳|玉佩|侯爷|将军|城主/g;
var RE_NAY = /手机|电话|短信|微信|公司|办公室|总裁|经理|老板|汽车|开车|轿车|出租车|地铁|公交|飞机|电梯|电脑|电视|网店|网上|上网|互联网|大学|高中|初中|同学|教室|学长|学姐|课本|医院|医生|护士|警察|警官|咖啡|酒吧|沙发|冰箱|空调|西装|牛仔裤|高跟鞋|小区|公寓|超市|商场|银行卡|信用卡|视频|照片|直播|明星|粉丝|公园|司机|保安|工资|上班|下班|冰淇淋|二维码|派出所|豪车|别墅|火车|高铁|机场|男朋友|女朋友|男友|女友|根烟|支烟|香烟|打火机|加班|餐厅|厕所|卫生间|洗手间|衬衫|T恤|分钟|小时|几点|点钟|客厅|卧室|阳台|厨房|停车|路灯|红绿灯|马路|网友|游戏|合同|客户|项目|简历|面试|房租|房东|美元|万块|块钱|助理|秘书|警察局|校园|班长|考试|篮球|足球|电影|墨镜|钢琴|律师|法院|记者|新闻|充电|耳机|键盘|屏幕|老婆|老公|妈妈|爸爸|[“，]妈[，。！]|[“，]爸[，。！]|病床|学生|老师|身份证|App|APP|CEO/g;
function demMau(s, re) { var m = s.match(re); return m ? m.length : 0; }
// Trả về "tien-hiep" hoặc "do-thi". nho: điểm cộng dồn của cả truyện {c, h}, được cập nhật tại chỗ.
function nhanLoai(src, nho, goiY) {
    var c = demMau(src, RE_CO), h = demMau(src, RE_NAY) * 1.5, kq;
    if (goiY) { c += 3 * demMau(goiY, /仙侠|玄幻|武侠|修仙|修真|古代|古言|宫斗|宫廷|王爷|仙|tiên hiệp|huyền huyễn|kiếm hiệp|cổ đại|cung đấu/gi); h += 3 * demMau(goiY, /都市|现代|校园|总裁|娱乐圈|职场|重生都市|现言|đô thị|hiện đại|học đường|tổng tài/gi); }
    // chương nói rõ thì theo chương, còn mập mờ thì theo cả truyện
    if (Math.abs(c - h) >= 4 && (c >= 3 * h || h >= 3 * c)) kq = h > c ? "do-thi" : "tien-hiep";
    else kq = h + nho.h > c + nho.c ? "do-thi" : "tien-hiep";
    nho.c = nho.c * 0.9 + c; nho.h = nho.h * 0.9 + h;
    return kq;
}

// ---------- người được nhắc tới ----------
// Nhóm: L người lớn tuổi, T trẻ em, "" còn lại
var NGUOI = {};
(function () {
    function them(s, g, n) { var a = s.split(" "); for (var i = 0; i < a.length; i++) NGUOI[a[i]] = [g, n]; }
    them("男子 男人 青年 少年 男生 大汉 壮汉 汉子 公子 少爷 哥哥 大哥 弟弟 丈夫 老公 未婚夫 男友 男朋友 王爷 皇帝 太子 小伙子 小伙 帅哥 胖子 师兄 师弟 侯爷 儿子", "m", "");
    them("父亲 爸爸 爷爷 外公 姥爷 老人 老者 老头 老头子 老爷子 大爷 叔叔 大叔 伯伯 舅舅", "m", "L");
    them("小男孩 男孩 小男生 孙子 小孙子", "m", "T");
    them("女子 女人 少女 女生 姑娘 小姐 美女 姐姐 妹妹 大姐 妻子 老婆 未婚妻 女友 女朋友 王妃 皇后 贵妃 丫鬟 侍女 夫人 太太 少妇 师姐 师妹 仙子 公主 护士 空姐 女儿", "f", "");
    them("母亲 妈妈 奶奶 外婆 姥姥 老太太 老妇人 老妇 阿姨 大妈 婆婆 姑姑 舅妈", "f", "L");
    them("小女孩 女孩 小姑娘 小女生 孙女 小孙女", "f", "T");
    them("班主任 助理 警官 师父 师尊 师傅 老师 医生 老板 经理 总裁 长老 黑衣人 警察 司机 掌柜 修士 保安 校长 教授 队长", "", "");
})();
var RE_NGUOI = /[男女]?(?:小孙子|小孙女|孙子|孙女|班主任|助理|警官|小男孩|小男生|小女孩|小姑娘|小女生|老头子|老爷子|老太太|老妇人|小伙子|未婚夫|未婚妻|男朋友|女朋友|黑衣人|男子|男人|青年|少年|男生|男孩|大汉|壮汉|汉子|公子|少爷|哥哥|大哥|弟弟|丈夫|老公|男友|王爷|皇帝|太子|小伙|帅哥|胖子|师兄|师弟|侯爷|儿子|父亲|爸爸|爷爷|外公|姥爷|老人|老者|老头|大爷|叔叔|大叔|伯伯|舅舅|女子|女人|少女|女生|女孩|姑娘|小姐|美女|姐姐|妹妹|大姐|妻子|老婆|女友|王妃|皇后|贵妃|丫鬟|侍女|夫人|太太|少妇|师姐|师妹|仙子|公主|护士|空姐|女儿|母亲|妈妈|奶奶|外婆|姥姥|老妇|阿姨|大妈|婆婆|姑姑|舅妈|师父|师尊|师傅|老师|医生|老板|经理|总裁|长老|警察|司机|掌柜|修士|保安|校长|教授|队长|[\u4e00-\u9fff]父(?![亲母])|[\u4e00-\u9fff]母(?![亲女子])|[你我他她][爸妈](?![爸妈]))/;
var CHU_NU = /[婷娜丽芳倩莹瑶萱颖琳妍嫣媚娇姗燕兰芸蓉薇静洁柔婉怡雯琪蕾娟婉妃姝婵嫂晴雪悦妙媛莉莎霞]$/;
var CHU_NAM = /[刚强军伟龙虎峰杰豪磊鹏涛斌勇辉浩宇轩枫辰飞山东建国志雄威坤超博锋刘洋]$/;

// Giới của một tên: đếm 他/她 đi ngay sau tên trong lời kể; không có thì nhìn chữ cuối của tên.
function gioiTen(ten, dem) {
    if (/(先生|公子|少爷|哥|叔|爷|兄)$/.test(ten)) return "m";
    if (/(小姐|姑娘|夫人|太太|姐|妹|嫂|姨|女士|仙子)$/.test(ten)) return "f";
    var d = co(dem, ten) ? dem[ten] : null;
    if (d && d[0] !== d[1]) return d[0] > d[1] ? "m" : "f";
    if (ten.length < 2) return "";
    return CHU_NU.test(ten) ? "f" : CHU_NAM.test(ten) ? "m" : "";
}

// ---------- tiếng gọi trong lời thoại ----------
// Mỗi mục: [mẫu, người nghe, người nói, số nhiều của người nghe]. "?" ở người nói: theo giới của người nói.
var GOI_NAY = [
    [/^(老公|老公公|亲爱的老公)$/, "anh", "em"], [/^(老婆|老婆大人|媳妇|媳妇儿)$/, "em", "anh"],
    [/^(爸|爸爸|老爸|爹|爹地|父亲)$/, "bố", "con"], [/^(妈|妈妈|老妈|娘|妈咪|母亲)$/, "mẹ", "con"], [/^(爸妈)$/, "bố mẹ", "con"],
    [/^(爷爷|外公|姥爷|老爷爷|老爷子|大爷|老人家)$/, "ông", "cháu"], [/^(奶奶|外婆|姥姥|老奶奶|老太太)$/, "bà", "cháu"],
    [/^(伯伯|大伯|伯父|伯母|大妈|大娘|大婶)$/, "bác", "cháu"], [/^.{0,2}(叔|叔叔|大叔)$/, "chú", "cháu"], [/^(姑姑|姑妈)$/, "cô", "cháu"], [/^.{0,2}(姨|阿姨)$/, "dì", "cháu"], [/^(舅舅|舅)$/, "cậu", "cháu"],
    [/^(儿子|女儿|闺女|乖儿子|乖女儿|宝贝儿子|宝贝女儿)$/, "con", "?con", "các con"],
    [/^(孩子他爸|孩子她爸|孩子爸)$/, "anh", "em"], [/^(孩子他妈|孩子她妈|孩子妈)$/, "em", "anh"],
    [/^.{0,2}(老师)$/, "?thầy", "em"],
    [/^(帅哥|小哥|大兄弟|先生|.{1,2}先生)$/, "anh", "tôi"], [/^(美女|小姐|女士|.{1,2}小姐|.{1,2}女士|大小姐)$/, "cô", "tôi"],
    [/^(弟弟|老弟|小弟|学弟|妹妹|小妹|妹子|学妹|丫头)$/, "em", "?em", "các em"],
    [/^(学长|哥|哥哥|大哥|二哥|三哥|表哥|.{1,2}哥)$/, "anh", "em"], [/^(学姐|姐|姐姐|大姐|二姐|表姐|.{1,2}姐)$/, "chị", "em"]
];
var GOI_CO = [
    [/^(爹|爹爹|父亲|父王|父皇|娘|娘亲|母亲|母后|爷爷|奶奶|祖父|祖母|师父|师尊|师傅)$/, "người", "con", "các người"],
    [/^(夫君|相公)$/, "chàng", "thiếp"], [/^(娘子|爱妃)$/, "nàng", "ta"],
    [/^(徒儿|孩儿|儿子|女儿|乖徒儿|孩子|好徒儿)$/, "con", "ta", "các con"]
];
// Người nói là bậc trên: [người nghe, mình]
var NOI_NAY = { "父亲": ["con", "bố"], "爸爸": ["con", "bố"], "母亲": ["con", "mẹ"], "妈妈": ["con", "mẹ"], "爷爷": ["cháu", "ông"], "外公": ["cháu", "ông"], "奶奶": ["cháu", "bà"], "外婆": ["cháu", "bà"], "姥姥": ["cháu", "bà"], "老师": ["em", "?thầy"], "班主任": ["em", "?thầy"] };
var NOI_CO = { "父亲": ["con", "ta"], "母亲": ["con", "ta"], "爷爷": ["con", "ta"], "奶奶": ["con", "ta"] };
var NHIEU = { "anh": "các anh", "cô": "các cô", "em": "các em", "con": "các con", "cháu": "các cháu", "chị": "các chị", "chú": "các chú", "ông": "các ông", "bà": "các bà", "bác": "các bác", "cậu": "các cậu" };
var RE_NOI = /(?:说|道|问|喊|叫|骂|答|笑|吼|嚷|传来|响起|开口|解释|吩咐|提醒|低语|嘟囔|哼|叹)/;
var RE_HUONG = /(?:对着?|向|朝着?|跟|冲着?|问|告诉|看着|看向|望着|望向|瞪着|盯着|瞪了|拉着|拉住|抱着|握住|扶着|打断|追着|推了推|拦住|打量着|打量|摸了摸|拍了拍|抱住|递给|看了)$/;

// Trả về bảng: vị trí chữ -> nghĩa của đại từ ở đó. ten: {tên: true}; dem: {tên: [nam, nữ]} cộng dồn cả truyện.
function chonXungHo(src, ten, dem, hienDai, han) {
    var kq = {}, GOI = hienDai ? GOI_NAY : GOI_CO, NOI = hienDai ? NOI_NAY : NOI_CO, i, j, m, k;
    var dsTen = [];
    for (k in ten) if (co(ten, k)) dsTen.push(k);
    dsTen.sort(function (a, b) { return b.length - a.length; });
    var reDs = "";
    for (i = 0; i < dsTen.length && i < 80; i++) reDs += dsTen[i] + "|";
    var RE = new RegExp("(" + reDs + RE_NGUOI.source + "|[他她我](?!们))", "g");

    // Các người được nhắc trong src[a..b): {a, b, z, g giới, n nhóm, k khóa}
    function nhac(a, b) {
        var s = src.substring(a, b), ra = [], m;
        RE.lastIndex = 0;
        while ((m = RE.exec(s))) {
            var z = m[0], o = { a: a + m.index, b: a + m.index + z.length, z: z, g: "", n: "", k: z, loai: "n" };
            if (z === "他" || z === "她") {
                if (z === "他" && /[其吉]/.test(s.charAt(m.index - 1)) || s.charAt(m.index + 1) === "人" && z === "他") continue;
                o.g = z === "他" ? "m" : "f"; o.loai = "d"; o.k = "";
            } else if (z === "我") { o.loai = "t"; o.k = "我"; }
            else if (co(ten, z)) {
                o.loai = "N"; o.g = gioiTen(z, dem);
                // "王哥", "李总": tên kèm cách gọi
                var d = s.substring(m.index + z.length).match(/^(先生|小姐|姑娘|夫人|太太|公子|哥|姐)/);
                if (d) o.g = gioiTen(z + d[1], dem);
            } else {
                var zn = NGUOI[z] || NGUOI[z.substring(1)];
                if (/^.[父母爸妈]$/.test(z) && !zn) {
                    if (/^[师祖岳养生]/.test(z) || co(NGHIA, z)) continue;
                    zn = [/[父爸]$/.test(z) ? "m" : "f", "L"];
                }
                if (!zn) continue;
                o.g = zn[0] || (z.charAt(0) === "男" ? "m" : z.charAt(0) === "女" ? "f" : ""); o.n = zn[1];
                if (/[父爸]$|^父亲$/.test(z)) o.k = "父亲"; else if (/[母妈]$|^母亲$/.test(z)) o.k = "母亲";
                // 她的老板, 林薇的哥哥: là một người khác, vẫn tính
                var t = s.substring(Math.max(0, m.index - 2), m.index);
                o.cua = /[他她我的]$/.test(t);
                // 两名男子, 几个女生: số nhiều, không phải một người
                if (/[两几些三四五六七八九十群][个名位]?[^，。]{0,2}$/.test(t) || s.charAt(m.index + z.length) === "们") o.nhieu = true;
            }
            ra.push(o);
        }
        return ra;
    }

    // ---- cắt đoạn thành lời kể và lời thoại ----
    var doan = [], dau = 0, mo = -1, khuc = [], c;
    function xong(b) {
        if (mo >= 0) { khuc.push({ a: mo, b: b, t: true }); mo = -1; } else if (b > dau) khuc.push({ a: dau, b: b, t: false });
        if (khuc.length) doan.push(khuc);
        khuc = []; dau = b + 1;
    }
    for (i = 0; i < src.length; i++) {
        c = src.charAt(i);
        if (c === "\n") { xong(i); continue; }
        if (mo < 0 && (c === "“" || c === "「" || c === "\"")) { if (i > dau) khuc.push({ a: dau, b: i, t: false }); mo = i + 1; }
        else if (mo >= 0 && (c === "”" || c === "」" || c === "\"")) { khuc.push({ a: mo, b: i, t: true }); mo = -1; dau = i + 1; }
    }
    xong(src.length);
    // một chữ ngắn trong ngoặc mà không có dấu câu (biệt danh, tên gọi) thì không phải lời thoại
    for (i = 0; i < doan.length; i++) for (j = 0; j < doan[i].length; j++) {
        k = doan[i][j];
        if (k.t && k.b - k.a <= 6 && j > 0 && j < doan[i].length - 1 && !/[，。！？…～]/.test(src.substring(k.a, k.b)) && !/[：，。！？]$/.test(src.substring(doan[i][j - 1].a, doan[i][j - 1].b))) k.t = false;
    }

    // ---- đếm giới của tên trong lời kể ----
    for (i = 0; i < doan.length; i++) {
        var gan = null, nhieuTen = false, cauTruoc = -1, viDanh = -1;
        for (j = 0; j < doan[i].length; j++) {
            if (doan[i][j].t) continue;
            var ds = nhac(doan[i][j].a, doan[i][j].b);
            for (var x = 0; x < ds.length; x++) {
                var o = ds[x], cat = src.substring(Math.max(cauTruoc, 0), o.a);
                if (o.loai === "N") { nhieuTen = !!gan && gan !== o.z && cauTruoc >= 0 && !/[。！？]/.test(cat) || viDanh >= 0 && !/[。！？]/.test(src.substring(viDanh, o.a)); gan = o.z; cauTruoc = o.b; }
                else if (o.loai === "n" && !o.cua) { viDanh = o.a; if (gan) nhieuTen = true; gan = gan || null; }
                else if (o.loai === "d" && gan) {
                    // "X看着他": 他 là người khác, không phải X
                    var giua = src.substring(cauTruoc, o.a);
                    var chuNgu = /[，。！？：”]$/.test(src.substring(Math.max(0, o.a - 1), o.a)) || o.a === doan[i][j].a;
                    if (!nhieuTen && chuNgu && giua.length < 60) { dem[gan] = dem[gan] || [0, 0]; dem[gan][o.g === "m" ? 0 : 1]++; gan = null; }
                }
            }
        }
    }

    // ---- ai nói, nói với ai ----
    function timHuong(ds, noi) {
        for (var i = 0; i < ds.length; i++) if (ds[i] !== noi && RE_HUONG.test(src.substring(Math.max(0, ds[i].a - 3), ds[i].a))) return ds[i];
        return null;
    }
    function khac(a, b) { return !a || !b || (a.k && b.k ? a.k !== b.k : a.g && b.g ? a.g !== b.g : true); }
    function nguoiCua(u) { // đọc lời kể sát câu thoại
        var tr = u.tr, s, ds, noi = null, a, cau;
        if (u.sau) {
            s = src.substring(u.sau.a, u.sau.b); cau = s.search(/[。！？]/);
            ds = nhac(u.sau.a, u.sau.a + (cau < 0 ? s.length : cau));
            a = ds[0];
            if (a && a.a - u.sau.a <= (RE_NOI.test(s.substring(0, 24)) ? 10 : 2)) { noi = a; u.nghe = timHuong(ds, a); }
        }
        if (tr) {
            s = src.substring(tr.a, tr.b);
            var dan = /[：:]\s*$/.test(s);
            a = Math.max(s.replace(/[。！？\s]+$/, "").lastIndexOf("。"), s.replace(/[。！？\s]+$/, "").lastIndexOf("！"), s.replace(/[。！？\s]+$/, "").lastIndexOf("？"));
            ds = nhac(tr.a + a + 1, tr.b);
            if (!noi || dan) {
                var ca = nhac(tr.a, tr.b), n0 = null;
                for (var i = 0; i < ds.length && !n0; i++) if (!ds[i].cua && !RE_HUONG.test(src.substring(Math.max(0, ds[i].a - 3), ds[i].a))) n0 = ds[i];
                if (!n0 && ca.length) n0 = ca[0];
                // "林父摸了摸她的头": đại từ đứng giữa câu là người nghe, không phải người nói
                if (n0 && n0.loai === "d" && n0.a > tr.a && RE_HAN.test(src.charAt(n0.a - 1)) && !/[，。！？”]/.test(src.charAt(n0.a - 1))) { u.nghe = u.nghe || n0; n0 = null; }
                if (n0) { noi = n0; u.nghe = timHuong(ds, n0) || u.nghe || timHuong(ca, n0); }
            }
        }
        return noi;
    }
    // đại từ 他/她 trong lời kể chỉ cho giới; gắn với tên cùng giới vừa nhắc gần nhất nếu có
    var ganM = null, ganF = null, ganNhat = [];
    function ghiNho(o, d) {
        // người nhắc đã lâu (quá 8 đoạn) thì coi như đã sang cảnh khác
        while (ganNhat.length && d - ganNhat[ganNhat.length - 1].d > 8) ganNhat.pop();
        if (ganM && d - ganM.d > 8) ganM = null;
        if (ganF && d - ganF.d > 8) ganF = null;
        if (!o || o.loai === "t" || o.loai === "d" || o.nhieu) return;
        o.d = d;
        if (o.g === "m") ganM = o; else if (o.g === "f") ganF = o;
        for (var i = 0; i < ganNhat.length; i++) if (ganNhat[i].k === o.k) { ganNhat.splice(i, 1); break; }
        ganNhat.unshift(o); if (ganNhat.length > 4) ganNhat.pop();
    }
    function roNguoi(o, tru) {
        if (!o || o.loai !== "d") return o;
        var g = o.g === "m" ? ganM : ganF;
        if (g && tru && g.k === tru.k) {
            g = null;
            for (var t = 0; !g && t < ganNhat.length; t++) if (ganNhat[t].g === o.g && ganNhat[t].k !== tru.k) g = ganNhat[t];
        }
        for (var i = 0; !g && i < ganNhat.length; i++) if (!ganNhat[i].g && !(tru && tru.k === ganNhat[i].k)) g = ganNhat[i];
        return g ? { z: g.z, g: o.g, n: g.n, k: g.k, loai: g.loai, d: g.d } : o;
    }
    // ---- tiếng gọi trong câu thoại ----
    function tiengGoi(a, b) {
        var s = src.substring(a, b), re = /(^|[，。！？…、～\s])([\u4e00-\u9fff]{1,4})(?=[，。！？…、～—]|$)/g, m, r = null, v, i;
        while ((m = re.exec(s))) {
            re.lastIndex = m.index + m[0].length;
            v = m[2].replace(/^(?:好|嗨|喂|哎|谢谢|多谢|对不起|是|不|哦|啊|嘿|再见|求求|恭喜)(?=.{1,3})/, "");
            v = v.replace(/(.)(?:好|您好|你好|早)$/, "$1");
            if (/^[我你您他她这那是有的]/.test(v)) continue;
            // "这是我女朋友，周婷": đang giới thiệu, không phải gọi
            if (/(?:这|那|他|她|这位|那位)(?:就)?是[^。！？]*$|叫$/.test(s.substring(0, m.index))) continue;
            if (co(ten, v) || co(ten, v.replace(/^[小老阿]/, ""))) r = r || { ten: v };
            for (i = 0; i < GOI.length; i++) if (GOI[i][0].test(v)) return { goi: GOI[i], z: v };
            if (/^.{1,2}(总|局|处|董|老板|经理|主任|老师|教授|医生|队长|同学)$/.test(v) || co(ten, v)) r = r || { ten: v };
        }
        m = s.match(/^(爸|妈|哥|姐|爹|娘|爷爷|奶奶|师父|师尊)(?=[你您我])/);
        if (m) for (i = 0; i < GOI.length; i++) if (GOI[i][0].test(m[1])) return { goi: GOI[i], z: m[1] };
        return r;
    }

    // đổi vai: [người nghe, mình] nhìn từ phía bên kia
    function daoCap(c) {
        if (c[0] === "người") return ["con", "ta"];
        if (c[1] === "thiếp") return ["nàng", "ta"];
        if (c[0] === "nàng") return ["chàng", "thiếp"];
        if (!hienDai && c[0] === "con") return ["người", "con"];
        return [c[1], c[0]];
    }
    function coDao(c) { return !!c[1] && c[1] !== "tôi" && (c[1] !== "ta" || /^(con|nàng)$/.test(c[0])); }
    var moiNhac = [], noiDoan = {};   // người nói của từng đoạn
    var truoc = null, capNho = {};   // câu thoại liền trước; cặp người đã rõ cách gọi
    function khoa(x) { return x ? x.k : ""; }
    // Câu này có đúng là hai người của câu trước không. daoVai: người nói câu này là người nghe câu trước
    function cungCap(u, ke, daoVai) {
        var a = daoVai ? ke.nghe : ke.noi, b = daoVai ? ke.noi : ke.nghe, ro = 0;
        if (u.noi && a && u.noi.k && a.k && !a.doan && !u.noi.doan) { if (u.noi.k !== a.k) return false; ro++; }
        if (u.nghe && b && u.nghe.k && b.k && !b.doan && !u.nghe.doan) { if (u.nghe.k !== b.k) return false; ro++; }
        return ro > 0 || u.d - ke.d === 1;
    }
    var hoc = hienDai && demMau(src, /教室|同学|同桌|课本|班主任|高中|初中|学校|作业|上课|下课|黑板|讲台|全班/g) >= Math.max(3, src.length / 350);
    for (i = 0; i < doan.length; i++) {
        var u = null, D = doan[i], co1 = false, nguoiDoan = null, roNghe = false;
        for (j = 0; j < D.length; j++) {
            if (!D[j].t) { if (!co1) { var nd = nhac(D[j].a, D[j].b); for (x = 0; x < nd.length; x++) ghiNho(nd[x], i); } continue; }
            u = { a: D[j].a, b: D[j].b, tr: j > 0 && !D[j - 1].t ? D[j - 1] : null, sau: j + 1 < D.length && !D[j + 1].t ? D[j + 1] : null, d: i };
            var thayDoi = false;
            if (co1 && nguoiDoan) { u.noi = nguoiDoan.noi; u.nghe = nguoiDoan.nghe; u.cap = nguoiDoan.cap; u.goi = nguoiDoan.goi; }
            else {
                u.noi = roNguoi(nguoiCua(u)); u.nghe = roNguoi(u.nghe, u.noi); roNghe = !!u.nghe;
                // lời kể mới không nhắc ai thì hai người thay nhau nói
                var ke = truoc && i - truoc.d <= 2 ? truoc : null;
                // xen giữa là đoạn kể có người mới thì cuộc nói chuyện trước đã dứt
                if (ke && i - ke.d === 2) for (x = 0; ke && x < moiNhac.length; x++) if (moiNhac[x] !== khoa(ke.noi) && moiNhac[x] !== khoa(ke.nghe)) ke = null;
                if (!u.noi && ke) { if (D.length === 1 && i - ke.d === 1) { u.noi = ke.nghe; if (!u.nghe) u.nghe = ke.noi; thayDoi = true; } }
                if (u.noi && !u.nghe && ke) u.nghe = ke.noi && khac(ke.noi, u.noi) ? ke.noi : ke.nghe && khac(ke.nghe, u.noi) ? ke.nghe : null;
                if (u.noi && !u.nghe) for (x = 0; x < ganNhat.length && !u.nghe; x++) if (u.noi.k ? ganNhat[x].k !== u.noi.k : ganNhat[x].g && ganNhat[x].g !== u.noi.g) { o = ganNhat[x]; u.nghe = { z: o.z, k: o.k, g: o.g, n: o.n, loai: o.loai, d: o.d, doan: true }; }
                if (u.noi && u.noi.loai === "t" && u.nghe && u.nghe.loai === "t") u.nghe = null;
            }
            var g = tiengGoi(u.a, u.b);
            // đọc tiếp các khúc thoại sau trong cùng đoạn để biết tiếng gọi
            for (x = j + 2; !g && !co1 && x < D.length; x += 2) if (D[x].t) g = tiengGoi(D[x].a, D[x].b);
            if (g && g.ten && (!u.nghe || u.nghe.z !== g.ten)) {
                u.nghe = { z: g.ten, k: g.ten, g: gioiTen(g.ten, dem), n: "", loai: "N" };
                if (!u.nghe.g && u.nghe.z.length > 2) u.nghe.g = gioiTen(g.ten.replace(/(总|局|处|董|老板|经理|主任|老师|教授|医生|队长|同学)$/, ""), dem);
            }
            if (g && g.ten && !u.noi) for (x = 0; x < ganNhat.length && !u.noi; x++) if (ganNhat[x].k !== g.ten) u.noi = ganNhat[x];
            if (g && g.goi && !roNghe) {
                // gọi "anh", "mẹ" mà người nghe mới chỉ là đoán: chỉ giữ khi đúng giới, còn lại coi như chưa biết là ai
                var gv = /^(anh|ông|chú|bố|chàng)$/.test(g.goi[1]) ? "m" : /^(cô|chị|bà|dì|mẹ|nàng)$/.test(g.goi[1]) ? "f" : "";
                if (!u.nghe || u.nghe.g !== gv && !(/小姐|女士|先生|美女|帅哥/.test(g.z) && !u.nghe.g) || u.nghe !== (ke && ke.noi)) u.nghe = { z: g.z, k: "", g: gv, n: "", loai: "n" };
            }
            var nghe = u.nghe, noi = u.noi, ck = khoa(noi) && khoa(nghe) ? khoa(noi) + "|" + khoa(nghe) : "";
            if (g && g.goi) {
                // tiếng gọi cũng cho biết người nghe là nam hay nữ
                var gg = /^(anh|ông|chú|bố|chàng)$/.test(g.goi[1]) ? 0 : /^(cô|chị|bà|dì|mẹ|nàng)$/.test(g.goi[1]) ? 1 : -1;
                if (gg >= 0 && (roNghe || /^(美女|帅哥|.*小姐|.*女士|.*先生)$/.test(g.z)) && nghe && nghe.loai === "N") { dem[nghe.z] = dem[nghe.z] || [0, 0]; dem[nghe.z][gg] += 2; if (!nghe.g) nghe.g = gg ? "f" : "m"; }
                u.cap = [g.goi[1], g.goi[2], g.goi[3]];
                if (u.cap[1] === "?con") u.cap[1] = !noi ? "" : noi.g === "m" ? "bố" : noi.g === "f" ? "mẹ" : "";
                if (u.cap[1] === "?em") u.cap[1] = !noi ? "" : noi.g === "m" ? "anh" : noi.g === "f" ? "chị" : "";
            } else if (!u.cap) {
                // ba người: câu nhắc "他" mà người vừa nói là nam thì câu này nói với người kia
                if (ke && !roNghe && nghe && ke.nghe && nghe === ke.noi && nghe.g && khac(ke.nghe, noi) && ke.nghe.g !== nghe.g && (nghe.g === "m" ? /他(?![们人])/ : /她(?!们)/).test(src.substring(u.a, u.b))) { u.nghe = nghe = ke.nghe; ck = khoa(noi) && khoa(nghe) ? khoa(noi) + "|" + khoa(nghe) : ""; }
                if (noi && nghe && /^[\u4e00-\u9fff][父母]$/.test(noi.z) && nghe.z.charAt(0) === noi.z.charAt(0)) u.cap = NOI[noi.z.charAt(1) === "父" ? "父亲" : "母亲"].slice(0);
                else if (noi && co(NOI, noi.z) && !(nghe && nghe.n === "L")) u.cap = NOI[noi.z].slice(0);
                else if (ck && co(capNho, ck) && i - capNho[ck].d <= 25) u.cap = capNho[ck];
                else if (ke && ke.cap && ke.cap[1] && i - ke.d <= 2 && (thayDoi || noi && khac(noi, ke.noi) && (!g || !g.ten)) && coDao(ke.cap) && cungCap(u, ke, true)) u.cap = daoCap(ke.cap);
                else if (ke && ke.cap && noi && ke.noi && noi.k && noi.k === ke.noi.k && cungCap(u, ke, false)) u.cap = ke.cap;
            }
            if (u.cap) {
                u.cap = u.cap.slice(0);
                if (u.cap[0] === "?thầy") u.cap[0] = nghe && nghe.g === "m" ? "thầy" : nghe && nghe.g === "f" ? "cô" : "thầy cô";
                if (u.cap[1] === "?thầy") u.cap[1] = noi && noi.g === "m" ? "thầy" : noi && noi.g === "f" ? "cô" : "";
            }
            if (u.cap && ck && coDao(u.cap)) {
                capNho[ck] = u.cap; u.cap.d = i;
                var nguoc = daoCap(u.cap); nguoc.d = i; capNho[khoa(nghe) + "|" + khoa(noi)] = nguoc;
            }
            // "你是赵先生吗"
            if (!u.cap && (m = src.substring(u.a, u.b).match(/[你您]是[^，。！？]{1,3}(先生|小姐|女士)/)) && hienDai) u.cap = [m[1] === "先生" ? "anh" : "cô", ""];
            noiDoan[i] = noi;
            if (!co1) nguoiDoan = u; else if (u.cap && !nguoiDoan.cap) nguoiDoan.cap = u.cap;
            co1 = true;
            datThoai(u);
            truoc = u;
        }
        moiNhac = [];
        if (!co1) for (j = 0; j < D.length; j++) { nd = nhac(D[j].a, D[j].b); for (x = 0; x < nd.length; x++) if (nd[x].loai === "N" || nd[x].loai === "n" && nd[x].g && !nd[x].nhieu) moiNhac.push(nd[x].k); }
        if (co1) for (j = 0; j < D.length; j++) if (!D[j].t) { nd = nhac(D[j].a, D[j].b); for (x = 0; x < nd.length; x++) ghiNho(nd[x], i); }
    }
    function datThoai(u) {
        var s = src.substring(u.a, u.b), i, c, w, v, cap = u.cap, gn = u.nghe ? u.nghe.g : "";
        var ban = cap && cap[0] || (hienDai ? (hoc ? "cậu" : gn === "m" ? "anh" : gn === "f" ? "cô" : "cậu") : "ngươi");
        var minh = cap && cap[1] || (hienDai ? "tôi" : "ta");
        for (i = 0; i < s.length; i++) {
            c = s.charAt(i); w = s.charAt(i + 1) === "们" ? c + "们" : c; v = "";
            if (w === "你" || w === "妳") v = ban;
            else if (w === "您") v = cap && cap[0] && !/^(anh|cô|em|con)$/.test(cap[0]) ? cap[0] : "ngài";
            else if (w === "你们" || w === "您们") v = cap && cap[2] || (cap && cap[0] === "bố" || cap && cap[0] === "mẹ" ? "bố mẹ" : co(NHIEU, ban) ? NHIEU[ban] : hienDai ? "các cậu" : "các ngươi");
            else if (w === "我" || w === "俺") v = minh;
            else if (w === "我们" && hienDai) v = /[你您]/.test(s) && !/一起|咱/.test(s) ? "chúng tôi" : "chúng ta";
            if (v) kq[u.a + i] = v;
            if (w.length > 1) i++;
        }
    }

    // ---- 他 她: lời kể khác lời thoại; người già, trẻ em gọi riêng khi trong đoạn chỉ có người đó ----
    var treM = { m: -9, f: -9 };     // đoạn gần nhất có nhắc tới trẻ em
    var tiepL = { m: false, f: false };   // câu thoại trước chỉ nhắc một người lớn tuổi
    for (i = 0; i < doan.length; i++) {
        var THAY = [{ m: 0, f: 0 }, { m: 0, f: 0 }], LOAI = [{ m: "", f: "" }, { m: "", f: "" }], caThoai = { m: 0, f: 0 }, caL = { m: 0, f: 0 }, cuoiN = null;
        for (j = 0; j < doan[i].length; j++) {
            ds = nhac(doan[i][j].a, doan[i][j].b);
            var thoai = doan[i][j].t, thay = THAY[thoai ? 1 : 0], loai = LOAI[thoai ? 1 : 0];
            for (x = 0; x < ds.length; x++) {
                o = ds[x];
                if (o.loai === "t") continue;
                if (o.loai !== "d") {
                    if (o.nhieu || thoai && !o.g && o.loai === "n") continue;
                    if (thoai && o.g) { caThoai[o.g]++; if (o.n === "L") caL[o.g]++; }
                    var gs = o.g ? [o.g] : ["m", "f"];
                    for (k = 0; k < gs.length; k++) { for (m = thoai ? 1 : 0; m < 2; m++) { THAY[m][gs[k]]++; LOAI[m][gs[k]] = THAY[m][gs[k]] === 1 && o.g ? o.n : ""; } }
                    if (o.n === "T") treM[o.g] = i;
                    cuoiN = o;
                    continue;
                }
                var l = loai[o.g];
                // "爷爷摸了摸他的头": cùng một vế với người lớn tuổi thì 他 là người khác
                if (l && cuoiN && cuoiN.g === o.g && RE_HUONG.test(src.substring(Math.max(0, o.a - 3), o.a)) && !/[，。！？]/.test(src.substring(cuoiN.b, o.a))) l = i - treM[o.g] <= 3 ? "T" : "";
                // "我儿子……他": cha mẹ nói về con
                if (thoai && cuoiN && cuoiN.g === o.g && /^(儿子|女儿)$/.test(cuoiN.z) && hienDai && /(我|咱|们|[“，。！？])$/.test(src.substring(Math.max(0, cuoiN.a - 2), cuoiN.a))) { v1(o, "nó", ""); continue; }
                var nd0 = noiDoan[i];
                if (!thay[o.g] && !thoai && nd0 && nd0.g === o.g && nd0.n && i - nd0.d <= 2) { thay[o.g]++; loai[o.g] = l = nd0.n; }
                else if (!thay[o.g]) { l = thoai && tiepL[o.g] ? "L" : ""; thay[o.g]++; loai[o.g] = l; }
                else if (thoai && tiepL[o.g] && !caThoai[o.g]) l = "L";
                if (!hienDai && !(l === "L" && doanCoChaMe(doan[i]))) continue;
                if (l === "L") v1(o, o.g === "m" ? "ông" : "bà", thoai ? " ấy" : "");
                else if (l === "T") v1(o, o.g === "m" ? "cậu bé" : "cô bé", "");
                else if (o.g === "m") v1(o, han ? "hắn" : "anh", thoai && !han ? " ta" : "");
                else v1(o, "cô", thoai ? " ấy" : "");
            }
        }
        tiepL = { m: caL.m === 1 && caThoai.m === 1, f: caL.f === 1 && caThoai.f === 1 };
    }
    function v1(o, v, them) { kq[o.a] = v + them; }
    function doanCoChaMe(D) { return /父亲|母亲|爷爷|奶奶/.test(src.substring(D[0].a, D[D.length - 1].b)); }
    return kq;
}
