/* หน้านักเรียน MathFest – hash routing + bottom sheet */
(function () {
  const $ = (s, el = document) => el.querySelector(s);
  const view = $("#view");
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const S = () => MF.state;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const ME_KEY = "mathfest2:me";
  const getMe = () => { try { return JSON.parse(localStorage.getItem(ME_KEY)) || []; } catch (e) { return []; } };
  const addMe = (sid) => { const m = getMe().filter((x) => x !== sid); m.unshift(sid); try { localStorage.setItem(ME_KEY, JSON.stringify(m.slice(0, 4))); } catch (e) {} };

  const phase = () => S().settings.phase;
  const pIdx = () => MF.phaseIndex();
  const atLeast = (id) => pIdx() >= MF.phaseIndex(id);
  const families = () => Object.keys(MF.FAMILIES);
  const eventsOf = (f) => S().events.filter((e) => e.family === f);
  const seatsLeft = (ev) => ev.capacity - MF.regsFor(ev.id).length;
  const color = (f) => "c-" + MF.FAMILIES[f].color;
  const dayShort = (iso) => { const d = new Date(iso); return { day: d.getDate(), mon: d.toLocaleDateString("th-TH", { month: "short" }) }; };

  function toast(msg) {
    const t = $("#toast"); t.textContent = msg; t.classList.add("show");
    clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove("show"), 2600);
  }

  /* ================= HOME ================= */
  const SYM = ["π", "√", "∑", "∞", "÷", "×", "+", "−", "=", "%", "≠", "Δ", "θ", "≤", "∫", "!"];
  const WORD = [
    [null, null, null, null, null, null, null],
    ["M", "A", "T", "H", null, null, null],
    [null, null, null, "F", "E", "S", "T"],
    [null, "2", "5", "7", "0", null, null],
    [null, null, null, null, null, null, null],
  ];
  const TILE_C = ["cobalt", "flamingo", "sun", "mint", "sky", "tangerine", "cobalt"];

  function board() {
    let i = 0, html = "";
    WORD.forEach((row, r) => row.forEach((ch, c) => {
      const sym = SYM[(r * 7 + c * 3) % SYM.length];
      const front = ch
        ? `<span class="front c-${r === 3 ? "sun" : TILE_C[(c + r) % TILE_C.length]}">${ch}</span>`
        : `<span class="front">${SYM[(r * 5 + c * 7 + 3) % SYM.length]}</span>`;
      html += `<button class="tile ${ch ? "" : "dim"}" style="--d:${(r + c) * 70}ms" tabindex="-1" aria-hidden="true"><span class="back">${sym}</span>${front}</button>`;
      i++;
    }));
    return `<div class="board" id="board" role="img" aria-label="MATHFEST 2570">${html}</div>`;
  }
  function animateBoard() {
    const tiles = [...document.querySelectorAll("#board .tile")];
    if (reduce) { tiles.forEach((t) => t.classList.add("flip")); return; }
    tiles.forEach((t) => setTimeout(() => t.classList.add("flip"), 250 + parseInt(t.style.getPropertyValue("--d"))));
    // แตะแผ่นป้ายเพื่อพลิกเล่น
    tiles.forEach((t) => t.addEventListener("click", () => {
      t.classList.remove("flip");
      const back = t.querySelector(".back"); back.textContent = Math.floor(Math.random() * 10);
      setTimeout(() => t.classList.add("flip"), 450);
    }));
  }

  function countdownTarget() {
    const st = S().settings;
    switch (phase()) {
      case "soon": return { at: st.regOpen, label: "เปิดรับสมัครในอีก" };
      case "open": return { at: st.regClose, label: "ปิดรับสมัครในอีก" };
      case "closed": case "listed": return { at: st.eventDate, label: "ถึงวันแข่งในอีก" };
      default: return null;
    }
  }
  function cdHTML() {
    const t = countdownTarget(); if (!t) return "";
    return `<div class="countdown" id="cd"><p>${t.label}</p><div class="cd-row">
      <div><b data-u="d">0</b><small>วัน</small></div><div><b data-u="h">0</b><small>ชั่วโมง</small></div>
      <div><b data-u="m">0</b><small>นาที</small></div><div><b data-u="s">0</b><small>วินาที</small></div></div></div>`;
  }
  let cdTimer;
  function tickCountdown() {
    clearInterval(cdTimer);
    const t = countdownTarget(); if (!t || !$("#cd")) return;
    const end = new Date(t.at).getTime();
    const f = () => {
      let s = Math.max(0, Math.floor((end - Date.now()) / 1000));
      const v = { d: Math.floor(s / 86400), h: Math.floor(s % 86400 / 3600), m: Math.floor(s % 3600 / 60), s: s % 60 };
      for (const k in v) { const el = $(`#cd [data-u="${k}"]`); if (el) el.textContent = k === "d" ? v[k] : String(v[k]).padStart(2, "0"); }
    };
    f(); cdTimer = setInterval(f, 1000);
  }

  function heroText() {
    const st = S().settings, ev = MF.thaiDate(st.eventDate, { long: true, year: true, weekday: true });
    const p = phase();
    const lines = {
      soon: ["สัปดาห์คณิตศาสตร์กำลังมา", `แข่ง ${families().length} ประเภท ${S().events.length} รุ่น ${ev} เปิดรับสมัคร ${MF.thaiDate(st.regOpen, { long: true })}`],
      open: ["เลือกสนามที่ใช่ แล้วลงชื่อเลย", `แข่ง ${families().length} ประเภท ${S().events.length} รุ่น แข่ง${ev} สมัครได้คนละไม่เกิน 2 รายการ`],
      closed: ["ปิดรับสมัครแล้ว", `ครูกำลังจัดห้องแข่ง ประกาศรายชื่อ ${MF.thaiDate(st.listDate, { long: true })}`],
      listed: ["รายชื่อผู้แข่งออกแล้ว", `เช็กชื่อ ห้อง และเวลาของตัวเองได้ที่ "ของฉัน" แข่ง${ev}`],
      live: ["วันนี้วันแข่ง", "ดูห้องและเวลาของตัวเอง แล้วไปถึงก่อนเวลา 15 นาที"],
      results: ["ผลการแข่งขันออกแล้ว", "ขอบคุณทุกคนที่มาลงสนาม ดูผลทุกรายการได้เลย"],
      survey: ["ช่วยบอกเราหน่อย ปีหน้าจะได้ดีกว่านี้", "ใช้เวลาไม่ถึง 1 นาที ไม่ต้องใส่ชื่อ"],
    }[p];
    const cta = {
      soon: [`<a class="btn primary" href="#/events">ดูรายการแข่ง</a>`, `<a class="btn" href="#/schedule">กำหนดการ</a>`],
      open: [`<a class="btn primary" href="#/events">สมัครแข่ง</a>`, `<a class="btn" href="#/schedule">กำหนดการ</a>`],
      closed: [`<a class="btn primary" href="#/me">เช็กการสมัคร</a>`, `<a class="btn" href="#/schedule">กำหนดการ</a>`],
      listed: [`<a class="btn primary" href="#/me">ห้องแข่งของฉัน</a>`, `<a class="btn" href="#/events">ดูรายชื่อทุกรายการ</a>`],
      live: [`<a class="btn primary" href="#/me">ห้องแข่งของฉัน</a>`, `<a class="btn" href="#/schedule">ตารางวันนี้</a>`],
      results: [`<a class="btn primary" href="#/results">ดูผลการแข่ง</a>`, `<a class="btn" href="#/survey">ทำแบบประเมิน</a>`],
      survey: [`<a class="btn primary" href="#/survey">ทำแบบประเมิน</a>`, `<a class="btn" href="#/results">ดูผลการแข่ง</a>`],
    }[p];
    return `<div class="hero-copy"><h1>${lines[0]}</h1><p>${esc(lines[1])}</p><div class="hero-cta">${cta.join("")}</div></div>`;
  }

  function trackHTML() {
    const cur = pIdx();
    return `<div class="track" id="track">${MF.PHASES.slice(1).map((p, i) => {
      const idx = i + 1, cls = idx < cur ? "done" : idx === cur ? "now" : "";
      return `<div class="step ${cls}"><span class="n num">${i + 1}</span><h3>${p.label}</h3><small>${MF.thaiDate(p.date, { long: true })}</small></div>`;
    }).join("")}</div>`;
  }

  function noticesHTML() {
    const a = [...S().announcements].sort((x, y) => (y.pin - x.pin) || (new Date(y.at) - new Date(x.at))).slice(0, 3);
    if (!a.length) return "";
    return `<section class="sec"><div class="sec-h"><h2>ประกาศ</h2></div>${a.map((n) => `
      <article class="notice"><h3>${esc(n.title)}</h3><p>${esc(n.body)}</p><small>${MF.thaiDate(n.at, { long: true })}</small></article>`).join("")}</section>`;
  }

  function ticketHTML(f) {
    const F = MF.FAMILIES[f], evs = eventsOf(f);
    const times = [...new Set(evs.map((e) => e.start))].sort();
    return `<button class="ticket ${color(f)}" data-fam="${f}">
      <span class="stub">${MF.glyph(f, 52)}</span>
      <span class="body"><h3>${F.name}</h3><p>${evs[0].teamSize > 1 ? "ทีมละ " + evs[0].teamSize + " คน" : "เดี่ยว"} เริ่ม ${times[0]} น.</p>
      <span class="levels">${evs.map((e) => `<span class="lv ${seatsLeft(e) <= 0 ? "full" : ""}">${e.level}</span>`).join("")}</span></span>
    </button>`;
  }

  function home() {
    view.innerHTML = `
      <section class="hero">${board()}${heroText()}${cdHTML()}</section>
      <section class="sec"><div class="sec-h"><h2>ไทม์ไลน์งาน</h2></div>${trackHTML()}</section>
      ${noticesHTML()}
      <section class="sec"><div class="sec-h"><h2>รายการแข่ง</h2><a href="#/events">ดูทั้งหมด</a></div>
        <div class="tickets">${families().map(ticketHTML).join("")}</div></section>
      ${footHTML()}`;
    animateBoard(); tickCountdown();
    const now = $("#track .now"); if (now) $("#track").scrollLeft = now.offsetLeft - 16;
  }

  /* ================= EVENTS ================= */
  let levelFilter = "all";
  function events() {
    const match = (f) => levelFilter === "all" || eventsOf(f).some((e) => levelFilter === "j" ? e.grades[0] <= 3 : e.grades[0] >= 4);
    view.innerHTML = `
      <div class="page-h"><h1>รายการแข่ง</h1><p>${phase() === "open" ? "แตะรายการเพื่อดูกติกาและสมัคร" : atLeast("listed") ? "แตะรายการเพื่อดูรายชื่อผู้มีสิทธิ์แข่ง" : "แตะรายการเพื่อดูกติกา"}</p></div>
      <div class="filter" role="group" aria-label="กรองระดับชั้น">
        ${[["all", "ทุกระดับ"], ["j", "ม.ต้น"], ["s", "ม.ปลาย"]].map(([k, l]) => `<button class="chip" data-lv="${k}" aria-pressed="${levelFilter === k}">${l}</button>`).join("")}
      </div>
      <div class="tickets">${families().filter(match).map(ticketHTML).join("")}</div>${footHTML()}`;
    view.querySelectorAll("[data-lv]").forEach((b) => b.onclick = () => { levelFilter = b.dataset.lv; events(); });
  }

  /* ================= SHEET ================= */
  const sheet = $("#sheet"), sheetBody = $("#sheet-body");
  let sheetReturn = null;
  function openSheet(html, onClose) {
    sheetBody.innerHTML = html; sheet.hidden = false; sheet.classList.remove("closing");
    document.body.style.overflow = "hidden"; sheetReturn = onClose;
    setTimeout(() => (sheetBody.querySelector("h2") || sheetBody).focus?.(), 50);
  }
  function closeSheet(silent) {
    if (sheet.hidden) return;
    const done = () => { sheet.hidden = true; document.body.style.overflow = ""; };
    if (reduce) done(); else { sheet.classList.add("closing"); setTimeout(done, 240); }
    const cb = sheetReturn; sheetReturn = null; if (!silent && cb) cb();
  }
  sheet.addEventListener("click", (e) => { if (e.target.closest("[data-close]")) closeSheet(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeSheet(); });

  function eventSheet(f) {
    const F = MF.FAMILIES[f], evs = eventsOf(f), p = phase();
    const rows = evs.map((e) => {
      const n = MF.regsFor(e.id).length, left = e.capacity - n;
      let action = "";
      if (p === "open") action = e.open && left > 0 ? `<button class="btn primary" data-reg="${e.id}">สมัคร</button>` : `<span class="tag">${left <= 0 ? "เต็มแล้ว" : "ปิดรับ"}</span>`;
      else if (atLeast("listed")) action = `<button class="btn" data-list="${e.id}">รายชื่อ</button>`;
      return `<div class="lv-row"><div><h4>${e.level}</h4>
        <p>${e.start}–${e.end} น. ${esc(e.room)}</p>
        <p>${p === "open" || p === "soon" ? `ว่าง ${Math.max(0, left)} จาก ${e.capacity} ${e.teamSize > 1 ? "ทีม" : "ที่"}` : `ผู้แข่ง ${n} ${e.teamSize > 1 ? "ทีม" : "คน"}`}</p>
        <div class="seat"><i style="width:${Math.min(100, n / e.capacity * 100)}%"></i></div></div>${action}</div>`;
    }).join("");
    openSheet(`<div class="${color(f)}">
      <div class="ev-head"><span class="ev-badge">${MF.glyph(f, 44)}</span><div><h2 id="sheet-title" tabindex="-1">${F.name}</h2>
      <p>${evs[0].teamSize > 1 ? "แข่งเป็นทีม ทีมละ " + evs[0].teamSize + " คน" : "แข่งเดี่ยว"} ${MF.thaiDate(evs[0].date, { long: true, weekday: true })}</p></div></div>
      <p class="blurb">${F.blurb}</p>
      <div class="lv-list">${rows}</div></div>`, () => { if (location.hash.startsWith("#/event/")) location.hash = "#/events"; });
    sheetBody.querySelectorAll("[data-reg]").forEach((b) => b.onclick = () => regForm(b.dataset.reg));
    sheetBody.querySelectorAll("[data-list]").forEach((b) => b.onclick = () => listSheet(b.dataset.list));
  }

  function listSheet(id) {
    const ev = MF.eventById(id), regs = MF.regsFor(id).slice().sort((a, b) => a.code.localeCompare(b.code));
    sheetBody.innerHTML = `<div class="${color(ev.family)}">
      <div class="ev-head"><span class="ev-badge">${MF.glyph(ev.family, 44)}</span><div><h2 tabindex="-1">${MF.eventTitle(ev)}</h2>
      <p>${ev.start}–${ev.end} น. ${esc(ev.room)}</p></div></div>
      <div class="field" style="margin-top:14px"><span>ค้นหาชื่อ</span><input class="input" id="q" placeholder="พิมพ์ชื่อหรือเลขประจำตัว"></div>
      <ol id="names" style="padding-left:1.6em;margin:14px 0 0"></ol>
      <button class="btn" style="margin-top:16px" data-back="${ev.family}">กลับ</button></div>`;
    const draw = (q = "") => {
      $("#names").innerHTML = regs.filter((r) => r.members.some((m) => (m.first + m.last + m.sid).includes(q)))
        .map((r) => `<li style="padding:6px 0;border-bottom:1px solid var(--line)">${r.members.map((m) => `${esc(MF.fullName(m))} <small style="color:var(--ink-2)">ม.${m.grade}/${m.room}</small>`).join("<br>")}</li>`).join("")
        || `<p class="empty">ไม่พบชื่อนี้ในรายการ</p>`;
    };
    draw(); $("#q").oninput = (e) => draw(e.target.value.trim());
    sheetBody.querySelector("[data-back]").onclick = () => eventSheet(ev.family);
  }

  /* ================= REGISTER ================= */
  function memberFields(i, ev) {
    const g = ev.grades.length === 1 ? `<input type="hidden" name="grade${i}" value="${ev.grades[0]}"><div class="field"><span>ชั้น</span><input class="input" value="ม.${ev.grades[0]}" disabled></div>`
      : `<label class="field"><span>ชั้น</span><select class="select" name="grade${i}" required>${ev.grades.map((g) => `<option value="${g}">ม.${g}</option>`).join("")}</select></label>`;
    const head = ev.teamSize > 1 ? `<h4>สมาชิกคนที่ ${i + 1}</h4>` : "";
    return `<div class="${ev.teamSize > 1 ? "member" : "form"}" style="${ev.teamSize > 1 ? "" : "margin:0"}">${head}
      <label class="field"><span>เลขประจำตัวนักเรียน</span><input class="input num" name="sid${i}" inputmode="numeric" maxlength="5" autocomplete="off" placeholder="5 หลัก" required></label>
      <div class="row2"><label class="field"><span>คำนำหน้า</span><select class="select" name="prefix${i}">${(ev.grades[0] <= 3 ? ["ด.ช.", "ด.ญ.", "นาย", "นางสาว"] : ["นาย", "นางสาว"]).map((p) => `<option>${p}</option>`).join("")}</select></label>
      <label class="field"><span>ชื่อ</span><input class="input" name="first${i}" required></label></div>
      <label class="field"><span>นามสกุล</span><input class="input" name="last${i}" required></label>
      <div class="row">${g}
        <label class="field"><span>ห้อง</span><input class="input num" name="room${i}" inputmode="numeric" maxlength="2" required></label>
        <label class="field"><span>เลขที่</span><input class="input num" name="no${i}" inputmode="numeric" maxlength="2" required></label></div></div>`;
  }

  function regForm(id) {
    const ev = MF.eventById(id);
    sheetBody.innerHTML = `<div class="${color(ev.family)}">
      <div class="ev-head"><span class="ev-badge">${MF.glyph(ev.family, 44)}</span><div><h2 tabindex="-1">สมัคร${MF.eventTitle(ev)}</h2>
      <p>${MF.thaiDate(ev.date, { long: true })} ${ev.start}–${ev.end} น.</p></div></div>
      <form class="form" id="rf" novalidate>
        ${Array.from({ length: ev.teamSize }, (_, i) => memberFields(i, ev)).join("")}
        <div id="ferr"></div>
        <button class="btn primary" type="submit">ยืนยันการสมัคร</button>
        <button class="btn ghost" type="button" data-back>ย้อนกลับ</button>
      </form></div>`;
    sheetBody.querySelector("[data-back]").onclick = () => eventSheet(ev.family);
    const last = getMe()[0];
    if (last) { const pre = MF.findBySid(last)[0]?.members.find((m) => m.sid === last);
      if (pre && ev.grades.includes(pre.grade)) for (const k of ["sid", "prefix", "first", "last", "room", "no", "grade"]) { const el = sheetBody.querySelector(`[name="${k}0"]`); if (el && el.type !== "hidden") el.value = pre[k]; } }
    $("#rf").onsubmit = (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const members = Array.from({ length: ev.teamSize }, (_, i) => ({
        sid: String(fd.get("sid" + i) || "").trim(), prefix: fd.get("prefix" + i), first: String(fd.get("first" + i) || "").trim(),
        last: String(fd.get("last" + i) || "").trim(), grade: Number(fd.get("grade" + i)), room: Number(fd.get("room" + i)), no: Number(fd.get("no" + i)) }));
      if (members.some((m) => !m.room || !m.no)) return showErr("กรอกห้องและเลขที่ให้ครบ");
      const res = MF.register(id, members, ev.teamSize > 1 ? "ทีม " + members[0].first : "");
      if (res.error) return showErr(res.error);
      members.forEach((m) => addMe(m.sid));
      successSheet(res.reg);
    };
    function showErr(msg) {
      const box = $("#ferr"); box.innerHTML = `<p class="err" role="alert">${esc(msg)}</p>`;
      box.firstChild.classList.add("shake");
    }
  }

  function passHTML(reg, isNew) {
    const ev = MF.eventById(reg.eventId);
    const res = S().results[ev.id];
    let rank = "";
    if (atLeast("results") && res?.published) {
      const row = MF.ranking(ev.id).find((x) => x.reg.id === reg.id);
      rank = `<div class="rank">${row ? (row.rank <= 3 ? `ได้อันดับที่ ${row.rank} ยินดีด้วย` : `อันดับที่ ${row.rank}`) : "ไม่มีคะแนนในระบบ"}</div>`;
    }
    const st = reg.status === "checked" ? "รายงานตัวแล้ว" : reg.status === "absent" ? "ขาดแข่ง" : atLeast("listed") ? "มีสิทธิ์แข่ง" : "สมัครแล้ว";
    return `<article class="pass ${color(ev.family)} ${isNew ? "new" : ""}">
      <div class="top"><div><h3>${MF.eventTitle(ev)}</h3><small>${reg.members.map((m) => esc(m.first)).join(" และ ")}</small></div>${MF.glyph(ev.family, 44)}</div>
      <dl><dt>รหัสสมัคร</dt><dd class="code num">${reg.code}</dd>
        <dt>วันแข่ง</dt><dd>${MF.thaiDate(ev.date, { long: true, weekday: true })}</dd>
        <dt>เวลา</dt><dd>${ev.start}–${ev.end} น. รายงานตัว 15 นาทีก่อนแข่ง</dd>
        <dt>สถานที่</dt><dd>${atLeast("listed") ? esc(ev.room) : esc(ev.room) + " (ยืนยันอีกครั้งวันประกาศรายชื่อ)"}</dd>
        <span class="stamp">${st}</span></dl>${rank}</article>`;
  }

  function successSheet(reg) {
    sheetReturn = null; // ปุ่มในหน้านี้พาไปหน้าอื่นเอง
    sheetBody.innerHTML = `<h2 tabindex="-1" style="font-size:26px;padding-top:12px">สมัครเรียบร้อย</h2>
      <p style="color:var(--ink-2);margin-top:6px">แคปหน้าจอนี้เก็บไว้ หรือดูอีกครั้งได้ที่ "ของฉัน" ด้วยเลขประจำตัวนักเรียน</p>
      ${passHTML(reg, true)}
      <div class="hero-cta"><a class="btn primary" href="#/me" data-close>ดูการสมัครของฉัน</a><a class="btn" href="#/events" data-close>สมัครรายการอื่น</a></div>`;
    if (!reduce && navigator.vibrate) navigator.vibrate(30);
  }

  /* ================= SCHEDULE ================= */
  function schedule() {
    const st = S().settings, cur = pIdx();
    const keyDates = [
      { d: st.regOpen, t: "เปิดรับสมัคร", s: "สมัครผ่านเว็บนี้ ถึง " + MF.thaiDate(st.regClose, { long: true }) + " 16:30 น.", p: "open" },
      { d: st.listDate, t: "ประกาศรายชื่อและห้องแข่ง", s: "เช็กชื่อตัวเองที่เมนูของฉัน", p: "listed" },
      { d: st.eventDate, t: "วันแข่งขัน", s: "08:30 น. พิธีเปิดที่หอประชุม", p: "live" },
      { d: st.resultDate, t: "ประกาศผลและเปิดแบบประเมิน", s: "มอบเกียรติบัตรหน้าเสาธง", p: "results" },
    ];
    const mine = new Set(getMe().flatMap((sid) => MF.findBySid(sid).map((r) => r.eventId)));
    const slots = {};
    S().events.forEach((e) => (slots[e.start] ||= []).push(e));
    view.innerHTML = `
      <div class="page-h"><h1>กำหนดการ</h1><p>วันสำคัญ และตารางแข่ง${MF.thaiDate(st.eventDate, { long: true, weekday: true })}</p></div>
      <div class="dates">${keyDates.map((k) => { const d = dayShort(k.d);
        return `<div class="date-row ${MF.phaseIndex(k.p) === cur ? "now" : ""}"><div class="d"><b>${d.day}</b><small>${d.mon}</small></div>
        <div><h3>${k.t}</h3><p>${k.s}</p></div></div>`; }).join("")}</div>
      <section class="sec"><div class="sec-h"><h2>ตารางวันแข่ง</h2></div>
        ${mine.size ? `<p style="font-size:14px;color:var(--ink-2)">กรอบสีชมพูคือรายการที่คุณสมัคร</p>` : ""}
        <div class="slot"><time class="num">08:30</time><div class="slot-items"><div class="sitem"><div><h4>พิธีเปิด</h4><p>หอประชุม ทุกคนที่แข่งเข้าร่วม</p></div></div></div></div>
        ${Object.keys(slots).sort().map((t) => `<div class="slot"><time class="num">${t}</time><div class="slot-items">
          ${slots[t].map((e) => `<button class="sitem ${color(e.family)} ${mine.has(e.id) ? "mine" : ""}" data-fam="${e.family}">
            <span class="gl">${MF.glyph(e.family, 28)}</span><div><h4>${MF.eventTitle(e)}</h4><p>ถึง ${e.end} น. ${esc(e.room)}</p></div></button>`).join("")}
        </div></div>`).join("")}
        <div class="slot"><time class="num">15:30</time><div class="slot-items"><div class="sitem"><div><h4>ปิดงาน</h4><p>คืนอุปกรณ์ที่ยืม</p></div></div></div></div>
      </section>${footHTML()}`;
  }

  /* ================= RESULTS ================= */
  function results() {
    const st = S().settings;
    if (!atLeast("results")) {
      view.innerHTML = `<div class="page-h"><h1>ผลการแข่ง</h1></div>
        <div class="locked">${MF.glyph("quiz", 64)}<h2>ประกาศ ${MF.thaiDate(st.resultDate, { long: true })}</h2>
        <p>ผลทุกรายการจะขึ้นที่นี่พร้อมกัน ระหว่างนี้ฝึกซ้อมไว้ก่อน</p></div>${footHTML()}`;
      return;
    }
    const pub = S().events.filter((e) => S().results[e.id]?.published);
    view.innerHTML = `<div class="page-h"><h1>ผลการแข่ง</h1><p>ประกาศแล้ว ${pub.length} จาก ${S().events.length} รุ่น</p></div>
      <div class="filter">${[["all", "ทุกระดับ"], ["j", "ม.ต้น"], ["s", "ม.ปลาย"]].map(([k, l]) => `<button class="chip" data-lv="${k}" aria-pressed="${levelFilter === k}">${l}</button>`).join("")}</div>
      ${pub.filter((e) => levelFilter === "all" || (levelFilter === "j" ? e.grades[0] <= 3 : e.grades[0] >= 4)).map((e) => {
        const rk = MF.ranking(e.id), by = (n) => rk.filter((x) => x.rank === n);
        const who = (n) => by(n).map((x) => `${x.reg.members.map((m) => esc(m.first + " " + m.last)).join(", ")}<small>ม.${x.reg.members[0].grade}/${x.reg.members[0].room}</small>`).join("") || "–";
        const rest = rk.filter((x) => x.rank > 3 && x.rank <= 6);
        return `<article class="res ${color(e.family)}"><div class="res-h">${MF.glyph(e.family, 30)}<h3>${MF.eventTitle(e)}</h3></div>
          <div class="podium"><div class="pod p2"><div class="who">${who(2)}</div><div class="block">2</div></div>
          <div class="pod p1"><div class="who">${who(1)}</div><div class="block">1</div></div>
          <div class="pod p3"><div class="who">${who(3)}</div><div class="block">3</div></div></div>
          ${rest.length ? `<div class="res-more">ชมเชย: ${rest.map((x) => esc(x.reg.members.map((m) => m.first).join("/"))).join(", ")}</div>` : ""}</article>`;
      }).join("") || `<div class="empty">ยังไม่มีรายการที่ประกาศผล ครูกำลังตรวจคะแนน</div>`}${footHTML()}`;
    view.querySelectorAll("[data-lv]").forEach((b) => b.onclick = () => { levelFilter = b.dataset.lv; results(); });
    // เสาโพเดียมค่อย ๆ ขึ้นเมื่อเลื่อนมาถึง
    const io = new IntersectionObserver((es) => es.forEach((x) => { if (x.isIntersecting) { x.target.classList.add("reveal"); io.unobserve(x.target); } }), { threshold: .4 });
    view.querySelectorAll(".res").forEach((r) => io.observe(r));
  }

  /* ================= SURVEY ================= */
  const QS = [["overall", "ภาพรวมของงานนี้"], ["org", "การจัดงาน ตรงเวลา ไม่สับสน"], ["fun", "ความสนุกและท้าทาย"], ["venue", "ห้องแข่งและอุปกรณ์"], ["staff", "ครูและทีมงาน"]];
  function survey() {
    if (!atLeast("results")) {
      view.innerHTML = `<div class="page-h"><h1>แบบประเมิน</h1></div><div class="locked">${MF.glyph("fastcalc", 64)}
        <h2>เปิด ${MF.thaiDate(S().settings.resultDate, { long: true })}</h2><p>หลังวันแข่ง กลับมาบอกเราหน่อยว่าเป็นอย่างไร</p></div>${footHTML()}`;
      return;
    }
    if (localStorage.getItem("mathfest2:surveyed")) {
      view.innerHTML = `<div class="page-h"><h1>ขอบคุณที่ตอบ</h1><p>คำตอบของคุณถูกส่งถึงครูแล้ว ปีหน้าเจอกันใหม่</p></div>
        <div class="hero-cta"><a class="btn primary" href="#/results">ดูผลการแข่ง</a></div>${footHTML()}`;
      return;
    }
    const ans = { ratings: {}, favorite: null };
    view.innerHTML = `<div class="page-h"><h1>แบบประเมิน</h1><p>แตะคะแนน 1–5 ไม่ต้องใส่ชื่อ</p></div>
      <form id="sv">
        <div class="q"><h3>คุณมางานในฐานะ</h3><div class="filter" style="margin:10px 0 0">${["ผู้แข่งขัน", "ผู้ชม", "ทีมงาน"].map((r, i) => `<button type="button" class="chip" data-role="${r}" aria-pressed="${!i}">${r}</button>`).join("")}</div></div>
        ${QS.map(([k, l]) => `<div class="q"><h3>${l}</h3><div class="scale" data-k="${k}">${[1, 2, 3, 4, 5].map((n) => `<button type="button" data-v="${n}" aria-pressed="false" aria-label="${n} คะแนน">${n}</button>`).join("")}</div>
          <div class="scale-ends"><span>ต้องปรับปรุง</span><span>ดีมาก</span></div></div>`).join("")}
        <div class="q"><h3>ชอบรายการไหนที่สุด</h3><div class="favs">${families().map((f) => `<button type="button" class="${color(f)}" data-fav="${f}" aria-pressed="false">${MF.glyph(f, 30)}${MF.FAMILIES[f].name}</button>`).join("")}</div></div>
        <div class="q"><label class="field"><span>อยากบอกอะไรครูอีกไหม</span><textarea class="textarea" name="comment" maxlength="300"></textarea></label></div>
        <div id="serr" style="margin-top:14px"></div>
        <button class="btn primary" style="margin-top:16px;width:100%">ส่งแบบประเมิน</button>
      </form>${footHTML()}`;
    let role = "ผู้แข่งขัน";
    view.querySelectorAll("[data-role]").forEach((b) => b.onclick = () => { role = b.dataset.role; view.querySelectorAll("[data-role]").forEach((x) => x.setAttribute("aria-pressed", x === b)); });
    view.querySelectorAll(".scale button").forEach((b) => b.onclick = () => {
      const k = b.parentElement.dataset.k; ans.ratings[k] = Number(b.dataset.v);
      b.parentElement.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b));
    });
    view.querySelectorAll("[data-fav]").forEach((b) => b.onclick = () => { ans.favorite = b.dataset.fav; view.querySelectorAll("[data-fav]").forEach((x) => x.setAttribute("aria-pressed", x === b)); });
    $("#sv").onsubmit = (e) => {
      e.preventDefault();
      const miss = QS.filter(([k]) => !ans.ratings[k]);
      if (miss.length) { $("#serr").innerHTML = `<p class="err shake" role="alert">ยังไม่ได้ให้คะแนน: ${miss.map((m) => m[1]).join(", ")}</p>`; return; }
      S().surveys.push({ at: Date.now(), role, grade: null, ratings: ans.ratings, favorite: ans.favorite, comment: new FormData(e.target).get("comment") || "" });
      MF.save(); try { localStorage.setItem("mathfest2:surveyed", "1"); } catch (_) {}
      window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" }); survey(); toast("ส่งแบบประเมินแล้ว");
    };
  }

  /* ================= ME ================= */
  function me() {
    const sid = getMe()[0] || "";
    view.innerHTML = `<div class="page-h"><h1>ของฉัน</h1><p>ใส่เลขประจำตัวนักเรียน เพื่อดูรายการที่สมัคร ห้อง เวลา และผล</p></div>
      <form class="lookup" id="lk"><input class="input num" name="sid" inputmode="numeric" maxlength="5" placeholder="เลขประจำตัว 5 หลัก" value="${esc(sid)}" aria-label="เลขประจำตัวนักเรียน"><button class="btn primary">ค้นหา</button></form>
      <div id="mine"></div>${footHTML()}`;
    const draw = (s) => {
      const regs = s ? MF.findBySid(s) : [];
      $("#mine").innerHTML = !s ? "" : regs.length
        ? `<p style="margin-top:18px;font-weight:600">${esc(MF.fullName(regs[0].members.find((m) => m.sid === s)))} สมัคร ${regs.length} รายการ</p>${regs.map((r) => passHTML(r)).join("")}`
        : `<div class="empty">ยังไม่พบการสมัครของเลข ${esc(s)}${phase() === "open" ? `<br><a class="btn primary" href="#/events">เลือกรายการแข่ง</a>` : ""}</div>`;
    };
    draw(sid);
    $("#lk").onsubmit = (e) => { e.preventDefault(); const s = new FormData(e.target).get("sid").trim(); if (MF.findBySid(s).length) addMe(s); draw(s); };
  }

  /* ================= FOOTER ================= */
  function footHTML() {
    const st = S().settings;
    return `<footer class="foot"><b>${esc(st.eventName)}</b><br>${esc(st.dept)} ${esc(st.school)}
      <div class="demo"><span>ทดลองดูช่วง</span><select id="demo-phase" aria-label="สลับช่วงงานสำหรับทดลอง">${MF.PHASES.map((p) => `<option value="${p.id}" ${p.id === phase() ? "selected" : ""}>${p.label}</option>`).join("")}</select></div>
      <p style="margin-top:8px">ตัวสลับนี้มีเฉพาะ prototype ของจริงครูเปลี่ยนช่วงจาก<a href="admin.html">หลังบ้าน</a></p></footer>`;
  }
  document.addEventListener("change", (e) => {
    if (e.target.id === "demo-phase") { S().settings.phase = e.target.value; MF.save(); toast("เปลี่ยนเป็นช่วง " + MF.PHASES[MF.phaseIndex()].label); }
  });

  /* ================= ROUTER ================= */
  const routes = { "": home, events, schedule, results, survey, me };
  let lastPage = null;
  function route() {
    const [page, arg] = location.hash.replace(/^#\/?/, "").split("/");
    if (page === "event" && MF.FAMILIES[arg]) {
      if (lastPage !== "events") { events(); lastPage = "events"; }
      eventSheet(arg); setTab("events"); return;
    }
    closeSheet(true);
    (routes[page] || home)();
    lastPage = page;
    setTab(page || "home");
    window.scrollTo(0, 0);
  }
  function setTab(t) {
    document.querySelectorAll(".tabbar a").forEach((a) => a.classList.toggle("on", a.dataset.tab === t));
    document.querySelectorAll(".tabbar a").forEach((a) => a.dataset.tab === t ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"));
  }
  document.addEventListener("click", (e) => {
    const t = e.target.closest("[data-fam]");
    if (t) location.hash = "#/event/" + t.dataset.fam;
  });
  window.addEventListener("hashchange", route);
  // ข้อมูลเปลี่ยนจากแท็บหลังบ้าน: วาดหน้าใหม่ (ยกเว้นตอนกำลังกรอกฟอร์มใน sheet)
  MF.subscribe(() => { if (sheet.hidden) { const y = scrollY; (routes[location.hash.replace(/^#\/?/, "").split("/")[0]] || home)(); scrollTo(0, y); } });
  route();
})();
