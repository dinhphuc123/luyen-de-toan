/**
 * Ngân hàng đề thi chính thức bổ sung (Custom Exams)
 * Gồm: Đề kiểm tra cuối HK I Toán 12 — Sở GD&ĐT Hà Nội (2026–2027) | Mã đề 1218
 */
(function () {
  // --- SVG 1: Phần I Câu 4 (Đồ thị qua (-1;3), CT (0;-1), CĐ (2;3)) ---
  const svgP1C4 = `<svg width="265" height="215" viewBox="0 0 275 225" xmlns="http://www.w3.org/2000/svg">
    <defs><marker id="arrH1" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M 0 1 L 10 5 L 0 9 z" fill="#0f172a"/></marker></defs>
    <line x1="20" y1="150" x2="258" y2="150" stroke="#0f172a" stroke-width="1.5" marker-end="url(#arrH1)"/>
    <line x1="95" y1="215" x2="95" y2="12" stroke="#0f172a" stroke-width="1.5" marker-end="url(#arrH1)"/>
    <text x="250" y="166" font-family="Times New Roman, serif" font-style="italic" font-size="15" font-weight="bold" fill="#0f172a">x</text>
    <text x="102" y="22" font-family="Times New Roman, serif" font-style="italic" font-size="15" font-weight="bold" fill="#0f172a">y</text>
    <text x="80" y="164" font-family="Times New Roman, serif" font-style="italic" font-size="14" fill="#0f172a">O</text>
    <line x1="55" y1="150" x2="55" y2="54" stroke="#64748b" stroke-width="1.2" stroke-dasharray="4,3"/>
    <line x1="175" y1="150" x2="175" y2="54" stroke="#64748b" stroke-width="1.2" stroke-dasharray="4,3"/>
    <line x1="55" y1="54" x2="175" y2="54" stroke="#64748b" stroke-width="1.2" stroke-dasharray="4,3"/>
    <text x="48" y="166" font-family="Times New Roman, serif" font-size="14" font-weight="bold" fill="#0f172a">-1</text>
    <text x="172" y="166" font-family="Times New Roman, serif" font-size="14" font-weight="bold" fill="#0f172a">2</text>
    <text x="82" y="59" font-family="Times New Roman, serif" font-size="14" font-weight="bold" fill="#0f172a">3</text>
    <text x="76" y="186" font-family="Times New Roman, serif" font-size="14" font-weight="bold" fill="#0f172a">-1</text>
    <path d="M 48 16 C 58 95, 78 182, 95 182 C 118 182, 152 54, 175 54 C 194 54, 210 135, 222 208" fill="none" stroke="#1d4ed8" stroke-width="2.4" stroke-linecap="round"/>
    <circle cx="95" cy="182" r="3.5" fill="#dc2626"/>
    <circle cx="175" cy="54" r="3.5" fill="#dc2626"/>
  </svg>`;

  // --- SVG 2: Phần I Câu 5 (BBT có TCĐ x=-1, CĐ (-3;-5), CT (1;3)) ---
  const svgP1C5 = `<div class="bbt-center-row"><div class="bbt-wrapper"><svg width="470" height="164" viewBox="0 0 470 164" xmlns="http://www.w3.org/2000/svg">
    <defs><marker id="bbtH5" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#1d4ed8"/></marker></defs>
    <rect x="2" y="2" width="466" height="160" rx="4" fill="#ffffff" stroke="#1e293b" stroke-width="1.5"/>
    <rect x="3" y="3" width="52" height="158" fill="#f1f5f9"/>
    <line x1="55" y1="2" x2="55" y2="162" stroke="#1e293b" stroke-width="1.5"/>
    <line x1="2" y1="36" x2="468" y2="36" stroke="#1e293b" stroke-width="1.3"/>
    <line x1="2" y1="72" x2="468" y2="72" stroke="#1e293b" stroke-width="1.3"/>
    <text x="28" y="24" text-anchor="middle" font-family="Times New Roman, serif" font-style="italic" font-size="18" font-weight="bold" fill="#0f172a">x</text>
    <text x="28" y="60" text-anchor="middle" font-family="Times New Roman, serif" font-style="italic" font-size="18" font-weight="bold" fill="#0f172a">f'(x)</text>
    <text x="28" y="122" text-anchor="middle" font-family="Times New Roman, serif" font-style="italic" font-size="18" font-weight="bold" fill="#0f172a">f(x)</text>
    <text x="78" y="24" text-anchor="middle" font-family="Times New Roman, serif" font-size="16" fill="#0f172a">−∞</text>
    <text x="155" y="24" text-anchor="middle" font-family="Times New Roman, serif" font-size="16" font-weight="bold" fill="#0f172a">−3</text>
    <text x="255" y="24" text-anchor="middle" font-family="Times New Roman, serif" font-size="16" font-weight="bold" fill="#0f172a">−1</text>
    <text x="355" y="24" text-anchor="middle" font-family="Times New Roman, serif" font-size="16" font-weight="bold" fill="#0f172a">1</text>
    <text x="444" y="24" text-anchor="middle" font-family="Times New Roman, serif" font-size="16" fill="#0f172a">+∞</text>
    <line x1="252" y1="36" x2="252" y2="162" stroke="#0f172a" stroke-width="1.3"/>
    <line x1="258" y1="36" x2="258" y2="162" stroke="#0f172a" stroke-width="1.3"/>
    <text x="116" y="60" text-anchor="middle" font-family="Times New Roman, serif" font-size="18" font-weight="bold" fill="#dc2626">+</text>
    <text x="155" y="60" text-anchor="middle" font-family="Times New Roman, serif" font-size="16" fill="#0f172a">0</text>
    <text x="204" y="60" text-anchor="middle" font-family="Times New Roman, serif" font-size="18" font-weight="bold" fill="#2563eb">−</text>
    <text x="306" y="60" text-anchor="middle" font-family="Times New Roman, serif" font-size="18" font-weight="bold" fill="#2563eb">−</text>
    <text x="355" y="60" text-anchor="middle" font-family="Times New Roman, serif" font-size="16" fill="#0f172a">0</text>
    <text x="404" y="60" text-anchor="middle" font-family="Times New Roman, serif" font-size="18" font-weight="bold" fill="#dc2626">+</text>
    <text x="78" y="150" text-anchor="middle" font-family="Times New Roman, serif" font-size="16" fill="#0f172a">−∞</text>
    <text x="155" y="92" text-anchor="middle" font-family="Times New Roman, serif" font-size="16" font-weight="bold" fill="#b91c1c">−5</text>
    <text x="234" y="150" text-anchor="middle" font-family="Times New Roman, serif" font-size="16" fill="#0f172a">−∞</text>
    <text x="276" y="92" text-anchor="middle" font-family="Times New Roman, serif" font-size="16" fill="#0f172a">+∞</text>
    <text x="355" y="150" text-anchor="middle" font-family="Times New Roman, serif" font-size="16" font-weight="bold" fill="#1d4ed8">3</text>
    <text x="444" y="92" text-anchor="middle" font-family="Times New Roman, serif" font-size="16" fill="#0f172a">+∞</text>
    <line x1="92" y1="142" x2="142" y2="98" stroke="#1d4ed8" stroke-width="1.6" marker-end="url(#bbtH5)"/>
    <line x1="168" y1="98" x2="220" y2="142" stroke="#1d4ed8" stroke-width="1.6" marker-end="url(#bbtH5)"/>
    <line x1="288" y1="98" x2="342" y2="142" stroke="#1d4ed8" stroke-width="1.6" marker-end="url(#bbtH5)"/>
    <line x1="368" y1="142" x2="428" y2="98" stroke="#1d4ed8" stroke-width="1.6" marker-end="url(#bbtH5)"/>
  </svg></div></div>`;

  // --- SVG 3: Phần I Câu 6 (Hàm phân thức TCĐ x=1, TCN y=2) ---
  const svgP1C6 = `<svg width="260" height="205" viewBox="0 0 270 215" xmlns="http://www.w3.org/2000/svg">
    <defs><marker id="arrH6" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M 0 1 L 10 5 L 0 9 z" fill="#0f172a"/></marker></defs>
    <line x1="16" y1="148" x2="256" y2="148" stroke="#0f172a" stroke-width="1.5" marker-end="url(#arrH6)"/>
    <line x1="100" y1="205" x2="100" y2="12" stroke="#0f172a" stroke-width="1.5" marker-end="url(#arrH6)"/>
    <text x="248" y="164" font-family="Times New Roman, serif" font-style="italic" font-size="15" font-weight="bold" fill="#0f172a">x</text>
    <text x="108" y="22" font-family="Times New Roman, serif" font-style="italic" font-size="15" font-weight="bold" fill="#0f172a">y</text>
    <text x="86" y="163" font-family="Times New Roman, serif" font-style="italic" font-size="14" fill="#0f172a">O</text>
    <line x1="132" y1="14" x2="132" y2="202" stroke="#dc2626" stroke-width="1.4" stroke-dasharray="5,4"/>
    <line x1="18" y1="92" x2="252" y2="92" stroke="#dc2626" stroke-width="1.4" stroke-dasharray="5,4"/>
    <text x="137" y="163" font-family="Times New Roman, serif" font-size="14" font-weight="bold" fill="#dc2626">1</text>
    <text x="86" y="86" font-family="Times New Roman, serif" font-size="14" font-weight="bold" fill="#dc2626">2</text>
    <path d="M 20 100 Q 112 106 124 202" fill="none" stroke="#1d4ed8" stroke-width="2.4"/>
    <path d="M 140 16 Q 152 82 250 86" fill="none" stroke="#1d4ed8" stroke-width="2.4"/>
  </svg>`;

  // --- SVG 4: Phần I Câu 7 (Đồ thị bậc 3 CĐ (-1;2), CT (1;-2)) ---
  const svgP1C7 = `<svg width="255" height="205" viewBox="0 0 265 215" xmlns="http://www.w3.org/2000/svg">
    <defs><marker id="arrH7" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M 0 1 L 10 5 L 0 9 z" fill="#0f172a"/></marker></defs>
    <line x1="18" y1="108" x2="252" y2="108" stroke="#0f172a" stroke-width="1.5" marker-end="url(#arrH7)"/>
    <line x1="132" y1="205" x2="132" y2="12" stroke="#0f172a" stroke-width="1.5" marker-end="url(#arrH7)"/>
    <text x="245" y="124" font-family="Times New Roman, serif" font-style="italic" font-size="15" font-weight="bold" fill="#0f172a">x</text>
    <text x="139" y="22" font-family="Times New Roman, serif" font-style="italic" font-size="15" font-weight="bold" fill="#0f172a">y</text>
    <text x="118" y="122" font-family="Times New Roman, serif" font-style="italic" font-size="13.5" fill="#0f172a">O</text>
    <line x1="92" y1="108" x2="92" y2="48" stroke="#64748b" stroke-width="1.1" stroke-dasharray="4,3"/>
    <line x1="92" y1="48" x2="132" y2="48" stroke="#64748b" stroke-width="1.1" stroke-dasharray="4,3"/>
    <line x1="172" y1="108" x2="172" y2="168" stroke="#64748b" stroke-width="1.1" stroke-dasharray="4,3"/>
    <line x1="132" y1="168" x2="172" y2="168" stroke="#64748b" stroke-width="1.1" stroke-dasharray="4,3"/>
    <text x="84" y="123" font-family="Times New Roman, serif" font-size="13.5" font-weight="bold" fill="#0f172a">-1</text>
    <text x="169" y="102" font-family="Times New Roman, serif" font-size="13.5" font-weight="bold" fill="#0f172a">1</text>
    <text x="138" y="53" font-family="Times New Roman, serif" font-size="13.5" font-weight="bold" fill="#0f172a">2</text>
    <text x="114" y="172" font-family="Times New Roman, serif" font-size="13.5" font-weight="bold" fill="#0f172a">-2</text>
    <path d="M 52 198 C 68 95, 78 48, 92 48 C 110 48, 154 168, 172 168 C 186 168, 198 110, 212 20" fill="none" stroke="#1d4ed8" stroke-width="2.4" stroke-linecap="round"/>
  </svg>`;

  // --- SVG 5: Phần I Câu 12 (Hình lăng trụ ABC.A'B'C') ---
  const svgP1C12 = `<svg width="240" height="195" viewBox="0 0 250 205" xmlns="http://www.w3.org/2000/svg">
    <polygon points="45,35 195,35 105,72" fill="rgba(59,130,246,0.06)" stroke="#0f172a" stroke-width="1.6"/>
    <line x1="45" y1="35" x2="45" y2="145" stroke="#0f172a" stroke-width="1.6"/>
    <line x1="195" y1="35" x2="195" y2="145" stroke="#0f172a" stroke-width="1.6"/>
    <line x1="105" y1="72" x2="105" y2="182" stroke="#0f172a" stroke-width="1.6"/>
    <line x1="45" y1="145" x2="105" y2="182" stroke="#0f172a" stroke-width="1.6"/>
    <line x1="105" y1="182" x2="195" y2="145" stroke="#0f172a" stroke-width="1.6"/>
    <line x1="45" y1="145" x2="195" y2="145" stroke="#475569" stroke-width="1.4" stroke-dasharray="5,4"/>
    <text x="32" y="34" font-family="Times New Roman, serif" font-style="italic" font-size="16" font-weight="bold" fill="#0f172a">A</text>
    <text x="200" y="36" font-family="Times New Roman, serif" font-style="italic" font-size="16" font-weight="bold" fill="#0f172a">C</text>
    <text x="108" y="88" font-family="Times New Roman, serif" font-style="italic" font-size="16" font-weight="bold" fill="#0f172a">B</text>
    <text x="28" y="150" font-family="Times New Roman, serif" font-style="italic" font-size="16" font-weight="bold" fill="#0f172a">A'</text>
    <text x="200" y="150" font-family="Times New Roman, serif" font-style="italic" font-size="16" font-weight="bold" fill="#0f172a">C'</text>
    <text x="104" y="198" font-family="Times New Roman, serif" font-style="italic" font-size="16" font-weight="bold" fill="#0f172a">B'</text>
  </svg>`;

  // --- SVG 6: Phần II Câu 3 (Lăng trụ đứng ABC.A'B'C' gắn Oxyz) ---
  const svgP2C3 = `<svg width="265" height="215" viewBox="0 0 275 225" xmlns="http://www.w3.org/2000/svg">
    <defs><marker id="arrP23" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M 0 1 L 10 5 L 0 9 z" fill="#0f172a"/></marker></defs>
    <line x1="110" y1="145" x2="110" y2="18" stroke="#0f172a" stroke-width="1.5" marker-end="url(#arrP23)"/>
    <line x1="110" y1="145" x2="245" y2="145" stroke="#0f172a" stroke-width="1.5" marker-end="url(#arrP23)"/>
    <line x1="110" y1="145" x2="36" y2="208" stroke="#0f172a" stroke-width="1.5" marker-end="url(#arrP23)"/>
    <polygon points="110,60 205,60 58,105" fill="rgba(59,130,246,0.06)" stroke="#0f172a" stroke-width="1.6"/>
    <line x1="205" y1="60" x2="205" y2="145" stroke="#0f172a" stroke-width="1.6"/>
    <line x1="58" y1="105" x2="58" y2="190" stroke="#0f172a" stroke-width="1.6"/>
    <line x1="58" y1="190" x2="205" y2="145" stroke="#0f172a" stroke-width="1.6"/>
    <text x="102" y="20" font-family="Times New Roman, serif" font-style="italic" font-size="15" font-weight="bold" fill="#0f172a">z</text>
    <text x="250" y="149" font-family="Times New Roman, serif" font-style="italic" font-size="15" font-weight="bold" fill="#0f172a">y</text>
    <text x="22" y="212" font-family="Times New Roman, serif" font-style="italic" font-size="15" font-weight="bold" fill="#0f172a">x</text>
    <text x="96" y="142" font-family="Times New Roman, serif" font-style="italic" font-size="15" font-weight="bold" fill="#0f172a">A</text>
    <text x="44" y="192" font-family="Times New Roman, serif" font-style="italic" font-size="15" font-weight="bold" fill="#0f172a">B</text>
    <text x="208" y="139" font-family="Times New Roman, serif" font-style="italic" font-size="15" font-weight="bold" fill="#0f172a">C</text>
    <text x="115" y="55" font-family="Times New Roman, serif" font-style="italic" font-size="15" font-weight="bold" fill="#0f172a">A'</text>
    <text x="41" y="106" font-family="Times New Roman, serif" font-style="italic" font-size="15" font-weight="bold" fill="#0f172a">B'</text>
    <text x="208" y="58" font-family="Times New Roman, serif" font-style="italic" font-size="15" font-weight="bold" fill="#0f172a">C'</text>
    <text x="114" y="108" font-family="Times New Roman, serif" font-size="13.5" fill="#dc2626" font-weight="bold">3</text>
    <text x="155" y="160" font-family="Times New Roman, serif" font-size="13.5" fill="#dc2626" font-weight="bold">3</text>
    <text x="72" y="162" font-family="Times New Roman, serif" font-size="13.5" fill="#dc2626" font-weight="bold">6</text>
  </svg>`;

  // --- SVG 7: Phần III Câu 1 (Đồ thị y=(x^2-x+1)/(x-1), TCĐ x=1, TCX y=x, cắt Oy tại (0;-1)) ---
  const svgP3C1 = `<svg width="255" height="205" viewBox="0 0 265 215" xmlns="http://www.w3.org/2000/svg">
    <defs><marker id="arrP31" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M 0 1 L 10 5 L 0 9 z" fill="#0f172a"/></marker></defs>
    <line x1="18" y1="130" x2="250" y2="130" stroke="#0f172a" stroke-width="1.5" marker-end="url(#arrP31)"/>
    <line x1="100" y1="205" x2="100" y2="14" stroke="#0f172a" stroke-width="1.5" marker-end="url(#arrP31)"/>
    <text x="242" y="145" font-family="Times New Roman, serif" font-style="italic" font-size="15" font-weight="bold" fill="#0f172a">x</text>
    <text x="108" y="24" font-family="Times New Roman, serif" font-style="italic" font-size="15" font-weight="bold" fill="#0f172a">y</text>
    <text x="86" y="144" font-family="Times New Roman, serif" font-style="italic" font-size="13.5" fill="#0f172a">O</text>
    <line x1="132" y1="16" x2="132" y2="202" stroke="#dc2626" stroke-width="1.3" stroke-dasharray="5,4"/>
    <line x1="25" y1="205" x2="215" y2="15" stroke="#dc2626" stroke-width="1.3" stroke-dasharray="5,4"/>
    <text x="136" y="145" font-family="Times New Roman, serif" font-size="13.5" font-weight="bold" fill="#dc2626">1</text>
    <text x="81" y="166" font-family="Times New Roman, serif" font-size="13.5" font-weight="bold" fill="#0f172a">-1</text>
    <path d="M 30 202 Q 100 155 124 205" fill="none" stroke="#1d4ed8" stroke-width="2.3"/>
    <path d="M 140 16 Q 152 88 225 22" fill="none" stroke="#1d4ed8" stroke-width="2.3"/>
    <circle cx="100" cy="162" r="3.2" fill="#dc2626"/>
  </svg>`;

  // --- SVG 8: Phần III Câu 5 (Khối chóp cụt tứ giác đều) ---
  const svgP3C5 = `<svg width="235" height="170" viewBox="0 0 245 178" xmlns="http://www.w3.org/2000/svg">
    <polygon points="82,28 158,28 176,46 66,46" fill="rgba(59,130,246,0.08)" stroke="#0f172a" stroke-width="1.6"/>
    <line x1="66" y1="46" x2="32" y2="155" stroke="#0f172a" stroke-width="1.6"/>
    <line x1="176" y1="46" x2="188" y2="155" stroke="#0f172a" stroke-width="1.6"/>
    <line x1="158" y1="28" x2="216" y2="118" stroke="#0f172a" stroke-width="1.6"/>
    <line x1="82" y1="28" x2="62" y2="118" stroke="#475569" stroke-width="1.3" stroke-dasharray="5,4"/>
    <line x1="32" y1="155" x2="188" y2="155" stroke="#0f172a" stroke-width="1.6"/>
    <line x1="188" y1="155" x2="216" y2="118" stroke="#0f172a" stroke-width="1.6"/>
    <line x1="32" y1="155" x2="62" y2="118" stroke="#475569" stroke-width="1.3" stroke-dasharray="5,4"/>
    <line x1="62" y1="118" x2="216" y2="118" stroke="#475569" stroke-width="1.3" stroke-dasharray="5,4"/>
  </svg>`;

  const EXAM_1218 = {
    code: "1218",
    label: "⭐ Mã đề 1218 — Sở GD&ĐT Hà Nội (2026–2027)",
    maxScore: 10,
    hasPart4: false,
    items: [
      // ==================== PHẦN I (12 CÂU) ====================
      {
        id: "p1_1", part: 1, qNum: 1, level: "Nhận biết", topic: "Biểu thức tọa độ vectơ",
        text: `Trong không gian $Oxyz$, cho hai vectơ $\\vec{a} = (2; 3; 1)$ và $\\vec{b} = (1; 1; 0)$. Tọa độ của vectơ $\\vec{a} - \\vec{b}$ là`,
        options: [`$(3; 4; 1)$.`, `$(-3; -4; -1)$.`, `$(-1; -2; -1)$.`, `$(1; 2; 1)$.`],
        answer: "D",
        solution: `Ta có $\\vec{a} - \\vec{b} = (2 - 1;\\; 3 - 1;\\; 1 - 0) = (1; 2; 1)$.`
      },
      {
        id: "p1_2", part: 1, qNum: 2, level: "Nhận biết", topic: "Khoảng tứ phân vị mẫu ghép nhóm",
        text: `Cho mẫu số liệu ghép nhóm có các tứ phân vị thứ nhất, thứ hai, thứ ba lần lượt là $Q_1, Q_2, Q_3$. Khoảng tứ phân vị của mẫu số liệu ghép nhóm đã cho bằng`,
        options: [`$Q_3 + Q_1 - Q_2$.`, `$Q_2 - Q_1$.`, `$Q_3 - Q_1$.`, `$Q_1 - Q_3$.`],
        answer: "C",
        solution: `Theo định nghĩa, khoảng tứ phân vị của mẫu số liệu ghép nhóm là $\\Delta_Q = Q_3 - Q_1$.`
      },
      {
        id: "p1_3", part: 1, qNum: 3, level: "Nhận biết", topic: "Đường tiệm cận của đồ thị hàm số",
        text: `Đường tiệm cận xiên của đồ thị hàm số $y = x + 1 - \\dfrac{1}{x}$ có phương trình là`,
        options: [`$y = x - 1$.`, `$y = x + 1$.`, `$y = x$.`, `$y = -x$.`],
        answer: "B",
        solution: `Vì $y - (x + 1) = -\\dfrac{1}{x} \\to 0$ khi $x \\to \\pm\\infty$ nên đường thẳng $y = x + 1$ là tiệm cận xiên của đồ thị hàm số.`
      },
      {
        id: "p1_4", part: 1, qNum: 4, level: "Nhận biết", topic: "GTLN và GTNN của hàm số",
        text: `Cho hàm số $y = f(x)$ có đồ thị như hình vẽ. Trên đoạn $[-1; 2]$, hàm số đã cho đạt giá trị nhỏ nhất tại`,
        svg: svgP1C4, svgCaption: "Đồ thị hàm số y = f(x)",
        options: [`$x = -1$.`, `$x = 1$.`, `$x = 3$.`, `$x = 0$.`],
        answer: "D",
        solution: `Quan sát đồ thị trên đoạn $[-1; 2]$, điểm thấp nhất của đồ thị là $(0; -1)$. Vậy hàm số đạt giá trị nhỏ nhất tại $x = 0$.`
      },
      {
        id: "p1_5", part: 1, qNum: 5, level: "Nhận biết", topic: "Cực trị của hàm số",
        text: `Cho hàm số $y = f(x)$ có bảng biến thiên như hình dưới đây:${svgP1C5}Giá trị cực tiểu của hàm số đã cho bằng`,
        options: [`$-5$.`, `$1$.`, `$-3$.`, `$3$.`],
        answer: "D",
        solution: `Dựa vào bảng biến thiên, hàm số đạt cực tiểu tại $x = 1$ và giá trị cực tiểu là $y_{\\text{CT}} = 3$.`
      },
      {
        id: "p1_6", part: 1, qNum: 6, level: "Nhận biết", topic: "Đường tiệm cận của đồ thị hàm số",
        text: `Cho hàm số $y = \\dfrac{ax + b}{cx + d}\\;(c \\neq 0,\\; ad - bc \\neq 0)$ có đồ thị như hình vẽ. Đường tiệm cận đứng của đồ thị hàm số đã cho có phương trình là`,
        svg: svgP1C6, svgCaption: "Đồ thị hàm phân thức bậc nhất",
        options: [`$x = 2$.`, `$y = 1$.`, `$y = 2$.`, `$x = 1$.`],
        answer: "D",
        solution: `Quan sát đồ thị, đường tiệm cận đứng là đường thẳng $x = 1$.`
      },
      {
        id: "p1_7", part: 1, qNum: 7, level: "Nhận biết", topic: "Tính đơn điệu của hàm số",
        text: `Cho hàm số $y = f(x)$ có đồ thị như hình vẽ. Hàm số đã cho nghịch biến trên khoảng nào dưới đây?`,
        svg: svgP1C7, svgCaption: "Đồ thị hàm số y = f(x)",
        options: [`$(-2; 2)$.`, `$(-1; 1)$.`, `$(1; +\\infty)$.`, `$(-\\infty; -1)$.`],
        answer: "B",
        solution: `Dựa vào đồ thị, hàm số đi xuống từ trái sang phải trên khoảng $(-1; 1)$ nên hàm số nghịch biến trên khoảng $(-1; 1)$.`
      },
      {
        id: "p1_8", part: 1, qNum: 8, level: "Nhận biết", topic: "Khoảng biến thiên mẫu ghép nhóm",
        text: `Khảo sát thời gian (đơn vị: phút) truy cập internet trong một ngày của $100$ học sinh lớp 12, người ta thu được mẫu số liệu ghép nhóm như sau:<div class="table-center-row"><table class="sgk-table"><tr><th>Thời gian (phút)</th><td>$[30; 40)$</td><td>$[40; 50)$</td><td>$[50; 60)$</td><td>$[60; 70)$</td><td>$[70; 80)$</td></tr><tr><th>Số học sinh</th><td>$6$</td><td>$22$</td><td>$25$</td><td>$34$</td><td>$13$</td></tr></table></div>Khoảng biến thiên của mẫu số liệu ghép nhóm trên bằng`,
        options: [`$80$.`, `$10$.`, `$50$.`, `$60$.`],
        answer: "C",
        solution: `Khoảng biến thiên của mẫu số liệu ghép nhóm là $R = 80 - 30 = 50$.`
      },
      {
        id: "p1_9", part: 1, qNum: 9, level: "Nhận biết", topic: "Tọa độ trung điểm trong Oxyz",
        text: `Trong không gian $Oxyz$, cho hai điểm $M(1; -2; 2)$ và $N(1; 0; 4)$. Gọi $I$ là trung điểm của đoạn thẳng $MN$, tọa độ của điểm $I$ là`,
        options: [`$(1; -1; 3)$.`, `$(2; -2; 6)$.`, `$(1; 0; 3)$.`, `$(0; 2; 2)$.`],
        answer: "A",
        solution: `Trung điểm $I$ của $MN$ có tọa độ $I\\left(\\dfrac{1+1}{2};\\; \\dfrac{-2+0}{2};\\; \\dfrac{2+4}{2}\\right) = (1; -1; 3)$.`
      },
      {
        id: "p1_10", part: 1, qNum: 10, level: "Nhận biết", topic: "Hệ trục tọa độ Oxyz",
        text: `Trong không gian $Oxyz$, cho vectơ $\\overrightarrow{OM} = 2\\vec{i} + 3\\vec{j} - \\vec{k}$. Tọa độ của điểm $M$ là`,
        options: [`$(2; 3; -1)$.`, `$(-2; 3; 1)$.`, `$(2; 3; 1)$.`, `$(2; -3; -1)$.`],
        answer: "A",
        solution: `Vì $\\overrightarrow{OM} = 2\\vec{i} + 3\\vec{j} - \\vec{k}$ nên tọa độ điểm $M(2; 3; -1)$.`
      },
      {
        id: "p1_11", part: 1, qNum: 11, level: "Nhận biết", topic: "Độ lệch chuẩn mẫu ghép nhóm",
        text: `Cho một mẫu số liệu ghép nhóm có phương sai bằng $0{,}25$. Độ lệch chuẩn của mẫu số liệu ghép nhóm đã cho bằng`,
        options: [`$0{,}5$.`, `$0{,}05$.`, `$0{,}0625$.`, `$0{,}125$.`],
        answer: "A",
        solution: `Độ lệch chuẩn của mẫu số liệu ghép nhóm là $s = \\sqrt{0{,}25} = 0{,}5$.`
      },
      {
        id: "p1_12", part: 1, qNum: 12, level: "Nhận biết", topic: "Vectơ trong không gian",
        text: `Cho hình lăng trụ $ABC.A'B'C'$ (tham khảo hình vẽ). Vectơ nào sau đây bằng vectơ $\\overrightarrow{BC}$?`,
        svg: svgP1C12, svgCaption: "Hình lăng trụ ABC.A'B'C'",
        options: [`$\\overrightarrow{B'C}$.`, `$\\overrightarrow{B'C'}$.`, `$\\overrightarrow{AB'}$.`, `$\\overrightarrow{A'B'}$.`],
        answer: "B",
        solution: `Vì $BCC'B'$ là hình bình hành nên $\\overrightarrow{B'C'} = \\overrightarrow{BC}$.`
      },

      // ==================== PHẦN II (4 CÂU ĐÚNG / SAI) ====================
      {
        id: "p2_1", part: 2, qNum: 1, level: "Thông hiểu – Vận dụng", topic: "Ứng dụng đạo hàm giải bài toán kinh tế",
        text: `Một cơ sở X chuyên lắp ráp một loại sản phẩm và bán ra thị trường với giá $40$ triệu đồng cho mỗi sản phẩm. Chi phí mỗi tháng của cơ sở X là $C(x) = 0{,}0005x^3 + 0{,}015x^2 + 22x + 600$ (triệu đồng), với $x$ là số sản phẩm lắp ráp được trong tháng đó. Biết rằng, mỗi tháng cơ sở X lắp ráp được không quá $150$ sản phẩm và số sản phẩm lắp ráp đều được bán hết trong tháng đó. Gọi $P(x)$ là lợi nhuận trong một tháng của cơ sở X (đơn vị: triệu đồng).`,
        statements: [
          { letter: "a", text: `Doanh thu trong một tháng của cơ sở X là $40x$ (triệu đồng).` },
          { letter: "b", text: `$P(x) = -0{,}0005x^3 - 0{,}015x^2 + 18x - 600$.` },
          { letter: "c", text: `$P'(x) = -0{,}0015x^2 - 0{,}03x + 18$.` },
          { letter: "d", text: `Lợi nhuận trong một tháng mà cơ sở X đạt được có thể lớn hơn $550$ triệu đồng.` }
        ],
        answer: ["Đ", "Đ", "Đ", "S"],
        solution: `a) <b>Đúng.</b> Doanh thu bán $x$ sản phẩm với giá $40$ triệu đồng/sản phẩm là $R(x) = 40x$ (triệu đồng).<br>b) <b>Đúng.</b> $P(x) = R(x) - C(x) = -0{,}0005x^3 - 0{,}015x^2 + 18x - 600$.<br>c) <b>Đúng.</b> Đạo hàm $P'(x) = -0{,}0015x^2 - 0{,}03x + 18$.<br>d) <b>Sai.</b> Xét $x \\in [0; 150]$. Giải $P'(x) = 0 \\Leftrightarrow x = 100$ (nhận) hoặc $x = -120$ (loại). Ta có $P(0) = -600,\\; P(100) = 550,\\; P(150) = 75$. Do đó lợi nhuận tối đa là $550$ triệu đồng, không thể lớn hơn $550$ triệu đồng.`
      },
      {
        id: "p2_2", part: 2, qNum: 2, level: "Nhận biết – Thông hiểu", topic: "Khảo sát hàm phân thức bậc nhất",
        text: `Cho hàm số $y = f(x) = \\dfrac{x + 1}{x - 5}$.`,
        statements: [
          { letter: "a", text: `Tập xác định của hàm số $y = f(x)$ là $\\mathbb{R} \\setminus \\{5\\}$.` },
          { letter: "b", text: `Hàm số $y = f(x)$ có đạo hàm là $y' = \\dfrac{6}{(x - 5)^2}$.` },
          { letter: "c", text: `Hàm số $y = f(x)$ đồng biến trên khoảng $(-\\infty; +\\infty)$.` },
          { letter: "d", text: `Đồ thị của hàm số $y = f(x)$ không có điểm cực trị.` }
        ],
        answer: ["Đ", "S", "S", "Đ"],
        solution: `a) <b>Đúng.</b> Điều kiện $x - 5 \\neq 0 \\Leftrightarrow x \\neq 5$ nên $D = \\mathbb{R} \\setminus \\{5\\}$.<br>b) <b>Sai.</b> Ta có $y' = \\dfrac{1 \\cdot (-5) - 1 \\cdot 1}{(x - 5)^2} = \\dfrac{-6}{(x - 5)^2}$.<br>c) <b>Sai.</b> Vì $y' < 0,\\; \\forall x \\neq 5$ nên hàm số nghịch biến trên từng khoảng $(-\\infty; 5)$ và $(5; +\\infty)$.<br>d) <b>Đúng.</b> Vì $y' < 0$ trên toàn tập xác định nên đồ thị hàm số không có điểm cực trị.`
      },
      {
        id: "p2_3", part: 2, qNum: 3, level: "Thông hiểu – Vận dụng", topic: "Hệ trục tọa độ Oxyz",
        text: `Cho hình lăng trụ đứng $ABC.A'B'C'$ có đáy $ABC$ là tam giác vuông tại $A$. Biết $AB = 6,\\; AC = 3$ và $AA' = 3$. Xét hệ tọa độ $Oxyz$ với gốc tọa độ $O$ trùng với điểm $A$ và các tia $Ox, Oy, Oz$ lần lượt trùng với các tia $AB, AC, AA'$ (tham khảo hình vẽ). Gọi $G$ là trọng tâm của tam giác $A'BC$.`,
        svg: svgP2C3, svgCaption: "Hình lăng trụ đứng ABC.A'B'C' gắn hệ tọa độ Oxyz",
        statements: [
          { letter: "a", text: `Tọa độ của điểm $B$ là $(6; 0; 0)$.` },
          { letter: "b", text: `Tọa độ của điểm $G$ là $(6; 3; 3)$.` },
          { letter: "c", text: `$\\overrightarrow{AB'} = (6; 0; 3)$.` },
          { letter: "d", text: `Gọi $\\alpha$ là số đo của góc giữa hai vectơ $\\overrightarrow{AG}$ và $\\overrightarrow{AB'}$. Khi đó $\\cos\\alpha = \\dfrac{\\sqrt{30}}{6}$.` }
        ],
        answer: ["Đ", "S", "Đ", "Đ"],
        solution: `a) <b>Đúng.</b> Điểm $B$ nằm trên tia $Ox$ và $AB = 6$ nên $B(6; 0; 0)$.<br>b) <b>Sai.</b> Ta có $A'(0; 0; 3),\\; B(6; 0; 0),\\; C(0; 3; 0) \\Rightarrow G(2; 1; 1)$.<br>c) <b>Đúng.</b> $A(0; 0; 0),\\; B'(6; 0; 3) \\Rightarrow \\overrightarrow{AB'} = (6; 0; 3)$.<br>d) <b>Đúng.</b> $\\overrightarrow{AG} = (2; 1; 1),\\; \\overrightarrow{AB'} = (6; 0; 3) \\Rightarrow \\cos\\alpha = \\dfrac{2\\cdot 6 + 1\\cdot 0 + 1\\cdot 3}{\\sqrt{6}\\cdot 3\\sqrt{5}} = \\dfrac{15}{3\\sqrt{30}} = \\dfrac{\\sqrt{30}}{6}$.`
      },
      {
        id: "p2_4", part: 2, qNum: 4, level: "Thông hiểu – Vận dụng", topic: "Các số đặc trưng đo mức độ phân tán",
        text: `Kiểm tra khối lượng $50$ gói cà phê của một dây chuyền đóng gói, người ta thu được mẫu số liệu ghép nhóm như sau:<div class="table-center-row"><table class="sgk-table"><tr><th>Khối lượng (gam)</th><td>$[496; 498)$</td><td>$[498; 500)$</td><td>$[500; 502)$</td><td>$[502; 504)$</td><td>$[504; 506)$</td><td>$[506; 508)$</td></tr><tr><th>Số gói</th><td>$2$</td><td>$5$</td><td>$17$</td><td>$15$</td><td>$8$</td><td>$3$</td></tr></table></div>`,
        statements: [
          { letter: "a", text: `Số gói cà phê có khối lượng nhỏ hơn $500$ gam là $7$ gói.` },
          { letter: "b", text: `Giá trị đại diện của nhóm $[500; 502)$ là $500$.` },
          { letter: "c", text: `Trong mẫu số liệu ghép nhóm trên, khối lượng trung bình của các gói cà phê là $502{,}24$ gam.` },
          { letter: "d", text: `Phương sai của mẫu số liệu ghép nhóm trên lớn hơn $5{,}5$.` }
        ],
        answer: ["Đ", "S", "Đ", "S"],
        solution: `a) <b>Đúng.</b> Số gói có khối lượng nhỏ hơn $500$ gam là $2 + 5 = 7$ gói.<br>b) <b>Sai.</b> Giá trị đại diện của nhóm $[500; 502)$ là $\\dfrac{500 + 502}{2} = 501$.<br>c) <b>Đúng.</b> $\\overline{x} = \\dfrac{2\\cdot 497 + 5\\cdot 499 + 17\\cdot 501 + 15\\cdot 503 + 8\\cdot 505 + 3\\cdot 507}{50} = 502{,}24$ (gam).<br>d) <b>Sai.</b> Phương sai $s^2 = \\dfrac{2(497 - 502{,}24)^2 + \\dots + 3(507 - 502{,}24)^2}{50} = 5{,}4224 < 5{,}5$.`
      },

      // ==================== PHẦN III (6 CÂU TRẢ LỜI NGẮN) ====================
      {
        id: "p3_1", part: 3, qNum: 1, level: "Thông hiểu", topic: "Khảo sát đồ thị hàm phân thức bậc 2/bậc 1",
        text: `Cho hàm số $y = f(x) = \\dfrac{x^2 - x + m}{x + n}$ (với $m, n$ là hằng số) có đồ thị như hình vẽ. Giá trị của $m + n$ bằng bao nhiêu?`,
        svg: svgP3C1, svgCaption: "Đồ thị hàm số y = (x² - x + m)/(x + n)",
        answer: "0",
        solution: `Dựa vào đồ thị, đường tiệm cận đứng là $x = 1 \\Rightarrow 1 + n = 0 \\Rightarrow n = -1$. Đồ thị cắt trục tung tại điểm $(0; -1)$ nên $f(0) = \\dfrac{m}{n} = -1 \\Rightarrow \\dfrac{m}{-1} = -1 \\Rightarrow m = 1$. Vậy $m + n = 1 + (-1) = 0$.`
      },
      {
        id: "p3_2", part: 3, qNum: 2, level: "Thông hiểu", topic: "Tích vô hướng trong không gian Oxyz",
        text: `Cho tứ diện $OABC$ có các cạnh $OA, OB, OC$ đôi một vuông góc và $OA = OB = OC = 6$. Gọi $M$ là trung điểm của cạnh $AC$. Tích vô hướng $\\overrightarrow{OA} \\cdot \\overrightarrow{BM}$ bằng bao nhiêu?`,
        answer: "18",
        solution: `Chọn hệ trục tọa độ $Oxyz$ sao cho $A(6; 0; 0),\\; B(0; 6; 0),\\; C(0; 0; 6)$. Trung điểm $M$ của $AC$ là $M(3; 0; 3)$. Khi đó $\\overrightarrow{OA} = (6; 0; 0)$ và $\\overrightarrow{BM} = (3; -6; 3)$. Suy ra $\\overrightarrow{OA} \\cdot \\overrightarrow{BM} = 6\\cdot 3 + 0\\cdot (-6) + 0\\cdot 3 = 18$.`
      },
      {
        id: "p3_3", part: 3, qNum: 3, level: "Nhận biết", topic: "Cực trị của hàm số",
        text: `Cho hàm số $y = f(x)$ có đạo hàm $f'(x) = x(x^2 - 25),\\; \\forall x \\in \\mathbb{R}$. Hàm số $y = f(x)$ có tất cả bao nhiêu điểm cực trị?`,
        answer: "3",
        solution: `Ta có $f'(x) = 0 \\Leftrightarrow x(x^2 - 25) = 0 \\Leftrightarrow x \\in \\{-5; 0; 5\\}$. Cả $3$ nghiệm đều là nghiệm đơn nên $f'(x)$ đổi dấu khi đi qua $3$ điểm này. Vậy hàm số có $3$ điểm cực trị.`
      },
      {
        id: "p3_4", part: 3, qNum: 4, level: "Vận dụng", topic: "Ứng dụng tọa độ trong không gian",
        text: `Trong không gian với một hệ trục tọa độ $Oxyz$ cho trước có một đơn vị dài trên mỗi trục tương ứng với $1\\text{ km}$ trên thực tế. Một chiếc máy bay di chuyển theo hướng và tốc độ không đổi từ điểm $B(240; 250; 8)$ đến điểm $C(170; 225; 8)$ trong $5$ phút. Máy bay tiếp tục giữ nguyên hướng và tốc độ bay trong $2$ phút tiếp theo thì đến điểm $D(x; y; z)$. Khi đó, máy bay (ở vị trí $D$) cách đài kiểm soát không lưu đặt tại điểm $A\\left(0; 0; \\dfrac{3}{100}\\right)$ bao nhiêu ki-lô-mét (làm tròn kết quả đến hàng đơn vị)?`,
        answer: "258",
        solution: `Trong $5$ phút, máy bay di chuyển theo vectơ $\\overrightarrow{BC} = (-70; -25; 0)$. Trong $2$ phút tiếp theo, vectơ dịch chuyển là $\\overrightarrow{CD} = \\dfrac{2}{5}\\overrightarrow{BC} = (-28; -10; 0) \\Rightarrow D(142; 215; 8)$.<br>Khoảng cách từ $D$ đến $A(0; 0; 0{,}03)$ là $AD = \\sqrt{142^2 + 215^2 + (8 - 0{,}03)^2} \\approx 257{,}78 \\approx 258\\text{ (km)}$.`
      },
      {
        id: "p3_5", part: 3, qNum: 5, level: "Vận dụng cao", topic: "Bài toán tối ưu thể tích hình học",
        text: `Từ đoạn dây thép thẳng dài $280\\text{ cm}$, bạn Khuê dự định làm khung của một mô hình có dạng khối chóp cụt tứ giác đều với độ dài cạnh của đáy lớn gấp ba lần độ dài cạnh của đáy nhỏ. Đoạn dây thép này được sử dụng vừa đủ để làm tất cả $12$ cạnh của khung gồm: $4$ cạnh đáy lớn, $4$ cạnh đáy nhỏ và $4$ cạnh bên (tham khảo hình vẽ). Bạn Khuê cần chọn độ dài cạnh của đáy nhỏ bằng bao nhiêu xăng-ti-mét để thể tích mô hình khối chóp cụt đều lớn nhất (phần hao hụt ở các mối cắt và mối nối coi là không đáng kể)?`,
        svg: svgP3C5, svgCaption: "Mô hình khung khối chóp cụt tứ giác đều",
        answer: "10",
        solution: `Gọi độ dài cạnh đáy nhỏ là $a\\;(a > 0) \\Rightarrow$ cạnh đáy lớn là $3a$, cạnh bên là $b$. Tổng $12$ cạnh: $4a + 4(3a) + 4b = 280 \\Leftrightarrow b = 70 - 4a$.<br>Chiều cao $h = \\sqrt{b^2 - 2a^2} = \\sqrt{14a^2 - 560a + 4900}$. Thể tích $V = \\dfrac{13}{3}a^2\\sqrt{14a^2 - 560a + 4900}$.<br>Xét $g(a) = 14a^6 - 560a^5 + 4900a^4$ có $g'(a) = 28a^3(3a^2 - 100a + 700) = 0 \\Leftrightarrow a = 10$ (nhận). Vậy $a = 10\\text{ cm}$.`
      },
      {
        id: "p3_6", part: 3, qNum: 6, level: "Thông hiểu", topic: "Hai vectơ cùng phương trong Oxyz",
        text: `Trong không gian $Oxyz$, cho hai vectơ $\\vec{u} = (1; 1; 2)$ và $\\vec{v} = (2; y; z)$. Biết rằng, vectơ $\\vec{u}$ cùng phương với vectơ $\\vec{v}$. Giá trị của $y^2 + z^2$ bằng bao nhiêu?`,
        answer: "20",
        solution: `Vì $\\vec{u} = (1; 1; 2)$ và $\\vec{v} = (2; y; z)$ cùng phương nên $\\dfrac{2}{1} = \\dfrac{y}{1} = \\dfrac{z}{2} \\Rightarrow y = 2,\\; z = 4$. Vậy $y^2 + z^2 = 2^2 + 4^2 = 20$.`
      }
    ]
  };

  window.CUSTOM_EXAMS = {
    "1218": EXAM_1218
  };
})();
