/* ============================================================
   ปฏิทินการตลาดแบบใหม่ (ธ.ค. 69) — ของฝั่งเซิร์ฟเวอร์
   ------------------------------------------------------------
   1) เวลาทำงานของทีม (/api/t/cal/team) — ขีดจำกัดต่อวัน งานประจำ ชั่วโมงต่อชนิดงาน
      ตัวเลขตั้งต้นมาจากที่ทีมตอบแบบสอบถาม 17 ธ.ค. 69 · ขีดจำกัด 7 ชม./วัน (นนท์ 18 ธ.ค. 69)
   2) งานของรายการในปฏิทิน (/api/t/cal/work) — งานรอบช่วงวันที่ปฏิทินโชว์ ในรูปแบบที่หน้าใหม่ใช้
   3) มอบงานจากการ์ดรายการ (/api/t/cal/jobs) และย้ายคน/วันของงาน (/api/t/cal/tasks/:id)
   4) ฝ่ายบัญชี: โปรโมชั่นเพิ่ม/ลบ หรือแก้ส่วนที่อยู่บนปุ่ม POS → แจ้งเตือน + งานให้ฝ่ายบัญชี
      ส่วนที่นับ = ชื่อ วันที่ เวลา สาขา ชนิดปุ่ม รายละเอียดที่ต้องตั้ง (นนท์ 18 ธ.ค. 69)
      แก้ข้อความถึงลูกค้า งบ โน้ต ผู้รับผิดชอบ = ไม่แจ้ง
   ============================================================ */

export const ACC_ID = "s_acc";
const TH_MON = ["ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย.", "ก.ค.", "ส.ค.", "ก.ย.", "ต.ค.", "พ.ย.", "ธ.ค."];
const EN_MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const TH_WD = ["อา.", "จ.", "อ.", "พ.", "พฤ.", "ศ.", "ส."];
const EN_WD = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const nid = (p) => p + crypto.randomUUID().replace(/-/g, "").slice(0, 16);
const nowIso = () => new Date().toISOString();
const thToday = () => new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 10);
function isoAdd(d, n) { const x = new Date(d + "T00:00:00Z"); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); }
function arr(v) { if (Array.isArray(v)) return v; try { const x = JSON.parse(v || "[]"); return Array.isArray(x) ? x : []; } catch (e) { return []; } }
function obj(v) { if (v && typeof v === "object") return v; try { const x = JSON.parse(v || "null"); return x && typeof x === "object" ? x : null; } catch (e) { return null; } }
const short = (name) => String(name || "").replace(/\(.*?\)/g, " ").trim().split(/\s+/)[0] || String(name || "");

