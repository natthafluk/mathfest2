/* หน้านักเรียน MathFest – hash routing + bottom sheet */
(function () {
  const $ = (s, el = document) => el.querySelector(s);
  const view = $("#view");
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const S = () => MF.state;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const ME_KEY = "mathfest2:me";
  const getMe = () => { try { return JSON.parse(localStorage.getItem(ME_KEY)) || []; } catch (e) { return []; } };
  /* ตัวแรกคือเจ้าของเครื่องคนล่าสุด */
  const mySid = () => getMe()[0] || "";
  const myEvents = () => new Set(mySid() ? MF.findBySid(mySid()).map((r) => r.eventId) : []);
  const addMe = (sid) => { const m = getMe().filter((x) => x !== sid); m.unshift(sid); try { localStorage.setItem(ME_KEY, JSON.stringify(m.slice(0, 4))); } catch (e) {} };

  const phase = () => MF.phase();
  const pIdx = () => MF.phaseIndex();
  const atLeast = (id) => pIdx() >= MF.phaseIndex(id);
  /* เรียงตามลำดับรายการแข่ง (ฐานข้อมูลไม่เก็บลำดับของ families) */
  const families = () => [...new Set(S().events.map((e) => e.family))].filter((f) => MF.FAMILIES[f]);
  const eventsOf = (f) => S().events.filter((e) => e.family === f);
  const D = (iso, o) => MF.thaiDate(iso, o);
  /* รุ่นของรายการในวันหนึ่ง: ถ้าแข่งครบทุกรุ่นในวันเดียวกันไม่ต้องบอกรุ่น */
  const famLabel = (f, evs) => esc(MF.FAMILIES[f].name + (evs.length < eventsOf(f).length ? " " + evs.map((e) => e.level).join(", ") : ""));
  const kindTag = (ev) => `<span class="kind-tag">${ev.teamSize > 1 ? "เดี่ยว/ทีม 2 คน" : "เดี่ยว"}</span>`;
  const famDates = (f) => [...new Set(eventsOf(f).map((e) => e.date))].sort();
  const evT = (ev) => esc(MF.eventTitle(ev));
  const unit = (ev) => (ev.teamSize > 1 ? "ทีม" : "คน");
  const color = (f) => "c-" + MF.FAMILIES[f].color;

  function toast(msg) {
    const t = $("#toast"); t.textContent = msg; t.classList.add("show");
    clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove("show"), 2600);
  }

  /* ================= HOME ================= */
  const SYM = ["π", "√", "∑", "∞", "÷", "×", "+", "−", "=", "%", "≠", "Δ", "θ", "≤", "∫", "!", "φ", "²", "∠", "∴"];
  /* ปีมาจากข้อมูลที่โหลดแล้ว จึงสร้างตอนวาด */
  const WORD = () => [
    [null, null, null, null, null, null, null],
    ["M", "A", "T", "H", null, null, null],
    [null, null, null, "F", "E", "S", "T"],
    [null, ...String(MF.showYear()).split(""), null, null],
    [null, null, null, null, null, null, null],
  ];
  const TILE_C = ["cobalt", "flamingo", "sun", "mint", "sky", "tangerine", "cobalt"];
  /* แต้มมุมเบี้ยแบบ A-Math */
  const PTS = { M: 3, A: 1, T: 1, H: 4, F: 4, E: 1, S: 1, 0: 1, 1: 1, 2: 1, 3: 1, 4: 2, 5: 2, 6: 2, 7: 2, 8: 2, 9: 2 };

  function board() {
    let html = "";
    WORD().forEach((row, r) => row.forEach((ch, c) => {
      const sym = SYM[(r * 7 + c * 3) % SYM.length];
      const front = ch
        ? `<span class="front c-${r === 3 ? "sun" : TILE_C[(c + r) % TILE_C.length]}">${ch}<i class="pts">${PTS[ch]}</i></span>`
        : `<span class="front">${SYM[(r * 5 + c * 7 + 3) % SYM.length]}</span>`;
      html += `<button class="tile ${ch ? "word" : "dim"}" style="--d:${(r + c) * 70}ms" tabindex="-1" aria-hidden="true"><span class="back">${sym}</span>${front}</button>`;
    }));
    return `<div class="board" id="board" role="img" aria-label="MATHFEST ${MF.showYear()}">${html}</div>`;
  }

  /* ฉากหลังของส่วนบน: ตารางกราฟเลื่อนช้า ๆ สูตรคณิตไหลผ่าน และสติกเกอร์ประจำรายการลอยรอบกระดาน */
  const FORMULAS = ["a² + b² = c²", "e^iπ + 1 = 0", "∑ n = n(n+1)/2", "x = (−b ± √Δ) / 2a", "sin²θ + cos²θ = 1", "φ = 1.618…", "∫ x dx = x²/2", "n! = n·(n−1)!"];
  function heroBg() {
    const row = (list) => `<span>${list.map((f) => `<b>${f}</b>`).join("")}</span>`;
    const a = FORMULAS.slice(0, 4), b = FORMULAS.slice(4);
    return `<div class="hero-bg" aria-hidden="true"><div class="hero-grid"></div>
      <div class="formula f1">${row(a)}${row(a)}</div><div class="formula f2">${row(b)}${row(b)}</div>
      ${families().slice(0, 8).map((f, i) => `<span class="stk s${i + 1} ${color(f)}">${MF.glyph(f, 34)}</span>`).join("")}</div>`;
  }

  let boardTimers = [];
  function animateBoard() {
    boardTimers.forEach(clearInterval); boardTimers = [];
    const hero = $(".hero"), tiles = [...document.querySelectorAll("#board .tile")];
    if (reduce) { tiles.forEach((t) => t.classList.add("flip")); return; }
    // พลิกแผ่นหนึ่งแผ่น สลับหน้า/เปลี่ยนสัญลักษณ์ตอนแผ่นพลิกได้ครึ่งทาง
    const spin = (t, text) => {
      t.classList.remove("spin"); void t.offsetWidth; t.classList.add("spin");
      setTimeout(() => { t.classList.add("flip"); if (text !== undefined) t.querySelector(".front").textContent = text; }, 220);
    };
    tiles.forEach((t) => setTimeout(() => spin(t), 250 + parseInt(t.style.getPropertyValue("--d"))));
    tiles.forEach((t) => t.addEventListener("click", () => spin(t, t.classList.contains("dim") ? String(Math.floor(Math.random() * 10)) : undefined)));
    // หยุดขยับเมื่อเลื่อนพ้นส่วนบน ประหยัดแบตมือถือ
    let on = true;
    new IntersectionObserver(([e]) => { on = e.isIntersecting; hero.classList.toggle("off", !on); }).observe(hero);
    const dims = tiles.filter((t) => t.classList.contains("dim")), words = tiles.filter((t) => t.classList.contains("word"));
    boardTimers.push(setInterval(() => {
      if (!on || document.hidden || !document.contains(hero)) return;
      spin(dims[Math.floor(Math.random() * dims.length)], SYM[Math.floor(Math.random() * SYM.length)]);
    }, 650));
    // ทุก 7 วินาที ตัวอักษรพลิกเป็นคลื่นหนึ่งรอบ
    boardTimers.push(setInterval(() => {
      if (!on || document.hidden || !document.contains(hero)) return;
      words.forEach((t, i) => setTimeout(() => spin(t), i * 70));
    }, 7000));
  }

  /* การแข่งแต่ละวัน เรียงตามวัน */
  function compDays() {
    const days = {};
    S().events.forEach((e) => (days[e.date] ||= []).push(e));
    return Object.keys(days).sort().map((d) => ({ date: d, events: days[d], fams: [...new Set(days[d].map((e) => e.family))] }));
  }
  const startOf = (e) => MF.evStart(e);
  const nextEvent = () => S().events.filter((e) => startOf(e) > Date.now()).sort((a, b) => startOf(a) - startOf(b))[0];
  const compRange = () => MF.dateRange(MF.compStart(), MF.compEnd());
  const firstStart = () => Math.min(...S().events.map(startOf));

  function countdownTarget() {
    const st = S().settings;
    switch (phase()) {
      case "soon": return { at: st.regOpen, label: "เปิดรับสมัครในอีก" };
      case "open": return { at: st.regClose, label: "ปิดรับสมัครในอีก" };
      case "closed": case "listed": return { at: firstStart(), label: "เริ่มแข่งวันแรกในอีก" };
      case "live": { const n = nextEvent(); return n ? { at: startOf(n), label: `รายการถัดไป ${esc(MF.FAMILIES[n.family].name)} ในอีก` } : null; }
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
    const st = S().settings, p = phase(), n = families().length, rg = compRange(), sv = MF.surveyState() === "open";
    const d = (iso) => D(iso, { long: true });
    const status = {
      soon: `เปิดรับสมัคร ${d(st.regOpen)}`,
      open: `เปิดรับสมัครถึง ${d(st.regClose)}`,
      closed: `ปิดรับสมัครแล้ว ประกาศรายชื่อ ${d(st.listDate)}`,
      listed: "ประกาศรายชื่อผู้เข้าแข่งขันแล้ว",
      live: "อยู่ระหว่างการแข่งขัน",
      results: "ประกาศผลการแข่งขันแล้ว",
      survey: sv ? "ขอเชิญตอบแบบประเมินความพึงพอใจ" : "ประกาศผลการแข่งขันแล้ว",
    }[p];
    const lines = [`เทศกาลคณิตศาสตร์ ประจำปี ${MF.showYear()}`,
      `การแข่งขันทักษะคณิตศาสตร์ ${n} รายการ ${rg} เวลา 16.00 น. ${status}`];
    const cta = {
      soon: [`<a class="btn sun" href="#/events">ดูรายการแข่ง</a>`, `<a class="btn" href="#/schedule">กำหนดการ</a>`],
      open: [`<a class="btn sun" href="#/events">สมัครแข่ง</a>`, `<a class="btn" href="#/schedule">กำหนดการ</a>`],
      closed: [`<a class="btn sun" href="#/me">ดูใบสมัคร</a>`, `<a class="btn" href="#/schedule">กำหนดการ</a>`],
      listed: [`<a class="btn sun" href="#/me">ดูใบสมัครและสถานที่แข่ง</a>`, `<a class="btn" href="#/events">ดูรายชื่อทุกรายการ</a>`],
      live: [`<a class="btn sun" href="#/me">ดูใบสมัครและสถานที่แข่ง</a>`, `<a class="btn" href="#/schedule">ตารางแข่ง</a>`],
      results: [`<a class="btn sun" href="#/results">ดูผลการแข่ง</a>`, sv ? `<a class="btn" href="#/survey">ทำแบบประเมิน</a>` : `<a class="btn" href="#/me">ดูใบสมัคร</a>`],
      survey: sv ? [`<a class="btn sun" href="#/survey">ทำแบบประเมิน</a>`, `<a class="btn" href="#/results">ดูผลการแข่ง</a>`] : [`<a class="btn sun" href="#/results">ดูผลการแข่ง</a>`, `<a class="btn" href="#/me">ดูใบสมัคร</a>`],
    }[p];
    return `<div class="hero-copy"><p class="hero-school">${esc(S().settings.school)}</p><h1>${lines[0]}</h1><p>${esc(lines[1])}</p><div class="hero-cta">${cta.join("")}</div></div>`;
  }

  /* ---------- กำหนดการ: ส่วนที่ 1 ช่วงงาน ---------- */
  function milestones() {
    const st = S().settings, cur = pIdx(), dm = (iso) => D(iso);
    const hm = (iso) => new Date(iso).toLocaleTimeString("th-TH", { hour: "2-digit", minute: "2-digit" });
    const rows = [
      { p: "open", t: "เปิดรับสมัคร", s: `${dm(st.regOpen)} – ${dm(st.regClose)} ${hm(st.regClose)}${"\u00a0"}น.` },
      { p: "listed", t: "ประกาศรายชื่อและห้องแข่ง", s: dm(st.listDate) },
      { p: "live", t: "แข่งขัน", s: `${compRange()} หลังเลิกเรียน` },
      { p: "results", t: "ประกาศผล", s: dm(st.resultDate) },
      { p: "survey", t: "แบบประเมิน", s: MF.dateRange(String(st.surveyOpen || st.resultDate).slice(0, 10), String(st.surveyClose).slice(0, 10)) },
    ];
    return `<ol class="miles">${rows.map((r) => {
      const now = r.p === phase(), cls = now ? "now" : cur > MF.phaseIndex(r.p) ? "done" : "";
      return `<li class="${cls}"><span class="dot"></span><div><h4>${r.t}${now ? ` <em>ตอนนี้</em>` : ""}</h4><p>${r.s}</p></div></li>`;
    }).join("")}</ol>`;
  }

  /* ---------- กำหนดการ: ส่วนที่ 2 วันแข่งแต่ละรายการ (แถบเลื่อนข้าง) ---------- */
  function dayStrip() {
    const mine = myEvents();
    const nx = nextEvent();
    return `<div class="days" id="days">${compDays().map((d) => {
      const dt = new Date(d.date + "T12:00:00+07:00"), f = d.fams[0], ev0 = d.events.slice().sort((a, b) => a.start.localeCompare(b.start))[0];
      const isMine = d.events.some((e) => mine.has(e.id)), isNext = nx && nx.date === d.date;
      return `<button class="day ${color(f)} ${isNext ? "next" : ""}" data-fam="${f}">
        <span class="wd">${dt.toLocaleDateString("th-TH", { weekday: "short" })}</span>
        <b class="num">${dt.getDate()}</b><span class="mo">${dt.toLocaleDateString("th-TH", { month: "short", year: "numeric" })}</span>
        <span class="dg">${MF.glyph(f, 30)}</span>
        <span class="nm">${d.fams.map((x) => famLabel(x, d.events.filter((e) => e.family === x))).join(", ")}</span>
        <span class="tm">${ev0.start} น.</span>
        ${isMine ? `<span class="mine-dot">สมัครแล้ว</span>` : isNext ? `<span class="mine-dot nx">ถัดไป</span>` : ""}
      </button>`;
    }).join("")}</div>`;
  }

  function noticesHTML() {
    const a = [...S().announcements].sort((x, y) => (y.pin - x.pin) || (new Date(y.at) - new Date(x.at))).slice(0, 3);
    if (!a.length) return "";
    return `<section class="sec"><div class="sec-h"><h2>ประกาศ</h2></div>${a.map((n) => `
      <article class="notice"><h3>${esc(n.title)}</h3><p>${esc(n.body)}</p><small>${D(n.at, { long: true })}</small></article>`).join("")}</section>`;
  }

  function ticketHTML(f) {
    const F = MF.FAMILIES[f], evs = eventsOf(f), ds = famDates(f);
    const when = ds.length === 1 ? `${D(ds[0], { weekday: true })} ${evs[0].start}${"\u00a0"}น.`
      : evs.map((e) => `${esc(e.level)} ${D(e.date)}`).join(" · ");
    return `<button class="ticket ${color(f)}" data-fam="${f}">
      <span class="stub">${MF.glyph(f, 52)}</span>
      <span class="body"><h3>${esc(F.name)} ${kindTag(evs[0])}</h3><p>${when}</p>
      <span class="levels">${evs.map((e) => `<span class="lv">${esc(e.level)}</span>`).join("")}</span></span>
    </button>`;
  }

  /* เงินรางวัล: แท่นรับรางวัล ครูแก้จำนวนเงินได้ในหน้าตั้งค่า */
  function prizeHTML() {
    const st = S().settings, ps = (st.prizes || []).map(Number);
    if (!ps.some((x) => x > 0)) return "";
    return `<section class="sec"><div class="sec-h"><h2>เงินรางวัล</h2></div>
      <ol class="prizes">${ps.map((x, i) => x > 0 ? `<li class="pz${i + 1}"><span class="pz-money"><b>${x.toLocaleString("en-US")}</b> บาท</span><span class="pz-step">รางวัลที่ ${i + 1}</span></li>` : "").join("")}</ol>
      ${st.prizeNote ? `<p class="pz-note">${esc(st.prizeNote)}</p>` : ""}</section>`;
  }

  function home() {
    view.innerHTML = `
      <section class="hero">${heroBg()}<div class="hero-in">${board()}${heroText()}</div></section>
      ${cdHTML()}
      ${prizeHTML()}
      <section class="sec"><div class="sec-h"><h2>กำหนดการ</h2><a href="#/schedule">ดูละเอียด</a></div>
        ${milestones()}
        <h3 class="sub-h">วันแข่งแต่ละรายการ</h3>
        <p class="sub-p">แข่งหลังเลิกเรียน แตะวันเพื่อดูรายละเอียด</p>
        ${dayStrip()}</section>
      ${noticesHTML()}
      <section class="sec"><div class="sec-h"><h2>รายการแข่ง</h2><a href="#/events">ดูทั้งหมด</a></div>
        <div class="tickets">${families().map(ticketHTML).join("")}</div></section>
      ${footHTML()}`;
    animateBoard(); tickCountdown();
    const nx = $("#days .next"); if (nx) $("#days").scrollLeft = nx.offsetLeft - 16;
  }

  /* ================= EVENTS ================= */
  let levelFilter = "all";
  /* รุ่นที่รวม ม.ต้นกับ ม.ปลาย ขึ้นทั้งสองตัวกรอง */
  const inLevel = (e) => levelFilter === "all" || e.grades.some((g) => (levelFilter === "j" ? g <= 3 : g >= 4));
  function events() {
    const match = (f) => levelFilter === "all" || eventsOf(f).some((e) => inLevel(e));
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
  let sheetReturn = null, closeT = null, opener = null;
  let dirty = false; /* กรอกฟอร์มค้างไว้ ถามก่อนปิด */
  const behind = [view, $(".tabbar")];
  /* เปลี่ยนเนื้อหาในแผ่นที่เปิดอยู่ */
  function setSheet(html) {
    dirty = false; stay();
    sheetBody.innerHTML = html; $(".sheet").scrollTop = 0;
    const h = sheetBody.querySelector("h2"); if (h) { h.id = "sheet-title"; h.tabIndex = -1; h.focus({ preventScroll: true }); }
  }
  function openSheet(html, onClose) {
    clearTimeout(closeT);
    if (sheet.hidden) opener = document.activeElement;
    sheet.hidden = false; sheet.classList.remove("closing");
    behind.forEach((x) => (x.inert = true));
    document.body.style.overflow = "hidden"; sheetReturn = onClose;
    setSheet(html);
  }
  function closeSheet(silent) {
    if (sheet.hidden || sheet.classList.contains("closing")) return;
    dirty = false; stay();
    behind.forEach((x) => (x.inert = false));
    document.body.style.overflow = "";
    const done = () => { sheet.hidden = true; sheet.classList.remove("closing"); };
    if (reduce) done(); else { sheet.classList.add("closing"); closeT = setTimeout(done, 240); }
    if (opener && document.contains(opener)) opener.focus({ preventScroll: true });
    const cb = sheetReturn; sheetReturn = null; if (!silent && cb) cb();
  }
  function stay() { const a = $(".leave-ask"); if (a) a.remove(); }
  /* ออกได้เลยถ้าไม่มีอะไรค้าง ถ้ากรอกค้างไว้ให้ถามก่อน */
  function leave(go) {
    if (!dirty) return go();
    if ($(".leave-ask")) return;
    const d = document.createElement("div"); d.className = "leave-ask"; d.setAttribute("role", "alertdialog"); d.setAttribute("aria-label", "ยังไม่ได้ส่ง");
    d.innerHTML = `<p>ยังไม่ได้ส่ง ถ้าออกตอนนี้ข้อมูลที่กรอกไว้จะหาย</p><div class="hero-cta"><button type="button" class="btn primary">กรอกต่อ</button><button type="button" class="btn">ออกเลย</button></div>`;
    $(".sheet").append(d);
    const [keep, out] = d.querySelectorAll("button");
    keep.onclick = stay; out.onclick = () => { dirty = false; stay(); go(); };
    keep.focus();
  }
  sheet.addEventListener("input", (e) => { if (e.target.closest("form")) dirty = true; });
  sheet.addEventListener("click", (e) => { if (e.target.closest("[data-close]")) leave(() => closeSheet()); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !sheet.hidden) { if ($(".leave-ask")) stay(); else leave(() => closeSheet()); } });
  window.addEventListener("beforeunload", (e) => { if (dirty) { e.preventDefault(); e.returnValue = ""; } });

  function eventSheet(f) {
    const F = MF.FAMILIES[f], evs = eventsOf(f), p = phase(), oneDay = famDates(f).length === 1;
    const rows = evs.map((e) => {
      const n = MF.count(e.id);
      let action = "";
      if (p === "open") action = e.open ? `<button class="btn primary" data-reg="${e.id}">สมัคร</button>` : `<span class="tag">ปิดรับ</span>`;
      else if (atLeast("listed")) action = `<button class="btn" data-list="${e.id}">รายชื่อ</button>`;
      return `<div class="lv-row"><div><h4>${esc(e.level)}</h4>
        ${oneDay ? "" : `<p><b>${D(e.date, { long: true, weekday: true })}</b></p>`}
        <p>${e.start}–${e.end}${"\u00a0"}น. ${esc(e.room)}</p>
        <p class="muted">ครูผู้ดูแล ${esc(MF.teacherNames(e))}</p>
        <p class="muted">${p === "soon" ? "ยังไม่เปิดรับสมัคร" : `สมัครแล้ว ${n} ${unit(e)}`}</p></div>${action}</div>`;
    }).join("");
    openSheet(`<div class="${color(f)}">
      <div class="ev-head"><span class="ev-badge">${MF.glyph(f, 44)}</span><div><h2 id="sheet-title" tabindex="-1">${esc(F.name)} ${kindTag(evs[0])}</h2>
      <p>${oneDay ? `${D(evs[0].date, { long: true, weekday: true })} ${evs[0].start}${"\u00a0"}น.` : `ม.ต้นและม.ปลายแข่งคนละวัน ดูวันของแต่ละรุ่นด้านล่าง`}</p></div></div>
      <p class="pair-note">${evs[0].teamSize > 1 ? "แข่งเป็นทีม 2 คน ยังไม่มีคู่ก็สมัครคนเดียวก่อนได้ แล้วเพิ่มชื่อคู่ทีหลัง" : "แข่งเดี่ยว สมัครคนละ 1 ใบ"}</p>
      <p class="blurb">${esc(F.blurb)}</p>
      <div class="lv-list">${rows}</div></div>`, () => { if (location.hash.startsWith("#/event/")) location.hash = "#/events"; });
    sheetBody.querySelectorAll("[data-reg]").forEach((b) => b.onclick = () => regForm(b.dataset.reg));
    sheetBody.querySelectorAll("[data-list]").forEach((b) => b.onclick = () => listSheet(b.dataset.list));
  }

  function listSheet(id) {
    const ev = MF.eventById(id), regs = MF.regsFor(id).slice().sort((a, b) => a.code.localeCompare(b.code));
    setSheet(`<div class="${color(ev.family)}">
      <div class="ev-head"><span class="ev-badge">${MF.glyph(ev.family, 44)}</span><div><h2>${evT(ev)}</h2>
      <p>${D(ev.date, { long: true })} ${ev.start}–${ev.end}${"\u00a0"}น. ${esc(ev.room)}</p></div></div>
      <label class="field" style="margin-top:14px"><span>ค้นหาชื่อ</span><input class="input" id="q" type="search" autocomplete="off" placeholder="พิมพ์ชื่อหรือนามสกุล"></label>
      <ol id="names" style="padding-left:1.6em;margin:14px 0 0"></ol>
      <button class="btn" style="margin-top:16px" data-back="${ev.family}">กลับ</button></div>`);
    const draw = (q = "") => {
      $("#names").innerHTML = regs.filter((r) => r.members.some((m) => (m.first + " " + m.last).includes(q)))
        .map((r) => `<li style="padding:6px 0;border-bottom:1px solid var(--line)">${r.members.map((m) => `${esc(MF.fullName(m))} <small style="color:var(--ink-2)">ม.${m.grade}/${m.room}</small>`).join("<br>")}</li>`).join("")
        || `<p class="empty">ไม่พบชื่อนี้ในรายการ</p>`;
    };
    draw(); $("#q").oninput = (e) => draw(e.target.value.trim().replace(/\s+/g, " "));
    sheetBody.querySelector("[data-back]").onclick = () => eventSheet(ev.family);
  }

  /* ================= REGISTER ================= */
  /* แบบทีม: แสดงช่องคนที่ 2 ไว้เลย (ไม่บังคับ) ถ้าเว้นว่างจะถามยืนยันว่าสมัครคนเดียว และบอกว่าเพิ่มคู่ทีหลังได้ */
  const REQ = `<b class="req" aria-hidden="true">*</b>`;
  function memberFields(i, ev, opt = {}) {
    const need = opt.required !== false, star = need ? REQ : "", rq = need ? " required" : "";
    const g = ev.grades.length === 1 ? `<input type="hidden" name="grade${i}" value="${ev.grades[0]}"><div class="field"><span>ชั้น</span><input class="input" value="ม.${ev.grades[0]}" disabled></div>`
      : `<label class="field"><span>ชั้น${star}</span><select class="select" name="grade${i}"${rq}>${ev.grades.map((g) => `<option value="${g}">ม.${g}</option>`).join("")}</select></label>`;
    return `<fieldset class="member"><legend>${opt.title}</legend>${opt.note ? `<p class="mem-note">${opt.note}</p>` : ""}
      <label class="field"><span>เลขประจำตัวนักเรียน${star}</span><input class="input num" name="sid${i}" inputmode="numeric" maxlength="5" autocomplete="off" placeholder="5 หลัก"${rq}></label>
      <div class="row2"><label class="field"><span>คำนำหน้า${star}</span><select class="select" name="prefix${i}">${(ev.grades[0] <= 3 ? ["ด.ช.", "ด.ญ.", "นาย", "นางสาว"] : ["นาย", "นางสาว"]).map((p) => `<option>${p}</option>`).join("")}</select></label>
      <label class="field"><span>ชื่อ${star}</span><input class="input" name="first${i}"${rq}></label></div>
      <label class="field"><span>นามสกุล${star}</span><input class="input" name="last${i}"${rq}></label>
      <div class="row">${g}
        <label class="field"><span>ห้อง${star}</span><select class="select" name="room${i}"${rq}><option value="">–</option>${Array.from({ length: 13 }, (_, k) => `<option value="${k + 1}">${k + 1}</option>`).join("")}</select></label>
        <label class="field"><span>เลขที่${star}</span><input class="input num" name="no${i}" inputmode="numeric" maxlength="2"${rq}></label></div></fieldset>`;
  }
  const readMember = (fd, i) => ({ sid: String(fd.get("sid" + i) || "").trim(), prefix: fd.get("prefix" + i), first: String(fd.get("first" + i) || "").trim(),
    last: String(fd.get("last" + i) || "").trim(), grade: Number(fd.get("grade" + i)), room: Number(fd.get("room" + i)), no: Number(fd.get("no" + i)) });
  /* ตรวจทีละช่อง ขีดแดงช่องที่ผิดพร้อมบอกเหตุผล แล้วพาไปช่องแรก คืนข้อความสรุป หรือ "" ถ้าครบ */
  const CHECK = [["sid", "เลขประจำตัว", (v) => (!v ? "กรอกช่องนี้" : /^\d{5}$/.test(v) ? "" : "ต้องเป็นตัวเลข 5 หลัก")],
    ["first", "ชื่อ", (v) => (v ? "" : "กรอกช่องนี้")], ["last", "นามสกุล", (v) => (v ? "" : "กรอกช่องนี้")],
    ["room", "ห้อง", (v) => (v ? "" : "เลือกห้อง")], ["no", "เลขที่", (v) => (!v ? "กรอกช่องนี้" : /^\d{1,2}$/.test(v) && Number(v) ? "" : "เป็นตัวเลข")]];
  function checkFields(form, i) {
    const bad = [];
    CHECK.forEach(([k, label, f]) => {
      const el = form.elements[k + i], box = el.closest(".field"), why = f(el.value.trim());
      box.classList.toggle("bad", !!why); el.setAttribute("aria-invalid", !!why);
      box.querySelector(".fe")?.remove();
      if (why) { box.insertAdjacentHTML("beforeend", `<small class="fe">${why}</small>`); bad.push([el, label]); }
    });
    if (!bad.length) return "";
    bad[0][0].focus({ preventScroll: true }); bad[0][0].scrollIntoView({ block: "center", behavior: reduce ? "auto" : "smooth" });
    return `ยังไม่เรียบร้อย ${bad.length} ช่อง: ${bad.map((b) => b[1]).join(", ")}`;
  }
  sheet.addEventListener("input", (e) => { const b = e.target.closest(".field.bad"); if (b) { b.classList.remove("bad"); b.querySelector(".fe")?.remove(); e.target.removeAttribute("aria-invalid"); } });
  function formErr(msg, jump = true) {
    const box = $("#ferr"); box.innerHTML = msg ? `<p class="err shake" role="alert">${esc(msg)}${/สมัครรายการนี้ไว้แล้ว$/.test(msg) ? " ดูได้ที่เมนู “ใบสมัคร” ถ้าไม่ได้สมัครเอง ให้แจ้งครูผู้ดูแลรายการ" : ""}</p>` : "";
    if (msg && jump) box.scrollIntoView({ block: "center", behavior: reduce ? "auto" : "smooth" });
  }

  function regForm(id) {
    const ev = MF.eventById(id), team = ev.teamSize > 1;
    setSheet(`<div class="${color(ev.family)}">
      <div class="ev-head"><span class="ev-badge">${MF.glyph(ev.family, 44)}</span><div><h2>สมัคร${evT(ev)}</h2>
      <p>${D(ev.date, { long: true, weekday: true })} ${ev.start}–${ev.end}${"\u00a0"}น.</p></div></div>
      <form class="form" id="rf" novalidate>
        <p class="req-note">${REQ} ต้องกรอก</p>
        ${memberFields(0, ev, { title: team ? "คนที่ 1" : "ผู้สมัคร" })}
        ${team ? `<div class="mate-toggle" id="mateBox"><p>มีคู่แล้วใส่ชื่อคู่ได้เลย ยังไม่มีคู่สมัครคนเดียวก่อน แล้วเพิ่มชื่อคู่ทีหลังได้</p>
          <button class="btn" type="button" id="addMate" aria-expanded="false">เพิ่มชื่อคู่</button></div>
          <div id="mate" hidden>${memberFields(1, ev, { title: "คนที่ 2 (คู่)" })}</div>` : ""}
        <div id="ferr"></div>
        <div id="solo" hidden class="solo-ask" role="alertdialog" aria-labelledby="soloT">
          <h4 id="soloT">สมัครคนเดียวใช่ไหม</h4>
          <p>รายการนี้แข่งเป็นทีม 2 คน ตอนนี้ยังไม่ได้ใส่ชื่อคู่ สมัครคนเดียวไว้ก่อนได้ แล้วค่อยเพิ่มชื่อคู่ทีหลังที่หน้าใบสมัคร ก่อนปิดรับสมัคร</p>
          <div class="hero-cta"><button class="btn primary" type="button" id="soloYes">ใช่ สมัครคนเดียวก่อน</button><button class="btn" type="button" id="soloNo">กลับไปใส่ชื่อคู่</button></div></div>
        <button class="btn primary" type="submit" id="rfGo">ยืนยันการสมัคร</button>
        <button class="btn ghost" type="button" data-back>ย้อนกลับ</button>
      </form></div>`);
    sheetBody.querySelector("[data-back]").onclick = () => leave(() => eventSheet(ev.family));
    const last = mySid();
    if (last) { const pre = MF.findBySid(last)[0]?.members.find((m) => m.sid === last);
      if (pre && ev.grades.includes(pre.grade)) for (const k of ["sid", "prefix", "first", "last", "room", "no", "grade"]) { const el = sheetBody.querySelector(`[name="${k}0"]`); if (el && el.type !== "hidden") el.value = pre[k] ?? ""; }
      if (pre && ev.grades.includes(pre.grade)) {
        $("#rf .req-note").insertAdjacentHTML("afterend", `<div class="prefilled"><span>เติมข้อมูลของ ${esc(pre.first)} ให้แล้ว</span><button type="button" class="btn">ไม่ใช่ฉัน</button></div>`);
        $(".prefilled .btn").onclick = () => { for (const k of ["sid", "first", "last", "room", "no"]) sheetBody.querySelector(`[name="${k}0"]`).value = ""; $(".prefilled").remove(); sheetBody.querySelector('[name="sid0"]').focus(); };
      } }
    const send = async (members) => {
      const btns = sheetBody.querySelectorAll("#rfGo, #soloYes"); btns.forEach((b) => (b.disabled = true));
      const res = await MF.register(id, members, "");
      btns.forEach((b) => (b.disabled = false));
      if (res.error) { ask.hidden = true; $("#rfGo").hidden = false; return formErr(res.error); }
      dirty = false; addMe(members[0].sid);
      successSheet(res.reg);
    };
    const ask = $("#solo");
    let withMate = false;
    const mateBtn = $("#addMate"), mateBox = $("#mate");
    const setMate = (on) => {
      withMate = on; mateBox.hidden = !on; mateBtn.textContent = on ? "ไม่ใส่คู่ สมัครคนเดียว" : "เพิ่มชื่อคู่";
      mateBtn.setAttribute("aria-expanded", on); mateBox.querySelectorAll("[required]").forEach((x) => (x.disabled = !on));
      if (on) { ask.hidden = true; $("#rfGo").hidden = false; sheetBody.querySelector('[name="sid1"]').focus(); }
    };
    if (mateBtn) { setMate(false); mateBtn.onclick = () => setMate(!withMate); }
    $("#soloNo").onclick = () => setMate(true);
    $("#rf").onsubmit = (e) => {
      e.preventDefault();
      const fd = new FormData(e.target), m0 = readMember(fd, 0), m1 = team && withMate ? readMember(fd, 1) : null;
      const w1 = m1 ? checkFields(e.target, 1) : "", w0 = checkFields(e.target, 0); /* คนที่ 1 ตรวจทีหลังเพื่อให้พาไปช่องแรกสุด */
      if (w0) return formErr(team ? "คนที่ 1 " + w0 : w0, false);
      if (w1) return formErr("คนที่ 2 " + w1, false);
      formErr("");
      if (team && !withMate) { ask.hidden = false; $("#rfGo").hidden = true; $("#soloYes").onclick = () => send([m0]); $("#soloYes").focus(); return; }
      send(m1 ? [m0, m1] : [m0]);
    };
  }

  /* เพิ่มชื่อคู่ทีหลัง จากหน้าใบสมัคร */
  function mateForm(regId) {
    const reg = S().regs.find((r) => r.id === regId), ev = MF.eventById(reg.eventId);
    openSheet(`<div class="${color(ev.family)}">
      <div class="ev-head"><span class="ev-badge">${MF.glyph(ev.family, 44)}</span><div><h2 id="sheet-title" tabindex="-1">เพิ่มชื่อคู่</h2>
      <p>${evT(ev)} รหัส ${esc(reg.code)} ของ ${esc(reg.members[0].first)}</p></div></div>
      <form class="form" id="mf" novalidate><p class="req-note">${REQ} ต้องกรอก</p>${memberFields(1, ev, { title: "คู่ของคุณ" })}
        <div id="ferr"></div><button class="btn primary" type="submit">บันทึกชื่อคู่</button></form></div>`);
    $("#mf").onsubmit = async (e) => {
      e.preventDefault();
      const m = readMember(new FormData(e.target), 1);
      const w = checkFields(e.target, 1);
      if (w) return formErr(w, false);
      const go = $("#mf button[type=submit]"); go.disabled = true;
      const res = await MF.addMember(regId, m);
      go.disabled = false;
      if (res.error) return formErr(res.error);
      dirty = false; closeSheet(true); me(); toast("เพิ่มชื่อคู่แล้ว");
    };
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
      <div class="top"><div><h3>${evT(ev)}</h3><small>${reg.members.map((m) => esc(m.first)).join(" และ ")}${ev.teamSize > 1 && reg.members.length < ev.teamSize ? " (ยังไม่มีคู่)" : ""}</small></div>${MF.glyph(ev.family, 44)}</div>
      <dl><dt>รหัสสมัคร</dt><dd class="code num">${reg.code}</dd>
        <dt>วันแข่ง</dt><dd>${D(ev.date, { long: true, weekday: true })}</dd>
        <dt>เวลา</dt><dd>${ev.start}–${ev.end} น. รายงานตัว 15 นาทีก่อนแข่ง</dd>
        <dt>สถานที่</dt><dd>${atLeast("listed") ? esc(ev.room) : esc(ev.room) + " (ยืนยันอีกครั้งวันประกาศรายชื่อ)"}</dd>
        <span class="stamp">${st}</span></dl>${rank}
      ${phase() === "open" && reg.members.length < ev.teamSize && !isNew ? (!MF.live || reg.token
        ? `<div class="mate-add"><p>ยังไม่มีชื่อคู่ เพิ่มได้ก่อนปิดรับสมัคร</p><button class="btn" data-mate="${reg.id}">เพิ่มชื่อคู่</button></div>`
        : `<div class="mate-add"><p>ยังไม่มีชื่อคู่ เพิ่มชื่อคู่ได้จากเครื่องที่ใช้สมัคร หรือแจ้งครูผู้ดูแลรายการ</p></div>`) : ""}</article>`;
  }

  function successSheet(reg) {
    sheetReturn = null; // ปุ่มในหน้านี้พาไปหน้าอื่นเอง
    setSheet(`<h2 style="font-size:26px;padding-top:12px">สมัครเรียบร้อย</h2>
      <p style="color:var(--ink-2);margin-top:6px">แคปหน้าจอนี้เก็บไว้ หรือดูอีกครั้งได้ที่เมนู "ใบสมัคร" ด้วยเลขประจำตัวนักเรียน</p>
      ${passHTML(reg, true)}
      <div class="hero-cta"><a class="btn primary" href="#/me" data-close>ดูใบสมัครของฉัน</a><a class="btn" href="#/events" data-close>สมัครรายการอื่น</a></div>`);
    if (!reduce && navigator.vibrate) navigator.vibrate(30);
  }

  /* ================= SCHEDULE ================= */
  /* แบบสมุดกำหนดการ: วันที่ตัวใหญ่ด้านซ้าย รายการของวันนั้นเรียงตามเวลาด้านขวา แยกหัวเดือน */
  function agenda(mine) {
    const nx = nextEvent(); let month = "";
    return compDays().map((d) => {
      const dt = new Date(d.date + "T12:00:00+07:00");
      const mo = dt.toLocaleDateString("th-TH", { month: "long", year: "numeric" });
      const head = mo !== month ? `<h3 class="ag-month">${(month = mo)}</h3>` : "";
      const evs = d.events.slice().sort((x, y) => x.start.localeCompare(y.start) || x.grades[0] - y.grades[0]);
      return `${head}<div class="ag-day ${nx && nx.date === d.date ? "next" : ""}">
        <div class="ag-date"><b class="num">${dt.getDate()}</b><span>${dt.toLocaleDateString("th-TH", { weekday: "short" })}</span></div>
        <ul class="ag-list">${evs.map((e) => `<li><button class="ag-item ${color(e.family)} ${mine.has(e.id) ? "mine" : ""}" data-fam="${e.family}">
          <span class="ag-time num">${e.start}<small>${e.end}</small></span>
          <span class="ag-ic">${MF.glyph(e.family, 26)}</span>
          <span class="ag-tx"><b>${evT(e)}</b><small>${esc(e.room)}</small></span>
          ${mine.has(e.id) ? `<span class="ag-me">สมัครแล้ว</span>` : ""}</button></li>`).join("")}</ul></div>`;
    }).join("");
  }
  function schedule() {
    const mine = myEvents();
    view.innerHTML = `
      <div class="page-h"><h1>กำหนดการ</h1><p>ช่วงงานทั้งหมด และวันแข่งของแต่ละรุ่น</p></div>
      ${milestones()}
      <section class="sec"><div class="sec-h"><h2>วันแข่ง</h2></div>
        <p class="sub-p">แข่งหลังเลิกเรียน มาถึงห้องก่อนเวลา 15 นาที แตะรายการเพื่อดูกติกา${mine.size ? " ป้าย “สมัครแล้ว” คือรายการที่คุณสมัครไว้" : ""}</p>
        <div class="agenda">${agenda(mine)}</div>
      </section>${footHTML()}`;
  }

  /* ================= RESULTS ================= */
  function results() {
    const st = S().settings;
    if (!atLeast("results")) {
      view.innerHTML = `<div class="page-h"><h1>ผลการแข่ง</h1></div>
        <div class="locked">${MF.glyph("quiz", 64)}<h2>ประกาศ ${D(st.resultDate, { long: true })}</h2>
        <p>ผลทุกรายการจะขึ้นที่นี่พร้อมกัน ระหว่างนี้ฝึกซ้อมไว้ก่อน</p></div>${footHTML()}`;
      return;
    }
    const pub = S().events.filter((e) => S().results[e.id]?.published);
    view.innerHTML = `<div class="page-h"><h1>ผลการแข่ง</h1><p>ประกาศแล้ว ${pub.length} จาก ${S().events.length} รุ่น</p></div>
      <div class="filter">${[["all", "ทุกระดับ"], ["j", "ม.ต้น"], ["s", "ม.ปลาย"]].map(([k, l]) => `<button class="chip" data-lv="${k}" aria-pressed="${levelFilter === k}">${l}</button>`).join("")}</div>
      ${pub.filter(inLevel).map((e) => {
        const rk = MF.ranking(e.id), by = (n) => rk.filter((x) => x.rank === n);
        const who = (n) => by(n).map((x) => `${x.reg.members.map((m) => esc(m.first + " " + m.last)).join(", ")}<small>ม.${x.reg.members[0].grade}/${x.reg.members[0].room}</small>`).join("") || "–";
        const rest = rk.filter((x) => x.rank > 3 && x.rank <= 6);
        return `<article class="res ${color(e.family)}"><div class="res-h">${MF.glyph(e.family, 30)}<h3>${evT(e)}</h3></div>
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
  /* คำถามมาจากหลังบ้าน (S().survey) ช่วงก่อนเปิดแสดงรายการคำถามให้ดูก่อน */
  const SV = () => S().survey;
  function surveyQuestions() {
    const c = SV();
    return `<div class="q"><h3>คุณมางานในฐานะ</h3><div class="filter" style="margin:10px 0 0">${c.roles.map((r, i) => `<button type="button" class="chip" data-role="${esc(r)}" aria-pressed="${!i}">${esc(r)}</button>`).join("")}</div></div>
      ${c.questions.map((q) => `<div class="q"><h3>${esc(q.text)}</h3><div class="scale" data-k="${esc(q.id)}">${[1, 2, 3, 4, 5].map((n) => `<button type="button" data-v="${n}" aria-pressed="false" aria-label="${n} คะแนน">${n}</button>`).join("")}</div>
        <div class="scale-ends"><span>ต้องปรับปรุง</span><span>ดีมาก</span></div></div>`).join("")}
      ${c.askFavorite ? `<div class="q"><h3>ชอบรายการไหนที่สุด</h3><div class="favs">${families().map((f) => `<button type="button" class="${color(f)}" data-fav="${f}" aria-pressed="false">${MF.glyph(f, 30)}${esc(MF.FAMILIES[f].name)}</button>`).join("")}</div></div>` : ""}
      ${c.commentLabel ? `<div class="q"><label class="field"><span>${esc(c.commentLabel)}</span><textarea class="textarea" name="comment" maxlength="300"></textarea></label></div>` : ""}`;
  }
  function survey() {
    const st = S().settings;
    if (MF.surveyState() === "before") {
      view.innerHTML = `<div class="page-h"><h1>แบบประเมิน</h1><p>ยังไม่เปิดให้ตอบ เปิดวันที่ ${D(st.surveyOpen || st.resultDate, { long: true })} – ${D(st.surveyClose, { long: true })}</p></div>
        <section class="sec"><div class="sec-h"><h2>คำถามที่จะถาม</h2></div><ol class="sv-preview">${SV().questions.map((q) => `<li>${esc(q.text)}</li>`).join("")}</ol></section>${footHTML()}`;
      return;
    }
    if (MF.surveyState() === "closed") {
      view.innerHTML = `<div class="page-h"><h1>แบบประเมิน</h1><p>ปิดรับแล้วเมื่อ ${D(st.surveyClose, { long: true })} ขอบคุณทุกคนที่ตอบ</p></div>
        <div class="hero-cta"><a class="btn primary" href="#/results">ดูผลการแข่ง</a></div>${footHTML()}`;
      return;
    }
    if (localStorage.getItem("mathfest2:surveyed:" + st.year)) {
      view.innerHTML = `<div class="page-h"><h1>ขอบคุณที่ตอบ</h1><p>คำตอบของคุณถูกส่งถึงครูแล้ว ปีหน้าเจอกันใหม่</p></div>
        <div class="hero-cta"><a class="btn primary" href="#/results">ดูผลการแข่ง</a></div>${footHTML()}`;
      return;
    }
    const ans = { ratings: {}, favorite: null }, QS = SV().questions;
    view.innerHTML = `<div class="page-h"><h1>แบบประเมิน</h1><p>${esc(SV().intro)}</p></div>
      <form id="sv">${surveyQuestions()}
        <div id="serr" style="margin-top:14px"></div>
        <button class="btn primary" style="margin-top:16px;width:100%">ส่งแบบประเมิน</button>
      </form>${footHTML()}`;
    let role = SV().roles[0] || "";
    view.querySelectorAll("[data-role]").forEach((b) => b.onclick = () => { role = b.dataset.role; view.querySelectorAll("[data-role]").forEach((x) => x.setAttribute("aria-pressed", x === b)); });
    view.querySelectorAll(".scale button").forEach((b) => b.onclick = () => {
      const k = b.parentElement.dataset.k; ans.ratings[k] = Number(b.dataset.v);
      b.parentElement.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b));
    });
    view.querySelectorAll("[data-fav]").forEach((b) => b.onclick = () => { ans.favorite = b.dataset.fav; view.querySelectorAll("[data-fav]").forEach((x) => x.setAttribute("aria-pressed", x === b)); });
    $("#sv").onsubmit = async (e) => {
      e.preventDefault();
      const miss = QS.filter((q) => !ans.ratings[q.id]);
      if (miss.length) { $("#serr").innerHTML = `<p class="err shake" role="alert">ยังไม่ได้ให้คะแนน: ${miss.map((q) => esc(q.text)).join(", ")}</p>`; return; }
      const go = $("#sv button.primary"); go.disabled = true;
      const res = await MF.submitSurvey({ at: Date.now(), role, grade: null, ratings: ans.ratings, favorite: ans.favorite, comment: new FormData(e.target).get("comment") || "" });
      go.disabled = false;
      if (res.error) { $("#serr").innerHTML = `<p class="err shake" role="alert">${esc(res.error)}</p>`; return; }
      try { localStorage.setItem("mathfest2:surveyed:" + st.year, "1"); } catch (_) {}
      window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" }); survey(); toast("ส่งแบบประเมินแล้ว");
    };
  }

  /* ================= ME ================= */
  function me() {
    const sid = mySid();
    view.innerHTML = `<div class="page-h"><h1>ใบสมัครของฉัน</h1><p>ใส่เลขประจำตัวนักเรียน เพื่อดูรายการที่สมัคร วันเวลา สถานที่ และผลการแข่ง</p></div>
      <form class="lookup" id="lk"><input class="input num" name="sid" inputmode="numeric" maxlength="5" placeholder="เลขประจำตัว 5 หลัก" value="${esc(sid)}" aria-label="เลขประจำตัวนักเรียน"><button class="btn primary">ค้นหา</button></form>
      <div id="mine" aria-live="polite"></div>${footHTML()}`;
    const box = $("#mine");
    const draw = async (s) => {
      if (!s) { box.innerHTML = ""; return; }
      if (!/^\d{5}$/.test(s)) { box.innerHTML = `<p class="err" style="margin-top:16px">เลขประจำตัวต้องเป็นตัวเลข 5 หลัก</p>`; return; }
      const { regs, error } = await MF.lookupSid(s);
      if (error) { box.innerHTML = `<p class="err" role="alert" style="margin-top:16px">${esc(error)}</p>`; return; }
      if (regs.length) addMe(s);
      box.innerHTML = regs.length
        ? `<p style="margin-top:18px;font-weight:600">${esc(MF.fullName(regs[0].members.find((m) => m.sid === s)))} สมัคร ${regs.length} รายการ</p>${regs.map((r) => passHTML(r)).join("")}
          <button type="button" class="btn ghost forget" data-forget>ไม่ใช่ฉัน ล้างออกจากเครื่องนี้</button>`
        : `<div class="empty">ยังไม่พบการสมัครของเลข ${esc(s)}${phase() === "open" ? `<br><a class="btn primary" href="#/events">เลือกรายการแข่ง</a>` : ""}</div>`;
    };
    draw(sid);
    box.addEventListener("click", async (e) => {
      const b = e.target.closest("[data-mate]"); if (b) mateForm(b.dataset.mate);
      if (e.target.closest("[data-forget]")) {
        try { localStorage.removeItem(ME_KEY); } catch (_) {}
        await MF.forgetDevice(); me(); toast("ล้างแล้ว ใบสมัครยังอยู่ในระบบ");
      }
    });
    $("#lk").onsubmit = (e) => { e.preventDefault(); draw(new FormData(e.target).get("sid").trim()); };
  }

  /* ================= FOOTER ================= */
  function footHTML() {
    const st = S().settings;
    return `<footer class="foot"><b>${esc(MF.title())}</b><br>${esc(st.dept)} ${esc(st.school)}
      ${MF.live ? "" : `<div class="demo"><span>ทดลองดูช่วง</span><select id="demo-phase" aria-label="สลับช่วงงานสำหรับทดลอง">${MF.PHASES.map((p) => `<option value="${p.id}" ${p.id === phase() ? "selected" : ""}>${p.label}</option>`).join("")}</select></div>
      <p style="margin-top:8px">ตัวสลับนี้มีเฉพาะหน้าตัวอย่าง ของจริงครูเปลี่ยนช่วงจาก<a href="admin.html">หลังบ้าน</a></p>`}</footer>`;
  }
  document.addEventListener("change", (e) => {
    if (e.target.id === "demo-phase") { S().settings.phaseMode = "manual"; S().settings.phase = e.target.value; MF.save(); toast("เปลี่ยนเป็นช่วง " + MF.PHASES[MF.phaseIndex()].label); }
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
  /* กดย้อนกลับของเครื่องระหว่างกรอกฟอร์ม: กลับมาที่เดิมก่อนแล้วถาม */
  let here = location.hash;
  window.addEventListener("hashchange", () => {
    if (dirty && location.hash !== here) {
      const to = location.hash; history.pushState(null, "", here || "#/");
      leave(() => { if (to === here) return; location.hash = to; }); return;
    }
    here = location.hash; route();
  });
  // ข้อมูลเปลี่ยนจากแท็บหลังบ้าน: วาดหน้าใหม่ (ยกเว้นตอนกำลังกรอกฟอร์มใน sheet)
  MF.subscribe(() => { if (sheet.hidden) { const y = scrollY; (routes[location.hash.replace(/^#\/?/, "").split("/")[0]] || home)(); scrollTo(0, y); } });
  MF.ready.then(() => {
    if (MF.auth === "error") {
      view.innerHTML = `<div class="empty" style="margin-top:40px">โหลดข้อมูลไม่สำเร็จ ตรวจอินเทอร์เน็ตแล้วลองใหม่<br><button class="btn primary" id="again">ลองใหม่</button></div>`;
      $("#again").onclick = () => location.reload();
      return;
    }
    document.title = MF.title();
    route();
  });
})();
