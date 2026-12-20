/* ที่อยู่ฐานข้อมูลของเว็บกลุ่มสาระ (เปิดเผยได้ ทุกคนที่เปิดเว็บเห็นอยู่แล้ว ส่วนสิทธิ์คุมด้วย RLS ในฐานข้อมูล)
   เปิดจากเครื่องตัวเอง (localhost) หรือ GitHub Pages จะเป็นหน้าตัวอย่างด้วยข้อมูลจำลอง
   เติม ?live ท้ายที่อยู่ ถ้าอยากลองกับข้อมูลจริงจากเครื่องตัวเอง */
(function () {
  const demoHost = /^(localhost|127\.0\.0\.1|.+\.github\.io)$/.test(location.hostname);
  if (demoHost && !new URLSearchParams(location.search).has("live")) return;
  window.MF_BACKEND = {
    url: "https://rewekdyknhoqxlesqqjf.supabase.co",
    key: "sb_publishable_2iuPLsMl2D4OBRVAdvwPEw_OzkoD7QB",
  };
})();