/* ---------- ทีม ---------- */
/* คนในทีมผูกด้วย id ของระบบ · name = ชื่อสั้นที่โชว์ในปฏิทิน */
function defaultTeam() {
  const P = "Pizza", TT = "Title", AC = "ฝ่ายบัญชี", TON = "Ton";
  const one = (k, th, en, who, h) => ({ k, th, en, who, h: typeof h === "number" ? { "*": h } : h });
  return {
    shift: { s: "10:00", e: "19:00", b: 1, cap: 7 },
    people: [
      { id: "s_julalak", name: P, limit: 7, days: [0, 1, 2, 3, 5, 6],
        daily: [{ th: "คุมสื่อประจำวัน", en: "Daily media control", h: 2 }, { th: "ดูแลแชท + ปิดการขาย", en: "Chats and closing sales", h: 2, note: "ตอบมา 1–3 ชม." }, { th: "แพ็ก + ส่งของ", en: "Pack and ship orders", h: 1.5 }],
        weekly: [{ th: "วางแผนสัปดาห์ + บรีฟทีม", en: "Plan the week and brief the team", h: 3, dow: 1 }, { th: "รอบล็อตใหม่ประจำสัปดาห์", en: "Weekly new lot", h: 3, dow: 6 }] },
      { id: "s_title", name: TT, limit: 7, days: [1, 2, 3, 4, 5],
        daily: [{ th: "ผลิตสื่อประจำวัน", en: "Daily media production", h: 4 }],
        weekly: [{ th: "คลิปชุดประจำสัปดาห์", en: "Weekly set of clips", h: 4, dow: 2 }, { th: "อัปเดตสื่อในร้าน", en: "Update media in the store", h: 2, dow: 5 }] },
      { id: ACC_ID, name: AC, limit: null, days: null, daily: [], weekly: [] },
      { id: "s_ton", name: TON, limit: null, days: null, daily: [], weekly: [] },
    ],
    kinds: [
      one("aw", "ทำ AW รูปโพสต์", "Post artwork", [P, TT], 0.5),
      one("voice", "อัดเสียงโปรโมท", "Promo voice recording", [P, TT], 0.5),
      one("signmate", "ตั้งค่า Signmate (3 สาขา)", "Signmate, 3 branches", [P], 1),
      one("sign", "ทำป้าย", "Sign", [P, TT], { [P]: 1, [TT]: 0.5 }),
      one("sys", "ตั้งค่าโปรฯ/คูปองในระบบ", "Promotion in the system", [AC], 0.5),
      one("clip", "ถ่าย + ตัดคลิป", "Film and edit a clip", [P, TT], { [P]: 1.5, [TT]: 2 }),
      one("live", "ไลฟ์สด", "Live sale", [P], 1),
      one("photo", "ถ่ายรูปล็อตใหม่ + ตั้งโพสต์", "New lot photos and post", [TT], 1.5),
      one("queue", "ดึงข้อมูลจองคิว + ประกาศ", "Queue data and announcement", [TT], 0.5),
      one("chat", "ถ่ายสินค้า + ลง OpenChat", "OpenChat listing", [TT], 0.5),
      one("other", "งานอื่น", "Other job", [], 1),
    ],
  };
}
async function loadTeam(db) {
  const row = await db.prepare("SELECT value FROM task_settings WHERE key = 'cal_team'").first();
  const t = row ? obj(row.value) : null;
  return t && Array.isArray(t.people) ? t : defaultTeam();
}
function cleanTeam(b, staffIds) {
  const num = (x, max) => { if (x === null || x === "" || x === undefined) return null; const n = Number(x); return isFinite(n) && n >= 0 && n <= max ? Math.round(n * 4) / 4 : null; };
  const txt = (x, n) => String(x == null ? "" : x).slice(0, n);
  const time = (x, d) => (/^\d{2}:\d{2}$/.test(String(x)) ? String(x) : d);
  const days = (x) => (Array.isArray(x) ? Array.from(new Set(x.map(Number).filter((d) => Number.isInteger(d) && d >= 0 && d <= 6))).sort() : null);
  const jobs = (l, weekly) => (Array.isArray(l) ? l.slice(0, 20).map((j) => {
    const o = { th: txt(j.th, 120), en: txt(j.en, 120), h: num(j.h, 24) || 0 };
    if (j.note) o.note = txt(j.note, 120);
    if (weekly) o.dow = Math.max(0, Math.min(6, Math.round(Number(j.dow) || 0)));
    return o;
  }) : []);
  const s = b.shift || {};
  const people = (Array.isArray(b.people) ? b.people : []).slice(0, 40)
    .filter((p) => p && staffIds.has(p.id))
    .map((p) => ({ id: p.id, name: txt(p.name, 60) || "?", limit: num(p.limit, 24), days: days(p.days), daily: jobs(p.daily), weekly: jobs(p.weekly, true) }));
  const kinds = (Array.isArray(b.kinds) ? b.kinds : []).slice(0, 40).filter((k) => /^[a-z0-9_-]{1,20}$/.test(String(k.k))).map((k) => {
    const h = {}; Object.keys(k.h || {}).slice(0, 40).forEach((n) => { const v = num(k.h[n], 24); if (v != null) h[txt(n, 60)] = v; });
    return { k: k.k, th: txt(k.th, 120), en: txt(k.en, 120), who: (Array.isArray(k.who) ? k.who : []).slice(0, 20).map((x) => txt(x, 60)), h };
  });
  return { shift: { s: time(s.s, "10:00"), e: time(s.e, "19:00"), b: num(s.b, 6) || 0, cap: num(s.cap, 24) }, people, kinds };
}

