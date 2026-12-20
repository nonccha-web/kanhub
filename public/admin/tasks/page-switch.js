/* สลับ "หน้าใหม่ | หน้าเดิม" ของตารางโพสต์และงานทั้งหมด (ธ.ค. 69)
   หน้าใหม่เป็นค่าตั้งต้น · หน้าเดิมยังอยู่ครบ กดกลับได้ตลอด · จำในเครื่องรายหน้า */
(function () {
  var KEY = { posts: "kan-posts-page", all: "kan-all-page" };
  var has = function (r) { return r === "posts" ? !!window.PD_NEW : r === "all" ? !!window.AT_NEW : false; };
  var en = function () { try { return localStorage.getItem("kan-wl-lang") === "en"; } catch (e) { return false; } };
  function mode(r) { try { return localStorage.getItem(KEY[r]) === "old" ? "old" : "new"; } catch (e) { return "new"; } }
  function say(t) {
    var x = document.createElement("div"); x.className = "pd-toast"; x.setAttribute("role", "status"); x.textContent = t;
    document.body.appendChild(x); setTimeout(function () { x.remove(); }, 2200);
  }
  var cur = "";
  function sync(route) {
    cur = route;
    var view = document.getElementById("view"), el = document.getElementById("pageSw");
    var on = !!(KEY[route] && has(route));
    document.body.classList.toggle("pd-new", route === "posts" && on && mode("posts") === "new");
    if (!on) { if (el) el.hidden = true; return; }
    if (!el) { el = document.createElement("div"); el.id = "pageSw"; el.className = "page-sw"; view.parentNode.insertBefore(el, view); }
    var m = mode(route), E = en();
    el.hidden = false;
    el.innerHTML = '<div role="group" aria-label="' + (E ? "Page layout" : "รูปแบบหน้า") + '"><button type="button" data-psw="new" aria-pressed="' + (m === "new") + '">' + (E ? "New page" : "หน้าใหม่") +
      '</button><button type="button" data-psw="old" aria-pressed="' + (m === "old") + '">' + (E ? "Old page" : "หน้าเดิม") + "</button></div>";
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-psw]"); if (!b || !KEY[cur]) return;
    try { localStorage.setItem(KEY[cur], b.dataset.psw); } catch (x) {}
    window.dispatchEvent(new HashChangeEvent("hashchange"));
  });
  window.KAN_PAGESW = { sync: sync, mode: mode, has: has };
  /* หน้าใหม่ของตารางโพสต์เรียกใช้สองตัวนี้ */
  window.KAN_PD = { mode: function () { return mode("posts"); }, say: say };
})();
