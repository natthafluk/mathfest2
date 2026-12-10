/* MathFest – ข้อมูลกลางของ prototype
   เก็บใน localStorage (ใช้ร่วมกันระหว่างหน้านักเรียน index.html กับหลังบ้าน admin.html)
   ของจริงจะย้ายไป Supabase โดยคง API ชุดนี้ไว้ (ดู PLAN.md) */
(function () {
  const KEY = "mathfest2:v2";

  /* ทุกรายการแข่งแบบคู่ (สมัครคนเดียวก็ได้) แข่งรายการละวัน ช่วงเย็นหลังเลิกเรียน */
  const FAMILIES = {
    sudoku:   { name: "Sudoku",             color: "cobalt",    blurb: "เติมเลข 1–9 ให้ครบ ไม่ซ้ำแถว ไม่ซ้ำหลัก ไม่ซ้ำบล็อก คู่ไหนถูกครบและเร็วสุดชนะ" },
    fastcalc: { name: "คิดเลขเร็ว",         color: "sun",       blurb: "สุ่มเลขโจทย์ 5 ตัวกับผลลัพธ์ 1 ตัว ใช้ + − × ÷ และวงเล็บให้ได้คำตอบ ภายในเวลาที่กำหนด" },
    amath:    { name: "A-Math",             color: "tile",      blurb: "ต่อเบี้ยตัวเลขและเครื่องหมายบนกระดานให้เป็นสมการที่ถูกต้อง เก็บแต้มจากช่องพิเศษ" },
    vedic:    { name: "เวทคณิต",            color: "flamingo",  blurb: "คูณ หาร ยกกำลัง ถอดราก ด้วยเทคนิคคิดในใจแบบเวทคณิต เขียนแค่คำตอบ" },
    thaichess:{ name: "หมากรุกไทย",         color: "mint",      blurb: "แข่งแบบแพ้คัดออก คู่หนึ่งผลัดกันลงกระดานคนละเกม นับแต้มรวมของคู่" },
    go:       { name: "หมากล้อม",           color: "ink",       blurb: "กระดาน 9×9 ล้อมพื้นที่ให้ได้มากกว่าคู่แข่ง คู่หนึ่งผลัดกันลงคนละเกม" },
    rubik:    { name: "รูบิค",              color: "sky",       blurb: "รูบิค 3×3 จับเวลา ตัดเร็วสุดและช้าสุดออก เฉลี่ยที่เหลือ ใช้เวลาเฉลี่ยของคู่" },
    quiz:     { name: "ตอบปัญหาคณิตศาสตร์",  color: "tangerine", blurb: "ตอบคำถามบนจอทีละข้อ รอบคัดเลือกเขียนตอบ รอบชิงกดออด แยกแข่งทีละชั้น" },
  };

  const J = [1, 2, 3], S = [4, 5, 6];
  /* วันแข่งของแต่ละรายการ (ลำดับเดียวกับ FAMILIES) */
  const DAY = { sudoku: "2027-01-13", fastcalc: "2027-01-14", amath: "2027-01-15", vedic: "2027-01-18",
                thaichess: "2027-01-19", go: "2027-01-20", rubik: "2027-01-21", quiz: "2027-01-22" };
  const E = (id, family, level, grades, room, teacher, extra = {}) => ({
    id, family, level, grades, date: DAY[family], start: "16:00", end: "17:30", room, teacher,
    teamSize: 2, minSize: 1, capacity: 20, open: true, ...extra,
  });

  const EVENTS = [
    E("sudoku-j",    "sudoku",    "ม.ต้น",  J, "ห้อง 341 อาคาร 3", "t2"),
    E("sudoku-s",    "sudoku",    "ม.ปลาย", S, "ห้อง 342 อาคาร 3", "t2"),
    E("fastcalc-j",  "fastcalc",  "ม.ต้น",  J, "ห้อง 341 อาคาร 3", "t3"),
    E("fastcalc-s",  "fastcalc",  "ม.ปลาย", S, "ห้อง 342 อาคาร 3", "t3"),
    E("amath-j",     "amath",     "ม.ต้น",  J, "ห้องสมุด ชั้น 2", "t9", { capacity: 16 }),
    E("amath-s",     "amath",     "ม.ปลาย", S, "ห้องสมุด ชั้น 3", "t9", { capacity: 16 }),
    E("vedic-j",     "vedic",     "ม.ต้น",  J, "ห้อง 343 อาคาร 3", "t4"),
    E("vedic-s",     "vedic",     "ม.ปลาย", S, "ห้อง 344 อาคาร 3", "t4"),
    E("thaichess-j", "thaichess", "ม.ต้น",  J, "ห้องสมุด ชั้น 2", "t5", { end: "18:00", capacity: 16 }),
    E("thaichess-s", "thaichess", "ม.ปลาย", S, "ห้องสมุด ชั้น 3", "t5", { end: "18:00", capacity: 16 }),
    E("go-j",        "go",        "ม.ต้น",  J, "ห้อง 221 อาคาร 2", "t6", { end: "18:00", capacity: 12 }),
    E("rubik-j",     "rubik",     "ม.ต้น",  J, "โถงอาคาร 1", "t8", { end: "16:45" }),
    E("rubik-s",     "rubik",     "ม.ปลาย", S, "โถงอาคาร 1", "t8", { start: "16:50", end: "17:40" }),
    ...[1, 2, 3, 4, 5, 6].map((g) =>
      E("quiz-m" + g, "quiz", "ม." + g, [g], (g <= 3 ? "หอประชุม ฝั่ง A แถว " : "หอประชุม ฝั่ง B แถว ") + (((g - 1) % 3) + 1), "t7", { capacity: 12 })),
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
    { id: "soon",    label: "เร็ว ๆ นี้",       date: "2026-12-14" },
    { id: "open",    label: "เปิดรับสมัคร",     date: "2026-12-14" },
    { id: "closed",  label: "ปิดรับสมัคร",      date: "2027-01-08" },
    { id: "listed",  label: "ประกาศรายชื่อ",    date: "2027-01-12" },
    { id: "live",    label: "ช่วงแข่งขัน",      date: "2027-01-13" },
    { id: "results", label: "ประกาศผล",        date: "2027-01-25" },
    { id: "survey",  label: "ประเมินความพึงพอใจ", date: "2027-01-25" },
  ];

  const SETTINGS = {
    eventName: "MathFest 2570",
    school: "โรงเรียนศรีอยุธยา ในพระอุปถัมภ์ฯ",
    dept: "กลุ่มสาระการเรียนรู้คณิตศาสตร์",
    phase: "open",
    regOpen: "2026-12-14T08:00:00+07:00",
    regClose: "2027-01-08T16:30:00+07:00",
    listDate: "2027-01-12",
    eventDate: "2027-01-13T16:00:00+07:00",   /* วันแข่งวันแรก */
    compEnd: "2027-01-22",                    /* วันแข่งวันสุดท้าย */
    resultDate: "2027-01-25",
    surveyClose: "2027-01-29",
    maxPerStudent: 3,                         /* สมัครได้กี่รายการต่อคน */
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
               first: fn, last: pick(LAST), grade, room: 1 + Math.floor(r() * 12), no: 1 + Math.floor(r() * 40) };
    };
    const regs = [];
    let n = 1;
    const start = new Date("2026-12-14T08:00:00+07:00").getTime();
    for (const ev of EVENTS) {
      const fill = Math.floor(ev.capacity * (0.35 + r() * 0.6));
      for (let i = 0; i < fill; i++) {
        const g = pick(ev.grades);
        const members = Array.from({ length: r() < 0.7 ? 2 : 1 }, () => student(g));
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
      return { at: new Date("2027-01-18T10:00:00+07:00").getTime() + Math.floor(r() * 3e8),
               grade: 1 + Math.floor(r() * 6), role: "ผู้แข่งขัน",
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
      settings: { ...SETTINGS }, events: EVENTS, teachers: TEACHERS, regs, surveys,
      results,
      announcements: [
        { id: "a1", at: "2026-12-10T09:00:00+07:00", pin: true, title: "เปิดรับสมัคร 14 ธ.ค. – 8 ม.ค.", body: "ทุกรายการแข่งแบบคู่ มีคู่แล้วสมัครพร้อมกันได้เลย ยังไม่มีคู่ก็สมัครคนเดียวได้ แข่งรายการละวัน 16:00 น. หลังเลิกเรียน" },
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

  const fam = (ev) => FAMILIES[ev.family];
  const eventById = (id) => state.events.find((e) => e.id === id);
  const regsFor = (id) => state.regs.filter((r) => r.eventId === id);
  const phaseIndex = (p = state.settings.phase) => PHASES.findIndex((x) => x.id === p);
  const fullName = (m) => `${m.prefix}${m.first} ${m.last}`;
  const eventTitle = (ev) => `${fam(ev).name} ${ev.level}`;
  const overlaps = (a, b) => a.date === b.date && a.start < b.end && b.start < a.end;

  /* ตรวจก่อนสมัคร คืนข้อความผิดพลาดแรกที่เจอ หรือ null */
  function checkRegistration(eventId, members) {
    const ev = eventById(eventId);
    if (!ev) return "ไม่พบรายการแข่งนี้";
    if (state.settings.phase !== "open" || !ev.open) return "รายการนี้ปิดรับสมัครแล้ว";
    if (regsFor(eventId).length >= ev.capacity) return "รายการนี้เต็มแล้ว";
    if (members.length < (ev.minSize || ev.teamSize) || members.length > ev.teamSize) return `รายการนี้สมัครได้ ${ev.minSize || ev.teamSize}–${ev.teamSize} คน`;
    for (const m of members) {
      if (!/^\d{5}$/.test(m.sid)) return "เลขประจำตัวนักเรียนต้องเป็นตัวเลข 5 หลัก";
      if (!m.first || !m.last) return "กรอกชื่อและนามสกุลให้ครบ";
      if (!ev.grades.includes(Number(m.grade))) return `${m.first} อยู่ ม.${m.grade} แต่รายการนี้รับ ${ev.level}`;
      const mine = state.regs.filter((r) => r.members.some((x) => x.sid === m.sid));
      if (mine.some((r) => r.eventId === eventId)) return `${m.first} สมัครรายการนี้ไว้แล้ว`;
      const max = state.settings.maxPerStudent || 3;
      if (mine.length >= max) return `${m.first} สมัครครบ ${max} รายการแล้ว`;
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

  window.MF = {
    FAMILIES, PHASES,
    get state() { return state; },
    save, subscribe: (f) => (listeners.add(f), () => listeners.delete(f)),
    reset() { state = seed(); save(); },
    fam, eventById, regsFor, phaseIndex, fullName, eventTitle, overlaps,
    checkRegistration, register, ranking, lowerIsBetter,
    findBySid: (sid) => state.regs.filter((r) => r.members.some((m) => m.sid === sid)),
    thaiDate(iso, opt = {}) {
      return new Date(iso).toLocaleDateString("th-TH", { day: "numeric", month: opt.long ? "long" : "short", year: opt.year ? "numeric" : undefined, weekday: opt.weekday ? "long" : undefined });
    },
  };
})();