/* ---------- งานในรูปที่ปฏิทินใช้ ---------- */
function calTask(r, nameOf) {
  const ids = r.assignee_ids ? String(r.assignee_ids).split(",").filter(Boolean) : [];
  const acc = r.job_kind === "sys" || ids.indexOf(ACC_ID) !== -1;
  const auto = r.job_kind === "auto" || (!r.job_kind && /^ทำโพสต์โปรฯ — /.test(r.title || ""));
  return {
    id: r.id, title: r.title, detail: r.detail || "", status: r.status, dueAt: r.due_at || null, campaignId: r.campaign_id || null,
    whoId: ids[0] || null, who: ids[0] ? nameOf(ids[0]) : "", hours: r.hours == null ? null : Number(r.hours),
    kind: acc ? "sys" : r.job_kind && r.job_kind !== "auto" ? r.job_kind : r.task_type === "signage" ? "sign" : "other",
    content: r.content || null, branch: r.branch || r.sign_branch || null, taskType: r.task_type || "other", auto,
  };
}
async function namer(db, team) {
  const map = {};
  (((await db.prepare("SELECT id, name FROM staff").all()).results) || []).forEach((s) => { map[s.id] = short(s.name); });
  (team.people || []).forEach((p) => { map[p.id] = p.name; });
  return (id) => map[id] || "";
}

