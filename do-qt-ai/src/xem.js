load("ban_luu.js");
load("bao_cao.js");

function execute() {
    var d = baoCao("");
    for (var i = 0; i < d.length; i++) Log.log(d[i]);
    return Response.success(d[d.length - 1]);
}
