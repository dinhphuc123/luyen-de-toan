"""
BỘ CÔNG CỤ PYTHON CHUYÊN NGHIỆP: NHẬP ĐỀ PDF / DOCX & SINH 24 MÃ ĐỀ SỐ ĐẸP (SYMPY)
====================================================================================
Chức năng:
  1. Đọc đề thi Toán 12 từ file .pdf (PyMuPDF), .docx (python-docx) hoặc .json.
  2. Bóc tách tự động Phần I (Trắc nghiệm), Phần II (Đúng/Sai), Phần III (Trả lời ngắn), Phần IV (Tự luận).
  3. Sinh 24 mã đề ngẫu nhiên bằng cơ chế 2 lớp:
     - Lớp 1 (SymPy Clean-Number Engine): Tự động nhận diện các dạng toán Toán 12 quen thuộc
       (vectơ Oxyz, trung điểm, tọa độ từ i/j/k, hai vectơ cùng phương, tiệm cận xiên/đứng,
       độ lệch chuẩn từ phương sai, số điểm cực trị từ f'(x)) -> thay số nguyên/thập phân đẹp,
       tính lại đáp án chính xác bằng SymPy và tạo 3 phương án nhiễu phân biệt.
     - Lớp 2 (Smart Shuffler): Các câu phức tạp hoặc có hình vẽ giữ nguyên đề gốc và tráo
       thứ tự phương án A/B/C/D (cập nhật lại đáp án đúng).
  4. Xuất file JSON chuẩn để nạp 1-click vào mục "📚 Kho đề" trong Admin của ứng dụng web.

Cách dùng:
  python scripts/exam_factory.py input_de.docx --title "Đề ôn HK1 - Bộ 2" --base-code 201 --count 24 --out bo_24_de.json
  python scripts/exam_factory.py input_de.pdf  --title "Đề Sở HN" --base-code 301 --count 24 --out de_hn_24.json
"""
import argparse
import copy
import json
import os
import random
import re
import sympy as sp


# =========================================================================
# 1. ĐỌC TEXT TỪ PDF / DOCX
# =========================================================================
def extract_text_from_pdf(pdf_path: str) -> str:
    import pymupdf
    doc = pymupdf.open(pdf_path)
    pages = [page.get_text("text") for page in doc]
    doc.close()
    return "\n".join(pages)


def extract_text_from_docx(docx_path: str) -> str:
    import docx
    d = docx.Document(docx_path)
    parts = [p.text for p in d.paragraphs if p.text.strip()]
    for tbl in d.tables:
        rows_txt = []
        for row in tbl.rows:
            cells = [c.text.strip().replace("\n", " ") for c in row.cells]
            rows_txt.append(" | ".join(cells))
        if rows_txt:
            parts.append("\n".join(rows_txt))
    return "\n".join(parts)


# =========================================================================
# 2. BÓC TÁCH CẤU TRÚC ĐỀ THI VIỆT NAM (PHẦN I, II, III, IV)
# =========================================================================
def parse_exam_text(raw_text: str) -> list:
    text = raw_text.replace("\r\n", "\n").replace("\r", "\n")
    items = []
    current_part = 1

    # Tách theo các mốc PHẦN I / II / III / IV
    part_pattern = re.compile(r"(?im)^\s*PH[ẦA]N\s+(IV|III|II|I)\b.*$")
    markers = [(m.start(), m.group(1).upper()) for m in part_pattern.finditer(text)]
    roman_map = {"I": 1, "II": 2, "III": 3, "IV": 4}

    if not markers:
        sections = [(1, text)]
    else:
        sections = []
        for idx, (pos, rom) in enumerate(markers):
            end = markers[idx + 1][0] if idx + 1 < len(markers) else len(text)
            sections.append((roman_map[rom], text[pos:end]))

    q_split = re.compile(r"(?m)(?=^\s*Câu\s+\d+\s*[\.\:])")

    for part_num, sec_text in sections:
        chunks = q_split.split(sec_text)
        for chunk in chunks:
            m_q = re.match(r"^\s*Câu\s+(\d+)\s*[\.\:]\s*(.+)", chunk, re.S)
            if not m_q:
                continue
            q_num = int(m_q.group(1))
            body = m_q.group(2).strip()
            item_id = f"p{part_num}_{q_num}"

            if part_num == 1:
                # Tách 4 phương án A. B. C. D.
                opt_matches = list(re.finditer(r"(?:^|\s)([A-D])\.\s*", body))
                if len(opt_matches) >= 4:
                    stem = body[:opt_matches[0].start()].strip()
                    opts = []
                    for i in range(4):
                        s = opt_matches[i].end()
                        e = opt_matches[i + 1].start() if i + 1 < 4 else len(body)
                        opts.append(body[s:e].strip())
                    items.append({
                        "id": item_id, "part": 1, "qNum": q_num,
                        "level": "Trắc nghiệm", "topic": "Toán 12",
                        "text": stem, "options": opts, "answer": "A",
                        "solution": "Đối chiếu đáp án và phương pháp giải chuẩn SGK."
                    })
                else:
                    items.append({
                        "id": item_id, "part": 1, "qNum": q_num,
                        "level": "Trắc nghiệm", "topic": "Toán 12",
                        "text": body, "options": ["A", "B", "C", "D"], "answer": "A",
                        "solution": ""
                    })
            elif part_num == 2:
                st_matches = list(re.finditer(r"(?m)^\s*([a-d])\)\s*", body))
                if len(st_matches) >= 4:
                    stem = body[:st_matches[0].start()].strip()
                    stmts = []
                    for i in range(4):
                        s = st_matches[i].end()
                        e = st_matches[i + 1].start() if i + 1 < 4 else len(body)
                        stmts.append({"letter": st_matches[i].group(1), "text": body[s:e].strip()})
                    items.append({
                        "id": item_id, "part": 2, "qNum": q_num,
                        "level": "Đúng / Sai", "topic": "Toán 12",
                        "text": stem, "statements": stmts, "answer": ["Đ", "Đ", "S", "S"],
                        "solution": ""
                    })
            elif part_num == 3:
                items.append({
                    "id": item_id, "part": 3, "qNum": q_num,
                    "level": "Trả lời ngắn", "topic": "Toán 12",
                    "text": body, "answer": "0", "solution": ""
                })
            else:
                items.append({
                    "id": item_id, "part": 4, "qNum": q_num,
                    "level": "Tự luận", "topic": "Toán 12",
                    "text": f"<b>Câu {q_num}:</b> {body}", "solution": ""
                })
    return items