/* ---------- ฝ่ายบัญชี ---------- */
function snap(c) {
  if (!c) return null;
  return { id: c.id, name: c.name, start: c.start || c.start_date, end: c.end || c.end_date, scope: c.scope, kind: c.kind,
    sub: c.sub, schedule: obj(c.schedule), branches: arr(c.branches), acc: obj(c.acc) || {}, custMsg: c.custMsg || c.cust_msg || "" };
}
function dayTxt(d, en) { const y = d.split("-"); return +y[2] + " " + (en ? EN_MON : TH_MON)[+y[1] - 1]; }
/* ส่วนที่อยู่บนปุ่ม POS เท่านั้น — อย่างอื่นแก้แล้วไม่ต้องแจ้งฝ่ายบัญชี */
function posFacts(c, en) {
  const t = (th, e) => (en ? e : th);
  const s = c.schedule || {};
  const g = s.ranges && s.ranges.length ? s.ranges : [{ s: c.start, e: c.end }];
  const rp = s.rep && s.rep.type && s.rep.type !== "none" ? s.rep : null;
  const rng = g.map((r) => dayTxt(r.s, en) + (r.e && r.e !== r.s ? " – " + dayTxt(r.e, en) : "")).join(", ");
  let dates;
  if (c.scope === "month") dates = t("ทั้งเดือน ", "Whole month, ") + dayTxt(c.start, en) + " – " + dayTxt(c.end, en);
  else if (rp) dates = (rp.type === "weekly" ? t("ทุก ", "Every ") + (rp.days || []).slice().sort().map((w) => (en ? EN_WD : TH_WD)[w]).join(", ") + t(" ตั้งแต่ ", " from ") + dayTxt(g[0].s, en) : rng + t(" ทำซ้ำ", ", repeating")) + t(" ถึง ", " until ") + dayTxt(rp.until || c.end, en);
  else dates = rng;
  const a = c.acc || {};
  return [
    [t("ชื่อ", "Name"), c.name || ""],
    [t("วันที่", "Dates"), dates],
    [t("เวลา", "Time"), s.t1 || s.t2 ? (s.t1 || "") + "–" + (s.t2 || "") : ""],
    [t("สาขา", "Branches"), (c.branches || []).join(", ")],
    [t("ให้ตั้งเป็น", "Button type"), a.type === "coupon" ? t("คูปอง", "Coupon") : t("โปรโมชั่น", "Promotion")],
    [t("รายละเอียดที่ต้องตั้ง", "What to set"), a.detail || ""],
  ];
}
function changes(a, b, en) {
  const x = posFacts(a, en), y = posFacts(b, en), no = en ? "(empty)" : "(ว่าง)";
  return x.map((f, i) => (f[1] === y[i][1] ? "" : f[0] + ": " + (f[1] || no) + " → " + (y[i][1] || no))).filter(Boolean);
}
async function tell(db, o) {
  await db.prepare("INSERT INTO cal_notes (id,at,by_id,campaign_id,name,text_th,text_en,lines_th,lines_en,task_id,read) VALUES (?,?,?,?,?,?,?,?,?,?,0)")
    .bind(nid("n_"), nowIso(), o.by || "", o.cid || null, o.name || "", o.th, o.en, JSON.stringify(o.lth || []), JSON.stringify(o.len || []), o.taskId || null).run();
}
/* was = รายการก่อนแก้ (null = ใหม่) · now = หลังแก้ (null = ลบ) · เรียกก่อนลบรายการ (ตอนลบ งานที่ผูกจะหายตาม) */
export async function accSync(db, was0, now0, byId) {
  const a = was0 && was0.kind === "promo" ? snap(was0) : null;
  const b = now0 && now0.kind === "promo" ? snap(now0) : null;
  if (!a && !b) return null;
  const lth = a && b ? changes(a, b, false) : [], len = a && b ? changes(a, b, true) : [];
  if (a && b && !lth.length) return null;
  const c = b || a;
  const mine = ((await db.prepare(
    "SELECT t.id, t.status, t.job_kind, t.detail, t.title FROM tasks t WHERE t.campaign_id = ? AND t.parent_id IS NULL AND (t.job_kind = 'sys' OR t.id IN (SELECT task_id FROM task_assignees WHERE staff_id = ?)) ORDER BY t.created_at"
  ).bind(c.id, ACC_ID).all()).results) || [];
  const isOpen = (t) => t.status !== "done" && t.status !== "review";
  const cur = mine.filter(isOpen).pop();
  const coupon = c.acc && c.acc.type === "coupon";
  const btnTh = coupon ? "ปุ่มคูปอง" : "ปุ่มโปรโมชั่น", btnEn = coupon ? "coupon button" : "promotion button";
  const team = await loadTeam(db);
  let h = 0.5; (team.kinds || []).forEach((k) => { if (k.k === "sys" && k.h && k.h["*"] != null) h = k.h["*"]; });
  const today = thToday();
  let due = isoAdd(c.start, -1); if (due < today || !b) due = today;
  const dueAt = new Date(due + "T18:00:00+07:00").toISOString();
  const now = nowIso();
  const stmts = [];
  if (!b) {
    /* ลบโปรฯ: ถ้ายังไม่เคยมีใครทำปุ่มเลย ก็แค่บอกว่าไม่ต้องทำแล้ว */
    const never = !mine.length || mine.every((t) => t.status === "todo" || t.status === "blocked");
    if (never) {
      await tell(db, { by: byId, cid: null, name: c.name, th: "ยกเลิกแล้ว ไม่ต้องสร้าง" + btnTh, en: "Cancelled: no " + btnEn + " needed",
        lth: mine.length ? ["เอางานออกให้แล้ว"] : [], len: mine.length ? ["Your task has been removed"] : [] });
      return { told: true };
    }
  }
  const act = !b ? "remove" : !a ? "create" : cur ? "keep" : mine.length ? "update" : "check";
  /* งานที่ยังเปิดอยู่: ชื่องานคงคำเดิม ("สร้าง" ยังเป็นสร้าง) แค่ต่อรายการที่เปลี่ยน */
  const verbOf = { create: "สร้าง", update: "แก้", check: "สร้างหรือแก้", remove: "ลบ" };
  /* งานที่เปิดอยู่จำว่าเป็น "สร้าง" หรือ "แก้" จากคำขึ้นต้นชื่องาน */
  const curVerb = cur ? (/^สร้างหรือแก้/.test(cur.title || "") ? "check" : /^แก้/.test(cur.title || "") ? "update" : "create") : null;
  const verb = verbOf[act === "keep" ? (curVerb || "create") : act];
  const actKey = act === "keep" ? (curVerb || "create") : act;
  const title = (verb + btnTh + "ในระบบ: " + c.name).slice(0, 300);
  const factsTxt = posFacts(c, false).slice(1).filter((f) => f[1]).map((f) => f[0] + ": " + f[1]).join("\n");
  const oldLog = cur ? ((cur.detail || "").split("\nสิ่งที่เปลี่ยน\n")[1] || "").split("\n").filter(Boolean) : [];
  const log = (b && cur ? oldLog : []).concat(lth.map((l) => "• " + l));
  const detail = (actKey === "remove" ? "โปรโมชั่นนี้ถูกเอาออกจากปฏิทินแล้ว ให้ลบปุ่มในระบบ\n" : "") + factsTxt +
    (log.length ? "\n\nสิ่งที่เปลี่ยน\n" + log.join("\n") : "") + "\n(สร้างอัตโนมัติจากปฏิทินการตลาด)";
  let taskId;
  if (b && cur) {
    taskId = cur.id;
    stmts.push(db.prepare("UPDATE tasks SET title = ?, detail = ?, due_at = ?, job_kind = 'sys', updated_at = ? WHERE id = ?").bind(title, detail, dueAt, now, cur.id));
  } else {
    if (!b) for (const t of mine.filter(isOpen)) {
      stmts.push(db.prepare("DELETE FROM task_assignees WHERE task_id = ?").bind(t.id), db.prepare("DELETE FROM task_updates WHERE task_id = ?").bind(t.id), db.prepare("DELETE FROM tasks WHERE id = ?").bind(t.id));
    }
    taskId = nid("t_");
    stmts.push(
      db.prepare("INSERT INTO tasks (id,title,detail,kpi_id,status,due_at,repeat,priority,created_by,created_at,updated_at,done_at,parent_id,campaign_id,task_type,task_kind,hours,support,due_original,job_kind) " +
        "VALUES (?,?,?,NULL,'todo',?,'',1,?,?,?,NULL,NULL,?,'other','ondemand',?,0,?,'sys')")
        .bind(taskId, title, detail, dueAt, byId || "system", now, now, b ? c.id : null, h, dueAt),
      db.prepare("INSERT INTO task_updates (id,task_id,staff_id,kind,note,status_to,created_at) VALUES (?,?,?,?,?,?,?)").bind(nid("u_"), taskId, byId || "system", "create", "", "todo", now),
      db.prepare("INSERT OR IGNORE INTO task_assignees (task_id, staff_id) VALUES (?,?)").bind(taskId, ACC_ID));
  }
  await db.batch(stmts);
  await tell(db, {
    by: byId, cid: b ? c.id : null, name: c.name, taskId,
    th: !b ? "ต้องลบ" + btnTh : !a ? "โปรโมชั่นใหม่ ต้องสร้าง" + btnTh : "โปรโมชั่นมีการเปลี่ยน " + (cur ? "อัปเดตงานที่เปิดอยู่ให้แล้ว" : "ต้องแก้" + btnTh),
    en: !b ? "Remove a " + btnEn : !a ? "New promotion: create the " + btnEn : "Promotion changed: " + (cur ? "your open task is updated" : "update the " + btnEn),
    lth, len,
  });
  return { told: true, taskId };
}

