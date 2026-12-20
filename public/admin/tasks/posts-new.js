/* ตารางโพสต์ หน้าใหม่ (ธ.ค. 69) — สลับกับหน้าเดิมได้ที่ปุ่มบนหน้า (page-switch.js)
   New post schedule: one toolbar, week view first, short summaries that fold, a card to update each post. */
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var EN = function () { try { return localStorage.getItem("kan-wl-lang") === "en"; } catch (e) { return false; } };
  var N = function (th, en) { return EN() ? en : th; };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var pad = function (n) { return String(n).padStart(2, "0"); };
  var iso = function (d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); };
  var parse = function (s) { var a = s.split("-"); return new Date(+a[0], +a[1] - 1, +a[2]); };
  var add = function (s, n) { var d = parse(s); d.setDate(d.getDate() + n); return iso(d); };
  var today = function () { return iso(new Date()); };
  var monday = function (s) { var d = parse(s); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return iso(d); };
  var MON = function () { return EN() ? "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ") : "ม.ค. ก.พ. มี.ค. เม.ย. พ.ค. มิ.ย. ก.ค. ส.ค. ก.ย. ต.ค. พ.ย. ธ.ค.".split(" "); };
  var MONL = function () { return EN() ? "January February March April May June July August September October November December".split(" ") : "มกราคม กุมภาพันธ์ มีนาคม เมษายน พฤษภาคม มิถุนายน กรกฎาคม สิงหาคม กันยายน ตุลาคม พฤศจิกายน ธันวาคม".split(" "); };
  var DOW = function () { return EN() ? "Sun Mon Tue Wed Thu Fri Sat".split(" ") : "อา. จ. อ. พ. พฤ. ศ. ส.".split(" "); };
  var DOWL = function () { return EN() ? "Sunday Monday Tuesday Wednesday Thursday Friday Saturday".split(" ") : "อาทิตย์ จันทร์ อังคาร พุธ พฤหัสบดี ศุกร์ เสาร์".split(" "); };
  var dm = function (s) { var d = parse(s); return d.getDate() + " " + MON()[d.getMonth()]; };
  var yr = function (d) { return EN() ? d.getFullYear() : d.getFullYear() + 543; };
  var COL = { pg_kst1: "#7A5CF0", pg_kst3: "#2F6FEB", pg_fashion: "#E0457B", pg_hub: "#0E9BA8" };
  var colOf = function (id) { return COL[id] || "#8B8A84"; };
  var CH_ALL = ["Facebook", "Line OA", "TikTok", "Instagram"];

  var V = { view: "todo", tdf: "", tasks: [], sel: {}, todoOpen: { late: true, today: true, soon: true, nolink: true }, date: today(), page: "", open: { sum: innerWidth >= 760, att: false }, posts: [], pages: [], targets: {}, editT: false, card: null, more: null };
  try { var sv = sessionStorage.getItem("pd-view"); if (sv) V.view = sv; } catch (e) {}
  function api(p, m, b) {
    return fetch("/api/t" + p, { method: m || "GET", headers: { "content-type": "application/json" }, body: b ? JSON.stringify(b) : undefined }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (d) { if (!r.ok) { window.KAN_PD.say(d.error || ("HTTP " + r.status)); throw new Error(d.error || r.status); } return d; });
    });
  }
  function state(p) {
    if (p.status === "skip") return { k: "skip", t: N("ไม่ได้โพสต์ (ข้าม)", "Skipped") };
    if (p.status === "done") return p.url ? { k: "done", t: N("โพสต์แล้ว", "Posted") } : { k: "nolink", t: N("โพสต์แล้ว ไม่มีลิงก์", "Posted, no link") };
    return p.date < today() ? { k: "late", t: N("เลยวันแล้ว ยังไม่โพสต์", "Late, not posted") } : { k: "plan", t: N("รอโพสต์", "Planned") };
  }
  var ICON = {
    done: '<circle cx="12" cy="12" r="9"/><path d="M8 12.5l3 3 5-6"/>',
    nolink: '<circle cx="12" cy="12" r="9"/><path d="M12 7.5v5.5M12 16.4v.1"/>',
    late: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    plan: '<circle cx="12" cy="12" r="9"/>',
    skip: '<circle cx="12" cy="12" r="9"/><path d="M7 17L17 7"/>'
  };
  var ic = function (k) { return '<svg class="pn-ic ' + k + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICON[k] + "</svg>"; };
  var chev = function (p) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + p + '"/></svg>'; };
  var shortName = function (id) { return ({ pg_kst1: "KST#1", pg_kst3: "KST#3", pg_fashion: "Fashion", pg_hub: "Hub" })[id] || pageName(id); };
  var pageName = function (id) { var g = V.pages.filter(function (x) { return x.id === id; })[0]; return g ? g.name : id; };
  var mine = function () { return V.posts.filter(function (p) { return !V.page || p.pageId === V.page; }); };
  function range() {
    if (V.view === "week") { var a = monday(V.date); return [a, add(a, 6)]; }
    var d = parse(V.date), s = iso(new Date(d.getFullYear(), d.getMonth(), 1)), e = iso(new Date(d.getFullYear(), d.getMonth() + 1, 0));
    return V.view === "month" ? [monday(s), add(monday(e), 6)] : [s, e];
  }
  function title() {
    var r = range(), a = parse(r[0]), d = parse(V.date);
    if (V.view === "week") { var b = parse(r[1]); return a.getMonth() === b.getMonth() ? a.getDate() + "–" + b.getDate() + " " + MON()[a.getMonth()] + " " + yr(a) : dm(r[0]) + " – " + dm(r[1]) + " " + yr(b); }
    return MONL()[d.getMonth()] + " " + yr(d);
  }

  /* งานคอนเทนต์ที่ต้องทำ = งานอาร์ตเวิร์กและวิดีโอจากปฏิทินการตลาด (tasks.content = art | video) */
  var thDay = function (s) { return s ? new Date(new Date(s).getTime() + 7 * 3600000).toISOString().slice(0, 10) : ""; };
  var personName = function (n) { return String(n || "").replace(/\(.*?\)/g, " ").trim().split(/\s+/)[0] || String(n || ""); };
  function contentTasks() {
    return Promise.all([api("/tasks"), V.staff ? null : api("/me"), V.camps ? null : fetch("/api/campaigns").then(function (r) { return r.ok ? r.json() : { campaigns: [] }; }).catch(function () { return { campaigns: [] }; })]).then(function (x) {
      if (x[1]) V.staff = x[1].staff || [];
      if (x[2]) { V.camps = {}; (x[2].campaigns || []).forEach(function (c) { V.camps[c.id] = c; }); }
      var nm = {}; V.staff.forEach(function (s) { nm[s.id] = personName(s.name); });
      return { tasks: (x[0].tasks || []).filter(function (t) { return (t.content === "art" || t.content === "video") && !t.parentId; }).map(function (t) {
        var c = V.camps[t.campaignId];
        return { id: t.id, title: t.title, content: t.content, who: (t.assignees || []).map(function (a) { return nm[a] || ""; }).filter(Boolean).join(", "),
          due: thDay(t.dueAt), status: t.status === "done" || t.status === "review" ? "done" : t.status === "doing" ? "doing" : "todo", item: c ? c.name : "", itemStart: c ? c.start : "", hours: t.hours };
      }) };
    });
  }
  function load() {
    var r = range(), wk = monday(today()), from = r[0] < add(wk, -60) ? r[0] : add(wk, -60), to = r[1] > add(wk, 6) ? r[1] : add(wk, 6);
    return Promise.all([V.pages.length ? null : api("/pages"), api("/posts/targets"), contentTasks(), api(V.view === "todo" ? "/posts?from=1900-01-01&to=2999-12-31" : "/posts?from=" + from + "&to=" + to)]).then(function (x) {
      if (x[0]) V.pages = x[0].pages || [];
      V.targets = x[1].targets || {}; V.tasks = x[2].tasks || []; V.posts = x[3].posts || [];
    });
  }
  function render() {
    var v = $("view"); v.className = "page pn";
    if (!v.querySelector(".pn-top")) v.innerHTML = '<div class="pn-load">' + N("กำลังโหลด…", "Loading…") + "</div>";
    return load().then(paint);
  }

  function sec(key, head, count, body) {
    var op = !!V.open[key];
    return '<section class="pn-sec' + (op ? "" : " shut") + '"><h2><button type="button" data-pnsec="' + key + '" aria-expanded="' + op + '"><span class="pn-sh">' + head + "</span>" + (count !== "" ? '<span class="pn-sn">' + count + "</span>" : "") + chev("M6 9l6 6 6-6") + "</button></h2>" + (op ? '<div class="pn-sb">' + body + "</div>" : "") + "</section>";
  }
  function summary() {
    var a = monday(today()), b = add(a, 6), t = today();
    var cards = V.pages.filter(function (g) { return !V.page || g.id === V.page; }).map(function (g) {
      var l = V.posts.filter(function (p) { return p.pageId === g.id && p.date >= a && p.date <= b; });
      var done = l.filter(function (p) { return p.status === "done"; }).length, late = l.filter(function (p) { return p.status === "plan" && p.date < t; }).length;
      var tg = +V.targets[g.id] || 0, pct = tg ? Math.min(100, Math.round(done / tg * 100)) : 0, planned = l.filter(function (p) { return p.status !== "skip"; }).length;
      var note = planned < tg ? N("วางแผนไว้ " + planned + " ขาดอีก " + (tg - planned), planned + " planned, " + (tg - planned) + " short of target") : N("วางแผนครบ " + planned, planned + " planned, target covered");
      return '<div class="pn-tc"><div class="pn-tt"><i style="background:' + colOf(g.id) + '"></i><b>' + esc(g.name) + "</b></div>" +
        '<div class="pn-tn"><b>' + done + "</b> " + (V.editT ? N("จากเป้า", "of") + ' <input type="number" min="0" max="200" inputmode="numeric" data-pntg="' + g.id + '" value="' + tg + '" aria-label="' + N("เป้าต่อสัปดาห์ ", "Weekly target for ") + esc(g.name) + '">' : N("จาก " + tg + " โพสต์", "of " + tg + " posted")) + "</div>" +
        '<div class="pn-bar" role="img" aria-label="' + done + "/" + tg + '"><i style="width:' + pct + "%;background:" + colOf(g.id) + '"></i></div>' +
        '<small class="' + (planned < tg ? "warn" : "") + '">' + note + (late ? ' · <span class="bad">' + N("เลยวัน " + late, late + " late") + "</span>" : "") + "</small></div>";
    }).join("");
    return '<div class="pn-tg">' + cards + "</div>" + '<div class="pn-tf"><span>' + N("สัปดาห์นี้ ", "This week, ") + dm(a) + " – " + dm(b) + "</span>" +
      (V.editT ? '<button type="button" class="pn-btn" data-pntcancel="1">' + N("ยกเลิก", "Cancel") + '</button><button type="button" class="pn-btn primary" data-pntsave="1">' + N("บันทึกเป้า", "Save targets") + "</button>"
        : '<button type="button" class="pn-btn" data-pntedit="1">' + N("แก้เป้า", "Edit targets") + "</button>") + "</div>";
  }
  function attention() {
    var t = today(), l = mine().filter(function (p) { var k = state(p).k; return (k === "late" || k === "nolink") && p.date >= add(t, -60) && p.date <= t; })
      .sort(function (a, b) { return a.date < b.date ? 1 : a.date > b.date ? -1 : 0; });
    return { n: l.length, html: l.length ? l.map(function (p) { return row(p, true); }).join("") : '<p class="pn-none">' + N("ไม่มีอะไรค้าง", "Nothing to follow up") + "</p>" };
  }
  function row(p, withDay) {
    var s = state(p);
    return '<button type="button" class="pn-row ' + s.k + '" data-pnpost="' + p.id + '">' + ic(s.k) + '<span class="pn-rt"><b>' + esc(p.topic || N("(ไม่มีหัวข้อ)", "(no topic)")) + "</b><small>" +
      (withDay ? dm(p.date) + " · " : "") + esc(p.time || "") + ' · <span class="pn-pg"><i style="background:' + colOf(p.pageId) + '"></i>' + esc(pageName(p.pageId)) + "</span> · " + esc((p.channels || []).join(", ")) + "</small></span>" +
      '<span class="pn-st ' + s.k + '">' + s.t + "</span></button>";
  }
  function chip(p) {
    var s = state(p);
    return '<button type="button" class="pn-chip ' + s.k + '" data-pnpost="' + p.id + '" style="--c:' + colOf(p.pageId) + '">' + ic(s.k) + '<span><small>' + esc(p.time || "") + (V.page ? "" : " · " + esc(shortName(p.pageId))) + "</small>" + esc(p.topic || "") + "</span></button>";
  }
  var onDay = function (d) { return mine().filter(function (p) { return p.date === d; }).sort(function (a, b) { return String(a.time).localeCompare(String(b.time)); }); };
  function dayHead(d, long) {
    var x = parse(d), l = onDay(d), done = l.filter(function (p) { return p.status === "done"; }).length;
    return '<div class="pn-dh' + (d === today() ? " today" : "") + '"><span>' + (long ? DOWL()[x.getDay()] : DOW()[x.getDay()]) + "</span><b>" + x.getDate() + (long ? " " + MON()[x.getMonth()] : "") + "</b>" + "</div>";
  }
  /* ---- content work from the marketing calendar (artwork, video) ---- */
  var CT_IC = { art: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-9 9"/>', video: '<rect x="3" y="6" width="13" height="12" rx="2"/><path d="M16 10l5-3v10l-5-3z"/>' };
  var ctIc = function (c) { return '<svg class="pn-ct ' + c + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + CT_IC[c] + "</svg>"; };
  var ctWord = function (c) { return c === "art" ? N("อาร์ตเวิร์ก", "Artwork") : N("วิดีโอ", "Video"); };
  function tstate(t) {
    if (t.status === "done") return { k: "done", t: N("เสร็จแล้ว", "Done") };
    if (t.due < today()) return { k: "late", t: N("เลยกำหนด", "Late") };
    return t.status === "doing" ? { k: "doing", t: N("กำลังทำ", "In progress") } : { k: "todo", t: N("ยังไม่เริ่ม", "To do") };
  }
  function taskRow(t, noType) {
    var s = tstate(t);
    return '<button type="button" class="pn-row task ' + s.k + '" data-pntask="' + t.id + '">' + ctIc(t.content) + '<span class="pn-rt"><b>' + esc(t.title) + "</b><small>" + N("ส่ง ", "Due ") + dm(t.due) + " · " + esc(t.who) + (noType === true ? "" : " · " + ctWord(t.content)) + "</small><small>" +
      N("สำหรับ ", "For ") + esc(t.item) + N(" (เริ่ม ", " (starts ") + dm(t.itemStart) + ")</small></span>" + '<span class="pn-st t-' + s.k + '">' + s.t + "</span></button>";
  }
  var tasksDue = function (d) { return V.tasks.filter(function (t) { return t.due === d; }); };
  /* a day in numbers: late, no link, planned, posted, skipped (only what is there) */
  var SUMK = ["late", "nolink", "plan", "done", "skip"];
  function sumWord(k, n) {
    return ({ late: N("เลยวัน " + n, n + " late"), nolink: N("ไม่มีลิงก์ " + n, n + " no link"), plan: N("รอโพสต์ " + n, n + " planned"), done: N("โพสต์แล้ว " + n, n + " posted"), skip: N("ข้าม " + n, n + " skipped") })[k];
  }
  function daySum(d, cls) {
    var l = onDay(d), c = {}; l.forEach(function (p) { var k = state(p).k; c[k] = (c[k] || 0) + 1; });
    var tk = tasksDue(d), open = tk.filter(function (t) { return t.status !== "done"; }), late = d < today();
    var ctl = ["art", "video"].map(function (k) { var n = open.filter(function (t) { return t.content === k; }).length; return n ? '<span class="pn-sl ct ' + k + (late ? " late" : "") + '">' + ctIc(k) + (k === "art" ? N("อาร์ตเวิร์กครบกำหนด " + n, n + " artwork due") : N("วิดีโอครบกำหนด " + n, n + " video due")) + "</span>" : ""; }).join("");
    var lines = ctl + SUMK.filter(function (k) { return c[k]; }).map(function (k) { return '<span class="pn-sl ' + k + '">' + ic(k) + sumWord(k, c[k]) + "</span>"; }).join("");
    if (!l.length && !open.length) l = [];
    var label = l.length || open.length ? (open.length ? N("งานคอนเทนต์ " + open.length + " ", open.length + " content due, ") : "") + SUMK.filter(function (k) { return c[k]; }).map(function (k) { return sumWord(k, c[k]); }).join(", ") : N("ไม่มีโพสต์", "No posts");
    return '<button type="button" class="pn-sum ' + (cls || "") + (l.length || open.length ? "" : " none") + '" data-pnday="' + d + '" aria-label="' + dm(d) + ": " + label + '">' + (lines || '<span class="pn-empty">' + N("ไม่มีโพสต์", "No posts") + "</span>") + "</button>";
  }
  function weekView() {
    var a = monday(V.date), days = [0, 1, 2, 3, 4, 5, 6].map(function (i) { return add(a, i); });
    return '<div class="pn-week">' + days.map(function (d) {
      var l = onDay(d);
      return '<div class="pn-col' + (d < today() ? " past" : "") + '">' + dayHead(d, false) + '<div class="pn-cl">' + daySum(d) +
        '</div><button type="button" class="pn-addday" data-pnaddon="' + d + '" aria-label="' + N("เพิ่มโพสต์วันที่ ", "Add a post on ") + dm(d) + '">+</button></div>';
    }).join("") + "</div>";
  }
  function monthView() {
    var r = range(), d0 = parse(V.date).getMonth(), out = [];
    for (var d = r[0]; d <= r[1]; d = add(d, 1)) {
      var l = onDay(d), x = parse(d), outM = x.getMonth() !== d0;
      out.push('<div class="pn-mc' + (outM ? " out" : "") + (d === today() ? " today" : "") + '"><button type="button" class="pn-md" data-pnday="' + d + '"><b>' + x.getDate() + "</b>" + "</button>" +
        (l.length || tasksDue(d).some(function (t) { return t.status !== "done"; }) ? daySum(d, "sm") : "") + "</div>");
    }
    return '<div class="pn-month"><div class="pn-mh">' + [1, 2, 3, 4, 5, 6, 0].map(function (i) { return "<span>" + DOW()[i] + "</span>"; }).join("") + "</div><div class=\"pn-mg\">" + out.join("") + "</div></div>";
  }
  function listView() {
    var r = range(), out = [];
    for (var d = r[0]; d <= r[1]; d = add(d, 1)) { var l = onDay(d); if (l.length) out.push('<div class="pn-lday">' + dayHead(d, true) + l.map(function (p) { return row(p, false); }).join("") + "</div>"); }
    return '<div class="pn-list">' + (out.join("") || '<p class="pn-none">' + N("ไม่มีโพสต์ในเดือนนี้", "No posts this month") + "</p>") + "</div>";
  }
  function paint() {
    var v = $("view"), narrow = innerWidth < 760, cur = window.KAN_I18N ? window.KAN_I18N.seg("seg ui-lang") : "";
    var views = [["todo", N("ต้องทำ", "To do")], ["week", N("สัปดาห์", "Week")], ["month", N("เดือน", "Month")], ["list", N("รายการ", "List")]];
    v.innerHTML = '<div class="pn-top"><div><span class="pn-kick">' + N("การตลาด", "Marketing") + "</span><h1>" + N("ตารางโพสต์", "Post schedule") + '</h1></div><div class="pn-tr">' + cur + '<button type="button" class="pn-btn primary" data-pnaddon="' + (V.date < today() ? today() : V.date) + '">+ ' + N("เพิ่มโพสต์", "Add post") + "</button></div></div>" +
      '<div class="pn-bar1' + (V.view === "todo" ? " todo" : "") + '"><button type="button" class="pn-btn" data-pngo="0">' + N("วันนี้", "Today") + '</button><span class="pn-arw"><button type="button" data-pngo="-1" aria-label="' + N("ก่อนหน้า", "Previous") + '">' + chev("M15 18l-6-6 6-6") + '</button><button type="button" data-pngo="1" aria-label="' + N("ถัดไป", "Next") + '">' + chev("M9 18l6-6-6-6") + "</button></span>" +
      '<label class="pn-when"><span>' + esc(title()) + '</span>' + chev("M6 9l6 6 6-6") + '<input type="date" id="pnDate" value="' + V.date + '" aria-label="' + N("เลือกวันที่", "Pick a date") + '"></label>' +
      '<div class="pn-sp"></div><select id="pnPage" class="pn-sel" aria-label="' + N("เพจ", "Page") + '"><option value="">' + N("ทุกเพจ", "All pages") + "</option>" + V.pages.map(function (g) { return '<option value="' + g.id + '"' + (V.page === g.id ? " selected" : "") + ">" + esc(g.name) + "</option>"; }).join("") + "</select>" +
      '<div class="pn-seg" role="group" aria-label="' + N("มุมมอง", "View") + '">' + views.map(function (x) { return '<button type="button" data-pnview="' + x[0] + '" aria-pressed="' + (V.view === x[0]) + '">' + x[1] + "</button>"; }).join("") + "</div></div>" +
      (V.view === "todo" ? todoFilters() : '<div class="pn-legend">' + ["done", "nolink", "late", "plan", "skip"].map(function (k) { return "<span>" + ic(k) + state({ status: k === "late" || k === "plan" ? "plan" : k === "nolink" ? "done" : k, url: k === "done" ? 1 : null, date: k === "late" ? "2000-01-01" : "2999-01-01" }).t + "</span>"; }).join("") + "</div>") +
      (V.view === "week" ? (narrow ? listWeek() : weekView()) : V.view === "month" ? (narrow ? monthList() : monthView()) : V.view === "todo" ? todoView() : listView());
    if (V.card) drawCard();
  }
  /* ---- To do: everything not finished, most urgent first ---- */
  function todoLists() {
    var t = today(), wk = add(t, 7), l = mine(), byNew = function (a, b) { return a.date < b.date ? 1 : a.date > b.date ? -1 : 0; };
    return {
      late: l.filter(function (p) { return state(p).k === "late"; }).sort(byNew),
      today: l.filter(function (p) { return p.status === "plan" && p.date === t; }),
      soon: l.filter(function (p) { return p.status === "plan" && p.date > t && p.date <= wk; }).sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : String(a.time).localeCompare(String(b.time)); }),
      nolink: l.filter(function (p) { return state(p).k === "nolink" && p.date >= add(t, -60); }).sort(byNew),
      done: l.filter(function (p) { return state(p).k === "done" && p.date >= add(t, -6) && p.date <= t; }).sort(byNew),
      skip: l.filter(function (p) { return p.status === "skip" && p.date >= add(t, -6) && p.date <= t; }).sort(byNew),
      content: V.tasks.filter(function (x) { return x.status !== "done"; }).sort(function (a, b) { return a.due < b.due ? -1 : a.due > b.due ? 1 : 0; })
    };
  }
  /* the key above the list doubles as filter buttons: tap one to see only those posts */
  function todoFilters() {
    var L = todoLists(), F = [["", null, N("ทั้งหมดที่ต้องทำ", "All to do"), L.content.length + L.late.length + L.today.length + L.soon.length + L.nolink.length],
      ["art", "art", N("อาร์ตเวิร์ก", "Artwork to make"), L.content.filter(function (x) { return x.content === "art"; }).length],
      ["video", "video", N("วิดีโอ", "Video to make"), L.content.filter(function (x) { return x.content === "video"; }).length],
      ["late", "late", N("เลยวัน ยังไม่โพสต์", "Late, not posted"), L.late.length], ["nolink", "nolink", N("โพสต์แล้ว ไม่มีลิงก์", "Posted, no link"), L.nolink.length],
      ["plan", "plan", N("รอโพสต์", "Planned"), L.today.length + L.soon.length], ["done", "done", N("โพสต์แล้ว (7 วัน)", "Posted (last 7 days)"), L.done.length], ["skip", "skip", N("ข้าม (7 วัน)", "Skipped (last 7 days)"), L.skip.length]];
    return '<div class="pn-filt" role="group" aria-label="' + N("แสดงเฉพาะ", "Show only") + '">' + F.map(function (f) {
      return '<button type="button" data-pnf="' + f[0] + '" aria-pressed="' + (V.tdf === f[0]) + '" class="' + (f[1] || "all") + '">' + (f[1] === "art" || f[1] === "video" ? ctIc(f[1]) : f[1] ? ic(f[1]) : "") + "<span>" + f[2] + "</span><b>" + f[3] + "</b></button>";
    }).join("") + "</div>";
  }
  function todoView() {
    var t = today(), L = todoLists(), f = V.tdf;
    var late = L.late, now = L.today, soon = L.soon, nolink = L.nolink;
    var old = late.filter(function (p) { return p.date < add(t, -14); }).length;
    var grp = function (key, head, hint, list, sub) {
      var op = f ? true : V.todoOpen[key] !== false, ids = list.map(function (p) { return p.id; }), allOn = ids.length && ids.every(function (i) { return V.sel[i]; });
      return '<section class="pn-sec pn-td' + (op ? "" : " shut") + '"><h2><button type="button" data-pngrp="' + key + '" aria-expanded="' + op + '"><span class="pn-sh">' + head + '</span><span class="pn-sn ' + key + '">' + list.length + "</span>" + chev("M6 9l6 6 6-6") + "</button></h2>" +
        (op ? '<div class="pn-sb">' + (hint ? '<p class="pn-hint">' + hint + "</p>" : "") + (list.length ? (sub !== false ? '<label class="pn-all"><input type="checkbox" data-pnall="' + key + '"' + (allOn ? " checked" : "") + ">" + N("เลือกทั้งหมด", "Select all") + " (" + list.length + ")</label>" : "") + list.map(function (p) { return todoRow(p); }).join("") : '<p class="pn-none">' + N("ไม่มี", "None") + "</p>") + "</div>" : "") + "</section>";
    };
    var n = Object.keys(V.sel).filter(function (k) { return V.sel[k]; }).length;
    var show = function (k) { return !f || f === k; };
    var ctSec = function (k) {
      var C = L.content.filter(function (x) { return x.content === k; }), op = f ? true : V.todoOpen[k] !== false;
      return '<section class="pn-sec pn-td pn-ctsec ' + k + (op ? "" : " shut") + '"><h2><button type="button" data-pngrp="' + k + '" aria-expanded="' + op + '">' + ctIc(k) + '<span class="pn-sh">' + (k === "art" ? N("อาร์ตเวิร์กที่ต้องทำ", "Artwork to make") : N("วิดีโอที่ต้องทำ", "Video to make")) + '</span><span class="pn-sn ' + k + '">' + C.length + "</span>" + chev("M6 9l6 6 6-6") + "</button></h2>" +
        (op ? '<div class="pn-sb"><p class="pn-hint">' + (k === "art" ? N("ต้องเสร็จ 1 วันก่อนรายการในปฏิทินเริ่ม", "Due 1 day before the calendar item starts") : N("ต้องเสร็จ 3 วันก่อนรายการในปฏิทินเริ่ม", "Due 3 days before the calendar item starts")) + "</p>" + (C.map(function (x) { return taskRow(x, true); }).join("") || '<p class="pn-none">' + N("ไม่มี", "None") + "</p>") + "</div>" : "") + "</section>";
    };
    var postsHead = !f ? '<h2 class="pn-part">' + N("โพสต์", "Posts") + "</h2>" : "";
    return '<div class="pn-todo">' + (!f ? '<h2 class="pn-part">' + N("งานคอนเทนต์จากปฏิทินการตลาด", "Content to make, from the marketing calendar") + "</h2>" : "") + (show("art") ? ctSec("art") : "") + (show("video") ? ctSec("video") : "") + postsHead + (!show("late") ? "" :
      grp("late", N("เลยวันแล้ว ยังไม่โพสต์", "Late, not posted"), old ? N(old + " โพสต์เลยมาเกิน 2 สัปดาห์ น่าจะโพสต์ไปแล้วหรือไม่ได้ทำ เลือกแล้วกดด้านล่างเพื่อเคลียร์", old + " are more than 2 weeks old: probably posted or dropped. Select them and clear them below.") : "", late) +
      "") + (!show("plan") ? "" : grp("today", N("วันนี้", "Today"), "", now) +
      grp("soon", N("7 วันข้างหน้า", "Next 7 days"), N("โพสต์หลังจากนั้นดูได้ในมุมมองสัปดาห์หรือเดือน", "Posts after that are in Week and Month"), soon) +
      "") + (!show("nolink") ? "" : grp("nolink", N("โพสต์แล้ว แต่ยังไม่มีลิงก์", "Posted, link missing"), N("60 วันล่าสุด", "Last 60 days"), nolink)) +
      (f === "done" ? grp("done", N("โพสต์แล้ว 7 วันล่าสุด", "Posted in the last 7 days"), "", L.done, false) : "") +
      (f === "skip" ? grp("skip", N("ข้าม 7 วันล่าสุด", "Skipped in the last 7 days"), N("เปิดโพสต์เพื่อเปลี่ยนกลับเป็นรอโพสต์ได้", "Open a post to set it back to planned"), L.skip, false) : "") +
      "</div>" +
      (n ? '<div class="pn-bulk" role="region" aria-label="' + N("รายการที่เลือก", "Selected posts") + '"><b>' + N("เลือกไว้ " + n, n + " selected") + '</b><button type="button" class="pn-btn primary" data-pnbulk="done">' + N("โพสต์แล้ว", "Mark posted") + '</button><button type="button" class="pn-btn" data-pnbulk="skip">' + N("ไม่ได้โพสต์ (ข้าม)", "Mark skipped") + '</button><button type="button" class="pn-btn" data-pnbulk="none">' + N("ยกเลิก", "Clear") + "</button></div>" : "");
  }
  function todoRow(p) {
    var s = state(p);
    return '<div class="pn-trow"><input type="checkbox" data-pnsel="' + p.id + '"' + (V.sel[p.id] ? " checked" : "") + ' aria-label="' + N("เลือก ", "Select ") + esc(p.topic) + '">' + row(p, true) + "</div>";
  }
  function listWeek() {
    var a = monday(V.date), out = [];
    for (var i = 0; i < 7; i++) { var d = add(a, i); out.push('<div class="pn-sday' + (d < today() ? " past" : "") + '">' + dayHead(d, true) + daySum(d, "row") + "</div>"); }
    return '<div class="pn-list">' + out.join("") + "</div>";
  }
  function monthList() {
    var d = parse(V.date), out = [], s = iso(new Date(d.getFullYear(), d.getMonth(), 1)), e = iso(new Date(d.getFullYear(), d.getMonth() + 1, 0));
    for (var x = s; x <= e; x = add(x, 1)) if (onDay(x).length || tasksDue(x).length) out.push('<div class="pn-sday' + (x < today() ? " past" : "") + '">' + dayHead(x, true) + daySum(x, "row") + "</div>");
    return '<div class="pn-list">' + (out.join("") || '<p class="pn-none">' + N("ไม่มีโพสต์ในเดือนนี้", "No posts this month") + "</p>") + "</div>";
  }

  /* ---- card: update one post, add a post, or see one day ---- */
  function openCard(c) { V.card = c; V.back = document.activeElement; drawCard(); }
  function closeCard() { V.card = null; var m = $("pnModal"); if (m) m.remove(); document.body.style.overflow = ""; if (V.back && V.back.isConnected) V.back.focus(); }
  function drawCard() {
    var m = $("pnModal"); if (!m) { m = document.createElement("div"); m.id = "pnModal"; m.className = "pn-modal"; document.body.appendChild(m); }
    document.body.style.overflow = "hidden";
    var c = V.card, h;
    if (c.t === "task") {
      var tk = c.k, ts = tstate(tk), segT = [["todo", N("ยังไม่เริ่ม", "To do")], ["doing", N("กำลังทำ", "In progress")], ["done", N("เสร็จแล้ว", "Done")]];
      h = '<div class="pn-cd" role="dialog" aria-modal="true" aria-labelledby="pnCt"><div class="pn-ch"><h2 id="pnCt">' + esc(tk.title) + '</h2><button type="button" class="pn-x" data-pnclose="1" aria-label="' + N("ปิด", "Close") + '">' + chev("M18 6L6 18M6 6l12 12") + "</button></div>" +
        '<div class="pn-cb"><div class="pn-state t-' + ts.k + '">' + ctIc(tk.content) + ctWord(tk.content) + " · " + ts.t + "</div>" +
        '<dl class="pn-dl"><dt>' + N("ครบกำหนด", "Due") + "</dt><dd>" + DOWL()[parse(tk.due).getDay()] + " " + dm(tk.due) + (tk.due < today() && tk.status !== "done" ? ' <span class="bad">' + N("เลยกำหนดแล้ว", "past due") + "</span>" : "") + "</dd><dt>" + N("ผู้รับผิดชอบ", "Person") + "</dt><dd>" + esc(tk.who) + " · " + (tk.hours ? tk.hours + N(" ชม.", " h") : "") + "</dd><dt>" +
        N("รายการในปฏิทิน", "Calendar item") + "</dt><dd>" + esc(tk.item) + N(" เริ่ม ", ", starts ") + dm(tk.itemStart) + "</dd></dl>" +
        '<p class="pn-hint">' + (tk.content === "art" ? N("อาร์ตเวิร์กต้องเสร็จ 1 วันก่อนรายการเริ่ม", "Artwork has to be ready 1 day before the item starts") : N("วิดีโอต้องเสร็จ 3 วันก่อนรายการเริ่ม", "Video has to be ready 3 days before the item starts")) + "</p>" +
        '<fieldset class="pn-f"><legend>' + N("สถานะ", "Status") + '</legend><div class="pn-seg wide" role="group">' + segT.map(function (x) { return '<button type="button" data-pntst="' + x[0] + '" aria-pressed="' + (tk.status === x[0] || (x[0] === "todo" && ["todo", "review", "blocked"].indexOf(tk.status) !== -1)) + '">' + x[1] + "</button>"; }).join("") + "</div></fieldset></div>" +
        '<div class="pn-cf"><button type="button" class="pn-btn" data-pnclose="1">' + N("ยกเลิก", "Cancel") + '</button><button type="button" class="pn-btn primary" data-pntsave="1">' + N("บันทึก", "Save") + "</button></div></div>";
    } else if (c.t === "day") {
      var l = onDay(c.d), done = l.filter(function (p) { return p.status === "done"; }).length;
      h = '<div class="pn-cd" role="dialog" aria-modal="true" aria-labelledby="pnCt"><div class="pn-ch"><h2 id="pnCt">' + DOWL()[parse(c.d).getDay()] + " " + dm(c.d) + '</h2><button type="button" class="pn-x" data-pnclose="1" aria-label="' + N("ปิด", "Close") + '">' + chev("M18 6L6 18M6 6l12 12") + "</button></div>" +
        '<div class="pn-cb">' + (tasksDue(c.d).length ? '<h3 class="pn-ch3">' + N("งานคอนเทนต์ครบกำหนดวันนี้", "Content due this day") + "</h3>" + tasksDue(c.d).map(taskRow).join("") + '<h3 class="pn-ch3">' + N("โพสต์", "Posts") + "</h3>" : "") +
        '<p class="pn-hint">' + N("โพสต์แล้ว " + done + " จาก " + l.length, done + " of " + l.length + " posted") + "</p>" + l.map(function (p) { return row(p, false); }).join("") + "</div>" +
        '<div class="pn-cf"><button type="button" class="pn-btn" data-pnaddon="' + c.d + '">+ ' + N("เพิ่มโพสต์", "Add post") + '</button><button type="button" class="pn-btn primary" data-pnclose="1">' + N("ปิด", "Close") + "</button></div></div>";
    } else {
      var p = c.p, isNew = !p.id, st = p.status === "skip" ? "skip" : p.status === "done" ? "done" : "plan";
      var segs = [["plan", N("ยังไม่โพสต์", "Not posted")], ["done", N("โพสต์แล้ว", "Posted")], ["skip", N("ไม่โพสต์ (ข้าม)", "Skip")]];
      h = '<form class="pn-cd" role="dialog" aria-modal="true" aria-labelledby="pnCt" id="pnForm" novalidate><div class="pn-ch"><h2 id="pnCt">' + (isNew ? N("เพิ่มโพสต์", "Add post") : N("อัปเดตโพสต์", "Update post")) + '</h2><button type="button" class="pn-x" data-pnclose="1" aria-label="' + N("ปิด", "Close") + '">' + chev("M18 6L6 18M6 6l12 12") + "</button></div><div class=\"pn-cb\">" +
        (isNew ? "" : '<div class="pn-state ' + state(p).k + '">' + ic(state(p).k) + state(p).t + "</div>") +
        '<label class="pn-f"><span>' + N("หัวข้อ", "Topic") + '</span><input id="pfTopic" maxlength="300" value="' + esc(p.topic || "") + '" placeholder="' + N("เช่น ล็อตใหม่ + แผนที่", "e.g. New lot + map") + '"></label>' +
        '<div class="pn-f2"><label class="pn-f"><span>' + N("วันที่", "Date") + '</span><input type="date" id="pfDate" value="' + p.date + '"></label><label class="pn-f"><span>' + N("เวลา", "Time") + '</span><input id="pfTime" maxlength="20" value="' + esc(p.time || "") + '" placeholder="19.00"></label></div>' +
        '<label class="pn-f"><span>' + N("เพจ", "Page") + '</span><select id="pfPage">' + V.pages.map(function (g) { return '<option value="' + g.id + '"' + (p.pageId === g.id ? " selected" : "") + ">" + esc(g.name) + "</option>"; }).join("") + "</select></label>" +
        '<fieldset class="pn-f"><legend>' + N("ช่องทาง", "Channels") + '</legend><div class="pn-chs">' + CH_ALL.map(function (x) { return '<label><input type="checkbox" value="' + x + '"' + ((p.channels || []).indexOf(x) !== -1 ? " checked" : "") + ">" + x + "</label>"; }).join("") + "</div></fieldset>" +
        '<fieldset class="pn-f"><legend>' + N("สถานะ", "Status") + '</legend><div class="pn-seg wide" role="group">' + segs.map(function (x) { return '<button type="button" data-pnst="' + x[0] + '" aria-pressed="' + (st === x[0]) + '">' + x[1] + "</button>"; }).join("") + "</div></fieldset>" +
        '<label class="pn-f" id="pfUrlW"' + (st === "done" ? "" : " hidden") + '><span>' + N("ลิงก์โพสต์", "Post link") + '</span><input type="url" id="pfUrl" value="' + esc(p.url || "") + '" placeholder="https://facebook.com/…"><small id="pfUrlNote">' + N("ใส่ลิงก์ไว้ เพื่อเช็กได้ว่าโพสต์ขึ้นจริง", "Add the link so anyone can check it went live") + "</small></label>" +
        '<label class="pn-f"><span>' + N("โน้ต (ไม่บังคับ)", "Note (optional)") + '</span><textarea id="pfNote" rows="2" maxlength="1000">' + esc(p.note || "") + "</textarea></label><p class=\"pn-err\" id=\"pfErr\" role=\"alert\"></p></div>" +
        '<div class="pn-cf">' + (isNew ? "" : '<button type="button" class="pn-btn danger" data-pndel="1">' + N("ลบ", "Delete") + "</button>") + '<span class="pn-sp"></span><button type="button" class="pn-btn" data-pnclose="1">' + N("ยกเลิก", "Cancel") + '</button><button type="submit" class="pn-btn primary">' + N("บันทึก", "Save") + "</button></div></form>";
    }
    m.innerHTML = '<div class="pn-scrim" data-pnclose="1"></div>' + h;
    var f = m.querySelector("#pfTopic") || m.querySelector(".pn-x"); if (f && !m.dataset.shown) f.focus(); m.dataset.shown = 1;
  }
  function save() {
    var c = V.card, p = c.p, err = $("pfErr"), st = (document.querySelector("#pnForm [data-pnst][aria-pressed=true]") || {}).dataset;
    var body = { topic: $("pfTopic").value.trim(), date: $("pfDate").value, time: $("pfTime").value.trim(), pageId: $("pfPage").value,
      channels: [].map.call(document.querySelectorAll(".pn-chs input:checked"), function (x) { return x.value; }), status: st ? st.pnst : "plan", url: $("pfUrl").value.trim() || null, note: $("pfNote").value.trim() };
    if (!body.topic) { err.textContent = N("ใส่หัวข้อก่อน", "Add a topic first"); $("pfTopic").focus(); return; }
    if (!body.date) { err.textContent = N("เลือกวันที่ก่อน", "Pick a date first"); $("pfDate").focus(); return; }
    if (body.status !== "done") body.url = null;
    var req = p.id ? api("/posts/" + p.id, "PUT", body) : api("/posts", "POST", { posts: [body] });
    req.then(function () { closeCard(); window.KAN_PD.say(N("บันทึกแล้ว", "Saved")); render(); });
  }

  document.addEventListener("click", function (e) {
    if (!document.body.classList.contains("pd-new") || !/^#\/posts/.test(location.hash)) return;
    var t = e.target, g;
    if ((g = t.closest("[data-pntask]"))) { var tq = V.tasks.filter(function (x) { return x.id === g.dataset.pntask; })[0]; if (tq) { var mm = $("pnModal"); if (mm) delete mm.dataset.shown; openCard({ t: "task", k: JSON.parse(JSON.stringify(tq)) }); } return; }
    if ((g = t.closest("[data-pntst]"))) { [].forEach.call(g.parentNode.children, function (b) { b.setAttribute("aria-pressed", b === g); }); return; }
    if (t.closest("[data-pntsave]")) { var sv = document.querySelector("[data-pntst][aria-pressed=true]"); api("/tasks/" + V.card.k.id, "PUT", { status: sv ? sv.dataset.pntst : "todo" }).then(function () { closeCard(); window.KAN_PD.say(N("บันทึกแล้ว", "Saved")); render(); }); return; }
    if ((g = t.closest("[data-pnf]"))) { V.tdf = V.tdf === g.dataset.pnf ? "" : g.dataset.pnf; V.sel = {}; paint(); var fb = document.querySelector('[data-pnf="' + V.tdf + '"]'); if (fb) fb.focus(); return; }
    if ((g = t.closest("[data-pngrp]"))) { var k = g.dataset.pngrp; V.todoOpen[k] = V.todoOpen[k] === false; paint(); var nb2 = document.querySelector('[data-pngrp="' + k + '"]'); if (nb2) nb2.focus(); return; }
    if ((g = t.closest("[data-pnsel]"))) { V.sel[g.dataset.pnsel] = g.checked; paint(); var c2 = document.querySelector('[data-pnsel="' + g.dataset.pnsel + '"]'); if (c2) c2.focus(); return; }
    if ((g = t.closest("[data-pnall]"))) { var on = g.checked, key = g.dataset.pnall; [].forEach.call(g.closest(".pn-sb").querySelectorAll("[data-pnsel]"), function (x) { V.sel[x.dataset.pnsel] = on; }); paint(); var a2 = document.querySelector('[data-pnall="' + key + '"]'); if (a2) a2.focus(); return; }
    if ((g = t.closest("[data-pnbulk]"))) {
      var how = g.dataset.pnbulk, ids = Object.keys(V.sel).filter(function (k) { return V.sel[k]; });
      if (how === "none") { V.sel = {}; paint(); return; }
      Promise.all(ids.map(function (i) { return api("/posts/" + i, "PUT", { status: how }); })).then(function () { V.sel = {}; window.KAN_PD.say(how === "done" ? N("ทำเป็นโพสต์แล้ว " + ids.length + " รายการ", ids.length + " marked posted") : N("ทำเป็นข้าม " + ids.length + " รายการ", ids.length + " marked skipped")); render(); });
      return;
    }
    if ((g = t.closest("[data-pnsec]"))) { V.open[g.dataset.pnsec] = !V.open[g.dataset.pnsec]; paint(); var nb = document.querySelector('[data-pnsec="' + g.dataset.pnsec + '"]'); if (nb) nb.focus(); return; }
    if ((g = t.closest("[data-pnview]"))) { V.view = g.dataset.pnview; V.sel = {}; try { sessionStorage.setItem("pd-view", V.view); } catch (x) {} render(); return; }
    if ((g = t.closest("[data-pngo]"))) { var n = +g.dataset.pngo; if (!n) V.date = today(); else if (V.view === "week") V.date = add(V.date, 7 * n); else { var d = parse(V.date); V.date = iso(new Date(d.getFullYear(), d.getMonth() + n, 1)); } render(); return; }
    if ((g = t.closest("[data-pnpost]"))) { var p = V.posts.filter(function (x) { return x.id === g.dataset.pnpost; })[0]; if (p) openCard({ t: "post", p: JSON.parse(JSON.stringify(p)) }); return; }
    if ((g = t.closest("[data-pnaddon]"))) { openCard({ t: "post", p: { date: g.dataset.pnaddon, time: "", pageId: V.page || (V.pages[0] || {}).id, channels: ["Facebook"], topic: "", status: "plan", url: null, note: "" } }); var m = $("pnModal"); if (m) delete m.dataset.shown; drawCard(); return; }
    if ((g = t.closest("[data-pnday]"))) { openCard({ t: "day", d: g.dataset.pnday }); return; }
    if (t.closest("[data-pnclose]")) { closeCard(); return; }
    if ((g = t.closest("[data-pnst]"))) { [].forEach.call(g.parentNode.children, function (b) { b.setAttribute("aria-pressed", b === g); }); $("pfUrlW").hidden = g.dataset.pnst !== "done"; return; }
    if (t.closest("[data-pndel]")) { if (confirmDel()) api("/posts/" + V.card.p.id, "DELETE").then(function () { closeCard(); window.KAN_PD.say(N("ลบแล้ว", "Deleted")); render(); }); return; }
    if (t.closest("[data-pntedit]")) { V.editT = true; paint(); return; }
    if (t.closest("[data-pntcancel]")) { V.editT = false; paint(); return; }
    if (t.closest("[data-pntsave]")) {
      var tg = Object.assign({}, V.targets); [].forEach.call(document.querySelectorAll("[data-pntg]"), function (x) { tg[x.dataset.pntg] = Math.max(0, Math.round(+x.value || 0)); });
      api("/posts/targets", "PUT", { targets: tg }).then(function () { V.editT = false; render(); }); return;
    }
  });
  var delArmed = 0;
  function confirmDel() { var b = document.querySelector("[data-pndel]"); if (Date.now() - delArmed < 4000) return true; delArmed = Date.now(); b.textContent = N("กดอีกครั้งเพื่อลบ", "Tap again to delete"); return false; }
  document.addEventListener("submit", function (e) { if (e.target.id === "pnForm") { e.preventDefault(); save(); } });
  document.addEventListener("change", function (e) {
    if (!document.body.classList.contains("pd-new")) return;
    if (e.target.id === "pnDate" && e.target.value) { V.date = e.target.value; render(); }
    if (e.target.id === "pnPage") { V.page = e.target.value; paint(); }
  });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && V.card) closeCard(); });
  var wasNarrow = innerWidth < 760;
  addEventListener("resize", function () { var n = innerWidth < 760; if (n !== wasNarrow && document.body.classList.contains("pd-new") && $("view").classList.contains("pn")) { wasNarrow = n; paint(); } });
  window.PD_NEW = { render: render };
})();