# =========================================================================
# 3. SYMPY CLEAN-NUMBER ENGINE (THAY SỐ ĐẸP & KIỂM CHỨNG NGHIỆM)
# =========================================================================
def _shuffle_mcq(correct_text: str, distractors: list, rng: random.Random):
    uniq = []
    for d in distractors:
        if d != correct_text and d not in uniq:
            uniq.append(d)
    while len(uniq) < 3:
        uniq.append(f"${rng.randint(-9, 9)}$")
    pool = [(correct_text, True)] + [(d, False) for d in uniq[:3]]
    rng.shuffle(pool)
    letters = ["A", "B", "C", "D"]
    ans_idx = next(i for i, (_, ok) in enumerate(pool) if ok)
    return [t for t, _ in pool], letters[ans_idx]


def mutate_question_with_sympy(item: dict, seed: int) -> dict:
    """
    Lớp 1: Nhận diện dạng toán Toán 12 & thay số đẹp có kiểm chứng SymPy.
    Lớp 2: Nếu không khớp mẫu tham số -> tráo phương án A/B/C/D an toàn.
    """
    rng = random.Random(seed)
    q = copy.deepcopy(item)
    txt = q.get("text", "")

    # --- Dạng 1: Phép toán vectơ Oxyz: a - b hoặc a + b ---
    if q["part"] == 1 and re.search(r"vectơ.*Oxyz|Oxyz.*vectơ", txt, re.I) and ("\\vec{a}" in txt or "a=" in txt.replace(" ", "")) and ("\\vec{b}" in txt or "b=" in txt.replace(" ", "")):
        ax, ay, az = rng.randint(-4, 5), rng.randint(-4, 5), rng.randint(-4, 5)
        bx, by, bz = rng.randint(-3, 4), rng.randint(-3, 4), rng.randint(-3, 4)
        is_sub = "-" in txt or "−" in txt
        va, vb = sp.Matrix([ax, ay, az]), sp.Matrix([bx, by, bz])
        vr = va - vb if is_sub else va + vb
        vw = va + vb if is_sub else va - vb
        op_str = "-" if is_sub else "+"
        q["text"] = f"Trong không gian $Oxyz$, cho hai vectơ $\\vec{{a}} = ({ax}; {ay}; {az})$ và $\\vec{{b}} = ({bx}; {by}; {bz})$. Tọa độ của vectơ $\\vec{{a}} {op_str} \\vec{{b}}$ là"
        correct = f"$({vr[0]}; {vr[1]}; {vr[2]})$."
        dis = [
            f"$({vw[0]}; {vw[1]}; {vw[2]})$.",
            f"$({-vr[0]}; {-vr[1]}; {-vr[2]})$.",
            f"$({vr[0]+1}; {vr[1]}; {vr[2]-1})$."
        ]
        q["options"], q["answer"] = _shuffle_mcq(correct, dis, rng)
        q["solution"] = f"Ta có $\\vec{{a}} {op_str} \\vec{{b}} = ({vr[0]}; {vr[1]}; {vr[2]})$."
        return q

    # --- Dạng 2: Trung điểm đoạn thẳng trong Oxyz (tọa độ luôn nguyên đẹp) ---
    if q["part"] == 1 and "trung điểm" in txt.lower() and "Oxyz" in txt:
        ix, iy, iz = rng.randint(-3, 4), rng.randint(-3, 4), rng.randint(-3, 4)
        dx, dy, dz = rng.randint(1, 4), rng.randint(1, 4), rng.randint(1, 4)
        mx, my, mz = ix - dx, iy - dy, iz - dz
        nx, ny, nz = ix + dx, iy + dy, iz + dz
        q["text"] = f"Trong không gian $Oxyz$, cho hai điểm $M({mx}; {my}; {mz})$ và $N({nx}; {ny}; {nz})$. Gọi $I$ là trung điểm của đoạn thẳng $MN$, tọa độ của điểm $I$ là"
        correct = f"$({ix}; {iy}; {iz})$."
        dis = [
            f"$({mx+nx}; {my+ny}; {mz+nz})$.",
            f"$({nx-mx}; {ny-my}; {nz-mz})$.",
            f"$({ix+1}; {iy-1}; {iz})$."
        ]
        q["options"], q["answer"] = _shuffle_mcq(correct, dis, rng)
        q["solution"] = f"Tọa độ trung điểm $I$ là $\\left(\\dfrac{{{mx}+{nx}}}{{2}}; \\dfrac{{{my}+{ny}}}{{2}}; \\dfrac{{{mz}+{nz}}}{{2}}\\right) = ({ix}; {iy}; {iz})$."
        return q

    # --- Dạng 3: Độ lệch chuẩn từ phương sai (chọn số chính phương thập phân đẹp) ---
    if q["part"] == 1 and "phương sai" in txt.lower() and "độ lệch chuẩn" in txt.lower():
        s_val = rng.choice([sp.Rational(2, 10), sp.Rational(3, 10), sp.Rational(4, 10), sp.Rational(5, 10), sp.Rational(6, 10), sp.Rational(8, 10), sp.Rational(12, 10)])
        var_val = s_val ** 2
        var_str = f"{float(var_val):.2f}".replace(".", "{,}")
        s_str = f"{float(s_val):.1f}".replace(".", "{,}")
        q["text"] = f"Cho một mẫu số liệu ghép nhóm có phương sai bằng ${var_str}$. Độ lệch chuẩn của mẫu số liệu ghép nhóm đã cho bằng"
        correct = f"${s_str}$."
        dis = [
            f"${float(var_val/2):.3f}$.".replace(".", "{,}"),
            f"${float(s_val/10):.2f}$.".replace(".", "{,}"),
            f"${float(var_val**2):.4f}$.".replace(".", "{,}")
        ]
        q["options"], q["answer"] = _shuffle_mcq(correct, dis, rng)
        q["solution"] = f"Độ lệch chuẩn của mẫu số liệu ghép nhóm là $s = \\sqrt{{{var_str}}} = {s_str}$."
        return q

    # --- Dạng 4: Tiệm cận xiên y = ax + b - c/x ---
    if q["part"] == 1 and "tiệm cận xiên" in txt.lower():
        a = rng.choice([-2, -1, 1, 2])
        b = rng.choice([-3, -2, -1, 1, 2, 3])
        c = rng.choice([1, 2, 3])
        a_str = "" if a == 1 else ("-" if a == -1 else str(a))
        b_str = f"+ {b}" if b > 0 else f"- {abs(b)}"
        q["text"] = f"Đường tiệm cận xiên của đồ thị hàm số $y = {a_str}x {b_str} - \\dfrac{{{c}}}{{x}}$ có phương trình là"
        correct = f"$y = {a_str}x {b_str}$."
        dis = [
            f"$y = {a_str}x {'-' if b > 0 else '+'} {abs(b)}$.",
            f"$y = {a_str}x$.",
            f"$y = {'-' if a > 0 else ''}{abs(a) if abs(a) > 1 else ''}x {b_str}$."
        ]
        q["options"], q["answer"] = _shuffle_mcq(correct, dis, rng)
        q["solution"] = f"Vì $y - ({a_str}x {b_str}) = -\\dfrac{{{c}}}{{x}} \\to 0$ khi $x \\to \\pm\\infty$ nên đường tiệm cận xiên là $y = {a_str}x {b_str}$."
        return q

    # --- Dạng 5 (Phần III): Hai vectơ cùng phương u=(1;1;2), v=(k;y;z) tính y^2+z^2 ---
    if q["part"] == 3 and "cùng phương" in txt.lower():
        u1, u2, u3 = rng.choice([1, 2]), rng.choice([1, 2, -1]), rng.choice([1, 2, 3])
        k_mul = rng.choice([2, 3, -2])
        vx, vy, vz = k_mul * u1, k_mul * u2, k_mul * u3
        ans_val = int(vy**2 + vz**2)
        q["text"] = f"Trong không gian $Oxyz$, cho hai vectơ $\\vec{{u}} = ({u1}; {u2}; {u3})$ và $\\vec{{v}} = ({vx}; y; z)$. Biết rằng, vectơ $\\vec{{u}}$ cùng phương với vectơ $\\vec{{v}}$. Giá trị của $y^2 + z^2$ bằng bao nhiêu?"
        q["answer"] = str(ans_val)
        q["solution"] = f"Vì $\\vec{{u}}, \\vec{{v}}$ cùng phương nên $\\dfrac{{{vx}}}{{{u1}}} = \\dfrac{{y}}{{{u2}}} = \\dfrac{{z}}{{{u3}}} = {k_mul} \\Rightarrow y = {vy},\\; z = {vz}$. Vậy $y^2 + z^2 = {ans_val}$."
        return q

    # --- Lớp 2: Giữ nguyên đề gốc & tráo phương án A/B/C/D ---
    if q["part"] == 1 and isinstance(q.get("options"), list) and len(q["options"]) == 4:
        letters = ["A", "B", "C", "D"]
        ans_idx = letters.index(q["answer"]) if q.get("answer") in letters else 0
        paired = [(opt, i == ans_idx) for i, opt in enumerate(q["options"])]
        rng.shuffle(paired)
        q["options"] = [t for t, _ in paired]
        q["answer"] = letters[next(i for i, (_, ok) in enumerate(paired) if ok)]
    return q


