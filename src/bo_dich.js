// Bộ dịch convert: tách từ lại, chọn nghĩa, đảo trật tự câu sang tiếng Việt.
// Viết theo ES5 vì vBook chạy JavaScript trên Rhino. Không gọi mạng.
// Nghĩa của từ lấy từ bộ từ điển sẵn có của vBook qua Qt.translate; phần này chỉ sắp lại.

var RE_HAN = /[\u3400-\u4dbf\u4e00-\u9fff\u3007]/;
var RE_KHUC = /[\u3400-\u4dbf\u4e00-\u9fff\u3007]+|[0-9A-Za-z\u00c0-\u024f\uff10-\uff19\uff21-\uff3a\uff41-\uff5a]+(?:[.,:'’\-][0-9A-Za-z\u00c0-\u024f]+)*|\s+|[^\s]/g;
var BANG_SO = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";
var TONG_LOG = 18;

function tapTu(s) {
    var o = {}, a = s.split(" ");
    for (var i = 0; i < a.length; i++) if (a[i]) o[a[i]] = true;
    return o;
}
function co(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }

// ---------- bảng nhỏ ----------
var LA_SO = /[零〇一二两三四五六七八九十]/;
var LA_DAU_LUONG = /^[第一二两三四五六七八九十百千万几数半这那每哪某此]/;
var SO_DAU = /^第?[一二两三四五六七八九十百千万几数半]+[余多]?$/;
var LUONG = {
    "个": "", "名": "", "把": "cái", "柄": "thanh", "张": "tấm", "条": "sợi", "只": "con", "头": "con", "匹": "con",
    "位": "vị", "座": "tòa", "本": "quyển", "件": "món", "间": "gian", "棵": "", "株": "gốc", "颗": "viên", "粒": "hạt",
    "枚": "viên", "块": "khối", "片": "mảnh", "滴": "giọt", "杯": "chén", "碗": "bát", "瓶": "bình", "壶": "ấm",
    "句": "câu", "股": "luồng", "道": "luồng", "团": "đoàn", "丝": "tia", "缕": "sợi", "阵": "trận", "群": "đám",
    "对": "đôi", "双": "đôi", "种": "loại", "层": "tầng", "辆": "chiếc", "艘": "chiếc", "扇": "cánh", "朵": "đóa",
    "根": "cây", "封": "bức", "幅": "bức", "首": "bài", "场": "trận", "段": "đoạn", "份": "phần", "套": "bộ",
    "声": "tiếng", "口": "ngụm", "排": "hàng", "队": "đội", "批": "nhóm", "伙": "bọn", "堆": "đống", "袋": "túi",
    "次": "lần", "遍": "lượt", "下": "cái", "步": "bước", "家": "nhà", "所": "ngôi", "栋": "tòa", "眼": "cái",
    "天": "ngày", "年": "năm", "月": "tháng", "日": "ngày", "夜": "đêm", "岁": "tuổi", "米": "mét", "丈": "trượng",
    "尺": "thước", "里": "dặm", "寸": "tấc", "斤": "cân", "两": "lạng", "级": "cấp", "重": "tầng", "倍": "lần",
    "分钟": "phút", "小时": "giờ", "秒": "giây", "时辰": "canh giờ", "秒钟": "giây", "公里": "km", "公斤": "kg", "刻": "khắc", "部": "bộ", "碟": "đĩa", "盘": "đĩa", "顿": "bữa", "束": "bó", "串": "chuỗi", "圈": "vòng", "盏": "ngọn", "台": "chiếc", "幢": "tòa", "桶": "thùng", "列": "đoàn", "番": "phen", "筐": "sọt", "篮": "giỏ", "支": "cây", "页": "trang", "锭": "thỏi", "架": "chiếc", "滩": "vũng"
};
var DON_VI_THOI_GIAN = tapTu("天 年 月 日 夜 分钟 小时 秒 秒钟 时辰 刻");
var DON_VI_DO = tapTu("天 年 月 日 夜 分钟 小时 秒 秒钟 时辰 刻 岁 米 丈 尺 里 寸 斤 级 重 倍 公里 公斤 次 遍");
// lượng từ tùy danh từ: lượng -> [mẫu chữ cuối của danh từ, nghĩa]
var LUONG_RIENG = {
    "把": [[/[剑刀匕斧枪]$|长剑|飞剑/, "thanh"], [/椅子?$/, "cái"], [/伞|扇子?$/, "chiếc"], [/火$/, "ngọn"]],
    "张": [[/脸|面孔/, "khuôn"], [/纸|符|图|票/, "tờ"], [/桌|椅|床|嘴/, "cái"]],
    "条": [[/[蛇鱼龙狗虫蟒河路]$|大路|道路/, "con"], [/消息|规矩/, ""], [/[手胳臂腿尾]/, "cái"], [/命/, "cái"]],
    "只": [[/[手]$|手掌|手臂/, "bàn"], [/[眼耳]/, "con"], [/[碗杯箱盒]/, "cái"], [/船/, "chiếc"]],
    "座": [[/[山峰]$|山峰|高山/, "ngọn"]],
    "道": [[/身影|人影/, "bóng"], [/声音|目光|题|门|菜/, ""], [/伤/, "vết"]],
    "件": [[/事|事情/, ""], [/衣|袍|衫/, "bộ"]],
    "根": [[/毛|头发|丝|绳/, "sợi"], [/手指/, "ngón"]],
    "口": [[/剑|刀/, "thanh"], [/井/, "cái"], [/棺/, "cỗ"]],
    "家": [[/店|酒楼|客栈|公司/, ""]],
    "头": [[/发/, "đầu"]],
    "门": [[/课/, "môn"]],
    "股": [[/力|气|风|寒|热/, "luồng"]]
};
var CHUC = tapTu("长老 师兄 师弟 师姐 师妹 公子 小姐 先生 前辈 道友 大人 掌门 宗主 老师 教授 总裁 经理 哥 姐 叔 伯 爷 将军 元帅 陛下 殿下 丞相 大师 真人 仙子 圣女 圣子 城主 家主 族长 少爷 姑娘 夫人 老爷 队长 校长 主任 医生 警官 兄 嫂 师叔 师伯 师祖 老祖 太太 女士 同学 医师 大帝 大哥 大姐 二哥 王爷 掌柜 道长 师父 师傅 师尊");
var HO = "王李张刘陈杨赵黄周吴徐孙胡朱高林何郭马罗梁宋郑谢韩唐冯于董萧程曹袁邓许傅沈曾彭吕苏卢蒋蔡贾丁魏薛叶阎余潘杜戴夏钟汪田任姜范方石姚谭廖邹熊金陆郝孔白崔康毛邱秦江史顾侯邵孟龙万段雷钱汤尹黎易常武乔贺赖龚文庞樊兰殷施陶洪翟安颜倪严牛温芦季俞章鲁葛伍韦申尤毕聂焦向柳邢岳齐梅莫庄辛管祝左涂谷祁时舒耿牟卜路詹关苗凌费纪靳盛童欧甄项曲成游阳裴席卫查屈鲍位覃霍翁隋植甘景薄单包司柏宁柯阮桂闵楚慕墨云风洛君";
var HO_KEP = tapTu("慕容 欧阳 上官 司马 诸葛 东方 南宫 西门 皇甫 端木 独孤 令狐 轩辕 夏侯 公孙 长孙 宇文 司徒 尉迟 百里 东郭 北冥 纳兰 完颜 拓跋 澹台 钟离");
var GOI_HO = { "哥": "anh", "姐": "chị", "叔": "chú", "叔叔": "chú", "姨": "dì", "阿姨": "dì", "小姐": "cô", "女士": "cô", "先生": "anh", "总": "tổng" };
var RE_TO_CHUC = /[宗门派帮教阁府城国家族院楼殿宫谷山峰村镇县州省市校司部盟会堂寺庙洲域界岛]$/;
var DONG_TU_NOI = /(说|道|讲|问|喊|叫|笑|骂|点头|摇头|招手|挥手|拱手|抱拳|行礼|低语|解释|发誓|微笑|开口|挥了挥手)$|^(说|讲|笑|喊|问|点头|摇头|点了点头|摇了摇头|招了招手)/;
var DI_CHUYEN = { "走": "đi", "跑": "chạy", "飞": "bay", "冲": "lao", "看": "nhìn", "望": "nhìn", "扑": "nhào", "退": "lui", "奔": "chạy", "射": "bắn", "追": "đuổi", "游": "bơi", "爬": "bò", "砸": "nện", "抓": "chộp", "斩": "chém", "砍": "chém", "刺": "đâm", "杀": "giết", "轰": "oanh", "掠": "lướt", "赶": "chạy", "指": "chỉ", "落": "rơi", "倒": "ngã" };
var DUOI_KET_QUA = {
    "起来": "lên", "起": "lên", "上来": "lên", "上去": "lên", "上": "lên", "下来": "xuống", "下去": "xuống", "下": "xuống",
    "出来": "ra", "出去": "ra ngoài", "出": "ra", "进来": "vào", "进去": "vào", "进": "vào", "入": "vào",
    "过来": "tới", "过去": "qua", "回来": "về", "回去": "về", "回": "về", "到": "đến", "住": "lại", "完": "xong",
    "在": "ở", "给": "cho", "成": "thành", "掉": "mất", "开": "ra", "向": "về phía", "来": "đến", "去": "đi", "死": "chết", "好": "xong", "于": "ở", "为": "thành", "作": "thành"
};
var DUOC = /选|救|誉|尊|封|邀|录取|称赞|夸|治好|表扬|允许|批准|保护/;
var TIEU_TU = / (ra ngoài|ở|vào|đến|tới|cho|là|thành|ra|lên|xuống|đi|lại|về phía|về|qua|xong|mất)$/;
var KET_HOP_DANH = /^(速度|能力|方法|方式|时间|过程|结果|计划|经验|天赋|资源|水平|目的|任务|工具|范围|声|效果|技巧|地点|痕迹|境界|对象|动作|经历|生涯|室|之地|之路)$/;
var CAU_DIEU_KIEN = tapTu("如果 若 若是 要是 假如 倘若 只要 既然 一旦 如果说 哪怕 即使 即便 就算");
var DAU_CAU = { "，": ",", "。": ".", "．": ".", "！": "!", "？": "?", "：": ":", "；": ";", "、": ",", "（": "(", "）": ")", "【": "[", "】": "]", "〔": "[", "〕": "]", "［": "[", "］": "]", "《": "“", "》": "”", "〈": "‘", "〉": "’", "「": "“", "」": "”", "『": "‘", "』": "’", "＂": "\"", "～": "~", "－": "-", "％": "%", "＋": "+", "　": " ", "⋯": "…", "・": "·", "•": "·", "‧": "·", "＊": "*", "／": "/" };

// ---------- danh sách từ ----------
var NHOM_TU = null;
function napTu() {
    if (NHOM_TU) return;
    NHOM_TU = {};
    var ds = DU_LIEU_TU.split("\n");
    for (var i = 0; i < ds.length; i++) NHOM_TU[ds[i].charAt(0)] = ds[i];
}
var NHO_TU = {};
function traTu(w) {
    var t = NHO_TU[w];
    if (t === undefined) { t = tra1(w); NHO_TU[w] = t; }
    return t;
}
// Trả về [từ loại, log xác suất] hoặc null. Mỗi nhóm: chữ đầu, rồi các mục "phần còn lại + loại + mức".
function tra1(w) {
    var g = NHOM_TU[w.charAt(0)];
    if (!g) return null;
    var r = w.substring(1), L = r.length;
    if (L === 0) {
        if (g.charCodeAt(1) < 128) return [g.charAt(1), BANG_SO.indexOf(g.charAt(2)) / 3 - TONG_LOG];
        return null;
    }
    var k = g.indexOf(r, 1);
    while (k > 0) {
        if ((k === 1 || g.charCodeAt(k - 1) < 128) && g.charCodeAt(k + L) < 128)
            return [g.charAt(k + L), BANG_SO.indexOf(g.charAt(k + L + 1)) / 3 - TONG_LOG];
        k = g.indexOf(r, k + 1);
    }
    return null;
}

// ---------- bảng nghĩa ----------
var NGHIA = null, NGHIA_DAI = {};
function napNghia(kieu) {
    NGHIA = {};
    var i, j, ds = DU_LIEU_NGHIA.split(";");
    for (i = 0; i < ds.length; i++) {
        j = ds[i].indexOf("=");
        var k = ds[i].lastIndexOf("|"), dau = ds[i].charAt(0);
        if (!(NGHIA_DAI[dau] >= j)) NGHIA_DAI[dau] = j;
        NGHIA[ds[i].substring(0, j)] = [ds[i].substring(j + 1, k), ds[i].substring(k + 1)];
    }
    if (kieu === "do-thi") {
        ds = DU_LIEU_DO_THI.split(";");
        for (i = 0; i < ds.length; i++) {
            j = ds[i].split("=");
            k = j[1].split("|");
            NGHIA[j[0]] = [k[0], k[1] || (co(NGHIA, j[0]) ? NGHIA[j[0]][1] : "n")];
        }
    }
}

// ---------- gọi từ điển của vBook ----------
function goiQt(chu) {
    var kq = Qt.translate(chu, "vp", { first_capitalize: false });
    var ra = { t: "", s: [] };
    if (!kq) return ra;
    ra.t = String(kq.translateText || "");
    var s = kq.segments;
    if (!s) return ra;
    for (var i = 0; i < s.length; i++) {
        var m = s[i], ts = Number(m.transStart), tl = Number(m.transLen);
        ra.s.push({ a: Number(m.srcStart), b: Number(m.srcStart) + Number(m.srcLen), v: ra.t.substr(ts, tl), k: Number(m.type) });
    }
    return ra;
}
function motNghia(v) {
    v = String(v || "").replace(/^[\s\[(]+|[\s\])]+$/g, "");
    var i = v.indexOf("/");
    if (i > 0) v = v.substring(0, i);
    return v.replace(/\s+/g, " ").replace(/^[ ,.;]+|[ ,.;]+$/g, "");
}

// ---------- tách từ ----------
var CHU_KET_CAU = /[的了着过把被吗呢吧我你他她它您们是这那此在从将地得]/;
function khongDung(w) { return CHU_KET_CAU.test(w); }

// Trả về dãy {a,b} cho khúc chữ Hán src[a0..b0). doan: các đoạn từ điển vBook tính theo vị trí đầu.
function tachKhuc(src, a0, b0, doan, rieng) {
    var n = b0 - a0, diem = [0], lui = [0], i, j, L, w, t, d;
    for (i = 1; i <= n; i++) diem[i] = -1e9;
    for (i = 0; i < n; i++) {
        var goc = diem[i], chuSo = LA_SO.test(src.charAt(a0 + i));
        var toiDa = rieng._co ? 10 : Math.max(4, NGHIA_DAI[src.charAt(a0 + i)] || 0);
        for (L = 1; L <= toiDa && i + L <= n; L++) {
            w = src.substr(a0 + i, L);
            d = null;
            if (rieng._co && co(rieng, w)) d = -1;
            else {
                if (L <= 4) { t = traTu(w); if (t && !(L > 1 && tuGhepCam(src, a0 + i, w))) d = t[1]; }
                if (co(NGHIA, w)) d = Math.max(d === null ? -99 : d, L === 1 ? -11 : -10.5);
                if (L === 2 && src.charAt(a0 + i - 1) === "第" && laP({ p: (NGHIA[w] || ["", ""])[1] }, "m")) d = null;
                if (L >= 2 && chuSo && !co(NGHIA, w) && soTiengViet(w)) d = Math.max(d === null ? -99 : d, -7);
                if (L === 1 && d === null) d = -14;
            }
            // số + lượng từ thì tách riêng để xử lý lượng từ
            if (d !== null && L >= 2 && LA_DAU_LUONG.test(w) && !co(NGHIA, w) && !co(rieng, w) && laSoLuong(w)) d = null;
            if (d !== null && goc + d > diem[i + L]) { diem[i + L] = goc + d; lui[i + L] = i; }
        }
        var ds = doan[a0 + i];
        for (j = 0; ds && j < ds.length; j++) {
            L = ds[j].b - ds[j].a;
            if (L < 2 || i + L > n) continue;
            w = src.substr(a0 + i, L);
            if (tuGhepCam(src, a0 + i, w)) continue;
            if (ds[j].k === 2) {
                t = L <= 4 ? traTu(w) : null;
                if (co(NGHIA, w) || (t && t[1] > -12 && "nNS".indexOf(t[0]) < 0)) continue;
                d = L === 2 ? -9 : -7;
                if (khongDung(w) && L < 4) d -= 6;
            } else {
                if (khongDung(w) || laSoLuong(w) || /^[让令使叫跟和给对向往比为用以]/.test(w) || /^[不没很也都就又]/.test(w) || /[里上下中后前时]$/.test(w) && L < 4) continue;
                d = -14 - L * 0.5;
            }
            if (goc + d > diem[i + L]) { diem[i + L] = goc + d; lui[i + L] = i; }
        }
    }
    var ra = [];
    for (i = n; i > 0; i = lui[i]) ra.unshift({ a: a0 + lui[i], b: a0 + i });
    return ra;
}
// ---------- số đếm ----------
var CHU_SO = ["không", "một", "hai", "ba", "bốn", "năm", "sáu", "bảy", "tám", "chín"];
function docSo(n) {
    var r = "", t, c, d;
    if (n >= 10000) { r = docSo(Math.floor(n / 10000)) + " vạn"; n %= 10000; return n ? r + " " + docSo(n) : r; }
    if (n >= 1000) { r = CHU_SO[Math.floor(n / 1000)] + " nghìn"; n %= 1000; if (!n) return r; r += n < 100 ? " không trăm " : " "; if (n < 10) r += "linh "; }
    t = Math.floor(n / 100); if (t) { r += CHU_SO[t] + " trăm"; n %= 100; if (!n) return r; r += n < 10 ? " linh " : " "; }
    c = Math.floor(n / 10); d = n % 10;
    if (c === 0) return r + CHU_SO[d];
    r += c === 1 ? "mười" : CHU_SO[c] + " mươi";
    if (d) r += " " + (d === 1 && c > 1 ? "mốt" : d === 5 ? "lăm" : CHU_SO[d]);
    return r;
}
function soTiengViet(w) {
    if (!/^[零〇一二两三四五六七八九十百千万]+$/.test(w)) return "";
    if (!/[十百千万]/.test(w)) {
        if (w.length === 2 || w.length > 3) return w.replace(/./g, function (c) { return " " + (c === "两" ? "hai" : c === "〇" ? "không" : CHU_SO["零一二三四五六七八九".indexOf(c)]); }).substring(1);
        return "";
    }
    if (/^[百千万]/.test(w) || /[十百千万]{3}/.test(w)) return "";
    var n = doiSo(w);
    return n > 0 && n < 100000000 ? docSo(n) : "";
}

// Các cụm trong danh sách từ mà giữ nguyên thì hỏng ngữ pháp (我会, 去过, 把门, 最强, 那 + 座山).
function tuGhepCam(src, a, w) {
    if (w.length < 2 || co(NGHIA, w)) return false;
    if (w.length < 4 && /[我你他她您]/.test(w)) return true;
    if (w.length < 4 && /^[把被最]/.test(w) && !/^(把握|把戏|把柄|把守|被子|被动|被褥|最初|最后|最终|最近)/.test(w)) return true;
    if (w.length === 2 && /[过了着]$/.test(w) && !/^(不过|经过|通过|超过|度过|难过|胜过|错过|路过|为了|除了|罢了|着|执着|沉着|随着|意味着|接着|接过|穿过|走过|越过|闪过|掠过|划过|飘过|扫过|绕过|躲过|放过|翻过|跨过|擦过|递过)/.test(w)) return true;
    if (w.charAt(0) === "个" || /^整个./.test(w) || w === "名字叫" || (/什么|怎么/.test(w) && w.length > 2)) return true;
    if (w.length === 2 && /^[更最很太]/.test(w)) return true;
    if (/^[一二两三四五六七八九十百千万]+余/.test(w)) return true;
    if (/^[天年月日][之以]?[前后]$/.test(w) && /[零一二两三四五六七八九十百千万几数半0-9]/.test(src.charAt(a - 1))) return true;
    if (w.length === 3 && /地$/.test(w) && w.charAt(0) === w.charAt(1)) return true;
    if (w.length === 2 && co(LUONG, w.charAt(0)) && !co(DON_VI_DO, w.charAt(0)) && /[这那一二两三四五六七八九十几每]/.test(src.charAt(a - 1))) return true;
    return false;
}
function laSoLuong(w) {
    for (var c = 1; c <= 2 && c < w.length; c++) {
        var q = w.substring(w.length - c), s = w.substring(0, w.length - c);
        if (co(LUONG, q) && (SO_DAU.test(s) || s === "这" || s === "那" || s === "每" || s === "哪" || s === "某" || s === "此") && q !== "家" && q !== "下" && q !== "里") return true;
    }
    return false;
}

// ---------- đoán tên người chưa có trong từ điển ----------
function doanTen(src, tu, rieng) {
    var dem = {}, sau = {}, i, j, x, k;
    for (i = 0; i < tu.length; i++) {
        x = tu[i];
        if (x.b - x.a !== 1 || HO.indexOf(src.charAt(x.a)) < 0) continue;
        if (i > 0 && tu[i - 1].b === x.a && /[一二三两几这那]$/.test(src.substring(tu[i - 1].a, tu[i - 1].b))) continue;
        for (j = 1; j <= 2; j++) {
            var y = tu[i + j];
            if (!y || y.b - y.a !== 1 || y.a !== x.a + j) break;
            var c = src.charAt(y.a);
            if (co(NGHIA, c) && !/[天水火山河花雪云风月石龙白红青长小大书信雨晴]/.test(c)) break;
            k = src.substring(x.a, y.b);
            dem[k] = (dem[k] || 0) + 1;
            var s = src.charAt(y.b), t = src.charAt(x.a - 1);
            if (!RE_HAN.test(t) && /[说道笑看点摇心的也却不一冷瞪皱站走坐拿放握低抬转伸叹推]/.test(s)) sau[k] = (sau[k] || 0) + 1;
        }
    }
    var re = /(?:名字叫|名叫|我叫|他叫|她叫|名为|叫做|叫作)([\u4e00-\u9fff]{2,4})(?=[^\u4e00-\u9fff]|$)/g, mm;
    while ((mm = re.exec(src))) if (HO.indexOf(mm[1].charAt(0)) >= 0 && mm[1].length <= 3 || co(HO_KEP, mm[1].substring(0, 2))) { dem[mm[1]] = 9; sau[mm[1]] = 1; }
    for (i = 0; i + 1 < tu.length; i++) {
        k = src.substring(tu[i].a, tu[i].b);
        if (co(HO_KEP, k) && tu[i + 1].a === tu[i].b && tu[i + 1].b - tu[i + 1].a === 1 && !co(NGHIA, src.charAt(tu[i + 1].a))) { k = src.substring(tu[i].a, tu[i + 1].b); dem[k] = 9; sau[k] = 1; }
    }
    // 林小雨: họ + 小/晓 + một chữ, từ điển hay tách 小雨 thành từ riêng
    for (i = 0; i + 1 < tu.length; i++) {
        x = tu[i]; j = tu[i + 1];
        if (x.b - x.a !== 1 || j.b - j.a !== 2 || j.a !== x.b || HO.indexOf(src.charAt(x.a)) < 0 || !/[小晓]/.test(src.charAt(j.a)) || co(NGHIA, src.charAt(x.a))) continue;
        if (/[小晓][时孩心子姐伙组区学声说]/.test(src.substring(j.a, j.b))) continue;
        k = src.substring(x.a, j.b); dem[k] = 9; sau[k] = 1;
    }
    var ten = [];
    for (k in dem) {
        // 白灵儿: tên ba chữ kết bằng 儿
        if (k.length === 2 && src.indexOf(k + "儿") >= 0 && src.split(k).length === src.split(k + "儿").length) { ten.push(k + "儿"); continue; }
        if (!co(dem, k) || co(rieng, k)) continue;
        if (k.length === 2) {
            var dai = false;
            for (j in dem) if (j.length === 3 && j.indexOf(k) === 0 && dem[j] >= 2 && dem[j] >= dem[k] * 0.7) dai = true;
            if (!dai && (dem[k] >= 2 || sau[k])) ten.push(k);
        } else if (dem[k] >= 9 || dem[k] >= 2 && dem[k] >= (dem[k.substring(0, 2)] || 0) * 0.7) ten.push(k);
    }
    return ten;
}
function hoaMoiTieng(s) {
    return s.replace(/(^|[\s\-])(\S)/g, function (m, a, b) { return a + b.toUpperCase(); });
}
function hanVietTen(ds) {
    var ra = {};
    if (!ds.length) return ra;
    for (var i = 0; i < ds.length; i++) {
        var k = Qt.translate(ds[i], "hv", {});
        var v = k ? String(k.translateText || "") : "";
        if (v && !RE_HAN.test(v)) ra[ds[i]] = [hoaMoiTieng(v.toLowerCase()), "N"];
    }
    return ra;
}

// ---------- nút ----------
// Nút lá: {z chữ gốc, v nghĩa, p loại, a, b}. Nút gộp: {p, c:[...]} hoặc cụm danh từ {p:"n", np:{...}}.
function la(z, v, p, a, b) { return { z: z, v: v, p: p, a: a, b: b }; }
function gop(p, c, z) { return { z: z || "", p: p, c: c }; }
function chen(v) { return { z: "", v: v, p: "x", a: -1, b: -1 }; }
function trai(nut, ra) {
    var i;
    if (!nut) return;
    if (nut.np) {
        var o = nut.np, det = o.det, sau = null, ds = [];
        var nhieu = det && /些$/.test(det.z), dz = det ? det.z : "";
        if (nhieu) ds.push(chen("những"));
        if (o.num) ds.push(o.num);
        if (/种$/.test(dz)) ds.push(chen("loại"));
        if (/位$/.test(dz)) ds.push(chen("vị"));
        if (o.cl) {
            if (!o.head) {
                ds.push(o.cl);
                if (!o.cl.v) ds.push(chen("cái"));
            } else { ds.push(o.cl); }
        }
        if (o.head) ds.push(o.head);
        else if (det && !o.cl && !/种$|位$/.test(dz)) ds.push(chen(nhieu ? "thứ" : (dz === "这" || dz === "那" || o.num) ? (nut.dieu ? "điều" : "") : "cái"));
        for (i = 0; i < o.dir.length; i++) ds.push(o.dir[i]);
        for (i = o.mods.length - 1; i >= 0; i--) {
            var m = o.mods[i];
            if (m.cua) ds.push(la("的", "của", "u", m.de ? m.de.a : -1, m.de ? m.de.b : -1));
            ds.push(m.n);
        }
        if (o.rel) for (i = 0; i < o.rel.length; i++) ds.push(o.rel[i]);
        if (det) {
            if (!o.head && !o.cl && !o.num && !nut.dieu && (dz === "这" || dz === "那")) sau = la(dz, dz === "这" ? "đây" : "đó", "D", det.a, det.b);
            else sau = det;
            ds.push(sau);
        }
        if (o.ord) ds.push(o.ord);
        for (i = 0; i < ds.length; i++) trai(ds[i], ra);
        return;
    }
    if (nut.c) { for (i = 0; i < nut.c.length; i++) trai(nut.c[i], ra); return; }
    ra.push(nut);
}

function laP(n, s) { return !!n && s.indexOf(n.p) >= 0; }
function laDanh(n) { return laP(n, "nNSkB"); }
function laDanhSau(n) { return laP(n, "nNSkBw") || (!!n && !!n.la && n.p === "v"); }   // sau 的 hoặc lượng từ thì động từ cũng thành danh từ
function laDanhDon(n) { return laDanh(n) && !n.np; }
function zCuoi(n) { return n.np ? (n.np.head ? zCuoi(n.np.head) : "") : n.c && !n.z ? zCuoi(n.c[n.c.length - 1]) : n.z; }

function chonLuong(cl, head) {
    var r = co(LUONG_RIENG, cl.z) ? LUONG_RIENG[cl.z] : null, z = head ? zCuoi(head) : "";
    var v = LUONG[cl.z];
    if (r && z) for (var i = 0; i < r.length; i++) if (r[i][0].test(z)) { v = r[i][1]; break; }
    if (cl.z === "个" && head && !/人|者|子|女|孩|弟|徒|兵|鬼|家伙|[妇汉]$/.test(z) && !laP(head, "kwN") && /^(村子?|箱子|盒子|袋子|瓶子|杯子|洞|坑|山洞|房间|院子|包裹|包袱|戒指|盒|碗)$/.test(z)) v = "cái";
    if (cl.z === "名" && !z) v = "người";
    return la(cl.z, v, "q", cl.a, cl.b);
}

// Ghép dãy danh từ liền nhau thành một cụm theo trật tự tiếng Việt.
function ghepDanh(ds) {
    var x = ds[0];
    for (var i = 1; i < ds.length; i++) {
        var y = ds[i], zx = zCuoi(x), zy = y.z;
        var nguoi = x.p === "N" && !RE_TO_CHUC.test(x.z);
        if (/^[宗门派帮教阁峰谷岛殿宫族]$/.test(zy) && x.p !== "N" && x.z.length > 1 && !x.c && !traTu(x.z)) {
            x.v = hoaMoiTieng(x.v); x = gop("N", [x, y], x.z + y.z);
        } else if (/^[宗门派帮教阁峰谷岛殿宫族]$/.test(zy) && x.p === "N") x = gop("N", [x, y], x.z + y.z);
        else if (x.p === "N" && !x.c && co(HO_KEP, x.z) && y.p !== "N" && y.z.length <= 2 && !co(CHUC, zy)) { y.v = hoaMoiTieng(y.v); x = gop("N", [x, y], x.z + y.z); }
        else if (co(CHUC, zx) && co(CHUC, zy)) x = gop("N", [x, y], x.z + y.z);
        else if (co(CHUC, zy) && (nguoi || (x.p === "n" && x.z.length === 1 && HO.indexOf(x.z) >= 0))) {
            if (x.z.length === 1 && x.v) x.v = hoaMoiTieng(x.v);
            x = gop("N", [x, y], x.z + y.z);
        } else if (x.p === "k" && y.p === "k") x = gop("k", [x, y], x.z + y.z);
        else if (y.p === "N" && x.p !== "N") x = gop("N", [x, y], x.z + y.z);      // chức danh + tên
        else if (y.p === "N") x = gop("N", [x, y], x.z + y.z);
        else if (zy.length === 1 && zx.length === 1 && x.p === "n" && y.p === "n") x = gop("n", [x, y], x.z + y.z);
        else x = gop(y.p === "w" ? "n" : y.p, [y, x], y.z);
    }
    return x;
}

function coTinh(n) { return laP(n, "abz"); }
function npMoi() { return { det: null, num: null, cl: null, ord: null, head: null, dir: [], mods: [], rel: null }; }

// Đọc một cụm danh từ từ vị trí i; trả về {n: nút, k: vị trí kế} hoặc null.
function docDanh(L, i) {
    var j = i, o = npMoi(), k, x, y, z;
    if (laP(L[j], "D") && !(L[j].z === "那" && laP(L[j + 1], "rc"))) o.det = L[j++];
    if (laP(L[j], "m")) {
        if (/^第/.test(L[j].z)) o.ord = L[j++];
        else o.num = L[j++];
    }
    if ((o.det || o.num || o.ord) && L[j] && co(LUONG, L[j].z) && !L[j].np) {
        o.cl = L[j++];
        if (o.num && !o.det && co(DON_VI_DO, o.cl.z) && L[j] && /^(以上|以下)$/.test(L[j].z)) {
            o.cl.v = LUONG[o.cl.z];
            return { n: gop("M", [o.num, o.cl, la(L[j].z, L[j].z === "以上" ? "trở lên" : "trở xuống", "u", L[j].a, L[j].b)], ""), k: j + 1 };
        }
    }
    var coDau = j > i, dau = j;
    for (;;) {
        x = L[j];
        if (!x) break;
        if (o.mods.length && !coDau) {
            if (laP(x, "D") && !o.det) { o.det = x; j++; if (laP(L[j], "m")) o.num = L[j++]; if (L[j] && co(LUONG, L[j].z)) o.cl = L[j++]; continue; }
            if (laP(x, "m") && !o.num) { if (/^第/.test(x.z)) o.ord = x; else o.num = x; j++; if (L[j] && co(LUONG, L[j].z)) o.cl = L[j++]; continue; }
        }
        if (coTinh(x)) {
            y = L[j + 1];
            if (y && y.z === "的" && !y.rel && (laDanhSau(L[j + 2]) || coTinh(L[j + 2]) || laP(L[j + 2], "sD") || (laP(L[j + 2], "m") && (laDanh(L[j + 3]) || laDanh(L[j + 4]))))) { o.mods.push({ n: x }); j += 2; continue; }
            if (laDanh(y) && (y.p !== "N" || x.p === "b") && !x.phu) { o.dir.unshift(x); j++; continue; }
            break;
        }
        if (x.p === "r") {
            y = L[j + 1]; z = L[j + 2];
            if (y && y.z === "的" && !y.rel && z && (laDanhSau(z) || coTinh(z) || laP(z, "DsmrtN"))) {
                o.mods.push({ n: x, cua: true, de: y, tu: true }); j += 2; continue;
            }
            if (laP(y, "kB") || (laDanh(y) && /^(家|宗|门|国|公司|学校|班|村)$/.test(y.z))) { o.mods.push({ n: x }); j++; continue; }
            if (laP(y, "s") && /^[心手脸身眼脑怀嘴口体背脚耳]/.test(y.z)) {
                if (laDanhDon(z) && z.p !== "N" && z.z.length > 1) { o.mods.push({ n: gop("s", [y, x]) }); j += 2; continue; }
                if (z && z.z === "的" && !z.rel && (laDanh(L[j + 3]) || coTinh(L[j + 3]))) { o.mods.push({ n: gop("s", [y, x]) }); j += 3; continue; }
                if (!(z && z.z === "的") && j === i) return { n: gop("s", [y, x], y.z), k: j + 2 };
            }
            if (laP(y, "D") && /^[这那]/.test(y.z) && L[j + 2]) { o.mods.push({ n: x }); o.det = y; j += 2; if (laP(L[j], "m")) o.num = L[j++]; if (L[j] && co(LUONG, L[j].z)) o.cl = L[j++]; continue; }
            if (j === i && laP(y, "f") && y.z.length > 1 && !/^(以后|以前|之后|之前)$/.test(y.z)) {
                if (z && z.z === "的" && !z.rel) { o.mods.push({ n: gop("s", [y, x]) }); j += 3; continue; }
                var lr = gop("s", [y, x], y.z); lr.loc = true; return { n: lr, k: j + 2 };
            }
            if (j === i) return { n: x, k: j + 1 };
            break;
        }
        if (laP(x, "stM") && !o.head) {
            y = L[j + 1]; z = L[j + 2];
            if (x.p === "t" && !x.c && (o.mods.length || o.cl || (o.det && /个$/.test(o.det.z))) && !(y && y.z === "的")) { o.head = x; j++; break; }
            if (x.p === "t" && i > 0 && laP(L[i - 1], "pv") && L[i - 1].z !== "在" && laP(y, "D") && /[个些位种]$/.test(y.z)) { o.mods.push({ n: x }); j++; continue; }
            if (y && y.z === "的" && !y.rel && (laDanhSau(z) || coTinh(z) || laP(z, "mD"))) { o.mods.push({ n: x }); j += 2; continue; }
            if (x.p === "s" && i > 0 && /是$/.test(L[i - 1].z) && coTinh(y)) { z = docDanh(L, j + 1); if (z && z.n.np && z.n.np.head) { o.mods.push({ n: x }); j++; continue; } }
            if (x.p === "s" && laDanhDon(y) && y.p !== "N" && y.z.length > 1 && /[中上里内]$/.test(x.z) && !(i > 0 && laP(L[i - 1], "pv"))) { o.mods.push({ n: x }); j++; continue; }
            break;
        }
        if (x.p === "w" && L[j + 1] && KET_HOP_DANH.test(L[j + 1].z)) { o.mods.push({ n: x }); j++; continue; }
        if (laDanh(x) || ((x.p === "w" || (x.la && x.p === "v")) && (o.mods.length || (o.cl && !laP(L[j + 1], "rnNkB"))))) {
            k = j + 1;
            var chuoi = [x];
            while (laDanhDon(L[k]) && !L[k].c && !x.np) chuoi.push(L[k++]);
            var g = ghepDanh(chuoi);
            y = L[k]; z = L[k + 1];
            // danh từ + phương vị + 的 + danh từ
            if (laP(y, "f") && z && z.z === "的" && !z.rel && L[k + 2] && (laDanh(L[k + 2]) || coTinh(L[k + 2]))) { o.mods.push({ n: gop("s", [y, g]) }); j = k + 2; continue; }
            if (y && y.z === "的" && !y.rel && z && (laDanhSau(z) || coTinh(z) || laP(z, "sD") || (laP(z, "m") && L[k + 2]))) {
                o.mods.push({ n: g, cua: true, de: y }); j = k + 1; continue;
            }
            o.head = g; j = k;
            // 船夫手里 -> trong tay thuyền phu
            if (laP(y, "s") && /^[心手脸身眼脑怀嘴口体背脚耳]/.test(y.z) && /[里中上内]$/.test(y.z) && !(z && z.z === "的")) {
                var ns = gop("s", [y, dongNp(o, "n")], y.z); ns.loc = true; return { n: ns, k: k + 1 };
            }
            break;
        }
        break;
    }
    if (!o.head) {
        if (o.mods.length && o.mods[o.mods.length - 1].tu && laP(L[j], "s")) { // 他的手中
            o.head = L[j++];
            return { n: dongNp(o, "s"), k: j };
        }
        if (o.mods.length || o.dir.length) {
            if (!coDau) return null;
            j = dau; o.mods = []; o.dir = [];
        }
        if (!coDau) return null;
        if (o.cl && o.num && !o.det && co(DON_VI_DO, o.cl.z)) {
            o.cl.v = LUONG[o.cl.z];
            return { n: gop(co(DON_VI_THOI_GIAN, o.cl.z) ? "t" : "M", [o.num, o.cl], o.num.z + o.cl.z), k: j };
        }
        if (o.num && !o.cl && !o.det) return null;
        if (o.ord && !o.cl) return null;
    }
    var n = dongNp(o, o.head ? (laP(o.head, "NkB") && !o.num && !o.det ? o.head.p : "n") : "n");
    if (!o.head) n.trong = true;
    // phương vị đứng sau
    if (o.head && laP(L[j], "f")) {
        var f = L[j];
        n = gop("s", [f, n], f.z); n.loc = true; j++;
    }
    return { n: n, k: j };
}
function dongNp(o, p) {
    if (o.cl) o.cl = chonLuong(o.cl, o.head);
    for (var i = 0; i < o.mods.length; i++) {
        var m = o.mods[i];
        if (!m.cua) continue;
        if (m.n.la && m.n.p === "n") m.cua = false;
        if (o.head && m.n.p === "r" && laP(o.head, "kB") && o.mods.length === 1 && !o.dir.length) m.cua = false;
    }
    return { z: o.head ? zCuoi(o.head) : "", p: p, np: o };
}

// ---------- xử lý một vế câu ----------
function timNut(L, f, tu, den) {
    for (var i = tu || 0; i < (den === undefined ? L.length : den); i++) if (f(L[i], i)) return i;
    return -1;
}
function laDong(n) { return laP(n, "v") || (n && n.p === "w"); }
function thayZ(L, z) { return timNut(L, function (n) { return n.z === z; }); }

function chuanBi(L, nc) {
    var i, x, y, t;
    for (i = 0; i < L.length; i++) {
        x = L[i]; y = L[i + 1]; t = L[i - 1];
        if (x.z === "的" && y && (y.z === "时候" || y.z === "时" || y.z === "那一刻")) { L.splice(i, 2, la("的时候", "khi", "W", x.a, y.b)); continue; }
        if (x.z === "时" && t && !laP(t, "mD") && (t.p !== "n" || i === L.length - 1)) { x.p = "W"; x.v = "khi"; }
        if (x.z === "的话" && t && (/[说讲问]$/.test(t.z) || (L[0].z === "听" && i === L.length - 1))) { L.splice(i, 1, la("的", "", "u", x.a, x.a + 1), la("话", "lời", "n", x.a + 1, x.b)); i--; continue; }
        if (x.p === "v" && y && (y.z === "不" || y.z === "得") && L[i + 2] && /^(着|到|了|起|出|见|动|住|下|完)$/.test(L[i + 2].z) && (y.z === "不" || i + 3 >= L.length)) {
            var khong = y.z === "不" ? la("不", "không", "d", y.a, y.b) : null, duocTu = la(L[i + 2].z, "được", "u", L[i + 2].a, L[i + 2].b);
            L.splice.apply(L, [i, 3].concat(khong ? [khong, x, duocTu] : [x, duocTu])); i += khong ? 2 : 1; continue;
        }
        if (/^(余|多)$/.test(x.z) && laP(t, "m") && !t.np && y && co(LUONG, y.z)) { x.v = "hơn"; L.splice(i - 1, 2, gop("m", [x, t], t.z)); i--; continue; }
        if (x.z === "起" && t && t.p === "t" && timNut(L, function (n) { return /^[从自]$/.test(n.z); }, 0, i) >= 0) { x.v = "trở đi"; x.p = "u"; continue; }
        if (/^[来去]$/.test(x.z) && i === L.length - 1 && t && laP(t, "nsfkS") && timNut(L, laDong, 0, i) >= 0) { x.v = ""; x.p = "u"; continue; }
        if (x.z === "第" && laP(y, "m")) { y.v = y.z === "一" ? "nhất" : y.v; x.v = "thứ"; L.splice(i, 2, gop("m", [x, y], "第" + y.z)); }
        if (x.z === "黑" && timNut(L, function (n) { return n.z === "天" || n.z === "天色"; }, 0, i) >= 0) x.v = "tối";
        if (x.z === "之时") { x.p = "W"; x.v = "khi"; }
        if (laP(x, "f") && x.z.length > 1 && !(t && (laDanh(t) || laP(t, "Wuvr")))) x.p = "s";
        if (laP(x, "f") && x.z.length > 1 && y && y.z === "的" && !laDanh(t)) x.p = "s";
        if (x.z === "叫" && t && t.z === "名字") x.v = "là";
        if (x.z === "会" && (!y || y.z === "的" || laP(y, "y"))) { x.v = "biết"; x.p = "v"; }
        if (x.z === "不会" && (!y || y.z === "的" || laP(y, "y"))) { x.v = "không biết"; x.p = "v"; }
        if (x.z === "的" && y && y.p === "v" && y.z.length === 1 && laP(L[i + 2], "n") && L[i + 2].z.length === 1) L.splice(i + 1, 2, gop("n", [y, L[i + 2]], y.z + L[i + 2].z));
        if (laP(x, "t") && y && /^(早上|晚上|下午|中午|上午|夜里|清晨|傍晚|半夜|深夜)$/.test(y.z)) L.splice(i, 2, gop("t", [y, x]));
        if (/^[上下]$/.test(x.z) && y && y.z === "了" && t && (laDanh(t) || laP(t, "rt"))) { x.p = "v"; x.v = x.z === "上" ? "lên" : /[雨雪]$/.test(t.z) ? "rơi" : "xuống"; }
        // 好大, 好想
        if (x.z === "好" && y && (laP(y, "a") || y.z === "想") && y.z !== "好") { x.p = "g"; x.v = "thật"; }
        if (x.z === "大" && y && y.z === "了" && i) x.v = "lớn";
        if (x.z === "道" && !(t && laP(t, "mD"))) {
            if (t && (laP(t, "dvrNbaizk") || t.z === "地") || (t && i === L.length - 1)) { x.p = "v"; x.v = "nói"; }
            else { x.p = "n"; x.v = "đạo"; }
        }
        if (x.z === "将" && y && !laP(y, "nNrkBDmSabs")) { x.p = "d"; x.v = "sẽ"; }
        if (x.z === "在" && y && (laDong(y) || laP(y, "d")) && !laP(y, "s")) { x.p = "d"; x.v = "đang"; }
        if (x.z === "在" && t && laP(t, "v") && i) { x.v = "ở"; x.duoi = true; }
        if (x.z === "地") {
            if (t && laP(t, "adzig") || (t && y && laDong(y) && !laP(t, "nDmpf"))) { x.p = "u"; x.v = ""; }
            else { x.p = "n"; x.v = "đất"; }
        }
        if (x.z === "得" && !(t && laP(t, "vwa"))) { x.p = "d"; x.v = "phải"; }
        if (x.z === "可" && y && (laDong(y) || laP(y, "d")) && i) { x.p = "d"; x.v = "có thể"; }
        if (x.z === "一" && y && laDong(y) && !co(LUONG, y.z) && nc.coTuc) { x.p = "d"; x.v = "vừa"; }
        else if (x.z === "一" && y && laP(y, "v") && y.z.length === 1 && !co(LUONG, y.z)) { x.p = "d"; x.v = ""; }
        if (x.z === "谁" || x.z === "何人") x.p = "r";
        if ((x.z === "什么" || x.z === "甚么" || x.z === "啥" || x.z === "何") && y && laDanh(y)) { x.p = "D"; x.v = "gì"; }
        if (x.z === "没有" && y && (laDong(y) || laP(y, "d"))) { x.p = "d"; x.v = "không"; }
        if (x.z === "和" || x.z === "跟" || x.z === "与" || x.z === "同") { if (timNut(L, function (n) { return n.z === "一样" || n.z === "一般"; }, i) > 0) { x.p = "p"; x.v = "giống như"; } }
        if (x.z === "就是" && y && (laDong(y) || laP(y, "d"))) { x.p = "d"; x.v = "chính là"; }
        // bổ ngữ xu hướng, kết quả
        if (t && laP(t, "vw") && t.p === "v" && t.z !== "是" && t.z !== "有" && co(DUOI_KET_QUA, x.z) && !laP(x, "W")) {
            if (x.z === "来" && y && laDong(y)) { x.v = "để"; x.p = "d"; }
            else if ((x.z === "上" || x.z === "下") && y && y.z === "的") { /* giữ phương vị */ }
            else if (!(x.z === "过去" && y && y.z === "的")) { x.v = DUOI_KET_QUA[x.z]; x.p = "u"; x.duoi = true; }
        }
        if (t && t.p === "a" && /^(起来|下来|下去)$/.test(x.z)) { x.v = x.z === "起来" ? "lên" : x.z === "下来" ? "xuống" : "tiếp"; x.p = "u"; x.duoi = true; }
        if (t && t.z === "了" && L[i - 2] && laP(L[i - 2], "v") && /^(过来|过去|起来|出来|出去|进来|进去|下来|下去|上来|上去|回来|回去)$/.test(x.z)) { x.v = DUOI_KET_QUA[x.z]; x.p = "u"; x.duoi = true; }
    }
}

// 那个穿着白衣的女子: chữ 的 này nối với cả cụm động từ, không riêng với 白衣.
function danhDauDinhNgu(L) {
    for (var i = 0; i < L.length; i++) {
        var j = -1, batBuoc = false;
        if (laP(L[i], "Dm")) {
            j = i + 1; if (L[j] && co(LUONG, L[j].z)) j++;
            if (j === i + 1 && /^[这那此]$/.test(L[i].z)) continue;
            batBuoc = true;
        }
        else if (i === 0 && laP(L[0], "v")) j = 0;
        else if (/^(是|就是|正是|也是)$/.test(L[i].z)) { j = i + 1; batBuoc = true; }
        while (batBuoc && laP(L[j], "d") && /^(不|没|没有|正|正在|刚|刚刚|已经|曾经|从未)$/.test(L[j].z)) j++;
        if (j < 0 || !(laP(L[j], "v") || (batBuoc && (laP(L[j], "dQsi") || laP(L[j], "p") && /^(比|在|从|对|被|给|像)$/.test(L[j].z)))) || L[j].z === "是" || (!batBuoc && /^(有|没有)$/.test(L[j].z))) continue;
        for (var k = j + 1; k < L.length; k++) {
            if (laP(L[k], "Dcy") && !(batBuoc && L[k].z === "而")) break;
            if (L[k].z !== "的") continue;
            if (batBuoc && !laP(L[j], "vp") && timNut(L, function (n) { return laDong(n) || n.z === "会"; }, j, k) < 0) break;
            if (!batBuoc && (laP(L[j + 1], "rNv") || timNut(L, laDong, j + 1, k) > 0)) break;
            if (L[k + 1] && (batBuoc || (!/^(看着|望着|盯着|听着|指着|看|望|摸|握着|拉着|抓住|接过|看到|看见|听到|用|让|使|令|跟着)/.test(L[j].z) && timNut(L, laDong, k + 1) > 0 && laDanh(L[k + 1])))) { L[k].rel = true; L[k].tu = L[batBuoc && laP(L[i], "Dm") ? i + 1 + (L[i + 1] && co(LUONG, L[i + 1].z) ? 1 : 0) : j]; }
            break;
        }
    }
}

function tinhTu(L) {
    for (var i = L.length - 1; i >= 0; i--) {
        var x = L[i], y = L[i + 1];
        if (!y) continue;
        if (x.p === "g" && (laP(y, "abz") || (laP(y, "d") && y.z === "不"))) {
            var c = [x, y], n = 2;
            if (x.z === "太" && L[i + 2] && L[i + 2].z === "了") { L[i + 2].v = ""; c.push(L[i + 2]); n = 3; }
            L.splice(i, n, gop("a", c, y.z));
        } else if (/^(这么|那么|如此|这般|这样|那样|那般)$/.test(x.z) && laP(y, "abz")) {
            L.splice(i, 2, gop("a", [y, x], y.z));
        } else if (x.p === "G" && laP(y, "abzv") && y.z !== "是") {
            var g = gop(y.p === "v" ? "v" : "a", [y, x], y.z); g.hon = x.v === "hơn" ? x : null; g.goc = y;
            L.splice(i, 2, g);
        } else if (x.z === "不" && laP(y, "a")) { var k = gop("a", [x, y], y.z); k.phu = true; L.splice(i, 2, k); }
    }
}

function cumDanh(L) {
    for (var i = 0; i < L.length; i++) {
        if (L[i].np) continue;
        var r = docDanh(L, i);
        if (r && !(r.k === i + 1 && !r.n.np)) {
            L.splice(i, r.k - i, r.n);
            if (i > 0 && laP(L[i], "s") && L[i].loc && laP(L[i - 1], "s") && !L[i - 1].loc && !L[i - 1].np) L.splice(i - 1, 2, gop("s", [L[i], L[i - 1]], L[i].z));
            if (laP(L[i], "t") && laP(L[i + 1], "f") && /前|后/.test(L[i + 1].z)) {
                L[i + 1].v = /后/.test(L[i + 1].z) ? "sau" : "trước";
                L.splice(i, 2, gop("t", [L[i], L[i + 1]]));
            }
            if (laP(L[i], "Mt") && L[i + 1] && L[i + 1].z === "的") { r = docDanh(L, i); if (r && r.k > i + 1) L.splice(i, r.k - i, r.n); }
        }
    }
}

// (động từ ...) 的 (danh từ) -> danh từ (mà) động từ ...
function dinhNguDong(L) {
    for (var k = 1; k < L.length; k++) {
        if (L[k].z !== "的" || L[k].p !== "u") continue;
        var sau = L[k + 1], i = k - 1, j, dong = [], sauLa = false;
        for (j = k - 1; j >= 0; j--) {
            var x = L[j];
            if (x.z === "是" || x.z === "就是" || x.z === "有" && j < k - 2 || laP(x, "cy") || x.trong || /^(也是|正是|都是|便是|还有|没有|像是|像|如|仿佛|一)$/.test(x.z)) { sauLa = /是$/.test(x.z); break; }
            if (laDong(x) && !x.duoi) dong.unshift(j);
            i = j;
        }
        j = i;
        if (j >= k) continue;
        if (!sau || !(laDanhSau(sau) || laP(sau, "s"))) {
            // không có danh từ theo sau
            if (sau && sau.z === "是" && dong.length && j === 0) {
                L[k].v = "";
                L.splice(0, 0, chen(laP(L[0], "rNn") ? "thứ" : "người"));
                k++;
            } else if (sau && laP(sau, "D") && dong.length) { /* để nguyên */ }
            continue;
        }
        var moc = L[k].tu ? timNut(L, function (n) { return n === L[k].tu; }, 0, k) : -1;
        var coChu = dong.length && dong[0] > i && timNut(L, function (n) { return laP(n, "rNnskB"); }, i, dong[0]) >= 0;
        var cuoiD = dong.length ? dong[dong.length - 1] : -1, truocD = cuoiD - 1;
        while (truocD > i && laP(L[truocD], "d")) truocD--;
        if (moc >= 0) j = moc;
        else if (sauLa) j = i;
        else if (dong.length > 1 && truocD > i && laP(L[truocD], "rNnk") && (laDong(L[truocD - 1]) || laP(L[truocD - 1], "u"))) j = truocD;
        else if (coChu && k + 2 >= L.length && dong[0] + 1 < k && !(L[dong[0] + 1].duoi && dong[0] + 2 >= k)) {
            j = dong[0] + 1;
            while (j < k && (L[j].duoi || L[j].z === "了")) j++;
        } else if (dong.length > 1) {
            var d0 = L[dong[0]], sd = L[dong[0] + 1];
            if (/^(看着|看到|看见|望着|盯着|听到|听见|发现|知道|觉得|见|感觉|指着|想起|记得|喜欢|相信|告诉|遇到|找到|露出|发出|来到|走到|拿出|取出)$|.着$|接过/.test(d0.z)) j = dong[0] + 1;
            else if (laDong(sd) && !laP(sd, "u")) j = dong[0] + 1;
        }
        while (j < k && (laP(L[j], "ct") && j < k - 1 || laP(L[j], "d") && /^(就|便|也|都|却|又|还|才|已经|突然|忽然|只)$/.test(L[j].z))) j++;
        var rel = L.slice(j, k), np = sau.np;
        if (!rel.length) continue;
        if (!np) { np = npMoi(); np.head = sau; sau = { z: sau.z, p: laP(sau, "s") ? "s" : "n", np: np }; }
        if (np.mods.length || np.rel) { var ng = sau; np = npMoi(); np.head = ng; sau = { z: ng.z, p: "n", np: np }; }
        var chuNgu = laP(rel[0], "rNkn") && rel.length > 1 && timNut(rel, laDong) > 0;
        if (rel.length > 1 && laP(rel[0], "t")) rel.push(rel.shift());
        gioiTu(rel); troTu(rel, { trongCum: true });
        np.rel = chuNgu ? [chen("mà")].concat(rel) : rel;
        var bo = k - j + 2;
        if (j > 0 && L[j - 1].p === "m" && !L[j - 1].np && !np.num && !np.cl) { np.num = L[j - 1]; j--; bo++; }
        else if (j > 0 && L[j - 1].trong && !np.num && !np.cl) {
            var o = L[j - 1].np; np.num = o.num; np.cl = o.cl ? chonLuong(o.cl, np.head) : null; np.det = np.det || o.det; np.ord = np.ord || o.ord;
            j--; bo++;
        }
        L.splice(j, bo, sau);
        k = j;
    }
}

function thoiDiem(L) {
    for (var k = 1; k < L.length; k++) {
        var x = L[k], t = L[k - 1], v = null;
        if (x.p === "W") v = "khi";
        else if (laP(x, "f") && !laP(t, "nNSkBst") && /^(后|之后|以后|过后)$/.test(x.z)) v = "sau khi";
        else if (laP(x, "f") && !laP(t, "nNSkBst") && /^(前|之前|以前)$/.test(x.z)) v = "trước khi";
        else if (laP(x, "f") && t.p === "t" && /后|前/.test(x.z)) { x.v = /后/.test(x.z) ? "sau" : "trước"; L.splice(k - 1, 2, gop("t", [t, x])); k--; continue; }
        else if (laP(x, "f") && (t.p === "s" || laDanh(t)) && timNut(L, laDong, 0, k) >= 0 && /^(后|之后|以后|前|之前|以前)$/.test(x.z)) v = /后/.test(x.z) ? "sau khi" : "trước khi";
        if (!v) continue;
        var j = 0, sl;
        for (sl = k - 1; sl > 0; sl--) if (/是$/.test(L[sl].z)) { j = sl + 1; break; }
        while (j < k && laP(L[j], "c") && L[j].z !== "当") j++;
        if (L[j].z === "当" || L[j].z === "每当") { if (L[j].z === "每当") v = "mỗi khi"; L[j].v = ""; }
        if (laP(L[j], "t") && j < k - 1) j++;
        x.v = v; x.p = "c";
        L.splice(k, 1);
        L.splice(j, 0, x);
    }
}

function laNguoiVat(n) { return laP(n, "nNSkBrs") || (n && n.np); }

function chenTan(dong, tan, sau) {
    // đặt tân ngữ sau động từ, trước tiểu từ (mở cửa ra)
    var v = dong.v, m = v ? v.match(TIEU_TU) : null;
    if (m && v.length > m[0].length) {
        var duoi = la(dong.z, m[1], "v", dong.a, dong.b); duoi.duoi = true;
        return [la(dong.z, v.substring(0, v.length - m[0].length), "v", dong.a, dong.b), tan, duoi];
    }
    if (sau && sau.duoi && sau.v) return [dong, tan, sau];
    return [dong, tan];
}

function gioiTu(L) {
    var i, j, k, x, y, d;
    // 跟 X 有关 -> có liên quan đến X
    k = timNut(L, function (n) { return n.z === "有关" || n.z === "无关"; });
    if (k >= 2 && /^(跟|和|与|同)$/.test(L[k - 2].z)) { L[k - 2].v = "đến"; L[k - 2].p = "x"; L.splice(k - 2, 3, L[k], L[k - 2], L[k - 1]); }
    for (i = 0; i < L.length; i++) {
        x = L[i]; y = L[i + 1];
        if (x.p !== "p" && x.z !== "像" && x.z !== "如") continue;
        if (x.z === "把" || x.z === "将") {
            if (!laNguoiVat(y)) continue;
            d = timNut(L, function (n) { return laP(n, "v") && !n.duoi; }, i + 2);
            if (d < 0) continue;
            var giua = L.slice(i + 2, d), sauV = L[d + 1];
            var boSau = sauV && sauV.duoi && sauV.v ? 1 : 0;
            if (sauV && sauV.z === "了" && L[d + 2] && L[d + 2].duoi) { L.splice(d + 1, 1); boSau = 1; }
            var moi = giua.concat(chenTan(L[d], y, boSau ? L[d + 1] : null));
            x.v = "";
            L.splice.apply(L, [i + 1, d - i + boSau].concat(moi));
            i += moi.length;
        } else if (x.z === "比") {
            if (!laNguoiVat(y) && !laP(y, "t")) continue;
            j = i + 2; if (L[j] && laP(L[j], "G")) { L[j].v = ""; j++; }
            if (L[j] && laP(L[j], "d") && /^(还|还要)$/.test(L[j].z)) { L[j].v = ""; j++; }
            if (!laP(L[j], "abzv")) continue;
            d = L[j];
            if (d.hon) { d.hon.v = ""; }
            if (d.p === "v" && L[j + 1] && (L[j + 1].np || laDanh(L[j + 1]))) { x.v = "hơn"; L.splice(i, j - i + 2, d, L[j + 1], x, y); i += 3; continue; }
            x.v = "hơn";
            var nhieu = L[j + 1] && /^(多了|得多|很多)$/.test(L[j + 1].z) ? 1 : 0;
            L.splice(i, j - i + 1, d, x, y);
            i += 2;
        } else if (x.z === "对" || x.z === "向" || x.z === "跟" || x.z === "朝" || x.z === "冲" || x.z === "往" || x.z === "朝着" || x.z === "向着") {
            if (!laNguoiVat(y)) continue;
            d = timNut(L, function (n) { return laP(n, "v") && !n.duoi; }, i + 2);
            if (d < 0 || d > i + 4) { if (x.z === "对" && L.length === i + 2) x.v = "với"; continue; }
            var dz = L[d].z, c0 = dz.charAt(0), g2 = L.slice(i + 2, d);
            if (DONG_TU_NOI.test(dz) && x.z !== "往") {
                var tach = L[d];
                x.v = "với";
                L.splice.apply(L, [i, d - i + 1].concat(g2, [tach, x, y]));
            } else if (x.z !== "对" && x.z !== "跟" && co(DI_CHUYEN, c0)) {
                x.v = "về phía";
                if (/^.[了]?[去来]?$|^.过[去来]$/.test(dz)) L[d].v = DI_CHUYEN[c0];
                var bo2 = 1; while (L[d + bo2] && (L[d + bo2].duoi || L[d + bo2].z === "了")) bo2++;
                L.splice.apply(L, [i, d - i + bo2].concat(g2, [L[d], x, y]));
            } else if (x.z === "对") x.v = "đối với";
            else if (x.z === "向") x.v = "hướng";
            i += 2;
        } else if (x.z === "给") {
            if (!laNguoiVat(y)) continue;
            d = i + 2;
            if (laP(L[d], "v") && !L[d].duoi) {
                x.v = "cho";
                var ds = [L[d]], b3 = 1;
                while (L[d + b3] && (L[d + b3].z === "了" || L[d + b3].duoi)) ds.push(L[d + b3++]);
                L.splice.apply(L, [i, 2 + b3].concat(ds, [x, y]));
                i += ds.length + 1;
            }
        } else if (x.z === "被") {
            d = timNut(L, function (n) { return laP(n, "v") && !n.duoi; }, i + 1);
            if (d >= 0 && DUOC.test(L[d].z)) x.v = "được";
            k = timNut(L, function (n) { return n.z === "所"; }, i);
            if (k > 0) L[k].v = "";
        } else if (x.v === "giống như" || x.z === "像" || x.z === "如") {
            k = timNut(L, function (n) { return n.z === "一样" || n.z === "一般" || n.z === "般"; }, i);
            if (k < 0) continue;
            L[k].v = "";
            if (laP(L[k + 1], "u") && /^[的地]$/.test(L[k + 1].z)) L[k + 1].v = "";
            if (k === i + 2 && laP(L[k + 1], "ab")) { d = L[k + 1]; x.v = "như"; L.splice(i, 4, d, x, y); i += 2; }
            else if (x.v !== "như") x.v = "giống như";
        } else if (x.z === "除了") {
            if (y && y.loc && /外$/.test(y.z)) { y.c[0].v = "ra"; y.c.push(y.c.shift()); continue; }
            k = timNut(L, function (n) { return /^(之外|以外|外)$/.test(n.z); }, i);
            if (k > 0) L[k].v = "ra";
        } else if (x.z === "连") {
            k = timNut(L, function (n) { return n.z === "都"; }, i);
            if (k > 0) L[k].v = "cũng";
        }
    }
}

function troTu(L, nc) {
    var i, x, t, y, cuoi = L.length - 1;
    var coHoi = timNut(L, function (n) { return n.p === "Q" || (n.np && n.np.det && n.np.det.v === "gì") || /^(怎么|为什么|为何|谁|难道|凭什么)$/.test(n.z); }) >= 0;
    var phu = timNut(L, function (n) { return /^(不|没|没有|不是|不会|不能|未)/.test(n.z); }) >= 0;
    for (i = 0; i <= cuoi; i++) {
        x = L[i]; t = L[i - 1]; y = L[i + 1];
        if (x.z === "了") {
            x.v = (i === cuoi && nc.thoai && t && (laP(t, "vau")) && !/^(好|对)$/.test(t.z)) ? "rồi" : "";
            if (i === cuoi && t && t.z === "太") x.v = "";
        } else if (x.z === "过" && t && laP(t, "vw")) {
            x.v = "";
            var k = -1;
            for (var j = i - 1; j >= 0 && j >= i - 4; j--) if (L[j] === t) k = j;
            var tr = L[k - 1];
            if (tr && /^(没|没有|未|不曾|从未)$/.test(tr.z)) { if (!/từng|bao giờ/.test(tr.v)) tr.v = "chưa từng"; }
            else if (!(tr && /^(曾|曾经|从来没有|从未)$/.test(tr.z))) L[k] = gop("v", [chen(nc.trongCum ? "từng" : "đã từng"), t], t.z);
        } else if (x.z === "的" && x.p === "u") {
            if (x.v !== "của") x.v = (i === cuoi && t && laP(t, "rNk")) ? "" : x.v;
            if (i === cuoi && !nc.trongCum && t && laP(t, "rNk")) {
                if (!L[i - 2] || /是$/.test(L[i - 2].z)) { x.v = "của"; L[i - 1] = x; L[i] = t; } else x.v = "";
            }
        } else if (x.z === "没" || x.z === "没有") {
            if (x.p === "d" && t && /^(还|尚)$/.test(t.z)) x.v = "chưa";
        } else if (x.p === "y" && x.z === "吗") {
            x.v = (phu || timNut(L, function (n) { return /是$/.test(n.z); }) >= 0 || timNut(L, laDong) < 0 || coHoi) ? "sao" : "không";
        } else if (x.p === "y" && x.z === "吧") {
            x.v = (phu && !/^别|^不要/.test(L[0].z) || timNut(L, function (n) { return /^(是|会|应该|该|可能|有|就是|知道)$/.test(n.z); }) >= 0) ? "chứ" : "đi";
        } else if (x.p === "y" && x.z === "呢") {
            x.v = coHoi ? "đây" : (timNut(L, laDong) < 0 ? "thì sao" : "đấy");
        } else if (/^都/.test(x.z) && (timNut(L, function (n) { return n.p === "Q" || n.z === "谁"; }, 0, i) >= 0 || (phu && timNut(L, function (n) { return /^一(点|丝|点点)?$/.test(n.z) || (n.np && n.np.num && /^一/.test(n.np.num.z)); }, 0, i) >= 0))) x.v = x.v.replace("đều", "cũng");
        else if ((x.z === "就" || x.z === "便") && nc.dieuKien) x.v = "thì";
        else if (x.z === "那" && x.p === "D" && !x.np && y && laP(y, "rc")) x.v = "vậy";
        else if (x.trong && x.np.ord && laP(y, "vdw")) L[i] = gop("n", [chen("là người"), x.np.ord.z === "第一" ? la("第一", "đầu tiên", "m", x.np.ord.a || -1, x.np.ord.b || -1) : x.np.ord]);
        else if (x.trong && x.np.det && !x.np.cl && !x.np.num && /^[这那]$/.test(x.np.det.z) && laP(y, "dva") && !/是$/.test(y.z)) x.dieu = true;
        else if (x.z === "使" || x.z === "令") x.v = "khiến";
    }
}

// nếu ..., ta thì -> nếu ..., thì ta
function demThiLenDau(L, nc) {
    if (nc.dieuKien && laP(L[0], "rNkn") && L[1] && (L[1].z === "就" || L[1].z === "便")) { var x = L[1]; L[1] = L[0]; L[0] = x; }
}

// ngươi sao biết -> sao ngươi biết
function demHoiLenDau(L) {
    for (var i = 1; i < L.length && i <= 3; i++) {
        if (/^(怎么|为什么|为何|怎么会|怎么可能|凭什么|为什么要|如果|要是|若|若是|虽然|虽|既然|因为|难道|只要|一旦|原来)$/.test(L[i].z)) { var x = L.splice(i, 1)[0]; for (var j = 0; laP(L[j], "c"); j++) { } L.splice(j, 0, x); return; }
        if (!laP(L[i], "rNnkt") && !(L[i].p === "d" && /^(又|还|都|也)$/.test(L[i].z))) return;
    }
}

function xuLyVe(L, nc) {
    chuanBi(L, nc);
    danhDauDinhNgu(L);
    tinhTu(L);
    cumDanh(L);
    dinhNguDong(L);
    thoiDiem(L);
    gioiTu(L);
    demThiLenDau(L, nc);
    if (laP(L[0], "rNnktc")) demHoiLenDau(L);
    troTu(L, nc);
    var ra = [];
    for (var i = 0; i < L.length; i++) trai(L[i], ra);
    return ra;
}

// ---------- ghép chữ ----------
function GhepChu() { this.t = ""; this.s = []; this.hoa = true; this.truoc = ""; this.ngoac = false; }
GhepChu.prototype.catCuoi = function () { while (this.t.charAt(this.t.length - 1) === " ") this.t = this.t.substring(0, this.t.length - 1); };
GhepChu.prototype.them = function (v, a, b, k) {
    if (!v) return;
    if (this.t && !/[\s(\[{“‘]/.test(this.t.charAt(this.t.length - 1)) && !(this.truoc === "mo")) this.t += " ";
    if (this.hoa && /[A-Za-z\u00c0-\u1ef9]/.test(v)) { v = v.charAt(0).toUpperCase() + v.substring(1); this.hoa = false; }
    else if (/^[0-9]/.test(v)) this.hoa = false;
    if (a >= 0) this.s.push({ src_start: a, src_len: b - a, trans_start: this.t.length, trans_len: v.length, type: k, is_priv: false });
    this.t += v; this.truoc = "";
};
GhepChu.prototype.dau = function (c) {
    var d = co(DAU_CAU, c) ? DAU_CAU[c] : c;
    if (d === "\n") { this.catCuoi(); this.t += "\n"; this.hoa = true; this.truoc = "mo"; this.ngoac = false; return; }
    if (/^\s$/.test(d)) { if (this.truoc !== "mo" && this.t && !/\s$/.test(this.t)) this.t += " "; return; }
    if (d === "\"") { d = this.ngoac ? "”" : "“"; this.ngoac = !this.ngoac; }
    if (/[,.!?:;…)\]}”’%]/.test(d)) {
        this.catCuoi();
        if (d === "…" && /…$/.test(this.t)) return;
        this.t += d; this.truoc = "";
        if (/[.!?]/.test(d)) this.hoa = true;
    } else if (/[(\[{“‘]/.test(d)) {
        if (this.t && !/[\s(\[{“‘]/.test(this.t.charAt(this.t.length - 1))) this.t += " ";
        this.t += d; this.truoc = "mo"; if (d === "“") this.hoa = true;
    } else if (d === "·") { this.t += d; this.truoc = "mo"; }
    else { if (this.t && !/[\s]$/.test(this.t) && !/—$/.test(this.t)) this.t += " "; this.t += d; this.truoc = d === "—" ? "" : "mo"; }
};

// ---------- tiêu đề chương ----------
var LOAI_TIEU_DE = { "章": "Chương", "节": "Tiết", "回": "Hồi", "卷": "Quyển", "集": "Tập", "部": "Bộ", "篇": "Thiên", "幕": "Màn", "话": "Chương" };
function doiSo(s) {
    s = s.replace(/[\uff10-\uff19]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 0xfee0); });
    if (/^[0-9]+$/.test(s)) return parseInt(s, 10);
    var so = "零一二三四五六七八九", kq = 0, muc = 0, n = 0, i, c, d;
    if (!/[十百千万]/.test(s)) {
        var r = "";
        for (i = 0; i < s.length; i++) { c = s.charAt(i); d = c === "两" ? 2 : c === "〇" ? 0 : so.indexOf(c); if (d < 0) return -1; r += d; }
        return parseInt(r, 10);
    }
    for (i = 0; i < s.length; i++) {
        c = s.charAt(i); d = c === "两" ? 2 : c === "〇" ? 0 : so.indexOf(c);
        if (d >= 0) n = d;
        else if (c === "万") { kq += (muc + n) * 10000; muc = 0; n = 0; }
        else { d = c === "十" ? 10 : c === "百" ? 100 : c === "千" ? 1000 : 0; if (!d) return -1; muc += (n || 1) * d; n = 0; }
    }
    return kq + muc + n;
}
var RE_TIEU_DE = /^(\s*)第([0-9\uff10-\uff19零〇一二两三四五六七八九十百千万]+)([章节回卷集部篇幕话])[\s：:、.·\-—]*/;

// ---------- hàm chính ----------
var RE_PHON = /[們這個說時會對來過還沒為學開關見東車長門問間聽讓給從後裡麼無與樣]/;

function loaiCum(w) {
    // đoán từ loại của một cụm không có trong danh sách từ: nhìn từ đầu và từ cuối của cụm
    var t, L;
    for (L = Math.min(4, w.length - 1); L >= 1; L--) { t = traTu(w.substring(0, L)); if (t) break; }
    var dau = t ? t[0] : "x", cuoi = "x";
    for (L = Math.min(4, w.length - 1); L >= 1; L--) { t = traTu(w.substring(w.length - L)); if (t) { cuoi = t[0]; break; } }
    if (dau === "v" || dau === "d" && w.length > 2) return "v";
    if (cuoi === "f" || cuoi === "s") return "s";
    if ("nNSw".indexOf(cuoi) >= 0) return "n";
    if (w.length >= 4) return "i";
    return "vad".indexOf(cuoi) >= 0 ? cuoi : "n";
}

// nho: {c, h, g} điểm loại truyện và giới của tên, cộng dồn cả truyện; goiY: tên, thể loại truyện
function dichVan(goc, kieu, rieng, nho, goiY) {
    nho = nho || { c: 0, h: 0, g: {} };
    var han = kieu === "do-thi-han";
    if (han) kieu = "do-thi";
    if (kieu !== "do-thi" && kieu !== "tien-hiep") kieu = nhanLoai(goc, nho, goiY);
    napTu(); napNghia(kieu);
    rieng = rieng || {};
    rieng._co = false;
    for (var kr in rieng) if (kr !== "_co") { rieng._co = true; break; }
    var src = goc, i, j, x, w;
    if (RE_PHON.test(goc)) {
        var g = Qt.translate(goc, "vp", { convert_simplified: true });
        g = g ? String(g.translateText || "") : "";
        if (g.length === goc.length) src = g;
    }
    // Thay mọi dấu câu bằng dấu phẩy để từ điển không tự viết hoa; vị trí giữ nguyên.
    var q = goiQt(src.replace(/[^\u3400-\u4dbf\u4e00-\u9fff\u30070-9A-Za-z]/g, "，"));
    if (!q.s.length && RE_HAN.test(src)) return null;
    var doan = {}, nghiaDoan = {};
    for (i = 0; i < q.s.length; i++) {
        x = q.s[i];
        if (!(x.b > x.a) || x.b > src.length) continue;
        (doan[x.a] = doan[x.a] || []).push(x);
        nghiaDoan[x.a + "-" + x.b] = x;
    }
    // tách khúc
    var khuc = [], m;
    RE_KHUC.lastIndex = 0;
    while ((m = RE_KHUC.exec(src))) khuc.push({ a: m.index, b: m.index + m[0].length, t: m[0] });
    var tu = [], ranh = [];
    function tachHet() {
        tu = [];
        for (var i = 0; i < khuc.length; i++) {
            if (!RE_HAN.test(khuc[i].t)) { ranh[i] = null; continue; }
            ranh[i] = tachKhuc(src, khuc[i].a, khuc[i].b, doan, rieng);
            tu = tu.concat(ranh[i]);
        }
    }
    tachHet();
    var ten = hanVietTen(doanTen(src, tu, rieng));
    var coTen = false;
    for (w in ten) if (co(ten, w)) { rieng[w] = ten[w]; coTen = true; rieng._co = true; }
    if (coTen) tachHet();

    // hỏi nghĩa các từ mà cách tách của từ điển không có sẵn
    var can = [], daCan = {};
    for (i = 0; i < tu.length; i++) {
        x = tu[i]; w = src.substring(x.a, x.b);
        if (co(rieng, w) || co(NGHIA, w) || nghiaDoan[x.a + "-" + x.b] || co(daCan, w)) continue;
        daCan[w] = null; can.push(w);
    }
    if (can.length) {
        var kq = goiQt(can.join("，")), p = 0, vt = 0;
        for (i = 0; i < can.length; i++) {
            var ds = [], dauV = p, cuoiV = p + can[i].length, loai = 1;
            while (vt < kq.s.length && kq.s[vt].b <= dauV) vt++;
            for (j = vt; j < kq.s.length && kq.s[j].a < cuoiV; j++) { ds.push(motNghia(kq.s[j].v)); loai = kq.s[j].k; }
            daCan[can[i]] = { v: ds.join(" ").replace(/\s+/g, " "), k: ds.length === 1 ? loai : 1 };
            p = cuoiV + 1;
        }
    }
    if (kieu === "do-thi") {
        // 王哥, 张阿姨, 秦小姐: gộp họ với cách gọi để ra "anh Vương", "dì Trương", "cô Tần"
        for (i = 0; i + 1 < tu.length; i++) {
            x = tu[i]; w = src.substring(tu[i + 1].a, tu[i + 1].b);
            if (x.b - x.a === 1 && tu[i + 1].a === x.b && co(GOI_HO, w) && HO.indexOf(src.charAt(x.a)) >= 0 && !/[向时成方任单和于]/.test(src.charAt(x.a))) {
                for (j = 0; j < khuc.length; j++) for (m = 0; ranh[j] && m + 1 < ranh[j].length; m++)
                    if (ranh[j][m].a === x.a) ranh[j].splice(m, 2, { a: x.a, b: tu[i + 1].b });
                tu.splice(i, 2, { a: x.a, b: tu[i + 1].b });
            }
        }
    }
    // chọn xưng hô theo người nói, người nghe; từ người đọc tự sửa vẫn được ưu tiên
    var nguoi = {};
    for (w in ten) if (co(ten, w) && !/^.[父母]$/.test(w)) nguoi[w] = true;
    for (i = 0; i < tu.length; i++) {
        x = tu[i]; w = src.substring(x.a, x.b);
        if (w.length < 2 || w.length > 4 || co(nguoi, w) || co(NGUOI, w) || /[父母发色天]$/.test(w) || RE_TO_CHUC.test(w) && !/[峰山]$/.test(w)) continue;
        var dn = nghiaDoan[x.a + "-" + x.b], tn = traTu(w);
        if (HO.indexOf(w.charAt(0)) < 0 && !co(HO_KEP, w.substring(0, 2))) continue;
        if (co(rieng, w) ? rieng[w][1] === "N" : !co(NGHIA, w) && (dn && (dn.k === 2 || /^[A-ZÀ-Ỹ]\S* [A-ZÀ-Ỹ]\S*( [A-ZÀ-Ỹ]\S*)?$/.test(dn.v)) && (!tn || tn[0] === "N") || tn && tn[0] === "N")) nguoi[w] = true;
    }
    var XH = chonXungHo(src, nguoi, nho.g, kieu === "do-thi", han);
    function daiTu(w, a) {
        // cả chữ là đại từ, hoặc đại từ nằm trong "chính mình"
        if (!co(XH, a)) return "";
        if (/^(你|妳|您|我|俺|他|她|你们|您们|我们)$/.test(w)) return XH[a];
        return /^[你我他她]自己$/.test(w) ? "chính " + XH[a] : "";
    }
    var HV_RIENG = {};
    function hanViet(w) {
        if (!co(HV_RIENG, w)) { var h = Qt.translate(w, "hv", {}); HV_RIENG[w] = h ? String(h.translateText || "").toLowerCase() : ""; }
        return HV_RIENG[w];
    }
    function nut(a, b) {
        var w = src.substring(a, b), t, d, n, v, k = 1, p;
        if (co(rieng, w)) { n = la(w, rieng[w][0], rieng[w][1] || (traTu(w) || ["n"])[0], a, b); n.k = 2; return n; }
        d = nghiaDoan[a + "-" + b];
        if (kieu === "do-thi" && w.length > 1 && co(GOI_HO, w.substring(1)) && HO.indexOf(w.charAt(0)) >= 0) {
            n = la(w, GOI_HO[w.substring(1)] + " " + hoaMoiTieng(hanViet(w.charAt(0))), "N", a, b); n.k = 2; return n;
        }
        v = daiTu(w, a);
        if (v) return la(w, v, "r", a, b);
        if (co(NGHIA, w)) return la(w, NGHIA[w][0], NGHIA[w][1], a, b);
        v = b - a > 1 ? soTiengViet(w) : "";
        if (v) return la(w, v, "m", a, b);
        t = b - a <= 4 ? traTu(w) : null;
        if (d) { v = motNghia(d.v); k = d.k; } else { d = daCan[w]; v = d ? d.v : w; k = d ? d.k : 1; }
        p = t ? t[0] : loaiCum(w);
        var la0 = !t;
        if (/给$/.test(w) && / cấp$/.test(v)) v = v.replace(/cấp$/, "cho");
        if (!v && !laP({ p: p }, "uydpcf")) v = hanViet(w);
        if (k === 2 && b - a > 1) p = p === "S" ? "S" : "N";
        else if (p === "N" && !/^[A-ZÀ-Ỹ]/.test(v)) p = "n";
        n = la(w, v, p, a, b); n.k = k; n.la = la0;
        return n;
    }

    var ra = new GhepChu(), ve = [], nc = { thoai: false, dieuKien: false, coTuc: false }, dieuKienCau = false;
    function xongVe() {
        if (!ve.length) return;
        var z = "", i;
        for (i = 0; i < ve.length; i++) { z += ve[i].z; if (co(CAU_DIEU_KIEN, ve[i].z)) dieuKienCau = true; }
        nc.dieuKien = dieuKienCau;
        nc.coTuc = /[就便]/.test(z) || /^[，,]?[^。！？]{0,12}[就便]/.test(src.substring(ve[ve.length - 1].b, ve[ve.length - 1].b + 14));
        var l = xuLyVe(ve, nc);
        for (i = 0; i < l.length - 1; i++) {
            var ke = l[i + 1].v || (l[i + 2] && l[i + 2].v) || "";
            if (/(^| )ở$/.test(l[i].v) && (l[i].duoi || / ở$/.test(l[i].v)) && /^(trong|trên|dưới|bên|giữa|ngoài|phía|đối diện|trước|sau|gần)( |$)/.test(ke)) l[i].v = l[i].v.replace(/ ?ở$/, "");
            if (l[i].v === "ở tại" && /^(trong|trên|dưới|bên|ngoài)( |$)/.test(ke)) l[i].v = "ở";
            if (/ (vào|lên)$/.test(l[i].v) && l[i + 1].v === "trên") l[i + 1].v = "";
            if (l[i].p === "q" && l[i].v && l[i + 1].v.indexOf(l[i].v + " ") === 0) l[i].v = "";
        }
        for (i = 0; i < l.length; i++) ra.them(l[i].v, l[i].a, l[i].b, l[i].k || 1);
        ve = [];
    }
    for (i = 0; i < khuc.length; i++) {
        x = khuc[i];
        if (i === 0 || khuc[i - 1].t.indexOf("\n") >= 0) {
            var xd = src.indexOf("\n", x.a), dong = src.substring(x.a, xd < 0 ? src.length : xd);
            var td = dong.match(RE_TIEU_DE), so = td ? doiSo(td[2]) : -1;
            if (td && so >= 0 && dong.length < 60) {
                ra.them(LOAI_TIEU_DE[td[3]] + " " + so, x.a + td[1].length, x.a + td[0].length, 5);
                var het = x.a + td[0].length;
                if (td[0].length < dong.replace(/\s+$/, "").length) { ra.dau(":"); ra.hoa = true; }
                while (i < khuc.length && khuc[i].b <= het) i++;
                if (i >= khuc.length) break;
                if (khuc[i].a < het) { ranh[i] = tachKhuc(src, het, khuc[i].b, doan, rieng); khuc[i].a = het; }
                x = khuc[i];
                for (j = 0; ranh[i] && j < ranh[i].length; j++) {
                    w = src.substring(ranh[i][j].a, ranh[i][j].b);
                    if (!co(rieng, w) && !co(NGHIA, w) && !co(daCan, w) && !nghiaDoan[ranh[i][j].a + "-" + ranh[i][j].b]) {
                        var h = goiQt(w); daCan[w] = { v: h.s.length ? motNghia(h.t) : w, k: 1 };
                    }
                }
            }
        }
        if (ranh[i]) { for (j = 0; j < ranh[i].length; j++) ve.push(nut(ranh[i][j].a, ranh[i][j].b)); continue; }
        if (/^[0-9A-Za-z\u00c0-\u024f\uff10-\uff19\uff21-\uff3a\uff41-\uff5a]/.test(x.t)) {
            w = x.t.replace(/[\uff10-\uff5a]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 0xfee0); });
            ve.push(la(w, w, /^[0-9]/.test(w) ? "m" : "N", x.a, x.b)); continue;
        }
        xongVe();
        if (/[“「"]/.test(x.t)) nc.thoai = x.t === "\"" ? !nc.thoai : true;
        else if (/[”」]/.test(x.t)) nc.thoai = false;
        if (/[。！？\n；]/.test(x.t)) dieuKienCau = false;
        if (/^\s+$/.test(x.t)) { for (j = 0; j < x.t.length; j++) ra.dau(x.t.charAt(j)); }
        else ra.dau(x.t);
    }
    xongVe();
    return { text: ra.t.replace(/ +$/, ""), segments: ra.s };
}
