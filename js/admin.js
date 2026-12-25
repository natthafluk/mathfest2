/* MathFest – หลังบ้านครู
   ใช้ข้อมูลจาก window.MF (data.js) หน้าจอแต่ละหน้าเป็นฟังก์ชัน v... ที่คืน HTML
   การกดปุ่มใช้ event delegation ผ่าน data-act / data-chg / data-inp / data-form */
(function () {
  "use strict";
  const SKEY = "mf2:admin-user";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const S = () => MF.state;

  /* ---------- สถานะหน้าจอ (ไม่เก็บถาวร) ---------- */
  const ui = { regEvent: "", regLevel: "", regStatus: "", regQ: "", regLimit: 100, regView: "event", regOpen: new Map(), svTab: "q", svDraft: null, rosterEvent: "", rosterMode: "list", resEvent: "" };

  /* ---------- ผู้ใช้ ---------- */
  /* โหมดของจริง: ครูคือบัญชีที่ล็อกอินเว็บกลุ่มสาระอยู่  โหมดตัวอย่าง: เลือกชื่อแล้วใส่ PIN */
  const me = () => S() && S().teachers.find((t) => t.id === (MF.live ? S().me : sessionStorage.getItem(SKEY)));
  const isAdmin = () => !!me() && me().role === "admin";
  const visibleEvents = () => (isAdmin() ? S().events : S().events.filter((e) => (e.teachers || []).includes(me().id)));

  /* ---------- ตัวช่วย ---------- */
  const byCode = (a, b) => a.code.localeCompare(b.code);
  const names = (r) => r.members.map((m) => esc(MF.fullName(m))).join("<br>");
  const namesPlain = (r) => r.members.map((m) => MF.fullName(m)).join(" และ ");
  const evTime = (e) => `${e.start}–${e.end}`;
  const evDate = (e) => MF.thaiDate(e.date + "T00:00:00+07:00", { long: true, year: true, weekday: true });
  const dtShort = (iso) => new Date(iso).toLocaleString("th-TH", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
  const gradeStr = (m) => `ม.${m.grade}/${m.room}`;
  const fmtNum = (n) => (Number.isInteger(n) ? String(n) : String(+n.toFixed(2)));
  const phaseLabel = (id) => (MF.PHASES.find((p) => p.id === id) || {}).label || id;
  const chip = (ev) => `<span class="chip c-${MF.fam(ev).color}">${MF.glyph(ev.family, 18)}<span>${esc(MF.eventTitle(ev))}</span></span>`;
  const eventOptions = (sel, allLabel) =>
    (allLabel ? `<option value="">${allLabel}</option>` : "") +
    visibleEvents().map((e) => `<option value="${e.id}"${e.id === sel ? " selected" : ""}>${esc(MF.eventTitle(e))} (${MF.regsFor(e.id).length})</option>`).join("");

  const ICONS = {
    overview: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    events: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    regs: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-4 3-6 6.5-6s6.5 2 6.5 6"/><path d="M16 4.8a3.2 3.2 0 0 1 0 6.4M18 14.5c2 .7 3.5 2.6 3.5 5.5"/>',
    rosters: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1M8.5 10h7M8.5 14h7M8.5 18h4"/>',
    results: '<path d="M7 4h10v5a5 5 0 0 1-10 0zM7 6H4v2a3 3 0 0 0 3 3M17 6h3v2a3 3 0 0 1-3 3M12 14v4M8 21h8"/>',
    announce: '<path d="M4 10v4h3l8 4V6L7 10zM18 9a4 4 0 0 1 0 6"/>',
    survey: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
    settings: '<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>',
    more: '<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>',
    out: '<path d="M10 4H5v16h5M15 8l4 4-4 4M19 12H9"/>',
  };
  const ic = (k) => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${ICONS[k]}</svg>`;

  /* ---------- toast / modal ---------- */
  let toastT;
  function toast(msg) {
    const t = $("#toast");
    t.textContent = msg; t.classList.add("show");
    clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("show"), 2400);
  }
  function openModal(html, cls = "") {
    closeModal();
    const d = document.createElement("dialog");
    d.className = "modal " + cls; d.innerHTML = html;
    document.body.appendChild(d);
    d.addEventListener("close", () => d.remove());
    d.showModal();
    return d;
  }
  function closeModal() { $$("dialog.modal").forEach((d) => { try { d.close(); } catch (e) {} d.remove(); }); }
  function ask(title, msg, okLabel = "ตกลง", danger = false) {
    return new Promise((res) => {
      const d = openModal(`<h2>${esc(title)}</h2><p>${esc(msg)}</p>
        <div class="actions"><button type="button" class="btn sm ghost" data-m="no">ยกเลิก</button>
        <button type="button" class="btn sm ${danger ? "danger" : "primary"}" data-m="ok">${esc(okLabel)}</button></div>`);
      d.addEventListener("click", (e) => { const b = e.target.closest("[data-m]"); if (b) { d.dataset.res = b.dataset.m; d.close(); } });
      d.addEventListener("close", () => res(d.dataset.res === "ok"));
    });
  }

  /* ---------- บันทึกข้อมูล ---------- */
  let muted = false, pendingRender = false;
  /* คืน Promise<true> เมื่อบันทึกถึงฐานข้อมูลแล้ว ใส่ข้อความถ้าต้องการบอกว่าสำเร็จ (บอกหลังบันทึกจริงเท่านั้น) */
  function commit(okMsg) {
    muted = true;
    let p; try { p = MF.save(); } finally { muted = false; }
    if (okMsg) p.then((ok) => { if (ok) toast(okMsg); });
    return p;
  }
  /* แถบเตือนเมื่อยังมีงานที่ส่งไม่ถึงฐานข้อมูล */
  function drawSaveBar() {
    let b = $("#saveBar"); const s = MF.saving;
    if (s === "ok") { if (b) { b.remove(); savedAt = clock(); toast("บันทึกงานที่ค้างครบแล้ว"); } updateSaveNote(); return; }
    if (!b) { b = document.createElement("div"); b.id = "saveBar"; b.setAttribute("role", "alert"); document.body.prepend(b); }
    b.innerHTML = s === "login"
      ? `<span><b>ยังไม่ได้บันทึก</b> หมดเวลาเข้าสู่ระบบ เข้าสู่ระบบใหม่ในแท็บอื่น แล้วกลับมาที่หน้านี้</span><a class="btn sm" href="${DEPT_SITE}" target="_blank" rel="noopener">เข้าสู่ระบบ</a>`
      : `<span><b>ยังไม่ได้บันทึก</b> อินเทอร์เน็ตหลุด อย่าเพิ่งปิดหน้านี้ ระบบจะบันทึกให้เองเมื่อเน็ตกลับมา</span><button type="button" class="btn sm" data-act="retrySave">ลองเลย</button>`;
    updateSaveNote();
  }

  /* ---------- CSV ---------- */
  function csvText(rows) {
    const cell = (c) => {
      if (typeof c === "string" && /^[=+\-@]/.test(c)) c = "'" + c;
      c = String(c == null ? "" : c);
      return /[",\r\n]/.test(c) ? '"' + c.replace(/"/g, '""') + '"' : c;
    };
    return "﻿" + rows.map((r) => r.map(cell).join(",")).join("\r\n");
  }
  function download(name, text) {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([text], { type: "text/csv;charset=utf-8" }));
    a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1500);
  }

  /* =====================================================================
     เข้าสู่ระบบ
     ===================================================================== */
  const DEPT_SITE = "/";
  function renderGate() {
    const a = MF.auth;
    const msg = a === "anon" ? ["เข้าสู่ระบบก่อน", "หลังบ้าน MathFest ใช้บัญชีเดียวกับเว็บกลุ่มสาระ เข้าสู่ระบบที่เว็บกลุ่มสาระแล้วกดเมนู MathFest อีกครั้ง", "ไปหน้าเข้าสู่ระบบ"]
      : a === "unknown" ? ["บัญชีนี้ยังไม่มีชื่อในรายชื่อครู", "ให้หัวหน้ากลุ่มสาระเพิ่มอีเมลนี้ในข้อมูลกลางของเว็บกลุ่มสาระก่อน", "กลับเว็บกลุ่มสาระ"]
      : a === "loading" ? ["กำลังโหลด…", "", ""]
      : ["โหลดข้อมูลไม่สำเร็จ", "ตรวจอินเทอร์เน็ตแล้วลองใหม่อีกครั้ง", ""];
    $("#app").innerHTML = `<div class="login"><div class="login-card">
      <div><h1>${esc(msg[0])}</h1>${msg[1] ? `<p class="muted">${esc(msg[1])}</p>` : ""}</div>
      ${a === "error" ? `<button class="btn primary" type="button" data-act="retry">ลองใหม่</button>` : msg[2] ? `<a class="btn primary" href="${DEPT_SITE}">${esc(msg[2])}</a>` : ""}
    </div></div>`;
  }
  function renderLogin(err = "", sel = "") {
    $("#app").innerHTML = `<div class="login"><form class="login-card" data-form="login" autocomplete="off">
      <div><h1>หลังบ้านครู</h1><p class="muted">${esc(MF.title())}</p></div>
      <label class="field"><span>เลือกชื่อครู</span>
        <select class="select" name="t">${S().teachers.map((t) => `<option value="${esc(t.id)}"${t.id === sel ? " selected" : ""}>${esc(t.name)}${t.role === "admin" ? " (ผู้ดูแลระบบ)" : ""}</option>`).join("")}</select></label>
      <label class="field"><span>รหัส PIN 4 หลัก</span>
        <input class="input" name="pin" type="password" inputmode="numeric" maxlength="4" pattern="\\d{4}" required autocomplete="off"></label>
      <p class="err" role="alert">${esc(err)}</p>
      <button class="btn primary" type="submit">เข้าสู่ระบบ</button>
      <p class="hint">เวอร์ชันทดลอง รหัส PIN ใช้เพื่อแยกสิทธิ์เท่านั้น ไม่ใช่ระบบความปลอดภัยจริง</p>
    </form></div>`;
  }

  /* =====================================================================
     โครงหน้า
     ===================================================================== */
  const ROUTES = [
    { id: "overview", label: "ภาพรวม", render: vOverview, after: afterOverview },
    { id: "events", label: "รายการแข่ง", render: vEvents },
    { id: "regs", label: "ผู้สมัคร", render: vRegs, after: drawRegList },
    { id: "rosters", label: "ใบรายชื่อ", render: vRosters },
    { id: "results", label: "กรอกผล", render: vResults, after: afterResults },
    { id: "announce", label: "ประกาศ", render: vAnnounce, admin: true },
    { id: "survey", label: "แบบประเมิน", render: vSurvey },
    { id: "settings", label: "ตั้งค่า", render: vSettings, admin: true },
  ];
  const TABS = ["overview", "regs", "results", "rosters"];
  const allowed = () => ROUTES.filter((r) => !r.admin || isAdmin());
  function route() {
    const id = (location.hash.replace(/^#\/?/, "") || "overview").split(/[/?]/)[0];
    return allowed().find((r) => r.id === id) || ROUTES[0];
  }

  function renderChrome(cur) {
    const t = me(), nav = allowed();
    const link = (r) => `<a href="#/${r.id}"${r.id === cur.id ? ' aria-current="page"' : ""}>${ic(r.id)}<span>${r.label}</span></a>`;
    const moreActive = !TABS.includes(cur.id);
    $("#app").innerHTML = `<div class="shell">
      <aside class="side">
        <div class="brand"><b>${esc(MF.title())}</b><span>หลังบ้านครู</span></div>
        <nav class="nav" aria-label="เมนูหลัก">${nav.map(link).join("")}</nav>
        <div class="who"><div><b>${esc(t.name)}</b><small>${t.role === "admin" ? "ผู้ดูแลระบบ" : "ครูผู้ดูแลรายการ"}</small></div>
          ${MF.live ? `<a class="btn sm ghost" href="${DEPT_SITE}">${ic("out")}กลับเว็บกลุ่มสาระ</a>` : `<button class="btn sm ghost" data-act="logout">${ic("out")}ออกจากระบบ</button>`}</div>
      </aside>
      <header class="topbar"><b>${esc(MF.title())}</b><small>${esc(t.name)}</small></header>
      <main class="view" id="view" tabindex="-1"></main>
      <nav class="tabbar" aria-label="เมนูมือถือ">
        ${TABS.map((id) => { const r = ROUTES.find((x) => x.id === id); return `<a href="#/${id}"${id === cur.id ? ' aria-current="page"' : ""}>${ic(id)}<span>${r.label}</span></a>`; }).join("")}
        <button type="button" data-act="more"${moreActive ? ' aria-current="page"' : ""}>${ic("more")}<span>เพิ่มเติม</span></button>
      </nav></div>`;
  }

  function render() {
    if (MF.live && MF.auth !== "ok") { renderGate(); return; }
    if (!me()) { renderLogin(); return; }
    const r = route();
    renderChrome(r);
    $("#view").innerHTML = r.render();
    if (r.after) r.after();
    pendingRender = false;
  }

  /* =====================================================================
     1. ภาพรวม
     ===================================================================== */
  function clashesOf(ev) {
    return S().events.filter((o) => o.id !== ev.id && o.room.trim() === ev.room.trim() && MF.overlaps(o, ev));
  }
  /* วันที่ของแต่ละช่วงงาน ใช้แสดงใต้ขั้นในแถบสถานะ */
  function phaseDateText(id) {
    const st = S().settings, d = (x) => String(x || "").slice(0, 10);
    if (id === "soon") return "";
    if (id === "open") return MF.dateRange(d(st.regOpen), d(st.regClose));
    if (id === "closed") return MF.thaiDate(d(st.regClose));
    if (id === "listed") return MF.thaiDate(d(st.listDate));
    if (id === "live") return MF.dateRange(MF.compStart(), MF.compEnd());
    if (id === "results") return MF.thaiDate(d(st.resultDate));
    return MF.dateRange(d(st.surveyOpen || st.resultDate), d(st.surveyClose || st.surveyOpen || st.resultDate));
  }
  function vOverview() {
    const st = S().settings, evs = visibleEvents(), cur = MF.phaseIndex(), admin = isAdmin(), auto = st.phaseMode === "auto";
    const regs = evs.flatMap((e) => MF.regsFor(e.id));
    const sids = new Set(regs.flatMap((r) => r.members.map((m) => m.sid)));
    const steps = MF.PHASES.map((p, i) => {
      const cls = i < cur ? "done" : i === cur ? "cur" : "";
      const dt = phaseDateText(p.id);
      const inner = `<span class="n">${i + 1}</span><b>${esc(p.label)}</b><small>${dt || "&nbsp;"}</small>`;
      return `<li>${admin && !auto && i !== cur
        ? `<button type="button" class="step ${cls}" data-act="phase" data-id="${p.id}">${inner}</button>`
        : `<div class="step ${cls}"${i === cur ? ' aria-current="step"' : ""}>${inner}</div>`}</li>`;
    }).join("");
    const todoItems = todos();
    return `<div class="page-h"><h1>ภาพรวม</h1><p>${admin ? "ดูทุกรายการ" : "เฉพาะรายการที่คุณดูแล"} สถานะงานตอนนี้คือ “${esc(phaseLabel(MF.phase()))}”</p></div>
    <div class="stack-y">
      <section class="card"><h2>สถานะงาน</h2>
        ${admin ? `<label class="sw-row" style="margin-bottom:10px"><span class="switch"><input type="checkbox" data-chg="phaseMode" ${auto ? "checked" : ""}><i></i></span><span>เปลี่ยนช่วงงานอัตโนมัติตามวันที่</span></label>` : ""}
        <ol class="steps">${steps}</ol>
        <p class="muted small" style="margin-top:10px">${!admin ? "ผู้ดูแลระบบเป็นคนเปลี่ยนสถานะงาน" : auto ? "ตอนนี้ช่วงงานเปลี่ยนตามวันที่ที่ตั้งไว้ในหน้าตั้งค่า ปิดสวิตช์ด้านบนถ้าต้องการกดเปลี่ยนเอง" : "กดขั้นที่ต้องการเพื่อเปลี่ยนสถานะ หน้านักเรียนจะเปลี่ยนตามทันที"}</p></section>
      <div class="stats">
        <div class="stat"><b class="num">${regs.length}</b><span>ใบสมัคร</span></div>
        <div class="stat"><b class="num">${sids.size}</b><span>นักเรียน</span></div>
        <div class="stat"><b class="num">${evs.length}</b><span>รายการแข่ง (รุ่น)</span></div>
        <div class="stat"><b class="num">${(S().surveys || []).length}</b><span>แบบประเมินที่ตอบแล้ว</span></div>
      </div>
      ${studentLinkCard()}
      <div class="two">
        <section class="card"><h2>รายการที่ต้องทำ</h2>
          ${todoItems.length ? `<ul class="todo">${todoItems.map((t) => `<li><span class="dot ${t.lvl}"></span><span class="tx">${t.text}</span>${t.act ? `<button type="button" class="btn sm" data-act="${t.act}" data-ev="${esc(t.ev)}">${esc(t.go)}</button>` : `<a class="btn sm" href="${t.href}">${esc(t.go)}</a>`}</li>`).join("")}</ul>`
            : '<p class="muted">ตอนนี้ไม่มีอะไรค้าง</p>'}</section>
        <section class="card"><h2>ช่วงแข่งขัน</h2>
          <p>${MF.dateRange(MF.compStart(), MF.compEnd(), { long: true })}</p>
          <p class="muted small">ปิดรับสมัคร ${MF.thaiDate(String(st.regClose).slice(0, 10), { long: true, year: true })}</p></section>
      </div>
      <section><h2 class="sec-h">แต่ละรายการแข่ง</h2>
        <div class="evcards">${evs.map(evCard).join("") || '<div class="empty">คุณยังไม่ได้รับมอบหมายรายการแข่ง</div>'}</div></section>
    </div>`;
  }
  /* บนมือถือแถบสถานะเลื่อนข้างได้ เลื่อนให้เห็นช่วงปัจจุบัน */
  function afterOverview() {
    const ol = $(".steps"), cur = ol && $(".step.cur", ol);
    if (cur) ol.scrollLeft = cur.parentElement.offsetLeft - ol.offsetLeft - (ol.clientWidth - cur.offsetWidth) / 2;
  }
  /* ---------- ลิงก์หน้าสมัครของนักเรียน ---------- */
  const studentUrl = () => new URL("./", location.href).href;
  function qrOf(url) { const q = qrcode(0, "M"); q.addData(url); q.make(); return q; }
  function studentLinkCard() {
    const url = studentUrl();
    let svg = "";
    try { svg = qrOf(url).createSvgTag({ cellSize: 4, margin: 2, scalable: true }); } catch (e) { /* ไม่มีตัวสร้าง QR */ }
    return `<section class="card stu-link"><div class="stu-tx"><h2>หน้าสมัครของนักเรียน</h2>
        <p class="muted small">ส่งลิงก์นี้ในกลุ่มไลน์ หรือพิมพ์ QR ติดบอร์ด นักเรียนเปิดได้โดยไม่ต้องล็อกอิน</p>
        <p class="stu-url">${esc(url)}</p>
        <div class="stu-btns"><a class="btn sm" href="${esc(url)}" target="_blank" rel="noopener">เปิดหน้านักเรียน</a>
          <button type="button" class="btn sm ghost" data-act="copyStuLink">คัดลอกลิงก์</button>
          ${svg ? '<button type="button" class="btn sm ghost" data-act="saveQr">บันทึกรูป QR</button>' : ""}</div></div>
      ${svg ? `<div class="stu-qr" aria-label="QR ไปหน้าสมัครของนักเรียน" role="img">${svg}</div>` : ""}</section>`;
  }
  async function copyStuLink() {
    const url = studentUrl();
    try { await navigator.clipboard.writeText(url); toast("คัดลอกลิงก์แล้ว"); }
    catch (e) { window.prompt("คัดลอกลิงก์นี้", url); }
  }
  /* รูป QR พร้อมหัวข้อและลิงก์ สำหรับพิมพ์ติดบอร์ดหรือส่งในไลน์ */
  function saveQr() {
    const url = studentUrl(), q = qrOf(url), n = q.getModuleCount();
    const cell = 20, quiet = 4 * cell, W = n * cell + quiet * 2, top = 150, H = top + W + 90;
    const cv = document.createElement("canvas"); cv.width = W; cv.height = H;
    const g = cv.getContext("2d");
    g.fillStyle = "#fff"; g.fillRect(0, 0, W, H);
    g.fillStyle = "#111"; g.textAlign = "center";
    g.font = "bold 56px Sarabun, sans-serif"; g.fillText("สมัครแข่ง " + MF.title(), W / 2, 90);
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) g.fillRect(quiet + c * cell, top + quiet + r * cell, cell, cell);
    g.font = "28px Sarabun, sans-serif"; g.fillText(url, W / 2, top + W + 40);
    const a = document.createElement("a");
    a.href = cv.toDataURL("image/png"); a.download = "MathFest-" + MF.showYear() + "-QR.png";
    document.body.appendChild(a); a.click(); a.remove();
    toast("บันทึกรูป QR แล้ว");
  }
  function evCard(ev) {
    const rs = MF.regsFor(ev.id);
    return `<article class="evcard c-${MF.fam(ev).color}">
      <div>${chip(ev)}</div>
      <div class="cnt"><span><b class="num">${rs.length}</b> ${ev.teamSize > 1 ? "ทีม" : "คน"}</span>${!ev.open ? '<span class="tag warn">ปิดรับ</span>' : ""}</div>
      <div class="meta"><span>${MF.thaiDate(ev.date, { year: false })} เวลา ${evTime(ev)}</span><span>${esc(ev.room)}</span><span>${esc(MF.teacherNames(ev))}</span></div></article>`;
  }
  const today = () => new Date(Date.now() + 7 * 36e5).toISOString().slice(0, 10);
  /* งานค้างของวันนี้และวันที่ผ่านมาแล้วเท่านั้น วันแข่งที่ยังไม่ถึงไม่ต้องขึ้น */
  function todos() {
    const t = [], phase = MF.phaseIndex(), evs = visibleEvents().slice().sort((a, b) => MF.evStart(b) - MF.evStart(a)), now = today();
    const liveIdx = MF.phaseIndex("live"), st = S().settings;
    if (isAdmin()) {
      if (st.phaseMode !== "auto" && MF.autoPhase() !== st.phase)
        t.push({ lvl: "mid", text: `ตามกำหนดการ ตอนนี้ควรเป็นช่วง <b>${esc(phaseLabel(MF.autoPhase()))}</b> แต่สถานะงานยังเป็น “${esc(phaseLabel(st.phase))}”`, href: "#/settings", go: "ดูกำหนดการ" });
      const none = S().events.filter((e) => MF.teacherNames(e) === "ยังไม่กำหนด").length;
      if (none) t.push({ lvl: "hi", text: `<b>${none} รุ่น</b> ยังไม่มีครูผู้ดูแล ครูจะเช็คชื่อและกรอกคะแนนไม่ได้`, href: "#/events", go: "ใส่ชื่อครู" });
    }
    evs.forEach((ev) => {
      const res = S().results[ev.id], scored = res ? Object.keys(res.scores || {}).length : 0, n = MF.regsFor(ev.id).length;
      const nm = `<b>${esc(MF.eventTitle(ev))}</b>`, unit = ev.teamSize > 1 ? "ทีม" : "คน";
      if (phase >= liveIdx && n && ev.date <= now && !(res && res.published)) {
        const left = MF.regsFor(ev.id).filter((r) => r.status === "registered").length;
        if (left && !scored && ev.date === now) t.push({ lvl: "mid", text: `${nm} แข่งวันนี้ ยังไม่ได้เช็คชื่อ ${left} ${unit}`, act: "goRegs", ev: ev.id, go: "ไปเช็คชื่อ" });
        else t.push({ lvl: scored ? "mid" : "hi", text: scored ? `${nm} กรอกผลแล้ว ${scored} ${unit} ยังไม่ประกาศผล` : `${nm} ยังไม่ได้กรอกผล`, act: "goResults", ev: ev.id, go: "ไปกรอกผล" });
      }
      clashesOf(ev).filter((o) => o.id > ev.id).forEach((o) => t.push({ lvl: "hi", text: `${nm} ใช้สถานที่เดียวกับ ${esc(MF.eventTitle(o))} ในเวลาที่ทับกัน`, href: "#/events", go: "แก้ไข" }));
    });
    return t;
  }

  /* =====================================================================
     3. รายการแข่ง
     ===================================================================== */
  const COLOR_TH = { cobalt: "น้ำเงิน", sun: "เหลือง", tile: "ครีม", flamingo: "ชมพู", mint: "เขียว", ink: "กรมท่า", sky: "ฟ้า", tangerine: "ส้ม" };
  function warnsHtml(ev) {
    const w = clashesOf(ev).map((o) => `สถานที่ชน: ${esc(ev.room)} เวลา ${evTime(ev)} ทับกับ ${esc(MF.eventTitle(o))} (${evTime(o)})`);
    return w.map((x) => `<div class="warn">${x}</div>`).join("");
  }
  const famChip = (id) => { const f = MF.FAMILIES[id] || { name: id, color: "ink" }; return `<span class="chip c-${f.color}">${MF.glyph(id, 18)}<span>${esc(f.name)}</span></span>`; };
  const sizeLabel = (n) => (n > 1 ? `เดี่ยว/ทีม ${n} คน` : "เดี่ยว");
  function famGroups() {
    const m = new Map();
    visibleEvents().forEach((e) => { if (!m.has(e.family)) m.set(e.family, []); m.get(e.family).push(e); });
    const order = [...new Set(S().events.map((e) => e.family))];
    return [...m].sort((a, b) => order.indexOf(a[0]) - order.indexOf(b[0]));
  }
  function famCard(fid, evs, admin) {
    const size = evs[0].teamSize, anyOpen = evs.some((e) => e.open), unit = size > 1 ? "ทีม" : "คน";
    const rows = evs.map((ev) => `<tr><td class="lv-n" data-label="รุ่น"><b>${esc(ev.level)}</b>${ev.open ? "" : ' <span class="tag mini warn">ปิดรับ</span>'}</td>
      <td class="lv-d" data-label="วันที่">${MF.thaiDate(ev.date, { weekday: true })}</td><td class="lv-t" data-label="เวลา">${esc(evTime(ev))}</td>
      <td class="lv-p" data-label="สถานที่">${esc(ev.room)}</td><td class="lv-u" data-label="ครูผู้ดูแล">${esc(MF.teacherNames(ev))}</td>
      <td class="lv-c" data-label="${size > 1 ? "ทีมที่สมัคร" : "ผู้สมัคร"}"><span><b>${MF.regsFor(ev.id).length}</b> ${unit}</span></td></tr>`).join("");
    return `<article class="fcard" data-fam="${esc(fid)}">
      <div class="fcard-h">${famChip(fid)}<span class="tag">${sizeLabel(size)}</span><span class="tag ${anyOpen ? "ok" : "warn"}">${anyOpen ? "เปิดรับ" : "ปิดรับ"}</span><span class="sp"></span>
        ${admin ? `<button type="button" class="btn sm" data-act="evEdit" data-id="${esc(fid)}">แก้ไข</button>` : ""}</div>
      <div class="tblwrap stackwrap"><table class="tbl stack lv"><thead><tr><th>รุ่น</th><th>วันที่</th><th>เวลา</th><th>สถานที่</th><th>ครูผู้ดูแล</th><th>${size > 1 ? "ทีมที่สมัคร" : "ผู้สมัคร"}</th></tr></thead><tbody>${rows}</tbody></table></div>
      ${evs.map((ev) => warnsHtml(ev)).join("") ? `<div class="warns">${evs.map((ev) => warnsHtml(ev)).join("")}</div>` : ""}</article>`;
  }
  function vEvents() {
    const admin = isAdmin(), groups = famGroups();
    return `<div class="page-h"><h1>รายการแข่ง</h1><span class="sp"></span>${admin ? '<button type="button" class="btn sm primary" data-act="evAdd">เพิ่มรายการแข่ง</button>' : ""}
      <p>${admin ? "กด “แก้ไข” เพื่อเปลี่ยนวัน เวลา สถานที่ หรือครูผู้ดูแล ถ้าสถานที่เดียวกันมีเวลาทับกันจะมีแถบเตือน" : "ดูได้อย่างเดียว ถ้าต้องแก้ให้แจ้งครูหัวหน้างาน"}</p></div>
    <div class="stack-y">${groups.map(([fid, evs]) => famCard(fid, evs, admin)).join("") || '<div class="empty">คุณยังไม่ได้รับมอบหมายรายการแข่ง</div>'}</div>`;
  }

  /* ตัวเลือกครูผู้ดูแล: ชิปครูที่เลือก (กด × เอาออก) + ช่องเลือกเพิ่ม ใช้ได้กับครูหลายสิบคน */
  const tpickIds = (box) => (box.dataset.ids ? box.dataset.ids.split(",").filter(Boolean) : []);
  function tpickInner(ids) {
    const T = S().teachers, rest = T.filter((t) => !ids.includes(t.id));
    const chips = T.filter((t) => ids.includes(t.id)).map((t) => `<span class="tsel">${esc(t.name)}<button type="button" data-act="tdel" data-id="${esc(t.id)}" aria-label="เอา ${esc(t.name)} ออก">×</button></span>`).join("");
    return `<div class="tsels">${chips || '<small class="muted">ยังไม่กำหนด</small>'}</div>
      ${rest.length ? `<select class="select" data-chg="tadd" aria-label="เพิ่มครูผู้ดูแล"><option value="">เพิ่มครูผู้ดูแล…</option>${rest.map((t) => `<option value="${esc(t.id)}">${esc(t.name)}</option>`).join("")}</select>` : ""}`;
  }
  const tpickHtml = (key, ids) => `<div class="tpick" data-tp="${esc(key)}" data-ids="${esc((ids || []).join(","))}">${tpickInner(ids || [])}</div>`;
  function setPick(box, ids) {
    const set = new Set(ids);
    ids = S().teachers.map((t) => t.id).filter((id) => set.has(id));
    box.dataset.ids = ids.join(","); box.innerHTML = tpickInner(ids);
    const s = $("select", box); if (s) s.focus();
  }

  function famBasics(f, d) {
    return `<label class="field"><span>ชื่อรายการ</span><input class="input" name="fname" required maxlength="40" value="${esc(d.name)}"></label>
      <label class="field"><span>คำอธิบาย / กติกาย่อ</span><textarea class="textarea" name="blurb" rows="3">${esc(d.blurb)}</textarea></label>
      <div class="field"><span>สี</span><div class="swatches" role="radiogroup" aria-label="สี">${MF.COLORS.map((c) => `<label class="swatch c-${c}" title="${COLOR_TH[c] || c}"><input type="radio" name="color" value="${c}"${c === d.color ? " checked" : ""} aria-label="${COLOR_TH[c] || c}"><b>✓</b></label>`).join("")}</div></div>
      <div class="field"><span>รูปแบบการแข่ง</span><div class="optrow" role="radiogroup" aria-label="รูปแบบการแข่ง">
        ${[[1, "เดี่ยว"], [2, "ทีม 2 คน"]].map(([n, l]) => `<label class="opt"><input type="radio" name="teamSize" value="${n}"${n === d.teamSize ? " checked" : ""}><span>${l}</span></label>`).join("")}</div></div>`;
  }
  function openEvEdit(fid) {
    const fm = MF.FAMILIES[fid], evs = S().events.filter((e) => e.family === fid);
    if (!fm || !evs.length) return;
    const lv = evs.map((ev) => `<fieldset class="lvf"><legend>${esc(ev.level)}</legend>
      <label class="sw-row"><span class="switch"><input type="checkbox" name="open_${ev.id}"${ev.open ? " checked" : ""}><i></i></span><span>เปิดรับสมัคร</span></label>
      <div class="row3">
        <label class="field"><span>วันที่</span><input class="input" type="date" name="date_${ev.id}" value="${esc(ev.date)}" required></label>
        <label class="field"><span>เริ่ม</span><input class="input" type="time" name="start_${ev.id}" value="${esc(ev.start)}" required></label>
        <label class="field"><span>จบ</span><input class="input" type="time" name="end_${ev.id}" value="${esc(ev.end)}" required></label></div>
      <label class="field"><span>สถานที่</span><input class="input" name="room_${ev.id}" value="${esc(ev.room)}" required></label>
      <div class="field"><span>ครูผู้ดูแล</span>${tpickHtml(ev.id, ev.teachers)}</div></fieldset>`).join("");
    openModal(`<form data-form="evEdit" data-fam="${esc(fid)}"><h2>แก้ไข ${esc(fm.name)}</h2>
      <div class="mform">${famBasics(null, { name: fm.name, blurb: fm.blurb || "", color: fm.color, teamSize: evs[0].teamSize })}${lv}</div>
      <p class="form-err" role="alert"></p>
      <div class="actions"><button type="button" class="btn sm danger" data-act="famDel" data-id="${esc(fid)}" style="margin-right:auto">ลบรายการนี้</button>
        <button type="button" class="btn sm ghost" data-act="closeModal">ยกเลิก</button><button type="submit" class="btn sm primary">บันทึก</button></div></form>`, "wide");
  }
  function openEvAdd() {
    const d0 = MF.compStart() || new Date().toISOString().slice(0, 10);
    openModal(`<form data-form="evAdd"><h2>เพิ่มรายการแข่ง</h2>
      <div class="mform">${famBasics(null, { name: "", blurb: "", color: MF.COLORS[0], teamSize: 2 })}
        <label class="field"><span>ระดับชั้นที่เปิดรับ</span><select class="select" name="template">${Object.entries(MF.LEVEL_TEMPLATES).map(([k, t]) => `<option value="${k}">${esc(t.label)}</option>`).join("")}</select></label>
        <div class="row3">
          <label class="field"><span>วันที่</span><input class="input" type="date" name="date" value="${esc(d0)}" required></label>
          <label class="field"><span>เริ่ม</span><input class="input" type="time" name="start" value="16:00" required></label>
          <label class="field"><span>จบ</span><input class="input" type="time" name="end" value="17:30" required></label></div>
        <label class="field"><span>สถานที่</span><input class="input" name="room" required></label>
        <div class="field"><span>ครูผู้ดูแล</span>${tpickHtml("new", [])}</div></div>
      <p class="form-err" role="alert"></p>
      <div class="actions"><button type="button" class="btn sm ghost" data-act="closeModal">ยกเลิก</button><button type="submit" class="btn sm primary">เพิ่มรายการ</button></div></form>`, "wide");
  }
  function submitEvEdit(f) {
    if (!isAdmin()) return;
    const fid = f.dataset.fam, fm = MF.FAMILIES[fid], err = $(".form-err", f), E = (n) => f.elements[n];
    if (!fm) return;
    const evs = S().events.filter((e) => e.family === fid), name = E("fname").value.trim(), size = Number(E("teamSize").value);
    const bad = (m) => { err.textContent = m; toast(m); };
    if (!name) { bad("ใส่ชื่อรายการ"); return; }
    if (size === 1 && evs.some((e) => MF.regsFor(e.id).some((r) => r.members.length > 1))) { bad("เปลี่ยนเป็นเดี่ยวไม่ได้ เพราะมีทีมที่สมัครไว้ 2 คน"); return; }
    const vals = evs.map((ev) => ({ ev, open: E("open_" + ev.id).checked, date: E("date_" + ev.id).value, start: E("start_" + ev.id).value, end: E("end_" + ev.id).value,
      room: E("room_" + ev.id).value.trim(), teachers: tpickIds($(`[data-tp="${ev.id}"]`, f)) }));
    for (const v of vals) {
      if (!v.date || !v.start || !v.end) { bad(`${v.ev.level}: กรอกวันที่และเวลาให้ครบ`); return; }
      if (v.start >= v.end) { bad(`${v.ev.level}: เวลาเริ่มต้องก่อนเวลาจบ`); return; }
      if (!v.room) { bad(`${v.ev.level}: ใส่สถานที่`); return; }
    }
    fm.name = name; fm.blurb = E("blurb").value.trim(); fm.color = E("color").value;
    vals.forEach((v) => Object.assign(v.ev, { open: v.open, date: v.date, start: v.start, end: v.end, room: v.room, teachers: v.teachers, teamSize: size }));
    commit("บันทึกแล้ว"); closeModal(); render();
  }
  function submitEvAdd(f) {
    if (!isAdmin()) return;
    const err = $(".form-err", f), E = (n) => f.elements[n], bad = (m) => { err.textContent = m; toast(m); };
    const name = E("fname").value.trim(), date = E("date").value, start = E("start").value, end = E("end").value, room = E("room").value.trim();
    if (!name) { bad("ใส่ชื่อรายการ"); return; }
    if (!date || !start || !end) { bad("กรอกวันที่และเวลาให้ครบ"); return; }
    if (start >= end) { bad("เวลาเริ่มต้องก่อนเวลาจบ"); return; }
    if (!room) { bad("ใส่สถานที่"); return; }
    muted = true;
    try { MF.addFamily({ name, blurb: E("blurb").value.trim(), color: E("color").value, teamSize: Number(E("teamSize").value), template: E("template").value,
      date, start, end, room, teachers: tpickIds($('[data-tp="new"]', f)) }); } finally { muted = false; }
    closeModal(); render(); toast("เพิ่มรายการแล้ว");
  }
  async function famDel(id) {
    if (!isAdmin()) return;
    const fm = MF.FAMILIES[id]; if (!fm) return;
    const hasRegs = S().regs.some((r) => { const e = MF.eventById(r.eventId); return e && e.family === id; });
    if (hasRegs) { toast(MF.removeFamily(id)); return; }
    if (!(await ask("ลบรายการ", `ลบ “${fm.name}” ทุกรุ่น ลบแล้วเรียกคืนไม่ได้`, "ลบ", true))) return;
    muted = true; let e; try { e = MF.removeFamily(id); } finally { muted = false; }
    if (e) { toast(e); return; }
    render(); toast("ลบรายการแล้ว");
  }

  /* =====================================================================
     4. ผู้สมัคร
     ===================================================================== */
  function filteredRegs() {
    const ids = new Set(visibleEvents().map((e) => e.id));
    let rs = S().regs.filter((r) => ids.has(r.eventId));
    if (ui.regEvent) rs = rs.filter((r) => r.eventId === ui.regEvent);
    const L = ui.regLevel;
    if (L) rs = rs.filter((r) => r.members.some((m) => (L === "ต้น" ? m.grade <= 3 : L === "ปลาย" ? m.grade >= 4 : m.grade === Number(L))));
    if (ui.regStatus) rs = rs.filter((r) => r.status === ui.regStatus);
    const q = ui.regQ.trim().toLowerCase();
    if (q) rs = rs.filter((r) => [r.code, r.teamName, ...r.members.flatMap((m) => [m.sid, MF.fullName(m)])].join(" ").toLowerCase().includes(q));
    return rs.sort(byCode);
  }
  function vRegs() {
    return `<div class="page-h"><h1>ผู้สมัคร</h1><p>${isAdmin() ? "เช็คชื่อวันแข่ง เพิ่ม แก้ หรือลบใบสมัคร และส่งออกเป็นไฟล์ CSV" : "เช็คชื่อวันแข่ง เพิ่มหรือแก้ใบสมัคร และส่งออกเป็นไฟล์ CSV"}</p></div>
    <div class="toolbar">
      <div class="field"><span>มุมมอง</span><span class="seg" role="group" aria-label="มุมมอง">
        <button type="button" class="${ui.regView === "event" ? "on" : ""}" aria-pressed="${ui.regView === "event"}" data-act="rview" data-v="event">ตามรายการ</button>
        <button type="button" class="${ui.regView === "student" ? "on" : ""}" aria-pressed="${ui.regView === "student"}" data-act="rview" data-v="student">ตามนักเรียน</button></span></div>
      <label class="field"><span>รายการ</span><select class="select" data-chg="filter" data-key="regEvent">${eventOptions(ui.regEvent, "ทุกรายการ")}</select></label>
      <label class="field"><span>ระดับชั้น</span><select class="select" data-chg="filter" data-key="regLevel">
        ${[["", "ทุกระดับ"], ["ต้น", "ม.ต้น"], ["ปลาย", "ม.ปลาย"], ...[1, 2, 3, 4, 5, 6].map((g) => [String(g), "ม." + g])].map(([v, l]) => `<option value="${v}"${ui.regLevel === v ? " selected" : ""}>${l}</option>`).join("")}</select></label>
      <label class="field"><span>สถานะ</span><select class="select" data-chg="filter" data-key="regStatus">
        ${[["", "ทุกสถานะ"], ["registered", "รอเช็คชื่อ"], ["checked", "มาแล้ว"], ["absent", "ขาด"]].map(([v, l]) => `<option value="${v}"${ui.regStatus === v ? " selected" : ""}>${l}</option>`).join("")}</select></label>
      <label class="field grow"><span>ค้นหา ชื่อ เลขประจำตัว หรือรหัสสมัคร</span><input class="input" type="search" data-inp="regq" value="${esc(ui.regQ)}"></label>
      <button class="btn sm primary" data-act="addReg">เพิ่มผู้สมัคร</button>
      <button class="btn sm" data-act="exportRegs">ส่งออก CSV</button>
    </div><div id="reglist"></div>`;
  }
  const STATUS = { registered: ["รอเช็คชื่อ", ""], checked: ["มาแล้ว", "ok"], absent: ["ขาด", "bad"] };
  const STAT_BTNS = (r) => `<span class="seg" role="group" aria-label="เช็คชื่อ ${esc(r.code)}">
    <button type="button" class="${r.status === "checked" ? "on ok" : ""}" aria-pressed="${r.status === "checked"}" data-act="mark" data-id="${r.id}" data-s="checked">มาแล้ว</button>
    <button type="button" class="${r.status === "absent" ? "on bad" : ""}" aria-pressed="${r.status === "absent"}" data-act="mark" data-id="${r.id}" data-s="absent">ขาด</button></span>`;
  function regRow(r) {
    const names = r.members.map((m) => `<span class="pn"><span>${esc(MF.fullName(m))}</span> <small>${esc(gradeStr(m))}</small></span>`).join('<span class="plus"> + </span>');
    return `<div class="rrow${r.status === "absent" ? " absent" : ""}"><span class="code">${esc(r.code)}</span>
      <span class="who2">${names}${r.teamName ? ` <small>${esc(r.teamName)}</small>` : ""}</span>
      <span class="acts2">${STAT_BTNS(r)}<button type="button" class="btn sm ghost" data-act="editReg" data-id="${r.id}">แก้ไข</button>${isAdmin() ? `<button type="button" class="btn sm line-bad" data-act="delReg" data-id="${r.id}">ลบ</button>` : ""}</span></div>`;
  }
  function drawByEvent(all) {
    const open = !!(ui.regEvent || ui.regQ.trim());
    const groups = visibleEvents().map((ev) => [ev, all.filter((r) => r.eventId === ev.id)]).filter(([, rs]) => rs.length);
    return `<p class="muted small" style="margin-bottom:8px">${all.length} ใบสมัคร ใน ${groups.length} รายการ</p>
    <div class="egroups">${groups.map(([ev, rs]) => {
      const isOpen = ui.regOpen.has(ev.id) ? ui.regOpen.get(ev.id) : open;
      return `<details class="egroup" data-ev="${esc(ev.id)}"${isOpen ? " open" : ""}><summary>${chip(ev)}<span class="gcount">${rs.length} ${ev.teamSize > 1 ? "ทีม" : "คน"}</span></summary>
        <div class="rrows">${rs.map((r) => regRow(r)).join("")}</div></details>`; }).join("")}</div>`;
  }
  function drawByStudent(all) {
    const map = new Map();
    all.forEach((r) => r.members.forEach((m) => {
      if (!map.has(m.sid)) map.set(m.sid, { m, regs: [] });
      map.get(m.sid).regs.push({ r, m });
    }));
    const list = [...map.values()].sort((a, b) => a.m.grade - b.m.grade || a.m.room - b.m.room || a.m.no - b.m.no || a.m.sid.localeCompare(b.m.sid));
    const rs = list.slice(0, ui.regLimit);
    return `<p class="muted small" style="margin-bottom:8px">แสดง ${rs.length} จาก ${list.length} คน (${all.length} ใบสมัคร)</p>
    <div class="srows">${rs.map(({ m, regs }) => `<div class="srow"><div class="sinfo"><b>${esc(MF.fullName(m))}</b>
        <small>${esc(gradeStr(m))} เลขที่ ${esc(m.no)} · ${esc(m.sid)}</small></div>
      <div class="schips">${regs.sort((x, y) => byCode(x.r, y.r)).map(({ r }) => { const ev = MF.eventById(r.eventId); if (!ev) return "";
        const other = r.members.find((x) => x.sid !== m.sid);
        return `<span class="schip c-${MF.fam(ev).color}">${MF.glyph(ev.family, 16)}<b>${esc(MF.eventTitle(ev))}</b>${other ? `<em>คู่: ${esc(other.first)}</em>` : ""}</span>`; }).join("")}</div></div>`).join("")}</div>
    ${list.length > rs.length ? `<div class="more-row"><button class="btn sm" data-act="moreRegs">แสดงเพิ่มอีก 100</button></div>` : ""}`;
  }
  function drawRegList() {
    const box = $("#reglist"); if (!box) return;
    const all = filteredRegs();
    if (!all.length) { box.innerHTML = '<div class="empty">ไม่พบใบสมัครตามเงื่อนไขนี้</div>'; return; }
    box.innerHTML = ui.regView === "student" ? drawByStudent(all) : drawByEvent(all);
  }
  function exportRegs() {
    const rows = [["รหัส", "รายการ", "ชื่อทีม", "เลขประจำตัว", "ชื่อ-สกุล", "ชั้น", "ห้อง", "เลขที่", "เวลาสมัคร", "สถานะ"]];
    filteredRegs().forEach((r) => {
      const ev = MF.eventById(r.eventId);
      r.members.forEach((m) => rows.push([r.code, ev ? MF.eventTitle(ev) : "", r.teamName, m.sid, MF.fullName(m), "ม." + m.grade, m.room, m.no, new Date(r.createdAt).toLocaleString("th-TH"), (STATUS[r.status] || STATUS.registered)[0]]));
    });
    download("ผู้สมัคร-MathFest.csv", csvText(rows)); toast(`ส่งออก ${rows.length - 1} แถวแล้ว`);
  }
  /* ms = ข้อมูลเดิมตอนแก้ไข */
  function memberFields(n, ev, ms = []) {
    const g0 = ev ? ev.grades[0] : 1, opts = (list, cur) => list.map(([v, l]) => `<option value="${v}"${String(v) === String(cur) ? " selected" : ""}>${l}</option>`).join("");
    return Array.from({ length: n }, (_, i) => { const m = ms[i] || {}, val = (k) => ` value="${esc(m[k])}"`, rq = i ? "" : " required"; return `<fieldset class="mem" style="border-width:2px"><legend>${n > 1 ? (i ? "คนที่ 2 (ไม่บังคับ ถ้าไม่มีคู่เว้นว่างไว้)" : "คนที่ 1") : "ข้อมูลนักเรียน"}</legend>
      <div class="row">
        <label class="field"><span>เลขประจำตัว 5 หลัก</span><input class="input" name="sid${i}" inputmode="numeric" maxlength="5"${val("sid")}${rq}></label>
        <label class="field"><span>คำนำหน้า</span><select class="select" name="prefix${i}">${opts(["ด.ช.", "ด.ญ.", "นาย", "นางสาว"].map((p) => [p, p]), m.prefix)}</select></label></div>
      <div class="row">
        <label class="field"><span>ชื่อ</span><input class="input" name="first${i}"${val("first")}${rq}></label>
        <label class="field"><span>นามสกุล</span><input class="input" name="last${i}"${val("last")}${rq}></label></div>
      <div class="row">
        <label class="field"><span>ชั้น</span><select class="select" name="grade${i}">${opts((ev ? ev.grades : [1, 2, 3, 4, 5, 6]).map((g) => [g, "ม." + g]), m.grade || g0)}</select></label>
        <label class="field"><span>ห้อง</span><select class="select" name="room${i}"${rq}>${opts([["", "เลือก"], ...Array.from({ length: 13 }, (_, k) => [k + 1, "ห้อง " + (k + 1)])], m.room || "")}</select></label>
        <label class="field"><span>เลขที่</span><input class="input" type="number" min="1" max="99" name="no${i}"${val("no")}${rq}></label></div></fieldset>`; }).join("");
  }
  /* อ่านสมาชิกจากฟอร์ม คนที่ 2 ที่เว้นว่างทั้งเลข ชื่อ และนามสกุล ถือว่าไม่มีคู่ */
  const readMembers = (f, n) => Array.from({ length: n }, (_, i) => ({
    sid: f["sid" + i].value.trim(), prefix: f["prefix" + i].value, first: f["first" + i].value.trim(), last: f["last" + i].value.trim(),
    grade: f["grade" + i].value, room: f["room" + i].value, no: f["no" + i].value,
  })).filter((m, i) => i === 0 || m.sid || m.first || m.last);
  function openEditReg(id) {
    const r = S().regs.find((x) => x.id === id), ev = r && MF.eventById(r.eventId); if (!ev) return;
    openModal(`<form data-form="editReg" data-id="${esc(id)}"><h2>แก้ใบสมัคร ${esc(r.code)}</h2>
      <p class="muted">${esc(MF.eventTitle(ev))}${ev.teamSize > 1 ? " เพิ่มคู่โดยกรอกคนที่ 2 หรือเอาคู่ออกโดยลบข้อมูลคนที่ 2 ให้ว่าง" : ""}</p>
      ${memberFields(ev.teamSize, ev, r.members)}
      <p class="form-err" role="alert"></p>
      <div class="actions"><button type="button" class="btn sm ghost" data-act="closeModal">ยกเลิก</button><button type="submit" class="btn sm primary">บันทึก</button></div></form>`, "wide");
  }
  async function submitEditReg(f) {
    const r = S().regs.find((x) => x.id === f.dataset.id), err = $(".form-err", f); if (!r) { closeModal(); return; }
    const members = readMembers(f, MF.eventById(r.eventId).teamSize);
    if (members.some((m) => !m.room || !m.no)) { err.textContent = "กรอกห้องและเลขที่ให้ครบ"; return; }
    const go = $('button[type="submit"]', f); go.disabled = true;
    const res = await MF.editReg(r.id, members);
    go.disabled = false;
    if (res.error) { err.textContent = res.error; return; }
    closeModal(); drawRegList(); toast("แก้ใบสมัคร " + r.code + " แล้ว");
  }
  function openAddReg() {
    const evs = visibleEvents();
    if (!evs.length) { toast("ไม่มีรายการให้เพิ่ม"); return; }
    const ev = MF.eventById(ui.regEvent) || evs[0];
    openModal(`<form data-form="addReg"><h2>เพิ่มผู้สมัคร</h2>
      <label class="field"><span>รายการแข่ง</span><select class="select" name="eventId" data-chg="addEv">${evs.map((e) => `<option value="${e.id}"${e.id === ev.id ? " selected" : ""}>${esc(MF.eventTitle(e))}</option>`).join("")}</select></label>
      <div id="addMembers">${addMembersHtml(ev)}</div>
      <p class="form-err" role="alert"></p>
      <div class="actions"><button type="button" class="btn sm ghost" data-act="closeModal">ยกเลิก</button><button type="submit" class="btn sm primary">เพิ่มผู้สมัคร</button></div></form>`, "wide");
  }
  const addMembersHtml = (ev) => memberFields(ev.teamSize, ev);
  async function submitAddReg(f) {
    const ev = MF.eventById(f.eventId.value), err = $(".form-err", f);
    const members = readMembers(f, ev.teamSize);
    if (members.some((m) => !m.room || !m.no)) { err.textContent = "กรอกห้องและเลขที่ให้ครบ"; return; }
    const go = $('button[type="submit"]', f); if (go) go.disabled = true;
    const res = await MF.register(ev.id, members, f.teamName ? f.teamName.value.trim() : "");
    if (go) go.disabled = false;
    if (res.error) { err.textContent = res.error; return; }
    closeModal(); toast("เพิ่มแล้ว รหัส " + res.reg.code);
  }

  /* =====================================================================
     5. ใบรายชื่อ
     ===================================================================== */
  function sheetHead(ev, title, n) {
    const s = S().settings;
    return `<header class="sh-head"><div class="sh-school">${esc(s.school)}</div><div>${esc(s.dept)}</div>
      <h2>${title} ${esc(MF.title())}</h2><h3>${esc(MF.eventTitle(ev))}</h3>
      <dl class="sh-meta"><div><dt>วันที่</dt><dd>${evDate(ev)}</dd></div><div><dt>เวลา</dt><dd>${evTime(ev)} น.</dd></div>
      <div><dt>สถานที่</dt><dd>${esc(ev.room)}</dd></div><div><dt>ครูผู้ดูแล</dt><dd>${esc(MF.teacherNames(ev))}</dd></div>
      ${n != null ? `<div><dt>จำนวน</dt><dd>${n} ${ev.teamSize > 1 ? "ทีม" : "คน"}</dd></div>` : ""}</dl></header>`;
  }
  function rosterSheet(ev) {
    const regs = MF.regsFor(ev.id).slice().sort(byCode), blank = 3;
    const rows = regs.map((r, i) => `<tr><td class="c">${i + 1}</td><td class="c">${esc(r.code)}</td>
      <td>${names(r)}${r.teamName ? `<br><small>${esc(r.teamName)}</small>` : ""}</td>
      <td class="c">${r.members.map((m) => esc("ม." + m.grade + "/" + m.room)).join("<br>")}</td>
      <td class="c">${r.members.map((m) => esc(m.no)).join("<br>")}</td><td style="width:34mm"></td><td style="width:30mm"></td></tr>`).join("");
    const extra = Array.from({ length: blank }, (_, i) => `<tr><td class="c">${regs.length + i + 1}</td><td></td><td></td><td></td><td></td><td></td><td></td></tr>`).join("");
    return `<section class="sheet">${sheetHead(ev, "ใบรายชื่อผู้เข้าแข่งขัน", regs.length)}
      <table class="sh-table"><thead><tr><th style="width:12mm">ลำดับ</th><th style="width:20mm">รหัส</th><th>ชื่อ-สกุล</th><th style="width:16mm">ชั้น</th><th style="width:14mm">เลขที่</th><th>ลายมือชื่อ</th><th>คะแนน/หมายเหตุ</th></tr></thead>
      <tbody>${rows}${extra}</tbody></table></section>`;
  }
  function cardSheets(ev) {
    const regs = MF.regsFor(ev.id).slice().sort(byCode), pages = [];
    for (let i = 0; i < regs.length; i += 8) pages.push(regs.slice(i, i + 8));
    return pages.map((pg) => `<section class="sheet"><div class="seatgrid">${pg.map((r) => `<div class="seat c-${MF.fam(ev).color}">
      <div class="seat-top">${MF.glyph(ev.family, 22)}<span>${esc(MF.eventTitle(ev))}</span></div>
      <div class="seat-mid"><div class="seat-code">${esc(r.code)}</div><div class="seat-name">${names(r)}</div>
        <div class="seat-sub">${r.members.map((m) => esc(gradeStr(m))).join(" , ")}${r.teamName ? " &nbsp; " + esc(r.teamName) : ""}</div></div>
      <div class="seat-foot">${esc(ev.room)} &nbsp; เวลา ${evTime(ev)}</div></div>`).join("")}</div></section>`).join("");
  }
  const sheetsFor = (ev) => (ui.rosterMode === "cards" ? cardSheets(ev) : rosterSheet(ev));
  function vRosters() {
    const evs = visibleEvents();
    if (!MF.eventById(ui.rosterEvent) || !evs.some((e) => e.id === ui.rosterEvent)) ui.rosterEvent = evs[0] ? evs[0].id : "";
    const ev = MF.eventById(ui.rosterEvent);
    return `<div class="page-h"><h1>ใบรายชื่อ</h1><p>เลือกรายการแล้วสั่งพิมพ์เป็นกระดาษ A4 ได้เลย</p></div>
    <div class="toolbar">
      <label class="field"><span>รายการ</span><select class="select" data-chg="filter" data-key="rosterEvent">${eventOptions(ui.rosterEvent)}</select></label>
      <div class="field"><span>รูปแบบ</span><span class="seg" role="group">
        <button type="button" class="${ui.rosterMode === "list" ? "on" : ""}" data-act="rmode" data-m="list">ใบรายชื่อ</button>
        <button type="button" class="${ui.rosterMode === "cards" ? "on" : ""}" data-act="rmode" data-m="cards">บัตรติดโต๊ะ</button></span></div>
      <span class="sp"></span>
      <button class="btn sm primary" data-act="printOne"${ev ? "" : " disabled"}>พิมพ์รายการนี้</button>
      <button class="btn sm" data-act="printAll"${evs.length ? "" : " disabled"}>พิมพ์ทุกรายการของฉัน</button></div>
    ${ev ? `<div class="paper-scroll">${sheetsFor(ev)}</div>` : '<div class="empty">คุณยังไม่ได้รับมอบหมายรายการแข่ง</div>'}`;
  }
  function doPrint(all) {
    const evs = all ? visibleEvents() : [MF.eventById(ui.rosterEvent)].filter(Boolean);
    if (!evs.length) return;
    $("#printRoot").innerHTML = evs.map(sheetsFor).join("");
    window.print();
  }

  /* =====================================================================
     6. กรอกผล
     ===================================================================== */
  function resEvent() {
    const evs = visibleEvents();
    if (!evs.some((e) => e.id === ui.resEvent)) ui.resEvent = evs[0] ? evs[0].id : "";
    return MF.eventById(ui.resEvent);
  }
  function vResults() {
    const ev = resEvent();
    const head = `<div class="page-h"><h1>กรอกผล</h1><p>กรอกคะแนนแล้วระบบเรียงอันดับให้เอง บันทึกอัตโนมัติ กด Enter เพื่อไปช่องถัดไป</p></div>`;
    if (!ev) return head + '<div class="empty">คุณยังไม่ได้รับมอบหมายรายการแข่ง</div>';
    const list = MF.regsFor(ev.id).filter((r) => r.status !== "absent").sort(byCode);
    const res = S().results[ev.id] || { scores: {}, published: false };
    const low = MF.lowerIsBetter(ev), unit = low ? "วินาที" : "คะแนน";
    const absent = MF.regsFor(ev.id).length - list.length;
    return `${head}
    <div class="toolbar"><label class="field"><span>รายการ</span><select class="select" data-chg="filter" data-key="resEvent">${eventOptions(ev.id)}</select></label>
      <p class="muted small" style="padding-bottom:10px">${low ? "รายการนี้จับเวลา ใช้เวลาน้อยกว่าได้อันดับดีกว่า" : "คะแนนมากกว่าได้อันดับดีกว่า"}${absent ? ` ไม่รวมผู้ขาด ${absent} ใบสมัคร` : ""}</p></div>
    <div id="pubbar">${pubbarHtml(ev)}</div>
    <div class="res-grid">
      <section class="card"><h2>รายชื่อผู้แข่ง</h2>
        <p class="savenote" id="saveNote"></p>
        ${list.length ? `<div class="score-list">${list.map((r) => `<label class="score-row"><span class="nm">${esc(namesPlain(r))}<small>${esc(r.code)}${r.teamName ? " " + esc(r.teamName) : ""}</small></span>
          <span class="rk" data-rk="${r.id}"></span>
          <input class="input score-input" type="number" step="${low ? "0.01" : "any"}" min="0" inputmode="decimal" data-inp="score" data-reg="${r.id}" placeholder="${unit}" aria-label="${unit} ${esc(namesPlain(r))}" value="${res.scores[r.id] === undefined ? "" : esc(res.scores[r.id])}"></label>`).join("")}</div>`
          : '<div class="empty">ยังไม่มีผู้เข้าแข่งในรายการนี้</div>'}</section>
      <section class="card"><h2>อันดับสด</h2><div id="rankPanel">${rankHtml(ev)}</div></section>
    </div>`;
  }
  function pubbarHtml(ev) {
    const res = S().results[ev.id], on = !!(res && res.published), idx = MF.phaseIndex(), need = MF.PHASES.findIndex((p) => p.id === "results");
    return `<div class="pubbar${on ? " on" : ""}"><label class="switch big"><input type="checkbox" data-act="pub" ${on ? "checked" : ""} aria-label="ประกาศผล"><i></i></label>
      <div><b>${on ? "ประกาศผลแล้ว" : "ยังไม่ประกาศผล"}</b>
      <span class="muted small">${on && idx >= need ? "นักเรียนเห็นผลรายการนี้แล้ว" : "นักเรียนยังไม่เห็นผลรายการนี้"}${on && idx < need ? ` จะเห็นเมื่อสถานะงานเปลี่ยนเป็น “${esc(phaseLabel("results"))}” (ตอนนี้คือ “${esc(phaseLabel(MF.phase()))}”)` : ""}</span></div></div>`;
  }
  function rankHtml(ev) {
    const rk = MF.ranking(ev.id), unit = MF.lowerIsBetter(ev) ? "วินาที" : "คะแนน";
    if (!rk.length) return '<p class="muted">ยังไม่มีคะแนน กรอกแล้วอันดับจะขึ้นที่นี่</p>';
    const pod = (n) => { const g = rk.filter((x) => x.rank === n);
      return `<div class="pod p${n}"><div class="pn">${g.length ? g.map((x) => esc(namesPlain(x.reg))).join("<br>") : "-"}</div>
        <div class="ps">${g.length ? fmtNum(g[0].score) + " " + unit : ""}</div><div class="pb">${n}</div></div>`; };
    return `<div class="podium">${pod(2)}${pod(1)}${pod(3)}</div>
      <div class="tblwrap"><table class="tbl rank-tbl"><thead><tr><th>อันดับ</th><th>ชื่อ</th><th>${unit}</th></tr></thead><tbody>
      ${rk.map((x) => `<tr><td class="num">${x.rank}</td><td>${esc(namesPlain(x.reg))}</td><td class="num">${fmtNum(x.score)}</td></tr>`).join("")}</tbody></table></div>`;
  }
  function updateRanks(ev) {
    const rk = MF.ranking(ev.id);
    $$("[data-rk]").forEach((n) => { const x = rk.find((y) => y.reg.id === n.dataset.rk); n.textContent = x ? x.rank : ""; n.classList.toggle("top", !!x && x.rank <= 3); });
    const p = $("#rankPanel"); if (p) p.innerHTML = rankHtml(ev);
  }
  function afterResults() { const ev = resEvent(); if (ev) updateRanks(ev); updateSaveNote(); }
  let scoreT;
  let savedAt = "";
  const clock = () => new Date().toLocaleTimeString("th-TH", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
  function updateSaveNote() {
    const n = $("#saveNote"); if (!n) return;
    n.classList.toggle("bad", MF.saving !== "ok");
    n.textContent = MF.saving !== "ok" ? "ยังไม่ได้บันทึก คะแนนที่กรอกเก็บไว้ในเครื่องนี้ก่อน" : savedAt ? "บันทึกแล้ว " + savedAt : "";
  }
  function flushScores() {
    if (!scoreT) return;
    clearTimeout(scoreT); scoreT = null;
    commit().then((ok) => {
      if (ok) savedAt = clock();
      if (!scoreT) updateSaveNote();
    });
  }
  function onScore(t) {
    const ev = resEvent(); if (!ev) return;
    const res = (S().results[ev.id] = S().results[ev.id] || { scores: {}, published: false });
    res.scores = res.scores || {};
    const raw = t.value.trim(), v = Number(raw);
    if (raw === "") delete res.scores[t.dataset.reg];
    else if (!isFinite(v) || v < 0) { t.classList.add("invalid"); return; }
    else res.scores[t.dataset.reg] = v;
    t.classList.remove("invalid");
    updateRanks(ev);
    const n = $("#saveNote"); if (n) n.textContent = "กำลังบันทึก";
    clearTimeout(scoreT); scoreT = setTimeout(flushScores, 350);
  }
  async function onPublish(t) {
    flushScores();
    const ev = resEvent(), res = (S().results[ev.id] = S().results[ev.id] || { scores: {}, published: false });
    if (t.checked) {
      if (!Object.keys(res.scores || {}).length) { t.checked = false; toast("ยังไม่มีคะแนนให้ประกาศ"); return; }
      t.checked = false;
      if (!(await ask("ประกาศผล " + MF.eventTitle(ev), "นักเรียนจะเห็นอันดับและคะแนนของรายการนี้ ยกเลิกการประกาศได้ภายหลัง", "ประกาศผล"))) return;
    }
    res.published = !res.published; commit(res.published ? "ประกาศผลแล้ว" : "ยกเลิกการประกาศผลแล้ว");
    $("#pubbar").innerHTML = pubbarHtml(ev);
  }

  /* =====================================================================
     7. ประกาศ
     ===================================================================== */
  function vAnnounce() {
    const list = (S().announcements || []).slice().sort((a, b) => (b.pin - a.pin) || (new Date(b.at) - new Date(a.at)));
    return `<div class="page-h"><h1>ประกาศ</h1><span class="sp"></span><button class="btn sm primary" data-act="annEdit">เขียนประกาศใหม่</button></div>
    <div class="stack-y">${list.map((a) => `<article class="card ann"><div class="ann-h"><h3>${esc(a.title)}</h3>${a.pin ? '<span class="tag fill">ปักหมุด</span>' : ""}<span class="muted small">${dtShort(a.at)}</span></div>
      <p>${esc(a.body)}</p><div class="acts"><button class="btn sm" data-act="annEdit" data-id="${esc(a.id)}">แก้ไข</button><button class="btn sm line-bad" data-act="annDel" data-id="${esc(a.id)}">ลบ</button></div></article>`).join("")
      || '<div class="empty">ยังไม่มีประกาศ</div>'}</div>`;
  }
  function openAnn(id) {
    const a = (S().announcements || []).find((x) => x.id === id) || { title: "", body: "", pin: false };
    openModal(`<form data-form="ann" data-id="${esc(id || "")}"><h2>${id ? "แก้ไขประกาศ" : "ประกาศใหม่"}</h2>
      <div style="display:grid;gap:12px">
      <label class="field"><span>หัวข้อ</span><input class="input" name="title" required value="${esc(a.title)}"></label>
      <label class="field"><span>เนื้อหา</span><textarea class="textarea" name="body" rows="5">${esc(a.body)}</textarea></label>
      <label class="sw-row"><span class="switch"><input type="checkbox" name="pin" ${a.pin ? "checked" : ""}><i></i></span><span>ปักหมุดไว้บนสุด</span></label></div>
      <div class="actions"><button type="button" class="btn sm ghost" data-act="closeModal">ยกเลิก</button><button type="submit" class="btn sm primary">บันทึก</button></div></form>`);
  }

  /* =====================================================================
     8. แบบประเมิน
     ===================================================================== */
  const svq = () => S().survey || { intro: "", roles: [], questions: [], askFavorite: false, commentLabel: "" };
  const draft = () => (ui.svDraft = ui.svDraft || JSON.parse(JSON.stringify(svq())));
  function previewHtml(d) {
    return `<p class="muted small">${esc(d.intro)}</p>
      ${d.roles.length ? `<div class="pv-roles">${d.roles.map((r) => `<span class="pv-pill">${esc(r)}</span>`).join("")}</div>` : ""}
      ${d.questions.map((q) => `<div class="pv-q"><b>${esc(q.text) || '<span class="muted">(ยังไม่ได้พิมพ์คำถาม)</span>'}</b><div class="pv-boxes">${[1, 2, 3, 4, 5].map((n) => `<span>${n}</span>`).join("")}</div></div>`).join("")}
      ${d.askFavorite ? '<div class="pv-q"><b>รายการที่ชอบที่สุด</b><div class="pv-fake">เลือกรายการ</div></div>' : ""}
      ${d.commentLabel ? `<div class="pv-q"><b>${esc(d.commentLabel)}</b><div class="pv-fake tall"></div></div>` : ""}`;
  }
  function vSurveyQ() {
    const d = draft();
    return `<form class="sv-edit" data-form="survey">
      <section class="card"><h2>คำถามให้คะแนน 1–5</h2>
        <div class="qlist">${d.questions.map((q, i) => `<div class="qrow"><span class="qn">${i + 1}</span>
          <input class="input" data-inp="svq" data-i="${i}" value="${esc(q.text)}" aria-label="คำถามข้อ ${i + 1}" placeholder="พิมพ์คำถาม">
          <span class="qbtns"><button type="button" class="btn sm ghost" data-act="svmove" data-i="${i}" data-d="-1" aria-label="เลื่อนขึ้น"${i ? "" : " disabled"}>↑</button>
          <button type="button" class="btn sm ghost" data-act="svmove" data-i="${i}" data-d="1" aria-label="เลื่อนลง"${i < d.questions.length - 1 ? "" : " disabled"}>↓</button>
          <button type="button" class="btn sm line-bad" data-act="svdel" data-i="${i}" aria-label="ลบคำถาม">ลบ</button></span></div>`).join("") || '<p class="muted">ยังไม่มีคำถาม</p>'}</div>
        <div style="margin-top:10px"><button type="button" class="btn sm" data-act="svadd">เพิ่มคำถาม</button></div>
        <p class="muted small" style="margin-top:8px">ถ้าลบคำถาม คะแนนเดิมของคำถามนั้นจะไม่แสดงในผลตอบ (ข้อมูลยังอยู่ในระบบ)</p></section>
      <section class="card"><h2>ส่วนอื่นของแบบประเมิน</h2><div class="stack-y" style="gap:12px">
        <label class="field"><span>ข้อความแนะนำ</span><input class="input" data-inp="svintro" value="${esc(d.intro)}"></label>
        <label class="field"><span>ผู้ตอบเป็นใคร (คั่นด้วยจุลภาค)</span><input class="input" data-inp="svroles" value="${esc(d.roles.join(", "))}"></label>
        <label class="sw-row"><span class="switch"><input type="checkbox" data-chg="svfav" ${d.askFavorite ? "checked" : ""}><i></i></span><span>ถามรายการที่ชอบที่สุด</span></label>
        <label class="field"><span>หัวข้อช่องความคิดเห็น (เว้นว่างถ้าไม่ต้องการช่องนี้)</span><input class="input" data-inp="svcomment" value="${esc(d.commentLabel)}"></label></div>
        <div style="display:flex;justify-content:flex-end;margin-top:14px"><button class="btn sm primary" type="submit">บันทึกแบบประเมิน</button></div></section>
      <section class="card"><h2>ตัวอย่างที่นักเรียนเห็น</h2><div class="pv" id="svPrev">${previewHtml(d)}</div></section></form>`;
  }
  function vSurveyA() {
    const sv = S().surveys || [], qs = svq().questions, roles = svq().roles;
    if (!sv.length) return '<div class="empty">ยังไม่มีผู้ตอบแบบประเมิน</div>';
    const vals = (k) => sv.map((x) => (x.ratings || {})[k]).filter((v) => v > 0);
    const avg = (k) => { const v = vals(k); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : 0; };
    const cnt = (k, n) => sv.filter((x) => (x.ratings || {})[k] === n).length;
    const favs = Object.keys(MF.FAMILIES).map((f) => [f, sv.filter((x) => x.favorite === f).length]).sort((a, b) => b[1] - a[1]);
    const maxFav = Math.max(1, ...favs.map((f) => f[1]));
    const cmts = sv.filter((x) => (x.comment || "").trim()).sort((a, b) => new Date(b.at) - new Date(a.at));
    const roleList = [...new Set([...roles, ...sv.map((x) => x.role).filter(Boolean)])];
    const maxRole = Math.max(1, ...roleList.map((r) => sv.filter((x) => x.role === r).length));
    return `<div class="stack-y">
      <section class="card"><h2>คะแนนแต่ละข้อ จาก ${sv.length} คน</h2>${qs.length ? `
        <div class="sv-legend" aria-hidden="true"><span>ต้องปรับปรุง</span>${[1, 2, 3, 4, 5].map((n) => `<i class="s${n}">${n}</i>`).join("")}<span>ดีมาก</span></div>
        <div class="sv-rows">${qs.map((q) => { const t = vals(q.id).length, desc = [1, 2, 3, 4, 5].map((n) => `${n} = ${cnt(q.id, n)} คน`).join(", ");
          return `<div class="sv-row"><span class="sv-q">${esc(q.text)}</span>
            <div class="sbar${t ? "" : " none"}" role="img" aria-label="${esc(q.text)} ${desc}">${t ? [1, 2, 3, 4, 5].map((n) => { const c = cnt(q.id, n), w = c / t * 100;
              return c ? `<i class="s${n}" style="width:${w}%">${w >= 8 ? c : ""}</i>` : ""; }).join("") : "ยังไม่มีคนตอบ"}</div>
            <b class="sv-avg" title="คะแนนเฉลี่ย เต็ม 5">${t ? avg(q.id).toFixed(2) : "-"}</b></div>`; }).join("")}</div>
        <p class="muted small" style="margin-top:10px">แต่ละแถบคือสัดส่วนของคำตอบ 1–5 ตัวเลขในแถบคือจำนวนคน ตัวเลขทางขวาคือคะแนนเฉลี่ย (เต็ม 5)</p>` : '<p class="muted">ยังไม่มีคำถาม</p>'}</section>
      <section class="card"><h2>ผู้ตอบแยกตามบทบาท</h2><div class="bars">
        ${roleList.map((r) => { const n = sv.filter((x) => x.role === r).length; return `<div class="bar"><span>${esc(r)}</span><span class="track"><i style="width:${n / maxRole * 100}%"></i></span><b>${n}</b></div>`; }).join("")}</div></section>
      ${svq().askFavorite ? `<section class="card"><h2>รายการที่ชอบที่สุด</h2><div class="bars">
        ${favs.map(([f, n]) => `<div class="bar fav c-${MF.FAMILIES[f].color}"><span class="chip">${MF.glyph(f, 18)}<span>${esc(MF.FAMILIES[f].name)}</span></span><span class="track"><i style="width:${n / maxFav * 100}%"></i></span><b>${n}</b></div>`).join("")}</div></section>` : ""}
      <section class="card"><h2>ความคิดเห็น (${cmts.length})</h2>${cmts.length ? `<div class="cmts">${cmts.map((x) => `<div class="cmt"><p>${esc(x.comment)}</p><div class="m">${x.role ? `<span>${esc(x.role)}</span>` : ""}${x.grade ? `<span>ม.${esc(x.grade)}</span>` : ""}<span>${dtShort(x.at)}</span></div></div>`).join("")}</div>` : '<p class="muted">ยังไม่มีความคิดเห็น</p>'}</section></div>`;
  }
  function vSurvey() {
    const sv = S().surveys || [], tab = isAdmin() ? ui.svTab : "a";
    return `<div class="page-h"><h1>แบบประเมิน</h1><span class="sp"></span>
      ${isAdmin() ? `<span class="seg" role="group" aria-label="แท็บ">
        <button type="button" class="${tab === "q" ? "on" : ""}" aria-pressed="${tab === "q"}" data-act="svtab" data-t="q">คำถาม</button>
        <button type="button" class="${tab === "a" ? "on" : ""}" aria-pressed="${tab === "a"}" data-act="svtab" data-t="a">ผลตอบ (${sv.length})</button></span>` : ""}
      ${tab === "a" ? `<button class="btn sm" data-act="exportSurvey"${sv.length ? "" : " disabled"}>ส่งออก CSV</button>` : ""}</div>
    ${tab === "q" ? vSurveyQ() : vSurveyA()}`;
  }
  function exportSurvey() {
    const qs = svq().questions;
    const rows = [["เวลา", "ชั้น", "ผู้ตอบ", ...qs.map((q) => q.text), "รายการที่ชอบ", "ความคิดเห็น"]];
    (S().surveys || []).forEach((x) => rows.push([new Date(x.at).toLocaleString("th-TH"), x.grade ? "ม." + x.grade : "", x.role || "", ...qs.map((q) => (x.ratings || {})[q.id] ?? ""), (MF.FAMILIES[x.favorite] || {}).name || x.favorite || "", x.comment || ""]));
    download("แบบประเมิน-" + MF.title() + ".csv", csvText(rows)); toast("ส่งออกแล้ว");
  }
  function saveSurvey() {
    if (!isAdmin()) return;
    const d = draft();
    d.questions.forEach((q) => (q.text = q.text.trim()));
    if (!d.questions.length) { toast("ต้องมีคำถามอย่างน้อย 1 ข้อ"); return; }
    if (d.questions.some((q) => !q.text)) { toast("มีคำถามที่ยังไม่ได้พิมพ์ ใส่ข้อความหรือลบข้อนั้นก่อน"); return; }
    d.roles = d.roles.map((r) => r.trim()).filter(Boolean);
    if (!d.roles.length) { toast("ใส่ผู้ตอบอย่างน้อย 1 แบบ"); return; }
    S().survey = JSON.parse(JSON.stringify(d)); ui.svDraft = null;
    commit("บันทึกแบบประเมินแล้ว"); render();
  }
  const refreshPreview = () => { const p = $("#svPrev"); if (p) p.innerHTML = previewHtml(draft()); };

  /* =====================================================================
     9. ตั้งค่า
     ===================================================================== */
  const dtLocal = (iso) => String(iso || "").slice(0, 16);
  const SCHED = [
    ["regOpen", "เปิดรับสมัคร", "dt"], ["regClose", "ปิดรับสมัคร", "dt"], ["listDate", "ประกาศรายชื่อ", "d"], ["comp", "ช่วงแข่งขัน"],
    ["resultDate", "ประกาศผล", "d"], ["surveyOpen", "เปิดแบบประเมิน", "d"], ["surveyClose", "ปิดแบบประเมิน", "d"],
  ];
  function vSettings() {
    const s = S().settings, arc = S().archive || [];
    const txt = (n, l) => `<label class="field"><span>${l}</span><input class="input" name="${n}" value="${esc(s[n])}"></label>`;
    const schedRow = ([n, l, k]) => n === "comp"
      ? `<div class="sched-row"><span class="sl">${l}</span><div><b>${MF.dateRange(MF.compStart(), MF.compEnd(), { year: true })}</b> <a href="#/events" class="small">แก้วันแข่งแต่ละรุ่นที่หน้ารายการแข่ง</a></div></div>`
      : `<label class="sched-row"><span class="sl">${l}</span>${k === "dt"
        ? `<input class="input" type="datetime-local" name="${n}" value="${esc(dtLocal(s[n]))}">`
        : `<input class="input" type="date" name="${n}" value="${esc(String(s[n] || "").slice(0, 10))}">`}</label>`;
    return `<div class="page-h"><h1>ตั้งค่า</h1><p>เฉพาะผู้ดูแลระบบ สถานะงานเปลี่ยนได้ที่หน้าภาพรวม</p></div>
    <div class="stack-y">
      <form class="card" data-form="settings"><h2>ข้อมูลงาน</h2><div class="form-grid">
        ${txt("eventName", "ชื่องาน")}<label class="field"><span>ปีบนชื่องาน</span><input class="input" type="number" min="2000" max="2700" name="showYear" value="${esc(MF.showYear())}" required></label><label class="field"><span>ปี พ.ศ. ที่เก็บข้อมูล</span><input class="input" type="number" min="2500" max="2700" name="year" value="${esc(s.year)}"></label>${txt("school", "ชื่อโรงเรียน")}${txt("dept", "กลุ่มสาระฯ หรือฝ่าย")}</div>
        <p class="muted small" style="margin-top:8px">ชื่อที่นักเรียนเห็นคือ “${esc(MF.title())}”</p>
        <div class="actions" style="display:flex;justify-content:flex-end;margin-top:14px"><button class="btn sm primary" type="submit">บันทึกข้อมูลงาน</button></div></form>
      <form class="card" data-form="prizes"><h2>เงินรางวัล</h2><div class="form-grid">
        ${[0, 1, 2].map((i) => `<label class="field"><span>รางวัลที่ ${i + 1} (บาท)</span><input class="input" type="number" min="0" max="1000000" step="1" name="p${i}" value="${esc((s.prizes || [])[i] || "")}"></label>`).join("")}
        <label class="field"><span>ข้อความใต้เงินรางวัล (ไม่ใส่ก็ได้)</span><input class="input" name="prizeNote" maxlength="120" value="${esc(s.prizeNote || "")}"></label></div>
        <p class="muted small" style="margin-top:8px">แสดงในหน้าแรกของนักเรียน ช่องที่เว้นว่างจะไม่แสดง</p>
        <div class="actions" style="display:flex;justify-content:flex-end;margin-top:14px"><button class="btn sm primary" type="submit">บันทึกเงินรางวัล</button></div></form>
      <form class="card" data-form="schedule"><h2>กำหนดการแต่ละช่วง</h2>
        <div class="sched">${SCHED.map(schedRow).join("")}</div>
        <p class="muted small" style="margin-top:8px">วันที่ต้องเรียงตามลำดับจากบนลงล่าง ช่วงเปลี่ยนอัตโนมัติจะใช้วันเหล่านี้</p>
        <div class="actions" style="display:flex;justify-content:flex-end;margin-top:14px"><button class="btn sm primary" type="submit">บันทึกกำหนดการ</button></div></form>
      ${MF.live ? `<section class="card"><h2>ครูผู้ดูแล</h2><p class="muted">รายชื่อครูและสิทธิ์มาจากเว็บกลุ่มสาระ หัวหน้า รองหัวหน้า และผู้ดูแลระบบแก้ได้ทุกอย่าง ครูคนอื่นดูแลได้เฉพาะรายการที่มีชื่อเป็นครูผู้ดูแล</p></section>` : `<form class="card" data-form="teachers"><h2>ครูและรหัส PIN</h2><div class="stack-y" style="gap:10px">
        ${S().teachers.map((t) => `<div class="t-row"><label class="field"><span>ชื่อ</span><input class="input" name="name_${esc(t.id)}" value="${esc(t.name)}" required></label>
          <label class="field"><span>PIN 4 หลัก</span><input class="input" name="pin_${esc(t.id)}" value="${esc(t.pin)}" inputmode="numeric" maxlength="4" pattern="\\d{4}" required></label>
          <span class="tag">${t.role === "admin" ? "ผู้ดูแลระบบ" : "ครู"}</span></div>`).join("")}</div>
        <div class="actions" style="display:flex;justify-content:flex-end;margin-top:14px"><button class="btn sm primary" type="submit">บันทึกครู</button></div></form>`}
      <form class="card" data-form="newyear"><h2>เริ่มงานปีใหม่</h2>
        <p class="muted" style="margin-bottom:12px">ใบสมัคร ผลแข่ง ประกาศ และคำตอบแบบประเมินของปีนี้จะถูกย้ายไปเก็บในคลัง ดูและส่งออกได้ภายหลัง จากนั้นหน้างานจะว่างพร้อมรับปีใหม่ รายการแข่ง ครู และคำถามแบบประเมินยังอยู่ครบ</p>
        <div class="ny-row"><label class="field"><span>ปี พ.ศ. ใหม่</span><input class="input" type="number" name="year" min="2500" max="2700" value="${Number(s.year) + 1}" required></label>
          <label class="sw-row"><input type="checkbox" name="shift" checked style="width:20px;height:20px"><span>เลื่อนวันทั้งหมดไป 1 ปี</span></label>
          <button class="btn sm danger" type="submit">เริ่มงานปีใหม่</button></div></form>
      <section class="card"><h2>ปีที่ผ่านมา</h2>${arc.length ? `<div class="arc-list">${arc.map((a, i) => { const sids = new Set((a.regs || []).flatMap((r) => r.members.map((m) => m.sid)));
        return `<div class="arc-row"><div><b>${esc(a.eventName || "")} ${esc(a.showYear || a.year)}</b><small>${(a.regs || []).length} ใบสมัคร · ${sids.size} นักเรียนไม่ซ้ำ · ${(a.surveys || []).length} แบบประเมิน</small></div>
          <span class="arc-btns"><button type="button" class="btn sm" data-act="arcRegs" data-i="${i}">ส่งออกผู้สมัคร CSV</button><button type="button" class="btn sm" data-act="arcRes" data-i="${i}">ส่งออกผลแข่ง CSV</button></span></div>`; }).join("")}</div>` : '<p class="muted">ยังไม่มีข้อมูลปีที่ผ่านมา</p>'}</section>
      ${MF.live ? "" : `<section class="card danger-zone"><h2>ล้างข้อมูล</h2><p class="muted" style="margin-bottom:12px">ผู้สมัคร ผลการแข่ง ประกาศ แบบประเมิน และการตั้งค่าทั้งหมดจะกลับเป็นข้อมูลตัวอย่าง</p>
        <button class="btn sm danger" data-act="resetData">ล้างข้อมูลกลับเป็นตัวอย่าง</button></section>`}</div>`;
  }
  async function saveSettings(f) {
    const s = S().settings, y = Number(f.year.value), sy = Number(f.showYear.value);
    if (!Number.isInteger(sy) || sy < 2000 || sy > 2700) { toast("ปีบนชื่องานต้องเป็นตัวเลข 4 หลัก เช่น 2026"); return; }
    if (!Number.isInteger(y) || y < 2500 || y > 2700) { toast("ปี พ.ศ. ต้องเป็นตัวเลข เช่น 2570"); return; }
    if (y !== Number(s.year) && !(await ask(`เปลี่ยนเป็นปี ${y}`, S().regs.length
      ? `ใบสมัคร ${S().regs.length} ใบและผลแข่งของปี ${s.year} จะไม่แสดงในหน้านี้จนกว่าจะเปลี่ยนปีกลับ ถ้าต้องการเริ่มงานปีใหม่ ให้ใช้ปุ่ม “เริ่มงานปีใหม่” ด้านล่างแทน`
      : `ข้อมูลใหม่จะเก็บเป็นปี ${y} ส่วนปีบนชื่องานแก้ที่ช่อง “ปีบนชื่องาน”`, "เปลี่ยนปี", S().regs.length > 0))) return;
    const old = Number(s.year);
    ["eventName", "school", "dept"].forEach((n) => { if (f[n].value.trim()) s[n] = f[n].value.trim(); });
    s.year = y; s.showYear = sy;
    const saved = commit("บันทึกข้อมูลงานแล้ว"); render();
    if (y !== old && MF.live && await saved) MF.reload();
  }
  function savePrizes(f) {
    const s = S().settings;
    s.prizes = [0, 1, 2].map((i) => Math.max(0, Math.round(Number(f["p" + i].value) || 0)));
    s.prizeNote = f.prizeNote.value.trim();
    commit("บันทึกเงินรางวัลแล้ว"); render();
  }
  function saveSchedule(f) {
    const v = {}; ["regOpen", "regClose", "listDate", "resultDate", "surveyOpen", "surveyClose"].forEach((n) => (v[n] = f[n].value));
    if (Object.values(v).some((x) => !x)) { toast("กรอกวันที่ให้ครบทุกช่อง"); return; }
    const d = (x) => x.slice(0, 10);
    const chain = [["เปิดรับสมัคร", d(v.regOpen)], ["ปิดรับสมัคร", d(v.regClose)], ["ประกาศรายชื่อ", d(v.listDate)], ["ช่วงแข่งขัน", MF.compStart()],
      ["ประกาศผล", d(v.resultDate)], ["เปิดแบบประเมิน", d(v.surveyOpen)], ["ปิดแบบประเมิน", d(v.surveyClose)]];
    if (v.regClose <= v.regOpen) { toast("เวลาปิดรับสมัครต้องหลังเวลาเปิดรับสมัคร"); return; }
    for (let i = 1; i < chain.length; i++) {
      if (chain[i][1] < chain[i - 1][1]) { toast(`“${chain[i][0]}” ต้องไม่ก่อน “${chain[i - 1][0]}”`); return; }
    }
    if (d(v.resultDate) < MF.compEnd()) { toast("“ประกาศผล” ต้องไม่ก่อนวันแข่งวันสุดท้าย"); return; }
    const s = S().settings;
    ["regOpen", "regClose"].forEach((n) => (s[n] = v[n] + ":00+07:00"));
    ["listDate", "resultDate", "surveyOpen", "surveyClose"].forEach((n) => (s[n] = v[n]));
    commit("บันทึกกำหนดการแล้ว"); render();
  }
  async function startNewYear(f) {
    const y = Number(f.year.value), cur = Number(S().settings.year);
    if (!Number.isInteger(y) || y <= cur || y > 2700) { toast(`ปีใหม่ต้องมากกว่าปีปัจจุบัน (${cur})`); return; }
    const shift = f.shift.checked;
    if (!(await ask("เริ่มงานปี " + y, `ข้อมูลปี ${cur} (ใบสมัคร ผล ประกาศ แบบประเมิน) จะย้ายไปคลัง และหน้างานจะว่าง${shift ? " วันทั้งหมดเลื่อนไป " + (y - cur) + " ปี" : " วันที่ไม่เปลี่ยน"} ย้อนกลับไม่ได้`, "เริ่มงานปีใหม่", true))) return;
    try { await MF.startNewYear(y, shift); } catch (e) { toast(e.message || "เริ่มปีใหม่ไม่สำเร็จ"); return; }
    render(); toast("เริ่มงานปี " + y + " แล้ว");
  }
  /* ส่งออกจากคลังปีเก่า */
  function exportArchive(i, kind) {
    const a = (S().archive || [])[i]; if (!a) return;
    const evs = a.events || [], regs = a.regs || [], name = `${a.eventName || "MathFest"}-${a.showYear || a.year}`;
    const evOf = (id) => evs.find((e) => e.id === id);
    const title = (ev) => (ev ? `${(MF.FAMILIES[ev.family] || {}).name || ev.family} ${ev.level}` : "");
    if (kind === "regs") {
      const rows = [["รหัส", "รายการ", "ชื่อทีม", "เลขประจำตัว", "ชื่อ-สกุล", "ชั้น", "ห้อง", "เลขที่", "เวลาสมัคร", "สถานะ"]];
      regs.forEach((r) => r.members.forEach((m) => rows.push([r.code, title(evOf(r.eventId)), r.teamName || "", m.sid, MF.fullName(m), "ม." + m.grade, m.room, m.no, new Date(r.createdAt).toLocaleString("th-TH"), (STATUS[r.status] || STATUS.registered)[0]])));
      download(`ผู้สมัคร-${name}.csv`, csvText(rows)); toast(`ส่งออก ${rows.length - 1} แถวแล้ว`); return;
    }
    const rows = [["รายการ", "อันดับ", "รหัส", "ชื่อ-สกุล", "ชั้น", "คะแนน/เวลา"]];
    evs.forEach((ev) => {
      const sc = ((a.results || {})[ev.id] || {}).scores || {};
      const list = regs.filter((r) => r.eventId === ev.id && r.status !== "absent" && sc[r.id] !== undefined && sc[r.id] !== "")
        .map((r) => ({ r, score: Number(sc[r.id]) })).sort((x, y) => (ev.family === "rubik" ? x.score - y.score : y.score - x.score));
      list.forEach((x, k) => { x.rank = k && list[k - 1].score === x.score ? list[k - 1].rank : k + 1; });
      list.forEach((x) => rows.push([title(ev), x.rank, x.r.code, x.r.members.map((m) => MF.fullName(m)).join(" และ "), x.r.members.map((m) => "ม." + m.grade + "/" + m.room).join(" , "), fmtNum(x.score)]));
    });
    download(`ผลแข่ง-${name}.csv`, csvText(rows)); toast(`ส่งออก ${rows.length - 1} แถวแล้ว`);
  }
  function saveTeachers(f) {
    const ts = S().teachers;
    for (const t of ts) {
      const nm = f["name_" + t.id].value.trim(), pin = f["pin_" + t.id].value.trim();
      if (!nm) { toast("ชื่อครูห้ามว่าง"); return; }
      if (!/^\d{4}$/.test(pin)) { toast("PIN ของ " + nm + " ต้องเป็นตัวเลข 4 หลัก"); return; }
    }
    ts.forEach((t) => { t.name = f["name_" + t.id].value.trim(); t.pin = f["pin_" + t.id].value.trim(); });
    commit("บันทึกครูแล้ว"); render();
  }

  /* =====================================================================
     ตัวจัดการเหตุการณ์ (delegation)
     ===================================================================== */
  const ACT = {
    copyStuLink, saveQr,
    logout() { sessionStorage.removeItem(SKEY); closeModal(); renderLogin(); },
    async retry() { renderGate(); await MF.reload(); render(); },
    closeModal,
    more() {
      const nav = allowed().filter((r) => !TABS.includes(r.id));
      openModal(`<nav class="moresheet" aria-label="เมนูเพิ่มเติม">${nav.map((r) => `<a href="#/${r.id}"${r.id === route().id ? ' aria-current="page"' : ""}>${ic(r.id)}<span>${r.label}</span></a>`).join("")}
        ${MF.live ? `<a href="${DEPT_SITE}">${ic("out")}<span>กลับเว็บกลุ่มสาระ (${esc(me().name)})</span></a>` : `<button type="button" data-act="logout">${ic("out")}<span>ออกจากระบบ (${esc(me().name)})</span></button>`}</nav>`, "sheetb");
    },
    async phase(b) {
      if (S().settings.phaseMode === "auto") return;
      const p = MF.PHASES.find((x) => x.id === b.dataset.id);
      if (!p || !(await ask("เปลี่ยนสถานะงาน", `เปลี่ยนเป็น “${p.label}” หรือไม่ หน้านักเรียนจะเปลี่ยนตามทันที`, "เปลี่ยนสถานะ"))) return;
      S().settings.phase = p.id; commit("เปลี่ยนสถานะเป็น " + p.label); render();
    },
    mark(b) {
      const r = S().regs.find((x) => x.id === b.dataset.id); if (!r) return;
      r.status = r.status === b.dataset.s ? "registered" : b.dataset.s;
      commit(); drawRegList();
      const again = $(`[data-act="mark"][data-id="${r.id}"][data-s="${b.dataset.s}"]`); if (again) again.focus({ preventScroll: true });
    },
    editReg(b) { openEditReg(b.dataset.id); },
    goRegs(b) { Object.assign(ui, { regEvent: b.dataset.ev, regLevel: "", regStatus: "", regQ: "", regView: "event" }); ui.regOpen.clear(); location.hash = "#/regs"; },
    goResults(b) { ui.resEvent = b.dataset.ev; location.hash = "#/results"; },
    retrySave() { MF.retrySave(); },
    async delReg(b) {
      if (!isAdmin()) return;
      const r = S().regs.find((x) => x.id === b.dataset.id); if (!r) return;
      if (!(await ask("ลบใบสมัคร", `ลบใบสมัคร ${r.code} ของ ${namesPlain(r)} ลบแล้วเรียกคืนไม่ได้`, "ลบ", true))) return;
      S().regs = S().regs.filter((x) => x.id !== r.id);
      const res = S().results[r.eventId]; if (res && res.scores) delete res.scores[r.id];
      commit("ลบใบสมัครแล้ว"); drawRegList();
    },
    moreRegs() { ui.regLimit += 100; drawRegList(); },
    addReg: openAddReg,
    exportRegs,
    rmode(b) { ui.rosterMode = b.dataset.m; render(); },
    printOne() { doPrint(false); },
    printAll() { doPrint(true); },
    pub: null, // จัดการที่ change
    annEdit(b) { if (isAdmin()) openAnn(b.dataset.id); },
    evAdd() { if (isAdmin()) openEvAdd(); },
    evEdit(b) { if (isAdmin()) openEvEdit(b.dataset.id); },
    famDel(b) { famDel(b.dataset.id); },
    tdel(b) { const box = b.closest(".tpick"); if (box) setPick(box, tpickIds(box).filter((x) => x !== b.dataset.id)); },
    async annDel(b) {
      if (!isAdmin()) return;
      const a = (S().announcements || []).find((x) => x.id === b.dataset.id); if (!a) return;
      if (!(await ask("ลบประกาศ", `ลบประกาศ “${a.title}” ลบแล้วเรียกคืนไม่ได้`, "ลบ", true))) return;
      S().announcements = S().announcements.filter((x) => x.id !== a.id); commit("ลบประกาศแล้ว"); render();
    },
    exportSurvey,
    rview(b) { ui.regView = b.dataset.v; ui.regLimit = 100; $$('[data-act="rview"]').forEach((x) => { const on = x === b; x.classList.toggle("on", on); x.setAttribute("aria-pressed", on); }); drawRegList(); },
    svtab(b) { if (!isAdmin()) return; ui.svTab = b.dataset.t; render(); },
    svadd() { draft().questions.push({ id: "q" + Date.now(), text: "" }); render(); const l = $$(".qrow input"); if (l.length) l[l.length - 1].focus(); },
    svdel(b) { draft().questions.splice(Number(b.dataset.i), 1); render(); },
    svmove(b) { const q = draft().questions, i = Number(b.dataset.i), j = i + Number(b.dataset.d); if (j < 0 || j >= q.length) return; [q[i], q[j]] = [q[j], q[i]]; render(); },
    arcRegs(b) { exportArchive(Number(b.dataset.i), "regs"); },
    arcRes(b) { exportArchive(Number(b.dataset.i), "res"); },
    async resetData() {
      if (!(await ask("ล้างข้อมูลกลับเป็นตัวอย่าง", "ข้อมูลที่กรอกไว้ทั้งหมดจะหาย และกู้คืนไม่ได้ ต้องการดำเนินการต่อหรือไม่", "ล้างข้อมูล", true))) return;
      MF.reset(); toast("ล้างข้อมูลแล้ว");
    },
  };
  const CHG = {
    filter(t) {
      ui[t.dataset.key] = t.value; ui.regLimit = 100; ui.regOpen.clear();
      if (route().id === "regs") drawRegList(); else render();
    },
    tadd(t) { const box = t.closest(".tpick"); if (box && t.value) setPick(box, [...tpickIds(box), t.value]); },
    phaseMode(t) { S().settings.phaseMode = t.checked ? "auto" : "manual"; if (!t.checked) S().settings.phase = MF.autoPhase(); commit(t.checked ? "ช่วงงานเปลี่ยนตามวันที่แล้ว" : "เปลี่ยนช่วงงานเองแล้ว"); render(); },
    svfav(t) { draft().askFavorite = t.checked; refreshPreview(); },
    addEv(t) { const ev = MF.eventById(t.value); $("#addMembers").innerHTML = addMembersHtml(ev); },
  };
  const INP = {
    regq(t) { ui.regQ = t.value; ui.regLimit = 100; ui.regOpen.clear(); drawRegList(); },
    score: onScore,
    svq(t) { draft().questions[Number(t.dataset.i)].text = t.value; refreshPreview(); },
    svintro(t) { draft().intro = t.value; refreshPreview(); },
    svroles(t) { draft().roles = t.value.split(/[,，]/).map((x) => x.trim()).filter(Boolean); refreshPreview(); },
    svcomment(t) { draft().commentLabel = t.value; refreshPreview(); },
  };
  const FORMS = {
    login(f) {
      const t = S().teachers.find((x) => x.id === f.t.value);
      if (!t || t.pin !== f.pin.value.trim()) { renderLogin("รหัส PIN ไม่ถูกต้อง", f.t.value); return; }
      sessionStorage.setItem(SKEY, t.id);
      if (!location.hash) location.hash = "#/overview";
      render();
    },
    addReg: submitAddReg,
    editReg: submitEditReg,
    evEdit: submitEvEdit,
    evAdd: submitEvAdd,
    ann(f) {
      if (!isAdmin()) return;
      const title = f.title.value.trim();
      if (!title) { toast("ใส่หัวข้อประกาศ"); return; }
      const list = (S().announcements = S().announcements || []), id = f.dataset.id;
      const a = id && list.find((x) => x.id === id);
      if (a) { a.title = title; a.body = f.body.value.trim(); a.pin = f.pin.checked; }
      else list.push({ id: "a" + Date.now(), at: new Date().toISOString(), pin: f.pin.checked, title, body: f.body.value.trim() });
      commit("บันทึกประกาศแล้ว"); closeModal(); render();
    },
    settings: saveSettings,
    schedule: saveSchedule, prizes: savePrizes,
    newyear: startNewYear,
    survey: saveSurvey,
    teachers: saveTeachers,
  };

  document.addEventListener("click", (e) => {
    const sm = e.target.closest(".egroup > summary");
    if (sm) ui.regOpen.set(sm.parentElement.dataset.ev, !sm.parentElement.open); /* จำว่ากางอยู่ ไม่ให้หุบตอนวาดใหม่ */
    const b = e.target.closest("[data-act]");
    if (b && ACT[b.dataset.act]) { if (b.tagName === "A") e.preventDefault(); ACT[b.dataset.act](b, e); }
    const a = e.target.closest("dialog.modal .moresheet a");
    if (a) closeModal();
  });
  document.addEventListener("change", (e) => {
    const t = e.target;
    if (t.matches && t.matches('input[data-act="pub"]')) { onPublish(t); return; }
    const c = t.closest && t.closest("[data-chg]");
    if (c && CHG[c.dataset.chg]) CHG[c.dataset.chg](c, e);
    if (t.matches && t.matches(".score-input")) flushScores();
  });
  document.addEventListener("input", (e) => {
    const c = e.target.closest && e.target.closest("[data-inp]");
    if (c && INP[c.dataset.inp]) INP[c.dataset.inp](c, e);
  });
  document.addEventListener("submit", (e) => {
    const f = e.target.closest("[data-form]");
    if (f && FORMS[f.dataset.form]) { e.preventDefault(); FORMS[f.dataset.form](f); }
  });
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Enter" || !e.target.matches || !e.target.matches(".score-input")) return;
    e.preventDefault();
    const all = $$(".score-input"), i = all.indexOf(e.target);
    flushScores();
    if (all[i + 1]) { all[i + 1].focus(); all[i + 1].select(); } else { e.target.blur(); toast("กรอกครบทุกแถวแล้ว"); }
  });
  window.addEventListener("hashchange", () => { closeModal(); if (route().id !== "survey") ui.svDraft = null; render(); window.scrollTo(0, 0); });
  window.addEventListener("afterprint", () => { $("#printRoot").innerHTML = ""; });

  /* ข้อมูลเปลี่ยน (แท็บอื่นหรือจากเรา) ให้วาดใหม่ ยกเว้นตอนกำลังพิมพ์ในช่อง */
  MF.subscribe(() => {
    if (muted) return;
    const a = document.activeElement;
    if (a && a.closest && a.closest("#view") && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)) { pendingRender = true; return; }
    render();
  });
  document.addEventListener("focusout", () => {
    if (!pendingRender) return;
    setTimeout(() => { const a = document.activeElement; if (pendingRender && !(a && a.closest && a.closest("#view") && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName))) render(); }, 300);
  });

  /* ไม่มีสิทธิ์หรือมีคนแก้ก่อน: ข้อมูลบนจอจะโหลดใหม่จากฐานข้อมูล  เน็ตหลุด: เก็บไว้แล้วลองส่งใหม่เอง */
  MF.onError((msg) => toast(msg));
  MF.onSaving(drawSaveBar);
  /* กลับมาที่แท็บนี้ ดึงงานล่าสุดของครูคนอื่น ยกเว้นตอนมีหน้าต่างหรือแบบประเมินที่แก้ค้างอยู่ */
  document.addEventListener("visibilitychange", () => { if (!document.hidden && !$("dialog.modal") && !ui.svDraft && !scoreT) MF.refresh(); });
  if (MF.live) renderGate();
  MF.ready.then(() => { document.title = "หลังบ้าน " + MF.title(); render(); });
})();