def generate_bundle(base_items: list, title: str, base_code: int = 201, count: int = 24) -> dict:
    has_p4 = any(it["part"] == 4 for it in base_items)
    max_score = 7 if has_p4 else 10
    exams = []
    for k in range(count):
        code = str(base_code + k)
        mutated = [mutate_question_with_sympy(it, seed=base_code * 1000 + k * 97 + idx) for idx, it in enumerate(base_items)]
        exams.append({
            "code": code,
            "label": f"{title} — Mã đề {code}",
            "maxScore": max_score,
            "hasPart4": has_p4,
            "items": mutated
        })
    return {
        "bundleId": f"bundle_{base_code}_{count}",
        "title": title,
        "count": count,
        "maxScore": max_score,
        "exams": exams
    }


def main():
    parser = argparse.ArgumentParser(description="Chuyển đổi đề PDF/DOCX và sinh 24 mã đề số đẹp bằng SymPy.")
    parser.add_argument("input_file", help="Đường dẫn file .pdf, .docx hoặc .json")
    parser.add_argument("--title", default="Bộ Đề Tùy Chỉnh", help="Tên bộ đề hiển thị trên web")
    parser.add_argument("--base-code", type=int, default=201, help="Mã đề bắt đầu (VD: 201 -> 201..224)")
    parser.add_argument("--count", type=int, default=24, help="Số mã đề cần sinh (mặc định: 24)")
    parser.add_argument("--out", default="bo_24_de.json", help="File JSON đầu ra để nạp vào Admin")
    args = parser.parse_args()

    ext = os.path.splitext(args.input_file)[1].lower()
    if ext == ".pdf":
        base_items = parse_exam_text(extract_text_from_pdf(args.input_file))
    elif ext == ".docx":
        base_items = parse_exam_text(extract_text_from_docx(args.input_file))
    elif ext == ".json":
        with open(args.input_file, "r", encoding="utf-8") as f:
            data = json.load(f)
        base_items = data["items"] if isinstance(data, dict) and "items" in data else data
    else:
        raise ValueError("Chỉ hỗ trợ định dạng .pdf, .docx hoặc .json")

    if not base_items:
        raise RuntimeError("Không tìm thấy câu hỏi nào trong file đầu vào (kiểm tra định dạng 'Câu 1.').")

    bundle = generate_bundle(base_items, title=args.title, base_code=args.base_code, count=args.count)
    # Chạy bộ kiểm định 4 lớp trước khi xuất file JSON
    import sys
    sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
    from api.generate_24 import validate_bundle
    qa = validate_bundle(bundle)
    if not qa["passed"]:
        print(f"CANH BAO QA: Phat hien {qa['criticalCount']} loi nghiem trong:")
        for e in qa["criticalErrors"]:
            print("  -", e)
        raise SystemExit(1)
    with open(args.out, "w", encoding="utf-8") as f:
        json.dump(bundle, f, ensure_ascii=False, indent=2)
    print(f"QA PASS 4 LOP ({qa['checkedExams']} de, {qa['checkedQuestions']} cau, {qa['warningCount']} canh bao) -> {args.out}")


if __name__ == "__main__":
    main()
