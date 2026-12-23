/**
 * Bộ sinh 24 đề thi Toán 12 HK1 (Mã đề 101 -> 124) & Công cụ vẽ SVG động
 */
(function () {
const EXAM_CACHE = new Map();

// =========================================================================
// BỘ CÔNG CỤ VẼ SVG
// =========================================================================
function createCubicBBT_SVG({ x1, x2, y1, y2, aPositive = true }) {
  const s1 = aPositive ? "+" : "−", s2 = aPositive ? "−" : "+", s3 = aPositive ? "+" : "−";
  const leftInf = aPositive ? "−∞" : "+∞", rightInf = aPositive ? "+∞" : "−∞";
  const yLeft = aPositive ? 148 : 92, yMid1 = aPositive ? 92 : 148, yMid2 = aPositive ? 148 : 92, yRight = aPositive ? 92 : 148;
  const arr1 = aPositive ? `<line x1="98" y1="140" x2="178" y2="96" stroke="#1d4ed8" stroke-width="1.6" marker-end="url(#bbtArr)"/>` : `<line x1="98" y1="96" x2="178" y2="140" stroke="#1d4ed8" stroke-width="1.6" marker-end="url(#bbtArr)"/>`;
  const arr2 = aPositive ? `<line x1="212" y1="96" x2="292" y2="140" stroke="#1d4ed8" stroke-width="1.6" marker-end="url(#bbtArr)"/>` : `<line x1="212" y1="140" x2="292" y2="96" stroke="#1d4ed8" stroke-width="1.6" marker-end="url(#bbtArr)"/>`;
  const arr3 = aPositive ? `<line x1="326" y1="140" x2="406" y2="96" stroke="#1d4ed8" stroke-width="1.6" marker-end="url(#bbtArr)"/>` : `<line x1="326" y1="96" x2="406" y2="140" stroke="#1d4ed8" stroke-width="1.6" marker-end="url(#bbtArr)"/>`;
  return `<div class="bbt-center-row"><div class="bbt-wrapper"><svg width="450" height="162" viewBox="0 0 450 162" xmlns="http://www.w3.org/2000/svg"><defs><marker id="bbtArr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#1d4ed8"/></marker></defs><rect x="2" y="2" width="446" height="158" rx="4" fill="#ffffff" stroke="#1e293b" stroke-width="1.5"/><rect x="3" y="3" width="52" height="156" fill="#f1f5f9"/><line x1="55" y1="2" x2="55" y2="160" stroke="#1e293b" stroke-width="1.5"/><line x1="2" y1="36" x2="448" y2="36" stroke="#1e293b" stroke-width="1.3"/><line x1="2" y1="72" x2="448" y2="72" stroke="#1e293b" stroke-width="1.3"/><text x="28" y="24" text-anchor="middle" font-family="Times New Roman, serif" font-style="italic" font-size="18" font-weight="bold" fill="#0f172a">x</text><text x="28" y="60" text-anchor="middle" font-family="Times New Roman, serif" font-style="italic" font-size="18" font-weight="bold" fill="#0f172a">f'(x)</text><text x="28" y="122" text-anchor="middle" font-family="Times New Roman, serif" font-style="italic" font-size="18" font-weight="bold" fill="#0f172a">f(x)</text><text x="80" y="24" text-anchor="middle" font-family="Times New Roman, serif" font-size="17" fill="#0f172a">−∞</text><text x="195" y="24" text-anchor="middle" font-family="Times New Roman, serif" font-size="17" font-weight="bold" fill="#0f172a">${x1}</text><text x="309" y="24" text-anchor="middle" font-family="Times New Roman, serif" font-size="17" font-weight="bold" fill="#0f172a">${x2}</text><text x="424" y="24" text-anchor="middle" font-family="Times New Roman, serif" font-size="17" fill="#0f172a">+∞</text><line x1="195" y1="36" x2="195" y2="72" stroke="#cbd5e1" stroke-width="1" stroke-dasharray="3,2"/><line x1="309" y1="36" x2="309" y2="72" stroke="#cbd5e1" stroke-width="1" stroke-dasharray="3,2"/><text x="138" y="60" text-anchor="middle" font-family="Times New Roman, serif" font-size="19" font-weight="bold" fill="#dc2626">${s1}</text><text x="195" y="60" text-anchor="middle" font-family="Times New Roman, serif" font-size="17" fill="#0f172a">0</text><text x="252" y="60" text-anchor="middle" font-family="Times New Roman, serif" font-size="19" font-weight="bold" fill="#2563eb">${s2}</text><text x="309" y="60" text-anchor="middle" font-family="Times New Roman, serif" font-size="17" fill="#0f172a">0</text><text x="366" y="60" text-anchor="middle" font-family="Times New Roman, serif" font-size="19" font-weight="bold" fill="#dc2626">${s3}</text><text x="80" y="${yLeft}" text-anchor="middle" font-family="Times New Roman, serif" font-size="17" fill="#0f172a">${leftInf}</text><text x="195" y="${yMid1}" text-anchor="middle" font-family="Times New Roman, serif" font-size="17.5" font-weight="bold" fill="#b91c1c">${y1}</text><text x="309" y="${yMid2}" text-anchor="middle" font-family="Times New Roman, serif" font-size="17.5" font-weight="bold" fill="#1d4ed8">${y2}</text><text x="424" y="${yRight}" text-anchor="middle" font-family="Times New Roman, serif" font-size="17" fill="#0f172a">${rightInf}</text>${arr1}${arr2}${arr3}</svg></div></div>`;
}

function createCubicGraph_SVG({ a, d }) {
  const yAtMinus1 = 2 * a + d, yAtPlus1 = -2 * a + d;
  const yMax = Math.max(yAtMinus1, yAtPlus1, d + 1), yMin = Math.min(yAtMinus1, yAtPlus1, d - 1);
  const ox = 138, scaleX = 38, spanY = Math.max(yMax - yMin, 3), scaleY = Math.min(26, 125 / spanY);
  const clampedOy = Math.max(55, Math.min(175, Math.round(115 + ((yMax + yMin) / 2) * scaleY)));
  const toPxX = x => ox + x * scaleX, toPxY = y => clampedOy - y * scaleY;
  let pathD = "";
  for (let i = 0; i <= 70; i++) {
    const x = -2.15 + (4.3 * i) / 70, y = a * (x * x * x - 3 * x) + d;
    const px = toPxX(x), py = toPxY(y);
    if (py >= 12 && py <= 212) pathD += (pathD === "" ? `M ${px.toFixed(1)} ${py.toFixed(1)}` : ` L ${px.toFixed(1)} ${py.toFixed(1)}`);
  }
  const pxM1 = toPxX(-1), pyM1 = toPxY(yAtMinus1), pxP1 = toPxX(1), pyP1 = toPxY(yAtPlus1), px0 = toPxX(0), py0 = toPxY(d);
  let gridLines = "";
  for (let gx = -2; gx <= 2; gx++) gridLines += `<line x1="${toPxX(gx)}" y1="15" x2="${toPxX(gx)}" y2="210" stroke="#e2e8f0" stroke-width="0.9"/>`;
  for (let gy = -4; gy <= 6; gy++) { const yp = toPxY(gy); if (yp > 16 && yp < 208) gridLines += `<line x1="22" y1="${yp}" x2="255" y2="${yp}" stroke="#e2e8f0" stroke-width="0.9"/>`; }
  return `<svg width="265" height="215" viewBox="0 0 275 225" xmlns="http://www.w3.org/2000/svg"><defs><marker id="axisArr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M 0 1 L 10 5 L 0 9 z" fill="#0f172a"/></marker></defs>${gridLines}<line x1="16" y1="${clampedOy}" x2="262" y2="${clampedOy}" stroke="#0f172a" stroke-width="1.6" marker-end="url(#axisArr)"/><line x1="${ox}" y1="215" x2="${ox}" y2="12" stroke="#0f172a" stroke-width="1.6" marker-end="url(#axisArr)"/><text x="255" y="${clampedOy + 16}" font-family="Times New Roman, serif" font-style="italic" font-size="16" font-weight="bold" fill="#0f172a">x</text><text x="${ox - 16}" y="22" font-family="Times New Roman, serif" font-style="italic" font-size="16" font-weight="bold" fill="#0f172a">y</text><text x="${ox - 14}" y="${clampedOy + 15}" font-family="Times New Roman, serif" font-style="italic" font-size="14.5" fill="#0f172a">O</text><line x1="${pxM1}" y1="${clampedOy}" x2="${pxM1}" y2="${pyM1}" stroke="#64748b" stroke-width="1.2" stroke-dasharray="4,3"/><line x1="${pxM1}" y1="${pyM1}" x2="${ox}" y2="${pyM1}" stroke="#64748b" stroke-width="1.2" stroke-dasharray="4,3"/><line x1="${pxP1}" y1="${clampedOy}" x2="${pxP1}" y2="${pyP1}" stroke="#64748b" stroke-width="1.2" stroke-dasharray="4,3"/><line x1="${pxP1}" y1="${pyP1}" x2="${ox}" y2="${pyP1}" stroke="#64748b" stroke-width="1.2" stroke-dasharray="4,3"/><text x="${pxM1 - 6}" y="${clampedOy + 15}" font-family="Times New Roman, serif" font-size="14" font-weight="bold" fill="#0f172a">-1</text><text x="${pxP1 - 3}" y="${clampedOy + 15}" font-family="Times New Roman, serif" font-size="14" font-weight="bold" fill="#0f172a">1</text><text x="${ox + 6}" y="${pyM1 + 5}" font-family="Times New Roman, serif" font-size="14" font-weight="bold" fill="#0f172a">${yAtMinus1}</text><text x="${ox - 18}" y="${pyP1 + 5}" font-family="Times New Roman, serif" font-size="14" font-weight="bold" fill="#0f172a">${yAtPlus1}</text>${d !== 0 && d !== yAtMinus1 && d !== yAtPlus1 ? `<text x="${ox + 6}" y="${py0 + 4}" font-family="Times New Roman, serif" font-size="13.5" fill="#334155">${d}</text>` : ''}<path d="${pathD}" fill="none" stroke="#1d4ed8" stroke-width="2.6" stroke-linecap="round"/><circle cx="${pxM1}" cy="${pyM1}" r="3.5" fill="#dc2626" stroke="#ffffff" stroke-width="1"/><circle cx="${pxP1}" cy="${pyP1}" r="3.5" fill="#dc2626" stroke="#ffffff" stroke-width="1"/><circle cx="${px0}" cy="${py0}" r="3" fill="#1d4ed8"/></svg>`;
}

function createAsymptoteGraph_SVG({ x0, y0, adMinusBcPositive = false }) {
  const ox = 115, oy = 125, scale = 28, pxX0 = ox + x0 * scale, pxY0 = oy - y0 * scale, k = adMinusBcPositive ? 1.1 : -1.1;
  let leftBranch = "", rightBranch = "";
  for (let i = 0; i <= 45; i++) {
    const xL = -3.3 + ((x0 - 0.25 + 3.3) * i) / 45, yL = y0 + k / (xL - x0);
    const sx = ox + xL * scale, sy = oy - yL * scale;
    if (sx >= 16 && sx <= 258 && sy >= 14 && sy <= 206) leftBranch += (leftBranch === "" ? `M ${sx.toFixed(1)} ${sy.toFixed(1)}` : ` L ${sx.toFixed(1)} ${sy.toFixed(1)}`);
  }
  for (let i = 0; i <= 45; i++) {
    const xR = (x0 + 0.25) + ((4.8 - x0 - 0.25) * i) / 45, yR = y0 + k / (xR - x0);
    const sx = ox + xR * scale, sy = oy - yR * scale;
    if (sx >= 16 && sx <= 258 && sy >= 14 && sy <= 206) rightBranch += (rightBranch === "" ? `M ${sx.toFixed(1)} ${sy.toFixed(1)}` : ` L ${sx.toFixed(1)} ${sy.toFixed(1)}`);
  }
  return `<svg width="265" height="210" viewBox="0 0 275 220" xmlns="http://www.w3.org/2000/svg"><defs><marker id="arrAsym" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M 0 1 L 10 5 L 0 9 z" fill="#0f172a"/></marker></defs><g stroke="#e2e8f0" stroke-width="0.9"><line x1="18" y1="${oy - 2*scale}" x2="258" y2="${oy - 2*scale}"/><line x1="18" y1="${oy - scale}" x2="258" y2="${oy - scale}"/><line x1="18" y1="${oy + scale}" x2="258" y2="${oy + scale}"/><line x1="${ox - scale}" y1="15" x2="${ox - scale}" y2="208"/><line x1="${ox + scale}" y1="15" x2="${ox + scale}" y2="208"/><line x1="${ox + 2*scale}" y1="15" x2="${ox + 2*scale}" y2="208"/></g><line x1="15" y1="${oy}" x2="262" y2="${oy}" stroke="#0f172a" stroke-width="1.6" marker-end="url(#arrAsym)"/><line x1="${ox}" y1="212" x2="${ox}" y2="12" stroke="#0f172a" stroke-width="1.6" marker-end="url(#arrAsym)"/><text x="255" y="${oy + 16}" font-family="Times New Roman, serif" font-style="italic" font-size="16" font-weight="bold" fill="#0f172a">x</text><text x="${ox - 16}" y="22" font-family="Times New Roman, serif" font-style="italic" font-size="16" font-weight="bold" fill="#0f172a">y</text><text x="${ox - 14}" y="${oy + 15}" font-family="Times New Roman, serif" font-style="italic" font-size="14" fill="#0f172a">O</text><line x1="${pxX0}" y1="16" x2="${pxX0}" y2="206" stroke="#dc2626" stroke-width="1.5" stroke-dasharray="5,4"/><line x1="18" y1="${pxY0}" x2="256" y2="${pxY0}" stroke="#dc2626" stroke-width="1.5" stroke-dasharray="5,4"/><text x="${pxX0 + 4}" y="${oy + 15}" font-family="Times New Roman, serif" font-size="14" font-weight="bold" fill="#dc2626">${x0}</text><text x="${ox - 18}" y="${pxY0 - 4}" font-family="Times New Roman, serif" font-size="14" font-weight="bold" fill="#dc2626">${y0}</text><path d="${leftBranch}" fill="none" stroke="#1d4ed8" stroke-width="2.5" stroke-linecap="round"/><path d="${rightBranch}" fill="none" stroke="#1d4ed8" stroke-width="2.5" stroke-linecap="round"/></svg>`;
}

function createBoxVector_SVG(variant = 0) {
  const configs = [{ vecStart: [78, 145], vecEnd: [182, 82] }, { vecStart: [32, 180], vecEnd: [226, 46] }, { vecStart: [182, 180], vecEnd: [78, 46] }, { vecStart: [226, 145], vecEnd: [32, 82] }];
  const cfg = configs[variant % configs.length];
  return `<svg width="265" height="205" viewBox="0 0 275 215" xmlns="http://www.w3.org/2000/svg"><defs><marker id="vecArrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto"><path d="M 0 1 L 10 5 L 0 9 z" fill="#dc2626"/></marker></defs><polygon points="78,145 32,180 182,180 226,145" fill="rgba(59, 130, 246, 0.07)"/><polygon points="78,46 32,82 182,82 226,46" fill="rgba(59, 130, 246, 0.05)"/><line x1="78" y1="145" x2="78" y2="46" stroke="#475569" stroke-width="1.4" stroke-dasharray="5,4"/><line x1="78" y1="145" x2="32" y2="180" stroke="#475569" stroke-width="1.4" stroke-dasharray="5,4"/><line x1="78" y1="145" x2="226" y2="145" stroke="#475569" stroke-width="1.4" stroke-dasharray="5,4"/><line x1="${cfg.vecStart[0]}" y1="${cfg.vecStart[1]}" x2="${cfg.vecEnd[0]}" y2="${cfg.vecEnd[1]}" stroke="#dc2626" stroke-width="2.1" stroke-dasharray="5,3" marker-end="url(#vecArrow)"/><polygon points="32,82 182,82 226,46 78,46" fill="none" stroke="#0f172a" stroke-width="1.8" stroke-linejoin="round"/><polyline points="32,82 32,180 182,180 182,82" fill="none" stroke="#0f172a" stroke-width="1.8" stroke-linejoin="round"/><polyline points="182,180 226,145 226,46" fill="none" stroke="#0f172a" stroke-width="1.8" stroke-linejoin="round"/><circle cx="78" cy="145" r="2.5" fill="#0f172a"/><circle cx="32" cy="180" r="2.5" fill="#0f172a"/><circle cx="182" cy="180" r="2.5" fill="#0f172a"/><circle cx="226" cy="145" r="2.5" fill="#0f172a"/><circle cx="78" cy="46" r="2.5" fill="#0f172a"/><circle cx="32" cy="82" r="2.5" fill="#0f172a"/><circle cx="182" cy="82" r="2.5" fill="#0f172a"/><circle cx="226" cy="46" r="2.5" fill="#0f172a"/><text x="64" y="140" font-family="Times New Roman, serif" font-style="italic" font-size="16" font-weight="bold" fill="#0f172a">A</text><text x="16" y="188" font-family="Times New Roman, serif" font-style="italic" font-size="16" font-weight="bold" fill="#0f172a">B</text><text x="186" y="190" font-family="Times New Roman, serif" font-style="italic" font-size="16" font-weight="bold" fill="#0f172a">C</text><text x="231" y="149" font-family="Times New Roman, serif" font-style="italic" font-size="16" font-weight="bold" fill="#0f172a">D</text><text x="66" y="39" font-family="Times New Roman, serif" font-style="italic" font-size="16" font-weight="bold" fill="#0f172a">A'</text><text x="15" y="84" font-family="Times New Roman, serif" font-style="italic" font-size="16" font-weight="bold" fill="#0f172a">B'</text><text x="185" y="98" font-family="Times New Roman, serif" font-style="italic" font-size="16" font-weight="bold" fill="#0f172a">C'</text><text x="230" y="47" font-family="Times New Roman, serif" font-style="italic" font-size="16" font-weight="bold" fill="#0f172a">D'</text></svg>`;
}

// =========================================================================
// BỘ SINH ĐỀ (24 MÃ ĐỀ: 101 -> 124)
// =========================================================================
function shuffleOptions(correctText, distractors, seed) {
  const letters = ["A", "B", "C", "D"];
  const all = [{ text: correctText, isCorrect: true }, { text: distractors[0], isCorrect: false }, { text: distractors[1], isCorrect: false }, { text: distractors[2], isCorrect: false }];
  const idxMap = [[0, 1, 2, 3], [1, 0, 2, 3], [2, 1, 0, 3], [3, 1, 2, 0]][seed % 4];
  const arranged = idxMap.map(i => all[i]);
  return { options: arranged.map(item => item.text), answer: letters[arranged.findIndex(item => item.isCorrect)] };
}

function getExamByIndex(k) {
  if (EXAM_CACHE.has(k)) return EXAM_CACHE.get(k);
  const code = String(101 + k);

  // CÂU 1 (P1)
  const x1 = -3 + (k % 3), x2 = 1 + (k % 4);
  const y1 = (k % 2 === 0) ? (3 + (k % 5)) : (-4 - (k % 4)), y2 = (k % 2 === 0) ? (-2 - (k % 4)) : (2 + (k % 5));
  const aPos = (k % 2 === 0), askInc = (k % 3 !== 0);
  const bbtSvg = `<div class="bbt-center-row"><div class="bbt-wrapper"><img src="assets/img/bbt/bbt_${code}.svg" alt="Bảng biến thiên đề ${code}" class="sgk-bbt-img" loading="lazy" /></div></div>`;
  let c1Correct, c1Dis, c1Sol;
  if (askInc) {
    if (aPos) { c1Correct = `$(${x2}; +\\infty)$`; c1Dis = [`$(${x1}; ${x2})$`, `$(${y2}; ${y1})$`, `$(-\\infty; ${x2})$`]; c1Sol = `Dựa vào bảng biến thiên, trên khoảng $(${x2}; +\\infty)$ ta có $f'(x) > 0$ nên hàm số đồng biến trên khoảng $(${x2}; +\\infty)$.`; }
    else { c1Correct = `$(${x1}; ${x2})$`; c1Dis = [`$(-\\infty; ${x1})$`, `$(${x2}; +\\infty)$`, `$(${y1}; ${y2})$`]; c1Sol = `Dựa vào bảng biến thiên, trên khoảng $(${x1}; ${x2})$ ta có $f'(x) > 0$ nên hàm số đồng biến trên khoảng $(${x1}; ${x2})$.`; }
  } else {
    if (aPos) { c1Correct = `$(${x1}; ${x2})$`; c1Dis = [`$(-\\infty; ${x1})$`, `$(${x2}; +\\infty)$`, `$(${y2}; ${y1})$`]; c1Sol = `Dựa vào bảng biến thiên, trên khoảng $(${x1}; ${x2})$ ta có $f'(x) < 0$ nên hàm số nghịch biến trên khoảng $(${x1}; ${x2})$.`; }
    else { c1Correct = `$(${x2}; +\\infty)$`; c1Dis = [`$(${x1}; ${x2})$`, `$(${y1}; ${y2})$`, `$(-\\infty; ${x2})$`]; c1Sol = `Dựa vào bảng biến thiên, trên khoảng $(${x2}; +\\infty)$ ta có $f'(x) < 0$ nên hàm số nghịch biến trên khoảng $(${x2}; +\\infty)$.`; }
  }
  const q1Opt = shuffleOptions(c1Correct, c1Dis, k);

  // CÂU 2 (P1) - ĐÃ SỬA: Đảm bảo 4 phương án A, B, C, D luôn phân biệt hoàn toàn
  const aCubic = (k % 2 === 0) ? 1 : -1, dCubic = (k % 5) - 1;
  const v1 = 2 * aCubic + dCubic, v2 = -2 * aCubic + dCubic;
  const Mval = Math.max(v1, v2), mval = Math.min(v1, v2), sumMm = Mval + mval;
  const graph2Svg = createCubicGraph_SVG({ a: aCubic, d: dCubic });
  const q2Dis = [];
  for (const val of [Mval - mval, Mval, mval, sumMm + 1, sumMm - 1, sumMm + 2, sumMm - 2, Mval * mval]) {
    if (val !== sumMm && !q2Dis.includes(val)) q2Dis.push(val);
    if (q2Dis.length === 3) break;
  }
  const q2Opt = shuffleOptions(`$${sumMm}$`, q2Dis.map(v => `$${v}$`), k + 1);

  // CÂU 3 (P1) - ĐÃ SỬA: Đảm bảo 4 phương án A, B, C, D luôn phân biệt hoàn toàn
  const x0Asym = (k % 4) + 1, y0Asym = ((k + 1) % 3) + 1;
  const bNum = -y0Asym * x0Asym + (k % 2 === 0 ? -1 : 1);
  const asymSvg = createAsymptoteGraph_SVG({ x0: x0Asym, y0: y0Asym, adMinusBcPositive: (k % 2 !== 0) });
  const askVertical = (k % 2 === 0), bStr = bNum >= 0 ? `+ ${bNum}` : `- ${Math.abs(bNum)}`;
  const q3Correct = askVertical ? `$x = ${x0Asym}$` : `$y = ${y0Asym}$`;
  const q3Dis = [];
  const q3Candidates = askVertical
    ? [`$y = ${y0Asym}$`, `$x = ${y0Asym}$`, `$y = ${x0Asym}$`, `$x = ${-x0Asym}$`, `$y = ${-y0Asym}$`, `$x = ${x0Asym + 1}$`]
    : [`$x = ${x0Asym}$`, `$y = ${x0Asym}$`, `$x = ${y0Asym}$`, `$y = ${-y0Asym}$`, `$x = ${-x0Asym}$`, `$y = ${y0Asym + 1}$`];
  for (const val of q3Candidates) {
    if (val !== q3Correct && !q3Dis.includes(val)) q3Dis.push(val);
    if (q3Dis.length === 3) break;
  }
  const q3Opt = shuffleOptions(q3Correct, q3Dis, k + 2);

  // CÂU 4 (P1)
  const a4 = (k % 2 === 0) ? 1 : -1, d4 = ((k + 2) % 4) - 1;
  const graph4Svg = createCubicGraph_SVG({ a: a4, d: d4 });
  const fmtCubic = (coefA, coefD) => { const t3 = coefA === 1 ? "x^3 - 3x" : "-x^3 + 3x"; return coefD === 0 ? `y = ${t3}` : (coefD > 0 ? `y = ${t3} + ${coefD}` : `y = ${t3} - ${Math.abs(coefD)}`); };
  const q4Opt = shuffleOptions(`$${fmtCubic(a4, d4)}$`, [`$${fmtCubic(-a4, d4)}$`, `$${a4 === 1 ? `y = x^3 + 3x + ${Math.abs(d4) + 1}` : `y = -x^3 - 3x + ${Math.abs(d4) + 1}`}$`, `$${fmtCubic(a4, d4 + 2)}$`], k + 3);

  // CÂU 5 (P1)
  const bv = [
    { expr: "\\overrightarrow{AB} + \\overrightarrow{AD} + \\overrightarrow{AA'}", ans: "\\overrightarrow{AC'}", dis: ["\\overrightarrow{CA'}", "\\overrightarrow{BD'}", "\\overrightarrow{DB'}"] },
    { expr: "\\overrightarrow{BA} + \\overrightarrow{BC} + \\overrightarrow{BB'}", ans: "\\overrightarrow{BD'}", dis: ["\\overrightarrow{DB'}", "\\overrightarrow{AC'}", "\\overrightarrow{CA'}"] },
    { expr: "\\overrightarrow{CB} + \\overrightarrow{CD} + \\overrightarrow{CC'}", ans: "\\overrightarrow{CA'}", dis: ["\\overrightarrow{AC'}", "\\overrightarrow{BD'}", "\\overrightarrow{DB'}"] },
    { expr: "\\overrightarrow{DA} + \\overrightarrow{DC} + \\overrightarrow{DD'}", ans: "\\overrightarrow{DB'}", dis: ["\\overrightarrow{BD'}", "\\overrightarrow{AC'}", "\\overrightarrow{CA'}"] }
  ][k % 4];
  const q5Opt = shuffleOptions(`$${bv.ans}$`, bv.dis.map(d => `$${d}$`), k);

  // CÂU 6 (P1)
  const dc = [
    { u: 2, v: 3, deg: 60, ans: "3", dis: ["6", "3\\sqrt{3}", "-3"] },
    { u: 4, v: 5, deg: 60, ans: "10", dis: ["20", "10\\sqrt{3}", "-10"] },
    { u: 2, v: 4, deg: 120, ans: "-4", dis: ["4", "4\\sqrt{3}", "-4\\sqrt{3}"] },
    { u: 3, v: 6, deg: 120, ans: "-9", dis: ["9", "9\\sqrt{3}", "-9\\sqrt{3}"] },
    { u: 2, v: 3, deg: 30, ans: "3\\sqrt{3}", dis: ["3", "6", "-3\\sqrt{3}"] },
    { u: 4, v: 3, deg: 45, ans: "6\\sqrt{2}", dis: ["6", "12", "-6\\sqrt{2}"] }
  ][k % 6];
  const q6Opt = shuffleOptions(`$${dc.ans}$`, dc.dis.map(x => `$${x}$`), k + 1);

  // CÂU 7 (P1)
  const vx7 = ((k * 2) % 5) + 1, vy7 = -((k % 4) + 1), vz7 = ((k + 1) % 5) + 1;
  const q7Opt = shuffleOptions(`$(${vx7}; ${vy7}; ${vz7})$`, [`$(${vx7}; ${-vy7}; ${vz7})$`, `$(${-vx7}; ${vy7}; ${-vz7})$`, `$(${vy7}; ${vx7}; ${vz7})$`], k + 2);

  // CÂU 8 (P1)
  const px8 = (k % 5) + 2, py8 = -((k % 4) + 1), pz8 = ((k + 2) % 5) + 2;
  const pl8 = [
    { name: "(Oxy)", ans: `(${px8}; ${py8}; 0)`, dis: [`(0; 0; ${pz8})`, `(${px8}; 0; ${pz8})`, `(0; ${py8}; ${pz8})`] },
    { name: "(Oyz)", ans: `(0; ${py8}; ${pz8})`, dis: [`(${px8}; 0; 0)`, `(${px8}; ${py8}; 0)`, `(${px8}; 0; ${pz8})`] },
    { name: "(Oxz)", ans: `(${px8}; 0; ${pz8})`, dis: [`(0; ${py8}; 0)`, `(${px8}; ${py8}; 0)`, `(0; ${py8}; ${pz8})`] }
  ][k % 3];
  const q8Opt = shuffleOptions(`$${pl8.ans}$`, pl8.dis.map(x => `$${x}$`), k + 3);

  // CÂU 9 (P1)
  const u9 = [(k % 4) + 1, -((k % 3) + 1), (k % 5) + 2], v9 = [-((k % 3) + 2), (k % 4) + 3, (k % 3) + 1], isPlus9 = (k % 2 === 0);
  const res9 = isPlus9 ? [u9[0] + v9[0], u9[1] + v9[1], u9[2] + v9[2]] : [u9[0] - v9[0], u9[1] - v9[1], u9[2] - v9[2]];
  const wrong9a = isPlus9 ? [u9[0] - v9[0], u9[1] - v9[1], u9[2] - v9[2]] : [u9[0] + v9[0], u9[1] + v9[1], u9[2] + v9[2]];
  const q9Opt = shuffleOptions(`$(${res9[0]}; ${res9[1]}; ${res9[2]})$`, [`$(${wrong9a[0]}; ${wrong9a[1]}; ${wrong9a[2]})$`, `$(${-res9[0]}; ${-res9[1]}; ${-res9[2]})$`, `$(${res9[0] + 1}; ${res9[1]}; ${res9[2] - 1})$`], k);

  // CÂU 10 (P1)
  const ax10 = (k % 4) + 1, ay10 = (k % 3) + 2, az10 = -((k % 3) + 1);
  const ix10 = ax10 + 1 + (k % 2), iy10 = ay10 - 2, iz10 = az10 + 2 + (k % 2);
  const bx10 = 2 * ix10 - ax10, by10 = 2 * iy10 - ay10, bz10 = 2 * iz10 - az10;
  const q10Opt = shuffleOptions(`$(${ix10}; ${iy10}; ${iz10})$`, [`$(${bx10 - ax10}; ${by10 - ay10}; ${bz10 - az10})$`, `$(${ax10 + bx10}; ${ay10 + by10}; ${az10 + bz10})$`, `$(${ix10 + 1}; ${iy10 - 1}; ${iz10})$`], k + 1);

  // CÂU 11 (P1)
  const start11 = (k % 4) * 5, step11 = (k % 2 === 0) ? 10 : 15, end11 = start11 + 4 * step11, range11 = end11 - start11;
  const f11 = [4 + (k % 4), 10 + (k % 5), 14 + (k % 4), 5 + (k % 3)];

  // CÂU 12 (P1)
  const q1_12 = (14.5 + (k % 6) * 1.2).toFixed(1).replace('.', ',');
  const delta12Val = (12.4 + (k % 7) * 1.5), q3_12Val = parseFloat(q1_12.replace(',', '.')) + delta12Val;
  const q3_12 = q3_12Val.toFixed(1).replace('.', ','), ans12 = delta12Val.toFixed(1).replace('.', ',');
  const sum12 = (parseFloat(q1_12.replace(',', '.')) + q3_12Val).toFixed(1).replace('.', ',');
  const q12Opt = shuffleOptions(`$${ans12}$`, [`$${sum12}$`, `$${(delta12Val + 1.0).toFixed(1).replace('.', ',')}$`, `$${(delta12Val - 1.2).toFixed(1).replace('.', ',')}$`], k + 3);

  // PHẦN II
  const p2_a = (k % 4) + 1, bCoef2 = -2 * p2_a, cCoef2 = p2_a * p2_a + 1, xC1 = p2_a - 1, xC2 = p2_a + 1, wrongAsym = (k % 2 === 0);
  const shift2 = (k % 5), A2 = [1 + shift2, 2, -1], B2 = [2 + shift2, 0, 1], C2 = [-1 + shift2, 3, 2];
  const numSumG = 7 + 3 * shift2, sumGStr = (numSumG % 3 === 0) ? `${numSumG / 3}` : `\\dfrac{${numSumG}}{3}`, dotFalse = (k % 2 === 1);

  // PHẦN III
  const base3 = 15 + (k % 4) * 5;
  const fv3 = [
    { f: [4, 10, 14, 8, 4], ans: "8,3", detail: "Q_1 = " + (base3 + 8) + ";\\; Q_3 = " + (base3 + 16.25) + " \\Rightarrow \\Delta_Q = 8,25 \\approx 8,3" },
    { f: [5, 8, 15, 8, 4], ans: "8,1", detail: "Q_1 = " + (base3 + 8.125) + ";\\; Q_3 = " + (base3 + 16.25) + " \\Rightarrow \\Delta_Q = 8,125 \\approx 8,1" },
    { f: [6, 8, 14, 10, 2], ans: "8,5", detail: "Q_1 = " + (base3 + 7.5) + ";\\; Q_3 = " + (base3 + 16) + " \\Rightarrow \\Delta_Q = 8,5" },
    { f: [3, 10, 15, 8, 4], ans: "7,8", detail: "Q_1 = " + (base3 + 8.5) + ";\\; Q_3 = " + (base3 + 16.25) + " \\Rightarrow \\Delta_Q = 7,75 \\approx 7,8" }
  ][k % 4];
  const tcd3 = (k % 4) + 1, tcn3 = ((k + 1) % 4) + 2, xm3 = tcd3 + 1, ym3 = tcn3 + 2 + (k % 3);
  const b3Val = ym3 - tcn3 * xm3, c3Val = -tcd3, T3Val = tcn3 + b3Val + c3Val;
  const wv3 = [
    { P: 30, deg: 30, ans: "11,5", calc: "\\dfrac{30}{3\\cos 30^\\circ} = \\dfrac{20\\sqrt{3}}{3} \\approx 11,5" },
    { P: 45, deg: 30, ans: "17,3", calc: "\\dfrac{45}{3\\cos 30^\\circ} = 10\\sqrt{3} \\approx 17,3" },
    { P: 24, deg: 45, ans: "11,3", calc: "\\dfrac{24}{3\\cos 45^\\circ} = 8\\sqrt{2} \\approx 11,3" },
    { P: 36, deg: 60, ans: "24", calc: "\\dfrac{36}{3\\cos 60^\\circ} = \\dfrac{12}{0,5} = 24" }
  ][k % 4];
  const fc3 = [
    { A: "(10; 20; 5)", B: "(40; 60; 5)", h: 5, dPlane: 4, ans: "6,4", rad: 41 },
    { A: "(6; 8; 4)", B: "(18; 24; 4)", h: 4, dPlane: 0, ans: "4", rad: 16 },
    { A: "(15; 20; 3)", B: "(45; 60; 3)", h: 3, dPlane: 0, ans: "3", rad: 9 },
    { A: "(10; 25; 6)", B: "(40; 65; 6)", h: 6, dPlane: 7, ans: "9,2", rad: 85 }
  ][k % 4];

  // PHẦN IV
  const priceSlope = 2000 + (k % 5) * 200, baseCost = 400 + (k % 3) * 100, fixedCost = 40000 + (k % 4) * 5000;
  const xOpt4 = (priceSlope - baseCost) / 4, maxProfit4 = -2 * xOpt4 * xOpt4 + (priceSlope - baseCost) * xOpt4 - fixedCost;
  const s4 = (k % 4), A4 = [1 + s4, -1, 2], B4 = [3 + s4, 1, 0], C4 = [2 + s4, 4, -2];
  const wStart4 = 40 + (k % 3) * 5, cMid = [wStart4 + 2.5, wStart4 + 7.5, wStart4 + 12.5, wStart4 + 17.5, wStart4 + 22.5];
  const mean4 = (3 * cMid[0] + 7 * cMid[1] + 12 * cMid[2] + 5 * cMid[3] + 3 * cMid[4]) / 30;
  const var4 = (3 * Math.pow(cMid[0] - mean4, 2) + 7 * Math.pow(cMid[1] - mean4, 2) + 12 * Math.pow(cMid[2] - mean4, 2) + 5 * Math.pow(cMid[3] - mean4, 2) + 3 * Math.pow(cMid[4] - mean4, 2)) / 30;
  const std4 = Math.sqrt(var4);

  const examObj = {
    code,
    items: [
      { id: "p1_1", part: 1, qNum: 1, level: "Nhận biết", topic: "Tính đơn điệu của hàm số", text: `Cho hàm số $y = f(x)$ có bảng biến thiên như sau:${bbtSvg}Hàm số đã cho ${askInc ? "đồng biến" : "nghịch biến"} trên khoảng nào dưới đây?`, options: q1Opt.options, answer: q1Opt.answer, solution: c1Sol },
      { id: "p1_2", part: 1, qNum: 2, level: "Nhận biết", topic: "GTLN và GTNN của hàm số", text: `Cho hàm số $y = f(x)$ liên tục trên $[-2; 2]$ và có đồ thị như hình vẽ dưới đây. Gọi $M, m$ lần lượt là giá trị lớn nhất và giá trị nhỏ nhất của hàm số trên đoạn $[-1; 1]$. Giá trị của $M + m$ bằng`, svg: graph2Svg, svgCaption: "Đồ thị hàm số y = f(x)", options: q2Opt.options, answer: q2Opt.answer, solution: `Quan sát đồ thị trên $[-1; 1]$: $M = ${Mval}$ và $m = ${mval}$. Vậy $M + m = ${Mval} + (${mval}) = ${sumMm}$.` },
      { id: "p1_3", part: 1, qNum: 3, level: "Nhận biết", topic: "Đường tiệm cận của đồ thị hàm số", text: `Đồ thị của hàm số $y = \\dfrac{${y0Asym}x ${bStr}}{x - ${x0Asym}}$ (như hình vẽ dưới đây) có đường tiệm cận ${askVertical ? "đứng" : "ngang"} là đường thẳng nào dưới đây?`, svg: asymSvg, svgCaption: "Đồ thị hàm phân thức bậc nhất", options: q3Opt.options, answer: q3Opt.answer, solution: askVertical ? `Nghiệm của mẫu là $x = ${x0Asym}$ không là nghiệm của tử nên tiệm cận đứng là $x = ${x0Asym}$.` : `Ta có $\\lim_{x \\to \\pm\\infty} y = ${y0Asym}$ nên tiệm cận ngang của đồ thị hàm số là $y = ${y0Asym}$.` },
      { id: "p1_4", part: 1, qNum: 4, level: "Nhận biết", topic: "Nhận dạng đồ thị hàm số", text: `Đường cong ở hình dưới đây là đồ thị của một trong bốn hàm số được liệt kê dưới đây. Hỏi hàm số đó là hàm số nào?`, svg: graph4Svg, svgCaption: "Đồ thị hàm đa thức bậc ba", options: q4Opt.options, answer: q4Opt.answer, solution: `Nhánh cuối bên phải đi ${a4 > 0 ? "lên nên $a > 0$" : "xuống nên $a < 0$"}, giao điểm với trục tung là $(0; ${d4})$ nên chọn $${fmtCubic(a4, d4)}$.` },
      { id: "p1_5", part: 1, qNum: 5, level: "Nhận biết", topic: "Vectơ trong không gian", text: `Cho hình hộp $ABCD.A'B'C'D'$ (hình vẽ dưới đây). Theo quy tắc hình hộp, vectơ tổng $${bv.expr}$ bằng vectơ nào dưới đây?`, svg: createBoxVector_SVG(k), svgCaption: "Hình hộp ABCD.A'B'C'D'", options: q5Opt.options, answer: q5Opt.answer, solution: `Áp dụng quy tắc hình hộp trong không gian, ta có $${bv.expr} = ${bv.ans}$.` },
      { id: "p1_6", part: 1, qNum: 6, level: "Nhận biết", topic: "Tích vô hướng hai vectơ", text: `Trong không gian, cho hai vectơ $\\vec{u}$ và $\\vec{v}$ đều khác $\\vec{0}$ thỏa mãn $(\\vec{u}, \\vec{v}) = ${dc.deg}^\\circ$, $|\\vec{u}| = ${dc.u}$ và $|\\vec{v}| = ${dc.v}$. Tích vô hướng $\\vec{u} \\cdot \\vec{v}$ bằng`, options: q6Opt.options, answer: q6Opt.answer, solution: `Ta có $\\vec{u} \\cdot \\vec{v} = |\\vec{u}| \\cdot |\\vec{v}| \\cdot \\cos ${dc.deg}^\\circ = ${dc.u} \\cdot ${dc.v} \\cdot \\cos ${dc.deg}^\\circ = ${dc.ans}$.` },
      { id: "p1_7", part: 1, qNum: 7, level: "Nhận biết", topic: "Hệ trục tọa độ Oxyz", text: `Trong không gian $Oxyz$, cho vectơ $\\vec{a} = ${vx7}\\vec{i} - ${Math.abs(vy7)}\\vec{j} + ${vz7}\\vec{k}$. Tọa độ của vectơ $\\vec{a}$ là`, options: q7Opt.options, answer: q7Opt.answer, solution: `Theo định nghĩa tọa độ vectơ trong $Oxyz$, $\\vec{a} = (${vx7}; ${vy7}; ${vz7})$.` },
      { id: "p1_8", part: 1, qNum: 8, level: "Nhận biết", topic: "Hệ trục tọa độ Oxyz", text: `Trong không gian $Oxyz$, hình chiếu vuông góc của điểm $M(${px8}; ${py8}; ${pz8})$ trên mặt phẳng $${pl8.name}$ có tọa độ là`, options: q8Opt.options, answer: q8Opt.answer, solution: `Hình chiếu vuông góc của $M(${px8}; ${py8}; ${pz8})$ lên mặt phẳng $${pl8.name}$ có tọa độ là $${pl8.ans}$.` },
      { id: "p1_9", part: 1, qNum: 9, level: "Nhận biết", topic: "Biểu thức tọa độ vectơ", text: `Trong không gian $Oxyz$, cho hai vectơ $\\vec{u} = (${u9[0]}; ${u9[1]}; ${u9[2]})$ và $\\vec{v} = (${v9[0]}; ${v9[1]}; ${v9[2]})$. Tọa độ của vectơ $\\vec{u} ${isPlus9 ? "+" : "-"} \\vec{v}$ là`, options: q9Opt.options, answer: q9Opt.answer, solution: `Ta có $\\vec{u} ${isPlus9 ? "+" : "-"} \\vec{v} = (${res9[0]}; ${res9[1]}; ${res9[2]})$.` },
      { id: "p1_10", part: 1, qNum: 10, level: "Nhận biết", topic: "Biểu thức tọa độ vectơ", text: `Trong không gian $Oxyz$, cho hai điểm $A(${ax10}; ${ay10}; ${az10})$ và $B(${bx10}; ${by10}; ${bz10})$. Tọa độ trung điểm $I$ của đoạn thẳng $AB$ là`, options: q10Opt.options, answer: q10Opt.answer, solution: `Tọa độ trung điểm $I$ là $\\left(\\dfrac{${ax10}+${bx10}}{2}; \\dfrac{${ay10}+${by10}}{2}; \\dfrac{${az10}+${bz10}}{2}\\right) = (${ix10}; ${iy10}; ${iz10})$.` },
      { id: "p1_11", part: 1, qNum: 11, level: "Nhận biết", topic: "Khoảng biến thiên mẫu ghép nhóm", text: `Khảo sát thời gian tự học trong ngày (phút) của một nhóm học sinh lớp 12 thu được bảng sau:<div class="table-center-row"><table class="sgk-table"><tr><th>Thời gian (phút)</th><td>$[${start11}; ${start11+step11})$</td><td>$[${start11+step11}; ${start11+2*step11})$</td><td>$[${start11+2*step11}; ${start11+3*step11})$</td><td>$[${start11+3*step11}; ${end11})$</td></tr><tr><th>Số học sinh</th><td>$${f11[0]}$</td><td>$${f11[1]}$</td><td>$${f11[2]}$</td><td>$${f11[3]}$</td></tr></table></div>Khoảng biến thiên $R$ của mẫu số liệu ghép nhóm trên bằng`, ...shuffleOptions(`$${range11}$`, [`$${range11 - step11}$`, `$${step11}$`, `$${range11 + step11}$`], k + 2), solution: `Khoảng biến thiên của mẫu số liệu ghép nhóm là $R = ${end11} - ${start11} = ${range11}$.` },
      { id: "p1_12", part: 1, qNum: 12, level: "Nhận biết", topic: "Khoảng tứ phân vị mẫu ghép nhóm", text: `Cho mẫu số liệu ghép nhóm có tứ phân vị thứ nhất $Q_1 = ${q1_12}$ và tứ phân vị thứ ba $Q_3 = ${q3_12}$. Khoảng tứ phân vị $\\Delta_Q$ của mẫu số liệu ghép nhóm đó bằng`, options: q12Opt.options, answer: q12Opt.answer, solution: `Khoảng tứ phân vị là $\\Delta_Q = Q_3 - Q_1 = ${q3_12} - ${q1_12} = ${ans12}$.` },
      { id: "p2_1", part: 2, qNum: 1, level: "NB (a) – TH (b, c) – VD (d)", topic: "Khảo sát và vẽ đồ thị hàm số", text: `Cho hàm số $y = f(x) = \\dfrac{x^2 ${bCoef2}x + ${cCoef2}}{x - ${p2_a}}$ có đồ thị $(C)$.`, statements: [{ letter: "a", text: `[NB] Tập xác định của hàm số là $D = \\mathbb{R} \\setminus \\{${p2_a}\\}$.` }, { letter: "b", text: `[TH] Đồ thị $(C)$ có đường tiệm cận xiên là đường thẳng $y = x ${wrongAsym ? `+ ${p2_a}` : `- ${p2_a}`}$.` }, { letter: "c", text: `[TH] Hàm số nghịch biến trên từng khoảng $(${xC1}; ${p2_a})$ và $(${p2_a}; ${xC2})$.` }, { letter: "d", text: `[VD] Có đúng $3$ giá trị nguyên của tham số $m$ để phương trình $f(x) = m$ vô nghiệm.` }], answer: ["Đ", wrongAsym ? "S" : "Đ", "Đ", "Đ"], solution: `a) Đúng vì điều kiện xác định là $x \\ne ${p2_a}$.<br>b) Ta có $y = x - ${p2_a} + \\dfrac{1}{x - ${p2_a}}$ nên tiệm cận xiên là $y = x - ${p2_a}$ (${wrongAsym ? "mệnh đề Sai" : "mệnh đề Đúng"}).<br>c) Đúng vì $y' = \\dfrac{(x - ${p2_a})^2 - 1}{(x - ${p2_a})^2} < 0 \\Leftrightarrow x \\in (${xC1}; ${p2_a}) \\cup (${p2_a}; ${xC2})$.<br>d) Đúng vì $y_{\\text{CĐ}} = y(${xC1}) = -2$ và $y_{\\text{CT}} = y(${xC2}) = 2$, phương trình vô nghiệm khi $-2 < m < 2 \\Rightarrow m \\in \\{-1; 0; 1\\}$.` },
      { id: "p2_2", part: 2, qNum: 2, level: "NB (a) – TH (b, c) – VD (d)", topic: "Vectơ và biểu thức tọa độ trong Oxyz", text: `Trong không gian với hệ trục tọa độ $Oxyz$, cho ba điểm $A(${A2[0]}; ${A2[1]}; ${A2[2]})$, $B(${B2[0]}; ${B2[1]}; ${B2[2]})$ và $C(${C2[0]}; ${C2[1]}; ${C2[2]})$.`, statements: [{ letter: "a", text: `[NB] Tọa độ của vectơ $\\overrightarrow{AB}$ là $(1; -2; 2)$.` }, { letter: "b", text: `[TH] Ba điểm $A, B, C$ không thẳng hàng và chu vi tam giác $ABC$ lớn hơn $10$.` }, { letter: "c", text: `[TH] Tích vô hướng $\\overrightarrow{AB} \\cdot \\overrightarrow{AC}$ bằng $${dotFalse ? "-2" : "2"}$.` }, { letter: "d", text: `[VD] Điểm $M(a; b; c)$ thuộc mặt phẳng $(Oxy)$ sao cho $MA^2 + MB^2 + MC^2$ đạt giá trị nhỏ nhất thì $a + b + c = ${sumGStr}$.` }], answer: ["Đ", "Đ", dotFalse ? "S" : "Đ", "Đ"], solution: `a) Đúng: $\\overrightarrow{AB} = (1; -2; 2)$.<br>b) Đúng: $AB = 3$, $AC = \\sqrt{14} \\approx 3,74$, $BC = \\sqrt{19} \\approx 4,36 \\Rightarrow AB + BC + CA \\approx 11,1 > 10$.<br>c) Ta có $\\overrightarrow{AB} \\cdot \\overrightarrow{AC} = 1(-2) + (-2)(1) + 2(3) = 2$ (${dotFalse ? "Sai" : "Đúng"}).<br>d) Đúng: $M$ là hình chiếu của trọng tâm $G$ lên $(Oxy)$ nên $a + b + c = ${sumGStr}$.` },
      { id: "p3_1", part: 3, qNum: 1, level: "Nhận biết", topic: "Khoảng tứ phân vị mẫu ghép nhóm", text: `Bảng thống kê dưới đây ghi lại chiều cao (cm) của $40$ cây giống sau $3$ tháng gieo trồng:<div class="table-center-row"><table class="sgk-table"><tr><th>Chiều cao (cm)</th><td>$[${base3}; ${base3+5})$</td><td>$[${base3+5}; ${base3+10})$</td><td>$[${base3+10}; ${base3+15})$</td><td>$[${base3+15}; ${base3+20})$</td><td>$[${base3+20}; ${base3+25})$</td></tr><tr><th>Số cây</th><td>$${fv3.f[0]}$</td><td>$${fv3.f[1]}$</td><td>$${fv3.f[2]}$</td><td>$${fv3.f[3]}$</td><td>$${fv3.f[4]}$</td></tr></table></div>Tính khoảng tứ phân vị $\\Delta_Q$ của mẫu số liệu ghép nhóm trên (làm tròn kết quả đến hàng phần mười).`, answer: fv3.ans, solution: `Cỡ mẫu $n = 40$. Áp dụng công thức tứ phân vị ghép nhóm: $${fv3.detail}$.` },
      { id: "p3_2", part: 3, qNum: 2, level: "Thông hiểu", topic: "Khảo sát đồ thị hàm phân thức", text: `Biết đồ thị hàm số $y = \\dfrac{ax + b}{x + c}$ có tiệm cận đứng là đường thẳng $x = ${tcd3}$, tiệm cận ngang là đường thẳng $y = ${tcn3}$ và đi qua điểm $M(${xm3}; ${ym3})$. Tính giá trị của biểu thức $T = a + b + c$.`, answer: String(T3Val), solution: `Tiệm cận đứng $x = -c = ${tcd3} \\Rightarrow c = ${c3Val}$. Tiệm cận ngang $y = a = ${tcn3}$.<br>Đi qua $M(${xm3}; ${ym3}) \\Rightarrow \\dfrac{${tcn3}\\cdot ${xm3} + b}{${xm3} ${c3Val}} = ${ym3} \\Rightarrow b = ${b3Val}$.<br>Vậy $T = ${tcn3} + (${b3Val}) + (${c3Val}) = ${T3Val}$.` },
      { id: "p3_3", part: 3, qNum: 3, level: "Thông hiểu", topic: "Ứng dụng vectơ trong vật lý", text: `Một chiếc đèn chùm nặng $${wv3.P}\\text{ N}$ được treo cân bằng bởi ba sợi dây không giãn $SA, SB, SC$ gắn vào trần nhà sao cho $S.ABC$ là hình chóp tam giác đều có các cạnh bên hợp với phương thẳng đứng một góc $${wv3.deg}^\\circ$. Độ lớn lực căng của mỗi sợi dây bằng bao nhiêu Newton (làm tròn kết quả đến hàng phần mười)?`, answer: wv3.ans, solution: `Cân bằng lực theo phương thẳng đứng: $3F\\cos ${wv3.deg}^\\circ = ${wv3.P} \\Rightarrow F = ${wv3.calc}\\text{ N}$.` },
      {
        id: "p3_4", part: 3, qNum: 4, level: "Vận dụng", topic: "Ứng dụng tọa độ trong không gian",
        text: `Trong không gian $Oxyz$ (đơn vị trên mỗi trục là kilômét), một trạm kiểm soát không lưu đặt tại gốc tọa độ $O(0; 0; 0)$ theo dõi một máy bay đang bay thẳng đều từ vị trí $A${fc3.A}$ đến vị trí $B${fc3.B}$. Khoảng cách ngắn nhất từ máy bay đến trạm kiểm soát $O$ bằng bao nhiêu kilômét (làm tròn kết quả đến hàng phần mười)?`,
        ...(() => {
          const A = fc3.A.replace(/[()]/g, '').split(';').map(v => Number(v.trim())), B = fc3.B.replace(/[()]/g, '').split(';').map(v => Number(v.trim()));
          const vecAO = [-A[0], -A[1], -A[2]], vecAB = [B[0] - A[0], B[1] - A[1], B[2] - A[2]];
          const dot = vecAO[0] * vecAB[0] + vecAO[1] * vecAB[1] + vecAO[2] * vecAB[2];
          const oaSq = A[0] * A[0] + A[1] * A[1] + A[2] * A[2], oaVal = Math.sqrt(oaSq).toFixed(1).replace('.', ',');
          const finalAns = dot >= 0 ? fc3.ans : oaVal;
          const conclusion = dot >= 0
            ? `Vì $\\overrightarrow{AO} \\cdot \\overrightarrow{AB} = ${dot} \\geq 0$ nên hình chiếu vuông góc $H$ của $O$ lên $AB$ nằm trên tia $AB$. Khoảng cách ngắn nhất là $OH = \\sqrt{${fc3.h}^2 + ${fc3.dPlane}^2} \\approx ${fc3.ans}$ km.`
            : `Vì $\\overrightarrow{AO} \\cdot \\overrightarrow{AB} = ${dot} < 0$ nên góc $\\widehat{OAB}$ tù, điểm gần $O$ nhất trên đoạn $AB$ là $A$. Khoảng cách ngắn nhất là $OA = \\sqrt{${oaSq}} \\approx ${oaVal}$ km.`;
          return { answer: finalAns, solution: `Ta có $\\overrightarrow{AO} = (${vecAO.join('; ')})$, $\\overrightarrow{AB} = (${vecAB.join('; ')})$.<br>${conclusion}` };
        })()
      },
      { id: "p4_1", part: 4, qNum: 1, level: "Vận dụng (1,0 điểm)", topic: "Ứng dụng đạo hàm giải bài toán tối ưu", text: `<b>Câu 1 (1,0 điểm):</b> Một doanh nghiệp sản xuất độc quyền một loại sản phẩm. Khi sản xuất và bán hết $x$ đơn vị sản phẩm ($0 < x \\le 2000$), tổng doanh thu là $R(x) = ${priceSlope}x - x^2$ (nghìn đồng) và tổng chi phí là $C(x) = x^2 + ${baseCost}x + ${fixedCost}$ (nghìn đồng).<br>a) Lập hàm số biểu thị lợi nhuận $L(x)$ của doanh nghiệp khi sản xuất và bán hết $x$ đơn vị sản phẩm.<br>b) Doanh nghiệp cần sản xuất bao nhiêu đơn vị sản phẩm để lợi nhuận thu được là lớn nhất? Tính mức lợi nhuận lớn nhất đó.`, solution: `<b>Hướng dẫn chấm Câu 1 (1,0 điểm):</b><br>• <b>Ý a (0,5đ):</b> $L(x) = R(x) - C(x) = -2x^2 + ${priceSlope - baseCost}x - ${fixedCost}$ (nghìn đồng).<br>• <b>Ý b (0,5đ):</b> $L'(x) = -4x + ${priceSlope - baseCost} = 0 \\Leftrightarrow x = ${xOpt4} \\in (0; 2000]$.<br>Lợi nhuận lớn nhất đạt được tại $x = ${xOpt4}$ sản phẩm, giá trị tối đa $L(${xOpt4}) = ${maxProfit4.toLocaleString('vi-VN')}$ nghìn đồng.` },
      { id: "p4_2", part: 4, qNum: 2, level: "Thông hiểu & Vận dụng (1,0 điểm)", topic: "Vectơ và tọa độ trong không gian Oxyz", text: `<b>Câu 2 (1,0 điểm):</b> Trong không gian $Oxyz$, cho hình bình hành $ABCD$ có $A(${A4[0]}; ${A4[1]}; ${A4[2]})$, $B(${B4[0]}; ${B4[1]}; ${B4[2]})$ và $C(${C4[0]}; ${C4[1]}; ${C4[2]})$. <br>a) <i>(Thông hiểu)</i> Tìm tọa độ đỉnh $D$ của hình bình hành $ABCD$.<br>b) <i>(Vận dụng)</i> Tính góc giữa hai đường chéo $AC$ và $BD$ (làm tròn đến độ).`, solution: `<b>Hướng dẫn chấm Câu 2 (1,0 điểm):</b><br>• <b>Ý a (0,5đ):</b> $ABCD$ là hình bình hành $\\Leftrightarrow \\overrightarrow{AD} = \\overrightarrow{BC} = (-1; 3; -2) \\Rightarrow D(${s4}; 2; 0)$.<br>• <b>Ý b (0,5đ):</b> $\\overrightarrow{AC} = (1; 5; -4)$, $\\overrightarrow{BD} = (-3; 1; 0)$.<br>$\\cos(AC, BD) = \\dfrac{|1(-3) + 5(1) + (-4)(0)|}{\\sqrt{42} \\cdot \\sqrt{10}} = \\dfrac{1}{\\sqrt{105}} \\Rightarrow (AC, BD) \\approx 84^\\circ$.` },
      { id: "p4_3", part: 4, qNum: 3, level: "Thông hiểu & Vận dụng (1,0 điểm)", topic: "Phương sai và độ lệch chuẩn mẫu ghép nhóm", text: `<b>Câu 3 (1,0 điểm):</b> Kết quả khảo sát cân nặng (đơn vị: kg) của $30$ học sinh nam lớp 12 được cho trong bảng sau:<div class="table-center-row"><table class="sgk-table"><tr><th>Cân nặng (kg)</th><td>$[${wStart4}; ${wStart4+5})$</td><td>$[${wStart4+5}; ${wStart4+10})$</td><td>$[${wStart4+10}; ${wStart4+15})$</td><td>$[${wStart4+15}; ${wStart4+20})$</td><td>$[${wStart4+20}; ${wStart4+25})$</td></tr><tr><th>Số học sinh</th><td>$3$</td><td>$7$</td><td>$12$</td><td>$5$</td><td>$3$</td></tr></table></div>a) <i>(Thông hiểu)</i> Tính số trung bình cộng $\\overline{x}$ của mẫu số liệu ghép nhóm trên.<br>b) <i>(Vận dụng)</i> Tính phương sai $s^2$ và độ lệch chuẩn $s$ của mẫu số liệu ghép nhóm trên (làm tròn đến hàng phần trăm).`, solution: `<b>Hướng dẫn chấm Câu 3 (1,0 điểm):</b><br>• <b>Ý a (0,5đ):</b> Giá trị đại diện: $${cMid.join("; ")}$. Số trung bình cộng $\\overline{x} \\approx ${mean4.toFixed(2).replace('.', ',')}\\text{ kg}$.<br>• <b>Ý b (0,5đ):</b> Phương sai $s^2 \\approx ${var4.toFixed(2).replace('.', ',')}$; độ lệch chuẩn $s = \\sqrt{s^2} \\approx ${std4.toFixed(2).replace('.', ',')}\\text{ kg}$.` }
    ]
  };
  EXAM_CACHE.set(k, examObj);
  return examObj;
}

window.ExamGenerator = { getExamByIndex, TOTAL_EXAMS: 24 };
})();
