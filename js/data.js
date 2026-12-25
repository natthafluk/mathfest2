/* MathFest – ข้อมูลกลางของ prototype
   เก็บใน localStorage (ใช้ร่วมกันระหว่างหน้านักเรียน index.html กับหลังบ้าน admin.html)
   ของจริงจะย้ายไป Supabase โดยคง API ชุดนี้ไว้ (ดู PLAN.md) */
(function () {
  const KEY = "mathfest2:v5";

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
    E("vedic-all",   "vedic",     "ม.1–6",  [...J, ...S], "ห้อง 343 อาคาร 3", "t4"),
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
    year: 2570,                               /* ปี พ.ศ. ที่จัด ใช้แยกข้อมูลแต่ละปี ปีบนชื่องานดูที่ showYear */
    school: "โรงเรียนศรีอยุธยา ในพระอุปถัมภ์ฯ",
    dept: "กลุ่มสาระการเรียนรู้คณิตศาสตร์",
    prizes: [800, 600, 400],                  /* เงินรางวัลที่ 1 2 3 (บาท) แสดงในหน้าแรก */
    prizeNote: "",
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

  /* ---------- store ----------
     สองโหมด
     - ของจริง (js/config.js ตั้ง window.MF_BACKEND): อ่านเขียนฐานข้อมูล Supabase ของเว็บกลุ่มสาระ
       หลังบ้านใช้การล็อกอินเดียวกับเว็บกลุ่มสาระ (อยู่โดเมนเดียวกัน) นักเรียนเรียกผ่านฟังก์ชัน mf_* เท่านั้น
     - ตัวอย่าง (ไม่ได้ตั้ง): ข้อมูลจำลองใน localStorage เหมือน prototype เดิม */
  const BE = window.MF_BACKEND || null;
  const LIVE = !!(BE && window.supabase);
  /* เน็ตค้างเกิน 20 วินาทีให้ถือว่าส่งไม่สำเร็จ จะได้แจ้งผู้ใช้และลองใหม่ */
  const netFetch = (url, opt = {}) => fetch(url, opt.signal || !AbortSignal.timeout ? opt : { ...opt, signal: AbortSignal.timeout(20000) });
  const sb = LIVE ? window.supabase.createClient(BE.url, BE.key, { global: { fetch: netFetch } }) : null;
  /* เว็บจริงตัด .html ออกจากที่อยู่ (/mathfest/admin) จึงรับได้ทั้งสองแบบ */
  const ADMIN_PAGE = /\/admin(\.html)?$/.test(location.pathname);
  let state, synced = null, cfgAt = null, auth = LIVE ? "loading" : "demo";
  const listeners = new Set();
  const notify = () => listeners.forEach((f) => f(state));
  let onError = (msg) => console.error(msg);

  /* ใบสมัครที่เครื่องนี้ส่ง เก็บรหัสลับไว้ดูใบสมัครและเพิ่มชื่อคู่ทีหลัง */
  const TOKENS = "mathfest:tokens";
  const tokens = () => { try { return JSON.parse(localStorage.getItem(TOKENS)) || []; } catch (e) { return []; } };
  const addToken = (t) => { if (!t) return; const a = tokens().filter((x) => x !== t); a.unshift(t); try { localStorage.setItem(TOKENS, JSON.stringify(a.slice(0, 30))); } catch (e) {} };

  function load() {
    try { const raw = localStorage.getItem(KEY); if (raw) return JSON.parse(raw); } catch (e) {}
    return seed();
  }
  function save() {
    if (!LIVE) { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} notify(); return Promise.resolve(true); }
    notify();
    return ADMIN_PAGE && auth === "ok" ? push() : Promise.resolve(true);
  }

  /* ----- โหมดของจริง: อ่าน ----- */
  const CFG_KEYS = ["settings", "families", "events", "survey", "announcements"];
  const cfgOf = (s) => JSON.parse(JSON.stringify(Object.fromEntries(CFG_KEYS.map((k) => [k, s[k]]))));
  const snap = () => ({ cfg: cfgOf(state), results: JSON.parse(JSON.stringify(state.results || {})), regs: JSON.parse(JSON.stringify(state.regs || [])) });
  const regRow = (r) => ({ id: r.id, code: r.code, eventId: r.event_id, members: r.members, teamName: r.team_name || "", createdAt: r.created_at, status: r.status });
  const surveyRow = (x) => ({ at: x.at, grade: x.grade, role: x.role, ratings: x.ratings || {}, favorite: x.favorite, comment: x.comment || "" });
  const MANAGER = ["head", "deputy", "admin"];
  /* ตารางยาวเกิน 1000 แถว ดึงทีละหน้า */
  async function fetchAll(table, order) {
    const out = [];
    for (let from = 0; ; from += 1000) {
      const { data, error } = await sb.from(table).select("*").order(order).range(from, from + 999);
      if (error) throw error;
      out.push(...data);
      if (data.length < 1000) return out;
    }
  }
  /* soft = โหลดเงียบ ๆ ระหว่างใช้งาน ถ้ามีงานที่ยังไม่ได้บันทึกจะไม่ทับ */
  async function loadAdmin(soft) {
    const { data: { session }, error: sErr } = await sb.auth.getSession();
    if (sErr && !(sErr.status >= 400 && sErr.status < 500)) throw sErr;
    if (!session) { if (!soft) auth = "anon"; return; }
    const { data: me, error } = await sb.rpc("current_teacher");
    if (error) throw error; /* เน็ตหลุดไม่ใช่ "ไม่มีชื่อในรายชื่อครู" */
    if (!me) { if (!soft) auth = "unknown"; return; }
    const [cfg, dir, regs, results, surveys, archive] = await Promise.all([
      sb.from("mf_config").select("data,updated_at").eq("id", 1).single(),
      sb.from("teacher_directory").select("*"),
      fetchAll("mf_regs", "code"), fetchAll("mf_results", "event_id"), fetchAll("mf_surveys", "at"),
      sb.from("mf_archive").select("*").order("year"),
    ]);
    for (const r of [cfg, dir, archive]) if (r.error) throw r.error;
    if (soft && dirty()) return;
    const c = cfg.data.data, yr = Number(c.settings.year);
    cfgAt = cfg.data.updated_at;
    const resOf = (y) => Object.fromEntries(results.filter((r) => r.year === y).map((r) => [r.event_id, { scores: r.scores || {}, published: !!r.published }]));
    state = {
      ...c,
      teachers: dir.data.slice().sort((a, b) => (a.sort_order ?? 1e9) - (b.sort_order ?? 1e9))
        .map((t) => ({ id: t.id, name: `${t.prefix || ""}${t.first_name}`, role: MANAGER.includes(t.role) ? "admin" : "teacher" })),
      regs: regs.filter((r) => r.year === yr).map(regRow),
      results: resOf(yr),
      surveys: surveys.filter((x) => x.year === yr).map(surveyRow),
      archive: archive.data.map((a) => ({ ...a.data, year: a.year, eventName: a.data.settings?.eventName, showYear: showYear({ ...a.data.settings, year: a.year }), savedAt: a.saved_at,
        regs: regs.filter((r) => r.year === a.year).map(regRow), results: resOf(a.year), surveys: surveys.filter((x) => x.year === a.year).map(surveyRow) })),
      me,
    };
    synced = snap();
    auth = "ok";
    if (applyDrafts()) push();
  }
  async function loadStudent() {
    const { data, error } = await sb.rpc("mf_public");
    if (error) throw error;
    const mine = tokens().length ? await sb.rpc("mf_my_regs", { p_tokens: tokens() }) : { data: [] };
    const regs = (data.regs || []).slice();
    (mine.data || []).forEach((r) => { const i = regs.findIndex((x) => x.id === r.id); if (i >= 0) regs[i] = r; else regs.push(r); });
    state = { ...cfgOf(data), teachers: data.teachers || [], results: data.results || {}, counts: data.counts || {}, regs, surveys: [], archive: [] };
    auth = "public";
  }
  async function reload() {
    try { await (ADMIN_PAGE ? loadAdmin() : loadStudent()); }
    catch (e) { console.error(e); if (auth !== "ok" && auth !== "public") auth = "error"; } /* เคยโหลดได้แล้ว: คงข้อมูลบนจอไว้ */
    if (!state) state = { ...seed(), regs: [], results: {}, surveys: [], announcements: [] };
    notify();
  }
  /* กลับมาที่แท็บนี้: ดึงงานที่ครูคนอื่นแก้ ไม่ทำถ้ายังมีงานค้างบันทึก */
  async function refresh() {
    if (!LIVE || !ADMIN_PAGE || auth !== "ok" || dirty()) return;
    const before = JSON.stringify([snap(), state.surveys.length]);
    try { await loadAdmin(true); } catch (e) { return; }
    if (JSON.stringify([snap(), state.surveys.length]) !== before) notify();
  }

  /* ----- โหมดของจริง: เขียน (หลังบ้าน) เทียบกับข้อมูลที่บันทึกล่าสุด แล้วส่งเฉพาะส่วนที่เปลี่ยน
     ส่วนไหนส่งไม่ถึงเพราะเน็ต จะยังนับว่าค้าง และลองส่งใหม่เองจนสำเร็จ ----- */
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const copy = (x) => JSON.parse(JSON.stringify(x));
  const dirty = () => !!synced && !same(snap(), synced);
  /* คะแนนที่ต่างจากที่บันทึกแล้ว: { รหัสใบสมัคร: คะแนน หรือ null ถ้าลบออก } */
  function scorePatch(now = {}, was = {}) {
    const p = {};
    for (const k of new Set([...Object.keys(now), ...Object.keys(was)])) if (now[k] !== was[k]) p[k] = now[k] === undefined ? null : now[k];
    return p;
  }
  /* คะแนนที่ยังส่งไม่ถึง เก็บสำรองในเครื่อง เผื่อปิดหน้าไปก่อนเน็ตกลับมา */
  const DRAFT = "mathfest:unsaved-scores";
  const refused = new Set(); /* รายการที่ฐานข้อมูลไม่ให้แก้ ไม่ต้องลองส่งซ้ำ */
  function keepDrafts() {
    const ev = {};
    for (const [id, r] of Object.entries(state.results || {})) { if (refused.has(id)) continue; const p = scorePatch(r.scores, (synced.results[id] || {}).scores); if (Object.keys(p).length) ev[id] = p; }
    try { if (Object.keys(ev).length) localStorage.setItem(DRAFT, JSON.stringify({ me: state.me, year: state.settings.year, at: Date.now(), ev })); else localStorage.removeItem(DRAFT); } catch (e) {}
  }
  function applyDrafts() {
    let d; try { d = JSON.parse(localStorage.getItem(DRAFT)); } catch (e) {}
    if (!d || d.me !== state.me || d.year !== state.settings.year || Date.now() - d.at > 3 * 864e5) return false;
    for (const [id, p] of Object.entries(d.ev)) {
      const r = (state.results[id] ||= { scores: {}, published: false });
      for (const [k, v] of Object.entries(p)) if (v === null) delete r.scores[k]; else if (state.regs.some((x) => x.id === k)) r.scores[k] = v;
    }
    return dirty();
  }

  let queue = Promise.resolve(), retryT = null, saving = "ok", onSaving = () => {};
  const setSaving = (s) => { if (saving !== s) { saving = s; onSaving(s); } };
  /* คืน true เมื่อบันทึกถึงฐานข้อมูลแล้ว */
  function push() {
    const run = queue.then(async () => {
      clearTimeout(retryT);
      const res = await pushNow();
      if (res.hard) { onError(res.hard); keepDrafts(); await reload(); if (!dirty()) setSaving("ok"); return false; }
      keepDrafts();
      if (res.soft) { setSaving(res.soft); retryT = setTimeout(push, 6000); return false; }
      setSaving("ok");
      return true;
    }).catch((e) => { console.error(e); setSaving("offline"); retryT = setTimeout(push, 6000); return false; });
    queue = run;
    return run;
  }
  async function pushNow() {
    const now = snap(), was = synced, yr = Number(now.cfg.settings.year), ops = [];
    const add = (label, q, done, none, ev) => ops.push({ label, q, done, none, ev });
    if (!same(now.cfg, was.cfg))
      add("ตั้งค่างาน", sb.from("mf_config").update({ data: now.cfg, updated_at: new Date().toISOString() }).eq("id", 1).eq("updated_at", cfgAt).select("updated_at"),
        (d) => { synced.cfg = now.cfg; cfgAt = d[0].updated_at; }, "มีคนอื่นแก้การตั้งค่าไปก่อนแล้ว โหลดข้อมูลล่าสุดให้แล้ว แก้ใหม่อีกครั้ง");
    for (const [eid, r] of Object.entries(now.results)) {
      const o = was.results[eid] || {};
      if (!same(r, was.results[eid])) add("ผลการแข่ง", sb.rpc("mf_save_scores", { p_event: eid, p_scores: scorePatch(r.scores, o.scores), p_published: !!r.published === !!o.published ? null : !!r.published }),
        () => { synced.results[eid] = r; refused.delete(eid); }, "", eid);
    }
    const old = new Map(was.regs.map((r) => [r.id, r])), cur = new Set(now.regs.map((r) => r.id));
    const gone = was.regs.filter((r) => !cur.has(r.id)).map((r) => r.id);
    if (gone.length) add("การลบใบสมัคร", sb.from("mf_regs").delete().in("id", gone).select("id"), () => { synced.regs = synced.regs.filter((r) => !gone.includes(r.id)); });
    /* ส่งเฉพาะสถานะเช็คชื่อ ชื่อในใบสมัครแก้ผ่าน editReg จึงไม่ทับคู่ที่เพิ่งเพิ่ม */
    for (const r of now.regs) {
      const o = old.get(r.id);
      if (o && o.status !== r.status) add("การเช็คชื่อ", sb.from("mf_regs").update({ status: r.status }).eq("id", r.id).select("id"),
        () => { const x = synced.regs.find((y) => y.id === r.id); if (x) x.status = r.status; });
    }
    const res = await Promise.all(ops.map((o) => o.q));
    let hard = "", soft = "";
    res.forEach((x, i) => {
      const o = ops[i];
      if (!x.error && x.data && x.data.length !== 0) return o.done(x.data);
      if (x.error && x.status === 401) soft = "login";
      else if (x.error && (!x.status || x.status === 408 || x.status === 429 || x.status >= 500)) soft = soft || "offline";
      else { if (o.ev) refused.add(o.ev); hard = hard || (!x.error && o.none) || `บันทึก${o.label}ไม่สำเร็จ ${!x.error || x.error.code === "42501" ? "ไม่มีสิทธิ์แก้ส่วนนี้" : "ลองใหม่อีกครั้ง"}`; }
    });
    return { hard, soft };
  }
  if (LIVE && ADMIN_PAGE) {
    window.addEventListener("online", () => { if (dirty()) push(); });
    window.addEventListener("beforeunload", (e) => { if (auth === "ok" && dirty()) { e.preventDefault(); e.returnValue = ""; } });
  }

  if (LIVE) state = null;
  else {
    state = load();
    window.addEventListener("storage", (e) => { if (e.key === KEY) { state = load(); notify(); } });
  }
  const ready = LIVE ? reload() : Promise.resolve();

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
  /* แบบประเมิน: before / open / closed (ตรงกับ mf_survey_state ในฐานข้อมูล) */
  function surveyState(now = Date.now()) {
    const st = state.settings, p = phase();
    if (p !== "results" && p !== "survey") return "before";
    if (st.surveyClose && now >= dayStart(st.surveyClose) + 864e5) return "closed";
    return p === "survey" || now >= dayStart(st.surveyOpen || st.resultDate) ? "open" : "before";
  }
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
  function checkRegistration(eventId, members, skipId = null) {
    const ev = eventById(eventId);
    if (!ev) return "ไม่พบรายการแข่งนี้";
    if (!ADMIN_PAGE && (phase() !== "open" || !ev.open)) return "รายการนี้ปิดรับสมัครแล้ว";
    if (members.length < 1 || members.length > ev.teamSize) return ev.teamSize > 1 ? `รายการนี้สมัครได้ 1–${ev.teamSize} คน` : "รายการนี้แข่งเดี่ยว สมัครได้คนเดียว";
    for (const m of members) {
      if (!/^\d{5}$/.test(m.sid)) return "เลขประจำตัวนักเรียนต้องเป็นตัวเลข 5 หลัก";
      if (!m.first || !m.last) return "กรอกชื่อและนามสกุลให้ครบ";
      if (!(Number(m.no) >= 1 && Number(m.no) <= 99)) return "ใส่เลขที่ให้ถูกต้อง";
      if (!ev.grades.includes(Number(m.grade))) return `${m.first} อยู่ ม.${m.grade} แต่รายการนี้รับ ${ev.level}`;
      const mine = state.regs.filter((r) => r.id !== skipId && r.members.some((x) => x.sid === m.sid));
      if (mine.some((r) => r.eventId === eventId)) return `${m.first} สมัครรายการนี้ไว้แล้ว`;
      const clash = mine.map((r) => eventById(r.eventId)).find((o) => o && overlaps(o, ev));
      if (clash) return `${m.first} มีแข่ง${eventTitle(clash)} เวลา ${clash.start}–${clash.end} ชนกับรายการนี้`;
    }
    if (new Set(members.map((m) => m.sid)).size !== members.length) return "สมาชิกในทีมซ้ำกัน";
    return null;
  }

  /* สมัคร คืน Promise ของ { reg } หรือ { error } โหมดของจริงให้ฐานข้อมูลตรวจกฎซ้ำอีกชั้น */
  async function register(eventId, members, teamName = "") {
    const err = checkRegistration(eventId, members);
    if (err) return { error: err };
    if (LIVE) {
      const { data, error } = await sb.rpc("mf_register", { p_event: eventId, p_members: members, p_team: teamName });
      if (error || !data) return { error: "ส่งใบสมัครไม่สำเร็จ ตรวจอินเทอร์เน็ตแล้วลองใหม่" };
      if (data.error) return { error: data.error };
      const reg = data.reg;
      addToken(reg.token);
      state.regs.push(reg);
      if (synced) synced.regs.push(JSON.parse(JSON.stringify(reg)));
      if (state.counts) state.counts[eventId] = (state.counts[eventId] || 0) + 1;
      notify();
      return { reg };
    }
    const n = state.regs.reduce((mx, r) => Math.max(mx, Number(r.code.slice(2))), 0) + 1;
    const reg = { id: "r" + Date.now(), code: "MF" + String(n).padStart(4, "0"), eventId,
      members: members.map((m) => ({ ...m, grade: Number(m.grade), room: Number(m.room), no: Number(m.no) })),
      teamName, createdAt: new Date().toISOString(), status: "registered" };
    state.regs.push(reg); save();
    return { reg };
  }

  /* เพิ่มชื่อคู่ทีหลัง (สมัครคนเดียวไว้ก่อน) ตรวจกฎเดียวกับตอนสมัคร */
  async function addMember(regId, m) {
    const reg = state.regs.find((r) => r.id === regId);
    if (!reg) return { error: "ไม่พบใบสมัครนี้" };
    const ev = eventById(reg.eventId);
    if (reg.members.length >= ev.teamSize) return { error: "ทีมนี้ครบแล้ว" };
    if (reg.members.some((x) => x.sid === m.sid)) return { error: "สมาชิกในทีมซ้ำกัน" };
    const err = checkRegistration(reg.eventId, [m], reg.id);
    if (err) return { error: err };
    if (LIVE) {
      const { data, error } = await sb.rpc("mf_add_member", { p_token: reg.token, p_member: m });
      if (error || !data) return { error: "บันทึกไม่สำเร็จ ตรวจอินเทอร์เน็ตแล้วลองใหม่" };
      if (data.error) return { error: data.error };
      Object.assign(reg, data.reg); notify();
      return { reg };
    }
    reg.members.push({ ...m, grade: Number(m.grade), room: Number(m.room), no: Number(m.no) }); save();
    return { reg };
  }

  /* ครูแก้ชื่อในใบสมัคร หรือเพิ่ม/เอาคู่ออก ทำได้ทุกช่วงงาน */
  async function editReg(regId, members) {
    const reg = state.regs.find((r) => r.id === regId);
    if (!reg) return { error: "ไม่พบใบสมัครนี้" };
    const err = checkRegistration(reg.eventId, members, regId);
    if (err) return { error: err };
    if (LIVE) {
      const { data, error } = await sb.rpc("mf_edit_reg", { p_id: regId, p_members: members });
      if (error || !data) return { error: "บันทึกไม่สำเร็จ ตรวจอินเทอร์เน็ตแล้วลองใหม่" };
      if (data.error) return { error: data.error };
      const live = state.regs.find((r) => r.id === regId), was = synced.regs.find((r) => r.id === regId);
      if (live) live.members = data.reg.members;
      if (was) was.members = copy(data.reg.members);
      notify(); return { reg: live };
    }
    reg.members = members.map((m) => ({ ...m, grade: Number(m.grade), room: Number(m.room), no: Number(m.no) })); save();
    return { reg };
  }

  /* ใบสมัครทั้งหมดของเลขประจำตัวนี้ คืน { regs } หรือ { error }  ใบที่เครื่องนี้ส่งเองมีข้อมูลครบกว่า จึงอัปเดตเฉพาะสถานะ */
  async function lookupSid(sid) {
    sid = String(sid || "").trim();
    if (LIVE && /^\d{5}$/.test(sid)) {
      const { data, error } = await sb.rpc("mf_find_sid", { p_sid: sid });
      if (error) return { error: /mf_too_many/.test(error.message) ? "มีการค้นหาจากเครือข่ายนี้ถี่เกินไป รอ 10 นาทีแล้วลองใหม่" : "ค้นหาไม่สำเร็จ ตรวจอินเทอร์เน็ตแล้วลองใหม่" };
      const ids = new Set(data.map((r) => r.id));
      /* ใบที่ครูลบหรือเอาชื่อออกแล้ว ไม่ต้องแสดงต่อ */
      state.regs = state.regs.filter((r) => ids.has(r.id) || !r.members.some((m) => m.sid === sid));
      data.forEach((r) => {
        const i = state.regs.findIndex((x) => x.id === r.id), o = state.regs[i];
        if (!o) state.regs.push(r);
        else state.regs[i] = { ...o, ...r, members: o.token && o.members.length === r.members.length && o.members.every((m, k) => m.first === r.members[k].first && m.last === r.members[k].last) ? o.members : r.members };
      });
    }
    return { regs: state.regs.filter((r) => r.members.some((m) => m.sid === sid)) };
  }
  /* ล้างเลขประจำตัวและใบสมัครที่เครื่องนี้จำไว้ (เครื่องที่ใช้ร่วมกัน) */
  async function forgetDevice() {
    if (!LIVE) return;
    try { localStorage.removeItem(TOKENS); } catch (e) {}
    await reload();
  }

  /* ส่งแบบประเมิน เครื่องหนึ่งนับหนึ่งคำตอบ */
  function deviceId() {
    const K = "mathfest:device"; let id = null;
    try { id = localStorage.getItem(K); } catch (e) {}
    if (!id) { id = [...crypto.getRandomValues(new Uint8Array(16))].map((b) => b.toString(16).padStart(2, "0")).join(""); try { localStorage.setItem(K, id); } catch (e) {} }
    return id;
  }
  async function submitSurvey(entry) {
    if (!LIVE) { state.surveys.push(entry); save(); return {}; }
    const { data, error } = await sb.rpc("mf_submit_survey", { p: { ...entry, device: deviceId() } });
    if (error || !data) return { error: "ส่งไม่สำเร็จ ตรวจอินเทอร์เน็ตแล้วลองใหม่" };
    return data.error ? { error: data.error } : {};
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
  /* ปีบนชื่องาน (MathFest 2026) แยกจากปี พ.ศ. ที่ใช้เก็บข้อมูล ถ้ายังไม่ได้ตั้ง ใช้ปี ค.ศ. ของปีการศึกษา */
  const showYear = (st = state.settings) => Number(st.showYear) || Number(st.year) - 544;

  async function startNewYear(newYear, shiftDates = true) {
    if (LIVE) {
      /* เก็บการตั้งค่าปีนี้ไว้ ใบสมัคร ผล และแบบประเมินอยู่ในฐานข้อมูลตามปีอยู่แล้ว ไม่ต้องลบ */
      if (dirty() && !(await push())) throw new Error("ยังบันทึกงานล่าสุดไม่ได้ ตรวจอินเทอร์เน็ตแล้วลองใหม่");
      const a = await sb.from("mf_archive").upsert({ year: Number(state.settings.year), data: cfgOf(state) }).select("year");
      if (a.error || !a.data.length) throw new Error("เก็บข้อมูลปีนี้ไม่สำเร็จ ยังไม่ได้เริ่มปีใหม่");
    }
    const st = state.settings;
    (state.archive ||= []).push({ year: st.year, showYear: showYear(st), eventName: st.eventName, savedAt: new Date().toISOString(),
      events: JSON.parse(JSON.stringify(state.events)), regs: state.regs, results: state.results,
      surveys: state.surveys, survey: state.survey, announcements: state.announcements });
    const diff = Number(newYear) - Number(st.year);
    const shift = (iso) => { if (!iso || !shiftDates || !diff) return iso; const y = Number(iso.slice(0, 4)) + diff; return y + iso.slice(4); };
    ["regOpen", "regClose", "listDate", "resultDate", "surveyOpen", "surveyClose"].forEach((k) => (st[k] = shift(st[k])));
    state.events.forEach((e) => (e.date = shift(e.date)));
    st.showYear = showYear(st) + diff;
    st.year = Number(newYear); st.phase = "soon"; st.phaseMode = "manual";
    state.regs = []; state.results = {}; state.surveys = []; state.announcements = [];
    if (LIVE) { synced.regs = []; synced.results = {}; const ok = await save(); await reload(); if (!ok) throw new Error("เริ่มปีใหม่ไม่สำเร็จ ตรวจอินเทอร์เน็ตแล้วลองใหม่"); return; }
    save();
  }

  window.MF = {
    get FAMILIES() { return state.families; }, PHASES, COLORS, LEVEL_TEMPLATES, addMember, addFamily, removeFamily,
    get state() { return state; },
    save, subscribe: (f) => (listeners.add(f), () => listeners.delete(f)),
    reset() { if (!LIVE) { state = seed(); save(); } },
    get live() { return LIVE; }, get auth() { return auth; }, ready, reload, refresh, lookupSid, forgetDevice, submitSurvey, editReg, surveyState,
    onError: (f) => { onError = f; }, onSaving: (f) => { onSaving = f; }, get saving() { return saving; }, retrySave: () => push(),
    /* จำนวนที่สมัครของรุ่นนี้ (หน้านักเรียนโหมดของจริงไม่มีรายชื่อทุกคน ใช้ตัวเลขจากฐานข้อมูล) */
    count: (id) => (state.counts && state.counts[id] != null ? state.counts[id] : regsFor(id).length),
    fam, eventById, regsFor, phase, autoPhase, phaseStarts, phaseIndex, fullName, eventTitle, teacherNames, overlaps,
    compStart, compEnd, evStart, thaiDate, dateRange, startNewYear, showYear,
    title: () => `${state.settings.eventName} ${showYear()}`,
    checkRegistration, register, ranking, lowerIsBetter,
    findBySid: (sid) => state.regs.filter((r) => r.members.some((m) => m.sid === sid)),
  };
})();
