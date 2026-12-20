/* งานทั้งหมด หน้าใหม่ (ธ.ค. 69) — สลับกับหน้าเดิมได้ที่ปุ่มบนหน้า (page-switch.js)
   New All tasks page: one list grouped by when work is due, quick filters, a card per task. */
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
  var diff = function (a, b) { return Math.round((parse(b) - parse(a)) / 864e5); };
  var MON = function () { return EN() ? "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ") : "ม.ค. ก.พ. มี.ค. เม.ย. พ.ค. มิ.ย. ก.ค. ส.ค. ก.ย. ต.ค. พ.ย. ธ.ค.".split(" "); };
  var DOW = function () { return EN() ? "Sun Mon Tue Wed Thu Fri Sat".split(" ") : "อา. จ. อ. พ. พฤ. ศ. ส.".split(" "); };
  var DOWL = function () { return EN() ? "Sunday Monday Tuesday Wednesday Thursday Friday Saturday".split(" ") : "วันอาทิตย์ วันจันทร์ วันอังคาร วันพุธ วันพฤหัสบดี วันศุกร์ วันเสาร์".split(" "); };
  var dm = function (s) { var d = parse(s); return d.getDate() + " " + MON()[d.getMonth()]; };
  var COLORS = ["#2F6FEB", "#E0457B", "#0E9BA8", "#C97A00", "#7A5CF0", "#1C7C3A", "#D83931", "#4E535B", "#9A5B00"];

  var V = { tasks: [], staff: [], camps: {}, me: null, who: "", grp: "", pick: "", q: "", by: "date", card: null, open: { late: 1, today: 1, tom: 1, week: 1 } };
  try { var sv = JSON.parse(sessionStorage.getItem("at-view") || "null"); if (sv) { V.who = sv.who || ""; V.grp = sv.grp || ""; V.by = sv.by || "date"; V.open = sv.open || V.open; } } catch (e) {}
  var keep = function () { try { sessionStorage.setItem("at-view", JSON.stringify({ who: V.who, grp: V.grp, by: V.by, open: V.open })); } catch (e) {} };
  function api(p, m, b) {
    return fetch("/api/t" + p, { method: m || "GET", headers: { "content-type": "application/json" }, body: b ? JSON.stringify(b) : undefined }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (d) { if (!r.ok) { if (window.KAN_PD) window.KAN_PD.say(d.error || ("HTTP " + r.status)); throw new Error(d.error || r.status); } return d; });
    });
  }

  /* ---- what a task is ---- */
  var dueOf = function (t) { return t.dueAt ? iso(new Date(t.dueAt)) : ""; };
  var timeOf = function (t) { if (!t.dueAt) return ""; var d = new Date(t.dueAt); return pad(d.getHours()) + ":" + pad(d.getMinutes()); };
  var routine = function (t) { return t.taskKind === "routine" || !!t.repeat; };
  var openT = function (t) { return t.status !== "done" && t.status !== "review"; };
  var late = function (t) { var d = dueOf(t); return openT(t) && !routine(t) && d && d < today(); };
  function group(t) {
    if (t.jobKind === "sys" || (t.assignees || []).indexOf("s_acc") !== -1) return "acc";
    if (t.taskType === "content") return "content";
    if (t.taskType === "signage") return "sign";
    if (t.taskType === "campaign" || t.taskType === "newlot" || t.campaignId) return "mkt";
    return "other";
  }
  var GROUPS = function () { return [["", N("ทุกประเภท", "All types")], ["content", N("คอนเทนต์", "Content")], ["sign", N("ป้าย", "Signs")], ["acc", N("บัญชี", "Accounting")], ["mkt", N("การตลาด", "Marketing")], ["other", N("อื่น ๆ", "Other")]]; };
  function tagOf(t) {
    var g = group(t);
    if (g === "content") return t.content === "video" ? ["video", N("วิดีโอ", "Video")] : t.content === "art" ? ["art", N("อาร์ตเวิร์ก", "Artwork")] : ["content", N("คอนเทนต์", "Content")];
    return [g, ({ sign: N("ป้าย", "Signs"), acc: N("บัญชี", "Accounting"), mkt: N("การตลาด", "Marketing"), other: N("อื่น ๆ", "Other") })[g]];
  }
  var ST = function () { return { todo: N("รอทำ", "To do"), doing: N("กำลังทำ", "In progress"), blocked: N("ติดปัญหา", "Stuck"), review: N("รอตรวจ", "Waiting for review"), done: N("เสร็จแล้ว", "Done") }; };
  var person = function (id) { return V.staff.filter(function (p) { return p.id === id; })[0]; };
  var first = function (n) { return String(n || "").replace(/\(.*?\)/g, " ").trim().split(/\s+/)[0] || String(n || ""); };
  var nameOf = function (id) { var p = person(id); return p ? first(p.name) : ""; };
  var colorOf = function (id) { var i = V.staff.map(function (p) { return p.id; }).indexOf(id); return COLORS[(i < 0 ? 0 : i) % COLORS.length]; };
  var avatar = function (id) { var n = nameOf(id); return '<span class="at-av" style="--c:' + colorOf(id) + '" aria-hidden="true">' + esc((n || "?").charAt(0).toUpperCase()) + "</span>"; };
  function dueText(t) {
    var d = dueOf(t), t0 = today(); if (!d) return N("ไม่มีกำหนด", "No date");
    var n = diff(t0, d), tm = timeOf(t);
    if (openT(t) && !routine(t) && n < 0) return N("เลย " + -n + " วัน", -n + (n === -1 ? " day" : " days") + " late");
    if (n === 0) return N("วันนี้ ", "Today ") + tm;
    if (n === 1) return N("พรุ่งนี้", "Tomorrow");
    if (n > 1 && n < 7) return DOW()[parse(d).getDay()] + " " + parse(d).getDate();
    return dm(d);
  }

  /* ---- filters ---- */
  function base() {
    var q = V.q.trim().toLowerCase();
    return V.tasks.filter(function (t) {
      if (t.parentId) return false;
      if (V.who === "none" ? (t.assignees || []).length : V.who && (t.assignees || []).indexOf(V.who) === -1) return false;
      if (V.grp && group(t) !== V.grp) return false;
      if (q && (t.title + " " + (V.camps[t.campaignId] || "")).toLowerCase().indexOf(q) === -1) return false;
      return true;
    });
  }
  var PICKS = function () {
    var t0 = today(), wk = add(t0, 7);
    return [
      ["late", N("เลยกำหนด", "Late"), function (t) { return late(t); }, "bad"],
      ["today", N("ถึงกำหนดวันนี้", "Due today"), function (t) { return openT(t) && !routine(t) && dueOf(t) === t0; }, ""],
      ["week", N("7 วันข้างหน้า", "Next 7 days"), function (t) { var d = dueOf(t); return openT(t) && !routine(t) && d > t0 && d <= wk; }, ""],
      ["stuck", N("ติดปัญหา", "Stuck"), function (t) { return t.status === "blocked"; }, "bad"],
      ["noone", N("ยังไม่มีคนทำ", "No one assigned"), function (t) { return openT(t) && !routine(t) && !(t.assignees || []).length; }, "warn"]
    ];
  };

  /* ---- drawing ---- */
  function render() {
    var v = $("view"); v.className = "page at";
    if (!v.querySelector(".at-top")) v.innerHTML = '<div class="at-load">' + N("กำลังโหลด…", "Loading…") + "</div>";
    return Promise.all([api("/me"), api("/tasks"), api("/campaigns")]).then(function (r) {
      V.me = r[0].me; V.staff = r[0].staff || []; V.tasks = r[1].tasks || []; V.camps = {};
      (r[2].campaigns || []).forEach(function (c) { V.camps[c.id] = c.name; });
      paint();
    });
  }
  var ICON = { todo: '<circle cx="12" cy="12" r="8"/>', doing: '<circle cx="12" cy="12" r="8"/><path d="M12 4a8 8 0 0 1 0 16z" fill="currentColor" stroke="none"/>', blocked: '<circle cx="12" cy="12" r="8"/><path d="M12 8v4.5M12 15.6v.1"/>',
    review: '<circle cx="12" cy="12" r="8"/><path d="M9.5 10a2.5 2.5 0 1 1 3.3 2.4c-.5.2-.8.6-.8 1.1v.5M12 16.5v.1"/>', done: '<circle cx="12" cy="12" r="8"/><path d="M8.5 12.2l2.4 2.4 4.6-5"/>' };
  var sIcon = function (s, late) { return '<svg class="at-si s-' + s + (late ? " late" : "") + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICON[s] || ICON.todo) + "</svg>"; };
  var chev = '<svg class="at-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';

  function row(t) {
    var tg = tagOf(t), lt = late(t), who = (t.assignees || []), camp = V.camps[t.campaignId];
    var meta = [camp ? N("จากปฏิทิน: ", "From calendar: ") + camp : "", t.hours ? (EN() ? t.hours + " h" : t.hours + " ชม.") : "", t.nSub ? N("งานย่อย ", "Sub-tasks ") + (t.nSubDone || 0) + "/" + t.nSub : "", t.status === "doing" || t.status === "blocked" ? ST()[t.status] : ""].filter(Boolean).join(" · ");
    return '<li class="at-row' + (t.status === "done" ? " done" : "") + '"><button type="button" class="at-sbtn" data-atnext="' + t.id + '" aria-label="' + N("เปลี่ยนสถานะ", "Change status") + ": " + esc(ST()[t.status] || "") + '">' + sIcon(t.status, lt) + "</button>" +
      '<button type="button" class="at-main" data-atcard="' + t.id + '"><span class="at-tt">' + esc(t.title) + "</span>" + (meta ? '<span class="at-meta">' + esc(meta) + "</span>" : "") + "</button>" +
      '<span class="at-tag t-' + tg[0] + '">' + esc(tg[1]) + "</span>" +
      '<span class="at-who">' + (who.length ? avatar(who[0]) + '<span class="at-wn">' + esc(nameOf(who[0])) + (who.length > 1 ? " +" + (who.length - 1) : "") + "</span>" : '<span class="at-none">' + N("ยังไม่มีคน", "No one") + "</span>") + "</span>" +
      '<span class="at-due' + (lt ? " late" : dueOf(t) === today() && openT(t) ? " now" : "") + '">' + esc(dueText(t)) + "</span></li>";
  }
  function sec(key, head, list, note, tone) {
    var op = !!V.open[key];
    return '<section class="at-sec' + (op ? "" : " shut") + (tone ? " " + tone : "") + '"><h2><button type="button" data-atsec="' + key + '" aria-expanded="' + op + '"><span class="at-sh">' + head + '</span><span class="at-sn">' + list.length + "</span>" + (note ? '<span class="at-snote">' + esc(note) + "</span>" : "") + chev + "</button></h2>" +
      (op ? (list.length ? '<ul class="at-list">' + list.map(row).join("") + "</ul>" : '<p class="at-empty">' + N("ไม่มีงาน", "Nothing here") + "</p>") : "") + "</section>";
  }
  var byDue = function (a, b) { return (dueOf(a) || "9999") < (dueOf(b) || "9999") ? -1 : (dueOf(a) || "9999") > (dueOf(b) || "9999") ? 1 : (a.dueAt || "") < (b.dueAt || "") ? -1 : 1; };

  function body(list) {
    var t0 = today(), wk = add(t0, 7), wkAgo = add(t0, -7);
    var main = list.filter(function (t) { return openT(t) && !routine(t); }).sort(byDue);
    var rev = list.filter(function (t) { return t.status === "review"; }).sort(byDue);
    var done = list.filter(function (t) { return t.status === "done" && t.doneAt && iso(new Date(t.doneAt)) >= wkAgo; }).sort(function (a, b) { return a.doneAt < b.doneAt ? 1 : -1; });
    var rout = list.filter(function (t) { return openT(t) && routine(t); });
    var tail = sec("rev", N("รอตรวจ", "Waiting for review"), rev, N("ส่งแล้ว รอหัวหน้าตรวจ", "Sent, waiting for the manager")) +
      sec("done", N("เสร็จใน 7 วันที่ผ่านมา", "Done in the last 7 days"), done) +
      sec("rout", N("งานประจำของทีม", "Team routines"), rout, N("งานที่ทำซ้ำ ไม่นับว่าเลยกำหนด", "Repeating jobs, never counted as late"));
    if (V.by === "person") {
      var ids = {}; main.forEach(function (t) { (t.assignees || []).length ? t.assignees.forEach(function (a) { ids[a] = 1; }) : (ids.none = 1); });
      var order = V.staff.map(function (p) { return p.id; }).filter(function (id) { return ids[id]; }); if (ids.none) order.push("none");
      return order.map(function (id) {
        var mine = main.filter(function (t) { return id === "none" ? !(t.assignees || []).length : t.assignees.indexOf(id) !== -1; }), nl = mine.filter(late).length;
        if (V.open["p_" + id] === undefined) V.open["p_" + id] = 1;
        return sec("p_" + id, (id === "none" ? N("ยังไม่มีคนทำ", "No one assigned") : avatar(id) + esc(nameOf(id))), mine, nl ? N("เลยกำหนด " + nl, nl + " late") : "", nl ? "has-late" : "");
      }).join("") + tail;
    }
    var D = function (f) { return main.filter(function (t) { var d = dueOf(t); return f(d); }); };
    return sec("late", N("เลยกำหนด", "Late"), D(function (d) { return d && d < t0; }), "", "has-late") +
      sec("today", N("วันนี้", "Today") + " <small>" + DOWL()[new Date().getDay()] + " " + dm(t0) + "</small>", D(function (d) { return d === t0; })) +
      sec("tom", N("พรุ่งนี้", "Tomorrow"), D(function (d) { return d === add(t0, 1); })) +
      sec("week", N("ภายใน 7 วัน", "Rest of the next 7 days"), D(function (d) { return d > add(t0, 1) && d <= wk; })) +
      sec("later", N("หลังจากนั้น และไม่มีกำหนด", "Later, or no date"), D(function (d) { return !d || d > wk; })) + tail;
  }

  function paint() {
    var v = $("view"); if (!v || !v.classList.contains("at")) return;
    var b = base(), picks = PICKS(), pk = picks.filter(function (p) { return p[0] === V.pick; })[0];
    var shown = pk ? b.filter(pk[2]) : b;
    var openAll = V.tasks.filter(function (t) { return !t.parentId && openT(t) && !routine(t); });
    var people = V.staff.filter(function (p) { return openAll.some(function (t) { return (t.assignees || []).indexOf(p.id) !== -1; }); });
    var cnt = function (id) { return openAll.filter(function (t) { return (t.assignees || []).indexOf(id) !== -1; }).length; };
    var nLate = function (id) { return openAll.filter(function (t) { return late(t) && (t.assignees || []).indexOf(id) !== -1; }).length; };
    var h = '<div class="at-top"><div class="at-title"><h1>' + N("งานทั้งหมด", "All tasks") + "</h1><p>" + DOWL()[new Date().getDay()] + " " + dm(today()) + " · " + N("งานที่ยังเปิดอยู่ ", "Open tasks: ") + openAll.length + '</p></div><a class="at-add" href="#/new">' + N("+ สร้างงาน", "+ New task") + "</a></div>" +
      '<div class="at-tools"><label class="at-search"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4-4"/></svg><input type="search" data-atq placeholder="' + N("ค้นหางาน หรือรายการในปฏิทิน", "Search tasks or calendar items") + '" value="' + esc(V.q) + '"></label>' +
      '<div class="at-seg" role="group" aria-label="' + N("จัดกลุ่มตาม", "Group by") + '"><button type="button" data-atby="date" aria-pressed="' + (V.by === "date") + '">' + N("ตามวันส่ง", "By due date") + '</button><button type="button" data-atby="person" aria-pressed="' + (V.by === "person") + '">' + N("ตามคน", "By person") + "</button></div></div>" +
      '<div class="at-people" role="group" aria-label="' + N("คน", "People") + '"><button type="button" data-atwho="" aria-pressed="' + (!V.who) + '">' + N("ทุกคน", "Everyone") + "</button>" +
      people.map(function (p) { var nl = nLate(p.id); return '<button type="button" data-atwho="' + p.id + '" aria-pressed="' + (V.who === p.id) + '">' + avatar(p.id) + esc(first(p.name)) + '<i>' + cnt(p.id) + "</i>" + (nl ? '<b class="at-pl">' + N("เลย ", "") + nl + N("", " late") + "</b>" : "") + "</button>"; }).join("") + "</div>" +
      '<div class="at-types" role="group" aria-label="' + N("ประเภทงาน", "Type of work") + '">' + GROUPS().map(function (g) { return '<button type="button" data-atgrp="' + g[0] + '" aria-pressed="' + (V.grp === g[0]) + '">' + esc(g[1]) + "</button>"; }).join("") + "</div>" +
      '<div class="at-picks">' + picks.map(function (p) { var n = b.filter(p[2]).length; return '<button type="button" class="at-pick ' + p[3] + (n ? "" : " zero") + '" data-atpick="' + p[0] + '" aria-pressed="' + (V.pick === p[0]) + '"><b>' + n + "</b><span>" + esc(p[1]) + "</span></button>"; }).join("") + "</div>" +
      (pk ? '<p class="at-filtered">' + N("แสดงเฉพาะ: ", "Showing only: ") + "<b>" + esc(pk[1]) + '</b> <button type="button" data-atpick="">' + N("ล้าง", "Clear") + "</button></p>" : "") +
      body(shown);
    v.innerHTML = h;
    if (V.card) paintCard();
  }

  /* ---- the task card ---- */
  function paintCard() {
    var t = V.tasks.filter(function (x) { return x.id === V.card; })[0], c = $("atCard");
    if (!t) { if (c) c.remove(); return; }
    if (!c) { c = document.createElement("div"); c.id = "atCard"; c.className = "at-cardwrap"; document.body.appendChild(c); }
    var tg = tagOf(t), camp = V.camps[t.campaignId], d = dueOf(t);
    var line = function (k, val) { return val ? "<div><dt>" + k + "</dt><dd>" + val + "</dd></div>" : ""; };
    c.innerHTML = '<div class="at-shade" data-atclose></div><aside class="at-card" role="dialog" aria-modal="true" aria-label="' + esc(t.title) + '"><header><span class="at-tag t-' + tg[0] + '">' + esc(tg[1]) + '</span><button type="button" class="at-x" data-atclose aria-label="' + N("ปิด", "Close") + '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M18 6L6 18M6 6l12 12"/></svg></button></header>' +
      "<h2>" + esc(t.title) + "</h2>" +
      '<div class="at-stset" role="group" aria-label="' + N("สถานะ", "Status") + '">' + ["todo", "doing", "blocked", "done"].map(function (s) { return '<button type="button" data-atst="' + s + '" aria-pressed="' + (t.status === s || (s === "done" && t.status === "review")) + '">' + sIcon(s) + esc(s === "done" && t.status === "review" ? ST().review : ST()[s]) + "</button>"; }).join("") + "</div>" +
      "<dl>" + line(N("คนทำ", "Who"), (t.assignees || []).length ? t.assignees.map(function (a) { return avatar(a) + esc(nameOf(a)); }).join(", ") : '<span class="at-none">' + N("ยังไม่มีคน", "No one yet") + "</span>") +
      line(N("กำหนดส่ง", "Due"), d ? '<span class="' + (late(t) ? "at-late" : "") + '">' + DOWL()[parse(d).getDay()] + " " + dm(d) + " " + timeOf(t) + (late(t) ? " · " + esc(dueText(t)) : "") + "</span>" : N("ไม่มีกำหนด", "No date")) +
      line(N("มาจากปฏิทิน", "From the calendar"), camp ? esc(camp) : "") + line(N("ใช้เวลา", "Time needed"), t.hours ? (EN() ? t.hours + " h" : t.hours + " ชม.") : "") +
      line(N("ทำซ้ำ", "Repeats"), routine(t) ? ({ daily: N("ทุกวัน", "Every day"), weekly: N("ทุกสัปดาห์", "Every week"), monthly: N("ทุกเดือน", "Every month") })[t.repeat] || t.repeat : "") + "</dl>" +
      (t.detail ? '<p class="at-detail">' + esc(t.detail) + "</p>" : "") +
      '<a class="at-full" href="#/task/' + t.id + '">' + N("เปิดหน้างานเต็ม (แก้ไข อัปเดต ไฟล์)", "Open the full task (edit, updates, files)") + "</a></aside>";
    var f = c.querySelector(".at-x"); if (f && !c.dataset.focused) { f.focus(); c.dataset.focused = "1"; }
  }
  function closeCard() { V.card = null; var c = $("atCard"); if (c) c.remove(); }
  function setStatus(id, s) {
    var t = V.tasks.filter(function (x) { return x.id === id; })[0]; if (!t) return;
    t.status = s; if (s === "done") t.doneAt = new Date().toISOString();
    paint();
    api("/tasks/" + id, "PUT", { status: s }).then(function () {
      return api("/tasks/" + id).then(function (r) { if (r && r.task) { t.status = r.task.status; t.doneAt = r.task.doneAt; } paint(); var k = window.KAN_PD && window.KAN_PD.say; if (k) k(N("ย้ายไป “" + ST()[t.status] + "” แล้ว", "Moved to " + ST()[t.status])); });
    }).catch(function () { render(); });
  }
  var NEXT = { todo: "doing", doing: "done", blocked: "doing", done: "todo", review: "review" };

  document.addEventListener("click", function (e) {
    if (!document.querySelector("#view.at")) return;
    var b;
    if ((b = e.target.closest("[data-atsec]"))) { var k = b.dataset.atsec; V.open[k] = V.open[k] ? 0 : 1; keep(); return paint(); }
    if ((b = e.target.closest("[data-atwho]"))) { V.who = b.dataset.atwho; keep(); return paint(); }
    if ((b = e.target.closest("[data-atgrp]"))) { V.grp = b.dataset.atgrp; keep(); return paint(); }
    if ((b = e.target.closest("[data-atpick]"))) { V.pick = V.pick === b.dataset.atpick ? "" : b.dataset.atpick; if (V.pick === "late") V.open.late = 1; return paint(); }
    if ((b = e.target.closest("[data-atby]"))) { V.by = b.dataset.atby; keep(); return paint(); }
    if ((b = e.target.closest("[data-atnext]"))) { var t = V.tasks.filter(function (x) { return x.id === b.dataset.atnext; })[0]; if (t && t.status !== "review") setStatus(t.id, NEXT[t.status] || "doing"); else if (t) { V.card = t.id; paintCard(); } return; }
    if ((b = e.target.closest("[data-atcard]"))) { V.card = b.dataset.atcard; return paintCard(); }
    if ((b = e.target.closest("[data-atst]"))) { if (V.card) setStatus(V.card, b.dataset.atst); return; }
    if (e.target.closest("[data-atclose]")) return closeCard();
    if (e.target.closest(".at-full")) closeCard();
  });
  document.addEventListener("input", function (e) { if (e.target.matches("[data-atq]")) { V.q = e.target.value; var pos = e.target.selectionStart; paint(); var i = document.querySelector("[data-atq]"); if (i) { i.focus(); i.setSelectionRange(pos, pos); } } });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && V.card) closeCard(); });
  window.addEventListener("hashchange", function () { closeCard(); });
  window.AT_NEW = { render: render };
})();