/* ---------- routes: /cal/* (เรียกจาก handleTaskApi หลังล็อกอิน) ---------- */
export async function handleCalApi(db, me, can, path, method, url, body) {
  const json = (d, s) => new Response(JSON.stringify(d), { status: s || 200, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });
  const staffIds = new Set((((await db.prepare("SELECT id FROM staff WHERE active = 1").all()).results) || []).map((r) => r.id));

  if (path === "/cal/team" && method === "GET") return json(await loadTeam(db));
  if (path === "/cal/team" && method === "PUT") {
    if (!can.taskAdmin) return json({ error: "เฉพาะหัวหน้าหรือคนดูแลงาน" }, 403);
    const t = cleanTeam(body || {}, staffIds);
    await db.prepare("INSERT OR REPLACE INTO task_settings (key,value) VALUES ('cal_team', ?)").bind(JSON.stringify(t)).run();
    return json(t);
  }

  if (path === "/cal/work" && method === "GET") {
    const from = /^\d{4}-\d{2}-\d{2}$/.test(url.searchParams.get("from") || "") ? url.searchParams.get("from") : isoAdd(thToday(), -45);
    const to = /^\d{4}-\d{2}-\d{2}$/.test(url.searchParams.get("to") || "") ? url.searchParams.get("to") : isoAdd(thToday(), 120);
    const lo = new Date(from + "T00:00:00+07:00").toISOString(), hi = new Date(isoAdd(to, 1) + "T00:00:00+07:00").toISOString();
    const rows = ((await db.prepare(
      "SELECT t.*, (SELECT GROUP_CONCAT(staff_id) FROM task_assignees a WHERE a.task_id = t.id) AS assignee_ids FROM tasks t " +
      "WHERE t.parent_id IS NULL AND (t.repeat IS NULL OR t.repeat = '') AND ((t.due_at >= ? AND t.due_at < ?) OR t.campaign_id IS NOT NULL) ORDER BY t.due_at LIMIT 3000"
    ).bind(lo, hi).all()).results) || [];
    const team = await loadTeam(db);
    const nameOf = await namer(db, team);
    const notes = ((await db.prepare("SELECT * FROM cal_notes ORDER BY at DESC LIMIT 60").all()).results) || [];
    return json({
      tasks: rows.map((r) => calTask(r, nameOf)), team,
      notes: notes.map((n) => ({ id: n.id, at: Date.parse(n.at), name: n.name, th: n.text_th, en: n.text_en, lth: arr(n.lines_th), len: arr(n.lines_en), taskId: n.task_id, read: !!n.read, by: n.by_id, byName: nameOf(n.by_id) })),
      me: me.id,
    });
  }

  /* ฝ่ายบัญชี/หัวหน้ากด "อ่านแล้ว" */
  if (path === "/cal/notes/read" && method === "PUT") {
    await db.prepare("UPDATE cal_notes SET read = 1 WHERE read = 0").run();
    return json({ ok: true });
  }

  /* มอบงานจากการ์ดรายการ — who = ชื่อในทีม หรือ id */
  if (path === "/cal/jobs" && method === "POST") {
    const team = await loadTeam(db);
    const byName = {}; (team.people || []).forEach((p) => { byName[p.name] = p.id; });
    const camp = body.campaignId ? await db.prepare("SELECT id FROM campaigns WHERE id = ?").bind(String(body.campaignId)).first() : null;
    const list = (Array.isArray(body.tasks) ? body.tasks : []).slice(0, 30);
    if (!list.length) return json({ error: "ไม่มีงานให้บันทึก" }, 400);
    const now = nowIso(), stmts = [], ids = [];
    for (const j of list) {
      const title = String(j.title || "").trim().slice(0, 300);
      if (!title) return json({ error: "ต้องมีชื่องาน" }, 400);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(String(j.date || ""))) return json({ error: "วันที่ไม่ถูกต้อง: " + title }, 400);
      const sid = staffIds.has(j.whoId) ? j.whoId : byName[j.who] && staffIds.has(byName[j.who]) ? byName[j.who] : null;
      const kind = /^[a-z0-9_-]{1,20}$/.test(String(j.kind || "")) ? String(j.kind) : "other";
      const content = j.content === "art" || j.content === "video" ? j.content : null;
      const type = kind === "sign" ? "signage" : content ? "content" : kind === "other" || kind === "sys" ? "other" : "campaign";
      const hrs = Math.max(0, Math.min(24, Math.round((Number(j.hours) || 0) * 4) / 4));
      const dueAt = new Date(j.date + "T18:00:00+07:00").toISOString();
      const id = nid("t_"); ids.push(id);
      stmts.push(
        db.prepare("INSERT INTO tasks (id,title,detail,kpi_id,status,due_at,repeat,priority,created_by,created_at,updated_at,done_at,parent_id,campaign_id,task_type,task_kind,hours,support,due_original,job_kind,content,branch) " +
          "VALUES (?,?,?,NULL,'todo',?,'',0,?,?,?,NULL,NULL,?,?,'ondemand',?,0,?,?,?,?)")
          .bind(id, title, String(j.detail || "").trim().slice(0, 4000), dueAt, me.id, now, now, camp ? camp.id : null, type, hrs || null, dueAt, kind, content, j.branch ? String(j.branch).slice(0, 80) : null),
        db.prepare("INSERT INTO task_updates (id,task_id,staff_id,kind,note,status_to,created_at) VALUES (?,?,?,?,?,?,?)").bind(nid("u_"), id, me.id, "create", "", "todo", now));
      if (sid) stmts.push(db.prepare("INSERT OR IGNORE INTO task_assignees (task_id, staff_id) VALUES (?,?)").bind(id, sid));
    }
    await db.batch(stmts);
    return json({ ok: true, ids });
  }

  /* ย้ายคน/วัน/ชั่วโมงของงาน */
  const m = path.match(/^\/cal\/tasks\/([A-Za-z0-9_-]{1,40})$/);
  if (m && method === "PUT") {
    const t = await db.prepare("SELECT id, created_by, due_at, due_original, postpones, status FROM tasks WHERE id = ?").bind(m[1]).first();
    if (!t) return json({ error: "ไม่พบงานนี้" }, 404);
    if (!(can.canReschedule || t.created_by === me.id)) return json({ error: "ย้ายงานได้เฉพาะหัวหน้า คนดูแลงาน หรือคนสั่งงาน" }, 403);
    const team = await loadTeam(db);
    const byName = {}; (team.people || []).forEach((p) => { byName[p.name] = p.id; });
    const now = nowIso(), stmts = [];
    if (body.date !== undefined) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(String(body.date))) return json({ error: "วันที่ไม่ถูกต้อง" }, 400);
      const dueAt = new Date(body.date + "T18:00:00+07:00").toISOString();
      if (dueAt !== t.due_at) stmts.push(db.prepare("UPDATE tasks SET due_at = ?, due_original = COALESCE(due_original, due_at), postpones = postpones + ?, updated_at = ? WHERE id = ?")
        .bind(dueAt, t.due_at && dueAt > t.due_at ? 1 : 0, now, t.id));
    }
    if (body.hours !== undefined) {
      const hrs = Math.max(0, Math.min(24, Math.round((Number(body.hours) || 0) * 4) / 4));
      stmts.push(db.prepare("UPDATE tasks SET hours = ?, updated_at = ? WHERE id = ?").bind(hrs || null, now, t.id));
    }
    if (body.who !== undefined || body.whoId !== undefined) {
      const sid = staffIds.has(body.whoId) ? body.whoId : byName[body.who];
      if (!sid || !staffIds.has(sid)) return json({ error: "ไม่พบชื่อนี้ในทีม" }, 400);
      stmts.push(db.prepare("DELETE FROM task_assignees WHERE task_id = ?").bind(t.id), db.prepare("INSERT INTO task_assignees (task_id, staff_id) VALUES (?,?)").bind(t.id, sid),
        db.prepare("UPDATE tasks SET updated_at = ? WHERE id = ?").bind(now, t.id));
    }
    if (stmts.length) {
      stmts.push(db.prepare("INSERT INTO task_updates (id,task_id,staff_id,kind,note,status_to,created_at) VALUES (?,?,?,?,?,?,?)")
        .bind(nid("u_"), t.id, me.id, "note", "ย้ายคน/วัน/ชั่วโมงจากปฏิทินการตลาด", null, now));
      await db.batch(stmts);
    }
    return json({ ok: true });
  }
  return json({ error: "ไม่พบ endpoint นี้" }, 404);
}
