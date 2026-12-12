/* MathFest – ข้อมูลกลางของ prototype
   เก็บใน localStorage (ใช้ร่วมกันระหว่างหน้านักเรียน index.html กับหลังบ้าน admin.html)
   ของจริงจะย้ายไป Supabase โดยคง API ชุดนี้ไว้ (ดู PLAN.md) */
(function () {
  const KEY = "mathfest2:v4";

  /* ทุกรายการแข่งแบบคู่ (สมัครคนเดียวก็ได้) แข่งรายการละวัน ช่วงเย็นหลังเลิกเรียน */
  const FAMILIES = {
    sudoku:   { name: "Sudoku",             color: "cobalt",    blurb: "เติมเลข 1–9 ให้ครบ ไม่ซ้ำแถว ไม่ซ้ำหลัก ไม่ซ้ำบล็อก คู่ไหนถูกครบและเร็วสุดชนะ" },
    fastcalc: { name: "คิดเลขเร็ว",         color: "sun",       blurb: "สุ่มเลขโจทย์ 5 ตัวกับผลลัพธ์ 1 ตัว ใช้ + − × ÷ และวงเล็บให้ได้คำตอบ ภายในเวลาที่กำหนด" },
    amath:    { name: "A-Math",             color: "tile",      blurb: "ต่อเบี้ยตัวเลขและเครื่องหมายบนกระดานให้เป็นสมการที่ถูกต้อง เก็บแต้มจากช่องพิเศษ" },
    vedic:    { name: "เวทคณิต",            color: "flamingo",  blurb: "คูณ หาร ยกกำลัง ถอดราก ด้วยเทคนิคคิดในใจแบบเวทคณิต เขียนแค่คำตอบ" },
    thaichess:{ name: "หมากรุกไทย",         color: "mint",      blurb: "แข่งแบบแพ้คัดออก คู่หนึ่งผลัดกันลงกระดานคนละเกม นับแต้มรวมของคู่" },
    go:       { name: "หมากล้อม",           color: "ink",       blurb: "กระดาน 9×9 ล้อมพื้นที่ให้ได้มากกว่าคู่แข่ง คู่หนึ่งผลัดกันลงคนละเกม" },
    rubik:    { name: "รูบิค",              color: "sky",       blurb: "แข่งเดี่ยว รูบิค 3×3 จับเวลา 5 ครั้ง ตัดเร็วสุดและช้าสุดออก เฉลี่ยที่เหลือ" },
    quiz:     { name: "ตอบปัญหาคณิตศาสตร์",  color: "tangerine", blurb: "ตอบคำถามบนจอทีละข้อ รอบคัดเลือกเขียนตอบ รอบชิงกดออด แยกแข่งทีละชั้น" },
  };

  const J = [1, 2, 3], S = [4, 5, 6];
  /* วันแข่งของแต่ละรายการ (ลำดับเดียวกับ FAMILIES) */
  const DAY = { sudoku: "2027-01-13", fastcalc: "2027-01-14", amath: "2027-01-15", vedic: "2027-01-18",
                thaichess: "2027-01-19", go: "2027-01-20", rubik: "2027-01-21", quiz: "2027-01-22" };
  /* ไม่จำกัดจำนวนผู้สมัคร  ครูผู้ดูแลมีได้หลายคน (teachers)  ม.ต้นกับม.ปลายตั้งวันต่างกันได้ (date ของแต่ละรุ่น) */
  const E = (id, family, level, grades, room, teachers, extra = {}) => ({
    id, family, level, grades, date: DAY[family], start: "16:00", end: "17:30", room, teachers: [].concat(teachers),
    teamSize: 2, minSize: 1, open: true, ...extra,
  });

  const EVENTS = [
    E("sudoku-j",    "sudoku",    "ม.ต้น",  J, "ห้อง 341 อาคาร 3", "t2"),
    E("sudoku-s",    "sudoku",    "ม.ปลาย", S, "ห้อง 342 อาคาร 3", "t2"),
    E("fastcalc-j",  "fastcalc",  "ม.ต้น",  J, "ห้อง 341 อาคาร 3", "t3"),
    E("fastcalc-s",  "fastcalc",  "ม.ปลาย", S, "ห้อง 342 อาคาร 3", "t3"),
    E("amath-j",     "amath",     "ม.ต้น",  J, "ห้องสมุด ชั้น 2", ["t9", "t3"]),
    E("amath-s",     "amath",     "ม.ปลาย", S, "ห้องสมุด ชั้น 3", ["t9", "t3"]),
    E("vedic-j",     "vedic",     "ม.ต้น",  J, "ห้อง 343 อาคาร 3", "t4"),
    E("vedic-s",     "vedic",     "ม.ปลาย", S, "ห้อง 344 อาคาร 3", "t4", { date: "2027-01-19" }),
    E("thaichess-j", "thaichess", "ม.ต้น",  J, "ห้องสมุด ชั้น 2", "t5", { end: "18:00" }),
    E("thaichess-s", "thaichess", "ม.ปลาย", S, "ห้องสมุด ชั้น 3", ["t5", "t6"], { end: "18:00" }),
    E("go-j",        "go",        "ม.ต้น",  J, "ห้อง 221 อาคาร 2", "t6", { end: "18:00" }),
    E("rubik-j",     "rubik",     "ม.ต้น",  J, "โถงอาคาร 1", "t8", { end: "16:45", teamSize: 1 }),
    E("rubik-s",     "rubik",     "ม.ปลาย", S, "โถงอาคาร 1", "t8", { start: "16:50", end: "17:40", teamSize: 1 }),
    ...[1, 2, 3, 4, 5, 6].map((g) =>
      E("quiz-m" + g, "quiz", "ม." + g, [g], (g <= 3 ? "หอประชุม ฝั่ง A แถว " : "หอประชุม ฝั่ง B แถว ") + (((g - 1) % 3) + 1), g <= 3 ? ["t7", "t2"] : ["t7"])),
  ];

  /* ชื่อครูเป็นตัวอย่าง แก้ได้ในหลังบ้าน */
  const TEACHERS = [
    { id: "t1", name: "ครูหัวหน้างาน", pin: "0000", role: "admin" },
    { id: "t2", name: "ครูพิมพ์ชนก", pin: "1111", role: "teacher" },
    { id: "t3", name: "ครูอนุชา", pin: "2222", role: "teacher" },
    { id: "t4", name: "ครูกมลวรรณ", pin: "3333", role: "teacher" },
    { id: "t5", name: "ครูธีรวัฒน์", pin: "4444", role: "teacher" },
    { id: "t6", name: "ครูนันทนา", pin: "5555", role: "teacher" },
    { id: "t7", name: "ครูปรเมศวร์", pin: "6666", role: "teacher" },
    { id: "t8", name: "ครูวรรณิภา", pin: "7777", role: "teacher" },
    { id: "t9", name: "ครูสิทธิชัย", pin: "8888", role: "teacher" },
  ];

  /* ลำดับขั้นของงาน ใช้คุมว่าหน้านักเรียนแสดงอะไร */
  const PHASES = [
    { id: "soon",    label: "เร็ว ๆ นี้" },
    { id: "open",    label: "เปิดรับสมัคร" },
    { id: "closed",  label: "ปิดรับสมัคร" },
    { id: "listed",  label: "ประกาศรายชื่อ" },
    { id: "live",    label: "ช่วงแข่งขัน" },
    { id: "results", label: "ประกาศผล" },
    { id: "survey",  label: "ประเมินความพึงพอใจ" },
  ];

  const SETTINGS = {
    eventName: "MathFest",
    year: 2570,                               /* ปี พ.ศ. ที่จัด เปลี่ยนตอนเริ่มปีใหม่ */
    school: "โรงเรียนศรีอยุธยา ในพระอุปถัมภ์ฯ",
    dept: "กลุ่มสาระการเรียนรู้คณิตศาสตร์",
    phaseMode: "manual",                      /* manual = ครูกดเปลี่ยนเอง  auto = เปลี่ยนตามวันที่ตั้งไว้ */
    phase: "open",
    regOpen: "2026-12-14T08:00:00+07:00",
    regClose: "2027-01-08T16:30:00+07:00",
    listDate: "2027-01-12",
    resultDate: "2027-01-25",
    surveyOpen: "2027-01-25",
    surveyClose: "2027-01-29",
    /* ช่วงแข่งขันคำนวณจากวันแข่งของแต่ละรุ่นเอง ไม่ต้องตั้งซ้ำ */
  };

  /* คำถามแบบประเมิน แก้ได้ในหลังบ้าน (ให้คะแนน 1–5) */
  const SURVEY = {
    intro: "แตะคะแนน 1–5 ไม่ต้องใส่ชื่อ",
    roles: ["ผู้แข่งขัน", "ผู้ชม", "ทีมงาน"],
    questions: [
      { id: "overall", text: "ภาพรวมของงานนี้" },
      { id: "org", text: "การจัดงาน ตรงเวลา ไม่สับสน" },
      { id: "fun", text: "ความสนุกและท้าทาย" },
      { id: "venue", text: "สถานที่และอุปกรณ์" },
      { id: "staff", text: "ครูและทีมงาน" },
    ],
    askFavorite: true,
    commentLabel: "อยากบอกอะไรครูอีกไหม",
  };

  /* ---------- สร้างข้อมูลตัวอย่าง (ชื่อสมมติ) ---------- */
  function rng(seed) { return () => (seed = (seed * 16807) % 2147483647) / 2147483647; }
  const FIRST = ["ภูมิ","ปัณณ์","ณัฐ","ธาม","กันต์","พีร์","ภาคิน","ธนกร","ปุณณ","วรเมธ","ชิษณุ","กวิน","ณภัทร","ปวริศ","ธีร์","ศุภกร",
                 "พิมพ์ลดา","ณิชา","กัญญ์","ปภาวี","ธัญชนก","อรณิชา","ชญานิศ","พรรษา","ญาดา","มินตรา","ปาลิตา","ภัทรศยา","เขมิกา","วริศรา","อชิรญา","ณัฐชยา"];
  const LAST = ["ศรีสุข","วงศ์ใหญ่","ทองดี","แก้วมณี","สายบุญ","รุ่งเรือง","จันทร์เพ็ญ","บุญมา","ประเสริฐ","สุขสวัสดิ์","อินทร์แก้ว","พึ่งทอง","นาคประเสริฐ","เพชรรัตน์","ชัยมงคล","ศักดิ์ดี"];

  function seed() {
    const r = rng(20570);
    const pick = (a) => a[Math.floor(r() * a.length)];
    const used = new Set();
    const student = (grade) => {
      let sid; do { sid = String(40000 + Math.floor(r() * 9999)); } while (used.has(sid));
      used.add(sid);
      const fn = pick(FIRST);
      return { sid, prefix: grade <= 3 ? (FIRST.indexOf(fn) < 16 ? "ด.ช." : "ด.ญ.") : (FIRST.indexOf(fn) < 16 ? "นาย" : "นางสาว"),
               first: fn, last: pick(LAST), grade, room: 1 + Math.floor(r() * 13), no: 1 + Math.floor(r() * 40) };
    };
    const regs = [];
    let n = 1;
    const start = new Date("2026-12-14T08:00:00+07:00").getTime();
    /* นักเรียนชุดหนึ่งสมัครหลายรายการ บางคนเปลี่ยนคู่ในแต่ละรายการ */
    const pool = {}; [1, 2, 3, 4, 5, 6].forEach((g) => (pool[g] = Array.from({ length: 6 }, () => student(g))));
    const person = (g, ev, taken) => {
      if (r() < 0.3) { const c = pool[g].filter((p) => !taken.has(p.sid) && !regs.some((x) => x.eventId === ev.id && x.members.some((m) => m.sid === p.sid))
        && !regs.some((x) => x.members.some((m) => m.sid === p.sid) && overlaps(EVENTS.find((e) => e.id === x.eventId), ev)));
        if (c.length) return { ...pick(c) }; }
      return student(g);
    };
    for (const ev of EVENTS) {
      const fill = 5 + Math.floor(r() * 12);
      for (let i = 0; i < fill; i++) {
        const g = pick(ev.grades), taken = new Set();
        const members = Array.from({ length: ev.teamSize > 1 && r() < 0.7 ? 2 : 1 }, () => { const p = person(g, ev, taken); taken.add(p.sid); return p; });
        regs.push({
          id: "r" + n, code: "MF" + String(n).padStart(4, "0"), eventId: ev.id, members,
          teamName: "",
          createdAt: new Date(start + r() * 18 * 864e5).toISOString(), status: "registered",
        });
        n++;
      }
    }
    const surveys = Array.from({ length: 64 }, () => {
      const base = 3 + Math.floor(r() * 3);
      const c = () => Math.max(1, Math.min(5, base + (r() < .2 ? -1 : 0)));
      return { at: new Date("2027-01-25T10:00:00+07:00").getTime() + Math.floor(r() * 3e8),
               grade: 1 + Math.floor(r() * 6), role: pick(["ผู้แข่งขัน", "ผู้แข่งขัน", "ผู้ชม", "ทีมงาน"]),
               ratings: { overall: c(), org: c(), fun: c(), venue: c(), staff: c() },
               favorite: pick(Object.keys(FAMILIES)),
               comment: pick(["", "", "อยากให้มีรอบซ้อมก่อนแข่ง", "สนุกมาก ปีหน้ามาอีก", "ห้องแข่งร้อนไปหน่อย", "อยากให้มีหมากรุกสากลด้วย", "ประกาศผลไวดีครับ", "เวลาแข่งตรงกับคาบสอบย่อย"]) };
    });
    /* คะแนนตัวอย่าง ไว้ดูหน้าประกาศผล (ซ่อนอยู่จนกว่าจะถึงช่วงประกาศผล) ปล่อย 3 รุ่นสุดท้ายไว้ให้ลองกรอกเอง */
    const results = {};
    EVENTS.slice(0, -3).forEach((ev, i) => {
      const scores = {};
      regs.filter((x) => x.eventId === ev.id).forEach((x) => {
        scores[x.id] = ev.family === "rubik" ? +(12 + r() * 40).toFixed(2) : Math.floor(20 + r() * 80);
      });
      results[ev.id] = { scores, published: i % 4 !== 3 };
    });
    return {
      settings: { ...SETTINGS }, families: JSON.parse(JSON.stringify(FAMILIES)), events: EVENTS, teachers: TEACHERS, regs, surveys,
      results, survey: JSON.parse(JSON.stringify(SURVEY)), archive: [],
      announcements: [
        { id: "a1", at: "2026-12-10T09:00:00+07:00", pin: true, title: "เปิดรับสมัคร 14 ธ.ค. 2569 – 8 ม.ค. 2570", body: "รายการแบบทีม 2 คน มีคู่แล้วสมัครพร้อมกันได้เลย ยังไม่มีคู่ก็สมัครคนเดียวไว้ก่อน แล้วเพิ่มชื่อคู่ทีหลังได้ รูบิคแข่งเดี่ยว สมัครได้หลายรายการถ้าเวลาแข่งไม่ชนกัน แข่งเวลา 16.00 น. หลังเลิกเรียน" },
        { id: "a2", at: "2026-12-10T09:05:00+07:00", pin: false, title: "รูบิคนำลูกมาเอง", body: "ผู้แข่งรูบิคนำรูบิค 3×3 มาเอง ลูกต้องไม่มีสติกเกอร์หรือรอยเขียนบอกสี" },
      ],
    };
  }

  /* ---------- store ---------- */
  let state;
  const listeners = new Set();
  function load() {
    try { const raw = localStorage.getItem(KEY); if (raw) return JSON.parse(raw); } catch (e) {}
    return seed();
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
    listeners.forEach((f) => f(state));
  }
  state = load();
  window.addEventListener("storage", (e) => { if (e.key === KEY) { state = load(); listeners.forEach((f) => f(state)); } });

  /* รายการแข่ง (families) อยู่ใน state เพื่อให้หลังบ้านเพิ่ม/แก้ได้ */
  const fams = () => state.families;
  const fam = (ev) => fams()[ev.family] || { name: ev.family, color: "ink", blurb: "" };
  const eventById = (id) => state.events.find((e) => e.id === id);
  const regsFor = (id) => state.regs.filter((r) => r.eventId === id);
  /* ---------- ช่วงงานและวันที่ ---------- */
  const evStart = (e) => new Date(`${e.date}T${e.start}:00+07:00`).getTime();
  const compStart = () => state.events.map((e) => e.date).sort()[0];
  const compEnd = () => state.events.map((e) => e.date).sort().slice(-1)[0];
  const dayStart = (d) => new Date(String(d).slice(0, 10) + "T00:00:00+07:00").getTime();
  /* วันเริ่มของแต่ละช่วง (ช่วง "แข่งขัน" เริ่มวันแข่งรุ่นแรก) */
  function phaseStarts() {
    const st = state.settings, first = state.events.slice().sort((a, b) => evStart(a) - evStart(b))[0];
    return { soon: -Infinity, open: new Date(st.regOpen).getTime(), closed: new Date(st.regClose).getTime(), listed: dayStart(st.listDate),
      live: first ? dayStart(first.date) : Infinity, results: dayStart(st.resultDate), survey: dayStart(st.surveyOpen || st.resultDate) };
  }
  function autoPhase(now = Date.now()) {
    const s = phaseStarts(); let cur = "soon";
    PHASES.forEach((p) => { if (s[p.id] <= now) cur = p.id; });
    return cur;
  }
  const phase = () => (state.settings.phaseMode === "auto" ? autoPhase() : state.settings.phase);
  const phaseIndex = (p = phase()) => PHASES.findIndex((x) => x.id === p);

  /* วันที่ภาษาไทยมี พ.ศ. เสมอ (ยกเว้น year:false) และไม่ตัดบรรทัดกลางวันที่ */
  const NB = "\u00a0", WJ = "\u2060"; /* WJ กันตัดบรรทัดที่ขีดช่วงวันที่ */
  function thaiDate(iso, opt = {}) {
    const d = new Date(String(iso).length === 10 ? iso + "T12:00:00+07:00" : iso);
    const date = d.toLocaleDateString("th-TH", { day: "numeric", month: opt.long ? "long" : "short", year: opt.year === false ? undefined : "numeric" }).replace(/ /g, NB);
    return opt.weekday ? d.toLocaleDateString("th-TH", { weekday: "long" }) + "ที่ " + date : date;
  }
  /* ช่วงวันที่ เช่น 13–22 ม.ค. 2570 */
  function dateRange(a, b, opt = {}) {
    const A = new Date(a + "T12:00:00+07:00"), B = new Date(b + "T12:00:00+07:00");
    if (a === b) return thaiDate(a, opt);
    const m = (d) => d.toLocaleDateString("th-TH", { month: opt.long ? "long" : "short" });
    const y = (d) => d.toLocaleDateString("th-TH", { year: "numeric" }).replace(/\D/g, "");
    const tail = (d) => `${m(d)}${opt.year === false ? "" : NB + y(d)}`.replace(/ /g, NB);
    if (A.getMonth() === B.getMonth() && A.getFullYear() === B.getFullYear()) return `${A.getDate()}${WJ}–${WJ}${B.getDate()}${NB}${tail(B)}`;
    if (A.getFullYear() === B.getFullYear()) return `${A.getDate()}${NB}${m(A)} – ${B.getDate()}${NB}${tail(B)}`;
    return `${thaiDate(a, opt)} – ${thaiDate(b, opt)}`;
  }
  const fullName = (m) => `${m.prefix}${m.first} ${m.last}`;
  const eventTitle = (ev) => `${fam(ev).name} ${ev.level}`;
  const teacherNames = (ev) => (ev.teachers || []).map((id) => (state.teachers.find((t) => t.id === id) || {}).name).filter(Boolean).join(", ") || "ยังไม่กำหนด";
  function overlaps(a, b) { return a.date === b.date && a.start < b.end && b.start < a.end; }

  /* ตรวจก่อนสมัคร คืนข้อความผิดพลาดแรกที่เจอ หรือ null */
  function checkRegistration(eventId, members) {
    const ev = eventById(eventId);
    if (!ev) return "ไม่พบรายการแข่งนี้";
    if (phase() !== "open" || !ev.open) return "รายการนี้ปิดรับสมัครแล้ว";
    if (members.length < 1 || members.length > ev.teamSize) return ev.teamSize > 1 ? `รายการนี้สมัครได้ 1–${ev.teamSize} คน` : "รายการนี้แข่งเดี่ยว สมัครได้คนเดียว";
    for (const m of members) {
      if (!/^\d{5}$/.test(m.sid)) return "เลขประจำตัวนักเรียนต้องเป็นตัวเลข 5 หลัก";
      if (!m.first || !m.last) return "กรอกชื่อและนามสกุลให้ครบ";
      if (!ev.grades.includes(Number(m.grade))) return `${m.first} อยู่ ม.${m.grade} แต่รายการนี้รับ ${ev.level}`;
      const mine = state.regs.filter((r) => r.members.some((x) => x.sid === m.sid));
      if (mine.some((r) => r.eventId === eventId)) return `${m.first} สมัครรายการนี้ไว้แล้ว`;
      const clash = mine.map((r) => eventById(r.eventId)).find((o) => overlaps(o, ev));
      if (clash) return `${m.first} มีแข่ง${eventTitle(clash)} เวลา ${clash.start}–${clash.end} ชนกับรายการนี้`;
    }
    if (new Set(members.map((m) => m.sid)).size !== members.length) return "สมาชิกในทีมซ้ำกัน";
    return null;
  }

  function register(eventId, members, teamName = "") {
    const err = checkRegistration(eventId, members);
    if (err) return { error: err };
    const n = state.regs.reduce((mx, r) => Math.max(mx, Number(r.code.slice(2))), 0) + 1;
    const reg = { id: "r" + Date.now(), code: "MF" + String(n).padStart(4, "0"), eventId,
      members: members.map((m) => ({ ...m, grade: Number(m.grade), room: Number(m.room), no: Number(m.no) })),
      teamName, createdAt: new Date().toISOString(), status: "registered" };
    state.regs.push(reg); save();
    return { reg };
  }

  /* เพิ่มชื่อคู่ทีหลัง (สมัครคนเดียวไว้ก่อน) ตรวจกฎเดียวกับตอนสมัคร */
  function addMember(regId, m) {
    const reg = state.regs.find((r) => r.id === regId);
    if (!reg) return { error: "ไม่พบใบสมัครนี้" };
    const ev = eventById(reg.eventId);
    if (reg.members.length >= ev.teamSize) return { error: "ทีมนี้ครบแล้ว" };
    const others = state.regs; state.regs = others.filter((r) => r !== reg);
    const err = checkRegistration(reg.eventId, [...reg.members, m]);
    state.regs = others;
    if (err) return { error: err };
    reg.members.push({ ...m, grade: Number(m.grade), room: Number(m.room), no: Number(m.no) }); save();
    return { reg };
  }

  /* ---------- เพิ่ม / ลบรายการแข่ง (หลังบ้าน) ---------- */
  const COLORS = ["cobalt", "sun", "tile", "flamingo", "mint", "ink", "sky", "tangerine"];
  const LEVEL_TEMPLATES = {
    js: { label: "ม.ต้น และ ม.ปลาย", levels: [["ม.ต้น", [1, 2, 3]], ["ม.ปลาย", [4, 5, 6]]] },
    j: { label: "ม.ต้น อย่างเดียว", levels: [["ม.ต้น", [1, 2, 3]]] },
    s: { label: "ม.ปลาย อย่างเดียว", levels: [["ม.ปลาย", [4, 5, 6]]] },
    each: { label: "แยกทีละชั้น ม.1–ม.6", levels: [1, 2, 3, 4, 5, 6].map((g) => ["ม." + g, [g]]) },
    all: { label: "รวมทุกชั้น", levels: [["ม.1–6", [1, 2, 3, 4, 5, 6]]] },
  };
  function addFamily({ name, blurb = "", color = "cobalt", teamSize = 2, template = "js", date, start = "16:00", end = "17:30", room = "", teachers = [] }) {
    const id = "f" + Date.now().toString(36);
    state.families[id] = { name, color, blurb };
    LEVEL_TEMPLATES[template].levels.forEach(([level, grades], i) => state.events.push({
      id: `${id}-${i}`, family: id, level, grades, date, start, end, room, teachers: [...teachers], teamSize: Number(teamSize), minSize: 1, open: true }));
    save(); return id;
  }
  function removeFamily(id) {
    const ids = state.events.filter((e) => e.family === id).map((e) => e.id);
    if (state.regs.some((r) => ids.includes(r.eventId))) return "ลบไม่ได้ รายการนี้มีผู้สมัครแล้ว";
    state.events = state.events.filter((e) => e.family !== id); delete state.families[id]; save(); return null;
  }

  /* อันดับจากคะแนน: เรียงมาก→น้อย ยกเว้นรายการจับเวลา (รูบิค) เรียงน้อย→มาก คะแนนเท่ากันได้อันดับเท่ากัน */
  const lowerIsBetter = (ev) => ev.family === "rubik";
  function ranking(eventId) {
    const ev = eventById(eventId);
    const res = state.results[eventId] || { scores: {} };
    const rows = regsFor(eventId).filter((r) => r.status !== "absent" && res.scores[r.id] !== undefined && res.scores[r.id] !== "")
      .map((r) => ({ reg: r, score: Number(res.scores[r.id]) }))
      .sort((a, b) => lowerIsBetter(ev) ? a.score - b.score : b.score - a.score);
    rows.forEach((row, i) => { row.rank = i && rows[i - 1].score === row.score ? rows[i - 1].rank : i + 1; });
    return rows;
  }

  /* เริ่มงานปีใหม่: เก็บข้อมูลปีนี้ไว้ในคลัง ล้างผู้สมัคร ผล ประกาศ แบบประเมิน แล้วเลื่อนวันทั้งหมดไป 1 ปี */
  function startNewYear(newYear, shiftDates = true) {
    const st = state.settings;
    (state.archive ||= []).push({ year: st.year, eventName: st.eventName, savedAt: new Date().toISOString(),
      events: JSON.parse(JSON.stringify(state.events)), regs: state.regs, results: state.results,
      surveys: state.surveys, survey: state.survey, announcements: state.announcements });
    const diff = Number(newYear) - Number(st.year);
    const shift = (iso) => { if (!iso || !shiftDates || !diff) return iso; const y = Number(iso.slice(0, 4)) + diff; return y + iso.slice(4); };
    ["regOpen", "regClose", "listDate", "resultDate", "surveyOpen", "surveyClose"].forEach((k) => (st[k] = shift(st[k])));
    state.events.forEach((e) => (e.date = shift(e.date)));
    st.year = Number(newYear); st.phase = "soon"; st.phaseMode = "manual";
    state.regs = []; state.results = {}; state.surveys = []; state.announcements = [];
    save();
  }

  window.MF = {
    get FAMILIES() { return state.families; }, PHASES, COLORS, LEVEL_TEMPLATES, addMember, addFamily, removeFamily,
    get state() { return state; },
    save, subscribe: (f) => (listeners.add(f), () => listeners.delete(f)),
    reset() { state = seed(); save(); },
    fam, eventById, regsFor, phase, autoPhase, phaseStarts, phaseIndex, fullName, eventTitle, teacherNames, overlaps,
    compStart, compEnd, evStart, thaiDate, dateRange, startNewYear,
    title: () => `${state.settings.eventName} ${state.settings.year}`,
    checkRegistration, register, ranking, lowerIsBetter,
    findBySid: (sid) => state.regs.filter((r) => r.members.some((m) => m.sid === sid)),
  };
})();
