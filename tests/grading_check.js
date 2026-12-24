/**
 * Tự kiểm tra hàm chấm điểm (Phần I, II, III — chuẩn Bộ GD&ĐT)
 * Chạy: node tests/grading_check.js
 */
const assert = require("assert");

function normalizeNum(v) {
  let s = String(v ?? "").trim().replace(/\u2212/g, "-").replace(/,/g, ".").replace(/\s+/g, "");
  if (!s) return "";
  const fm = s.match(/^([+-]?\d+(?:\.\d+)?)\/([+-]?\d+(?:\.\d+)?)$/);
  if (fm) {
    const den = Number(fm[2]);
    if (Number.isFinite(den) && den !== 0) return String(Math.round((Number(fm[1]) / den) * 1e6) / 1e6);
  }
  if (/^[+-]?\d+(\.\d+)?$/.test(s)) {
    const n = Number(s);
    if (Number.isFinite(n)) return String(Math.round(n * 1e6) / 1e6);
  }
  return s.toLowerCase();
}

function matchShortAnswer(userVal, answerKey) {
  const u = normalizeNum(userVal);
  if (!u) return false;
  return String(answerKey || "").split("||").some((ans) => normalizeNum(ans) === u);
}

function gradeExam(items, answers) {
  let p1Score = 0, p2Score = 0, p3Score = 0;
  const wrongIds = [];
  const p2Scale = [0, 0.25, 0.5, 0.75, 1.0];
  items.forEach((item) => {
    if (item.part === 1) {
      if (String(answers.p1?.[item.id] || "").toUpperCase() === String(item.answer || "").toUpperCase()) p1Score += 0.25;
      else wrongIds.push(`${item.part}.${item.qNum}`);
    } else if (item.part === 2) {
      const a = answers.p2?.[item.id] || {};
      let right = 0;
      item.answer.forEach((v, i) => { if (a[i] === v) right++; });
      p2Score += p2Scale[right] || 0;
      if (right < 4) wrongIds.push(`${item.part}.${item.qNum}`);
    } else if (item.part === 3) {
      if (matchShortAnswer(answers.p3?.[item.id], item.answer)) p3Score += 0.5;
      else wrongIds.push(`${item.part}.${item.qNum}`);
    }
  });
  p1Score = Math.round(p1Score * 100) / 100;
  p2Score = Math.round(p2Score * 100) / 100;
  p3Score = Math.round(p3Score * 100) / 100;
  return { p1Score, p2Score, p3Score, total: Math.round((p1Score + p2Score + p3Score) * 100) / 100, wrongIds };
}

// --- Test cases ---
const sampleItems = [
  { id: "p1_1", part: 1, qNum: 1, answer: "C" },
  { id: "p1_2", part: 1, qNum: 2, answer: "A" },
  { id: "p2_1", part: 2, qNum: 1, answer: ["Đ", "S", "S", "Đ"] },
  { id: "p2_2", part: 2, qNum: 2, answer: ["S", "Đ", "S", "Đ"] },
  { id: "p3_1", part: 3, qNum: 1, answer: "34,6||34.6" },
  { id: "p3_2", part: 3, qNum: 2, answer: "-4" }
];

// 1. Làm đúng 100% (kể cả dấu phẩy/chấm, dấu trừ Unicode, số .0)
const full = gradeExam(sampleItems, {
  p1: { p1_1: "c", p1_2: "A" },
  p2: { p2_1: { 0: "Đ", 1: "S", 2: "S", 3: "Đ" }, p2_2: { 0: "S", 1: "Đ", 2: "S", 3: "Đ" } },
  p3: { p3_1: " 34.6 ", p3_2: "−4.0" }
});
assert.strictEqual(full.p1Score, 0.5);
assert.strictEqual(full.p2Score, 2.0);
assert.strictEqual(full.p3Score, 1.0);
assert.strictEqual(full.total, 3.5);
assert.deepStrictEqual(full.wrongIds, []);

// 2. Phần II mỗi ý đúng 0.25đ (1 ý = 0.25đ, 3 ý = 0.75đ -> tổng 1.0đ)
const partial = gradeExam(sampleItems, {
  p1: { p1_1: "C", p1_2: "B" },
  p2: { p2_1: { 0: "Đ", 1: "Đ", 2: "Đ", 3: "S" }, p2_2: { 0: "S", 1: "Đ", 2: "S", 3: "S" } },
  p3: { p3_1: "34,60", p3_2: "4" }
});
assert.strictEqual(partial.p1Score, 0.25);
assert.strictEqual(partial.p2Score, 1.0); // 0.25 + 0.75
assert.strictEqual(partial.p3Score, 0.5);
assert.strictEqual(partial.total, 1.75);
assert.deepStrictEqual(partial.wrongIds, ["1.2", "2.1", "2.2", "3.2"]);

// 3. Tương đương phân số <-> số thập phân (3/4 == 0,75; -1/2 == -0.5)
assert.strictEqual(matchShortAnswer("0,75", "3/4"), true);
assert.strictEqual(matchShortAnswer("-1/2", "-0,5"), true);

console.log("ALL GRADING TESTS PASSED (100%)!");
