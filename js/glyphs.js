/* สัญลักษณ์ประจำแต่ละรายการ วาดเป็น SVG เอง ใช้ currentColor
   MF.glyph(family, size) -> string <svg> */
(function () {
  const S = 'stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" fill="none"';
  const G = {
    // ตาราง 3×3 มีเลขบางช่อง
    sudoku: `<rect x="10" y="10" width="80" height="80" rx="6" ${S}/>
      <path d="M36.7 10v80M63.3 10v80M10 36.7h80M10 63.3h80" stroke="currentColor" stroke-width="3"/>
      <text x="23.3" y="31" font-size="19" text-anchor="middle" fill="currentColor" font-family="Chakra Petch" font-weight="700">5</text>
      <text x="76.6" y="57.5" font-size="19" text-anchor="middle" fill="currentColor" font-family="Chakra Petch" font-weight="700">3</text>
      <text x="50" y="84" font-size="19" text-anchor="middle" fill="currentColor" font-family="Chakra Petch" font-weight="700">9</text>`,
    // สายฟ้า + เครื่องหมายคูณ
    fastcalc: `<path d="M56 8 22 56h26l-6 36 36-50H52z" ${S}/>
      <path d="M74 70l14 14M88 70 74 84" ${S}/>`,
    // วิธีคูณแนวตั้งและไขว้ของเวทคณิต: จุดสองแถว เส้นตรงกับเส้นไขว้
    vedic: `<circle cx="22" cy="24" r="7" fill="currentColor"/><circle cx="50" cy="24" r="7" fill="currentColor"/><circle cx="78" cy="24" r="7" fill="currentColor"/>
      <circle cx="22" cy="76" r="7" fill="currentColor"/><circle cx="50" cy="76" r="7" fill="currentColor"/><circle cx="78" cy="76" r="7" fill="currentColor"/>
      <path d="M22 32v36M50 32v36M78 32v36" stroke="currentColor" stroke-width="3.5"/>
      <path d="M26 30l48 40M74 30 26 70" ${S}/>`,
    // ตัวขุนหมากรุกไทย
    thaichess: `<path d="M50 10c-5 0-8 4-8 8s3 7 8 7 8-3 8-7-3-8-8-8z" ${S}/>
      <path d="M38 34h24l-4 14H42z" ${S}/>
      <path d="M42 48c-4 10-8 18-14 26h44c-6-8-10-16-14-26" ${S}/>
      <path d="M22 86h56v-6H22z" ${S}/>`,
    // เบี้ย A-Math สองตัว ตัวเลขกับเครื่องหมาย มีแต้มมุมล่าง
    amath: `<rect x="8" y="22" width="48" height="48" rx="7" ${S}/>
      <text x="30" y="58" font-size="34" text-anchor="middle" fill="currentColor" font-family="Chakra Petch" font-weight="700">7</text>
      <text x="49" y="66" font-size="11" text-anchor="middle" fill="currentColor" font-family="Chakra Petch" font-weight="700">2</text>
      <rect x="46" y="40" width="46" height="46" rx="7" fill="var(--paper,#fff)" ${S.replace('fill="none"', '')}/>
      <path d="M69 52v22M58 63h22" ${S}/>`,
    // หมากล้อม: จุดตัดกระดานกับหินดำขาว
    go: `<path d="M10 30h80M10 56h80M10 82h80M30 10v80M56 10v80M82 10v80" stroke="currentColor" stroke-width="3"/>
      <circle cx="30" cy="30" r="12" fill="currentColor"/>
      <circle cx="56" cy="56" r="12" fill="var(--paper,#fff)" stroke="currentColor" stroke-width="4"/>
      <circle cx="82" cy="30" r="12" fill="currentColor"/>
      <circle cx="56" cy="30" r="12" fill="var(--paper,#fff)" stroke="currentColor" stroke-width="4"/>`,
    // กล่องคำพูดกับเครื่องหมายคำถาม
    quiz: `<path d="M14 18h72a6 6 0 0 1 6 6v42a6 6 0 0 1-6 6H44L26 88V72H14a6 6 0 0 1-6-6V24a6 6 0 0 1 6-6z" ${S}/>
      <text x="50" y="62" font-size="44" text-anchor="middle" fill="currentColor" font-family="Chakra Petch" font-weight="700">?</text>`,
    // ลูกบาศก์ไอโซเมตริก 3×3
    rubik: `<path d="M50 8 88 29v42L50 92 12 71V29z" ${S}/>
      <path d="M12 29l38 21 38-21M50 50v42" ${S}/>
      <path d="M24.7 22l38 21M37.3 15l38 21M24.7 36v42M37.3 43v42M62.7 43v42M75.3 36v42M12 43l38 21 38-21M12 57l38 21 38-21" stroke="currentColor" stroke-width="2.5" fill="none"/>`,
  };
  window.MF = window.MF || {};
  window.MF.glyph = (family, size = 48, cls = "") =>
    `<svg class="glyph ${cls}" viewBox="0 0 100 100" width="${size}" height="${size}" aria-hidden="true">${G[family] || fallback(family)}</svg>`;
  /* รายการที่ครูเพิ่มเอง: กรอบมนกับอักษรตัวแรกของชื่อ */
  function fallback(f) {
    const ch = String((window.MF.FAMILIES || {})[f]?.name || "?").trim().charAt(0).replace(/[&<>"']/g, "");
    return `<rect x="12" y="12" width="76" height="76" rx="18" ${S}/><text x="50" y="66" font-size="44" text-anchor="middle" fill="currentColor" font-family="Chakra Petch, IBM Plex Sans Thai Looped" font-weight="700">${ch}</text>`;
  }
})();
