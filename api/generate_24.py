"""
Vercel Python Serverless Function: POST /api/generate_24
Nhận đề gốc (đã bóc tách từ .docx chuẩn OLM) -> tự động thay số đẹp (Toán 10 & Toán 12)
+ tráo phương án A/B/C/D -> trả về gói 24 mã đề chuẩn JSON để lưu thẳng lên Supabase.
"""
from http.server import BaseHTTPRequestHandler
import copy
import json
import math
import random
import re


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


def mutate_question(item: dict, seed: int) -> dict:
    rng = random.Random(seed)
    q = copy.deepcopy(item)
    txt = str(q.get("text", ""))
    low = txt.lower()

    # ==================== TOÁN 10 (Oxy, Vectơ, Thống kê) ====================
    # 1. Hai vectơ cùng phương trong Oxy: u=(a; b), v=(m; k*b) -> m = k*a
    if q.get("part") == 1 and "oxy" in low and "cùng phương" in low and "m" in low:
        a = rng.choice([2, 3, -2, -3, 4])
        b = rng.choice([-3, -2, 2, 3, -4])
        k = rng.choice([-2, 2, -3, 3])
        c = k * b
        m_ans = k * a
        q["text"] = f"Trong mặt phẳng tọa độ $Oxy$, cho hai vectơ $\\vec{{u}} = ({a}; {b})$ và $\\vec{{v}} = (m; {c})$. Giá trị của tham số $m$ để hai vectơ $\\vec{{u}}$ và $\\vec{{v}}$ cùng phương là:"
        q["options"], q["answer"] = _shuffle_mcq(
            f"$m = {m_ans}$.",
            [f"$m = {-m_ans}$.", f"$m = {m_ans + 2}$.", f"$m = {a * b}$."],
            rng
        )
        q["solution"] = f"Hai vectơ cùng phương khi ${a}\\cdot ({c}) - ({b})\\cdot m = 0 \\Leftrightarrow m = {m_ans}$."
        return q

    # 2. Tọa độ vectơ u = a*i + b*j trong Oxy
    if q.get("part") == 1 and "oxy" in low and "\\vec{i}" in txt and "\\vec{j}" in txt:
        a = rng.choice([-6, -5, -4, -3, 2, 3, 4, 5, 6])
        b = rng.choice([-5, -4, -3, -2, 2, 3, 4, 5])
        b_str = f"+ {b}" if b > 0 else f"- {abs(b)}"
        q["text"] = f"Trong mặt phẳng tọa độ $Oxy$, cho $\\vec{{u}} = {a}\\vec{{i}} {b_str}\\vec{{j}}$. Tọa độ của vectơ $\\vec{{u}}$ là:"
        q["options"], q["answer"] = _shuffle_mcq(
            f"$({a}; {b})$.",
            [f"$({-a}; {b})$.", f"$({a}; {-b})$.", f"$({b}; {a})$."],
            rng
        )
        q["solution"] = f"Từ biểu diễn $\\vec{{u}} = {a}\\vec{{i}} {b_str}\\vec{{j}}$ suy ra tọa độ của $\\vec{{u}}$ là $({a}; {b})$."
        return q

    # 3. Độ dài vectơ MN trong Oxy (bộ ba Pytago đẹp)
    if q.get("part") == 1 and "oxy" in low and "độ dài" in low and "vectơ" in low:
        dx, dy, dist = rng.choice([(3, 4, 5), (4, -3, 5), (-3, 4, 5), (6, -8, 10), (8, 6, 10), (5, -12, 13)])
        mx, my = rng.randint(-3, 3), rng.randint(-3, 3)
        nx, ny = mx + dx, my + dy
        q["text"] = f"Trong mặt phẳng tọa độ $Oxy$, cho hai điểm $M({mx}; {my})$ và $N({nx}; {ny})$. Độ dài vectơ $\\overrightarrow{{MN}}$ bằng:"
        q["options"], q["answer"] = _shuffle_mcq(
            f"${dist}$.",
            [f"${dist * dist}$.", f"${abs(dx) + abs(dy)}$.", f"$\\sqrt{{{abs(dx) + abs(dy)}}}$."],
            rng
        )
        q["solution"] = f"Ta có $\\overrightarrow{{MN}} = ({dx}; {dy}) \\Rightarrow |\\overrightarrow{{MN}}| = \\sqrt{{{dx}^2 + ({dy})^2}} = {dist}$."
        return q

    # 4. Trọng tâm tam giác ABC trong Oxy (tọa độ luôn nguyên đẹp)
    if q.get("part") == 1 and "oxy" in low and "trọng tâm" in low:
        gx, gy = rng.randint(-2, 4), rng.randint(-2, 4)
        ax, ay = rng.randint(-2, 3), rng.randint(-2, 3)
        bx, by = rng.randint(1, 5), rng.randint(0, 5)
        cx, cy = 3 * gx - ax - bx, 3 * gy - ay - by
        q["text"] = f"Trong mặt phẳng tọa độ $Oxy$, cho tam giác $ABC$ với $A({ax}; {ay})$, $B({bx}; {by})$ và $C({cx}; {cy})$. Tọa độ trọng tâm $G$ của tam giác $ABC$ là:"
        q["options"], q["answer"] = _shuffle_mcq(
            f"$G({gx}; {gy})$.",
            [f"$G({gx + 1}; {gy})$.", f"$G({gx}; {gy + 1})$.", f"$G({3 * gx}; {3 * gy})$."],
            rng
        )
        q["solution"] = f"Tọa độ trọng tâm $G$ là $x_G = \\dfrac{{{ax}+{bx}+({cx})}}{{3}} = {gx}$ và $y_G = \\dfrac{{{ay}+{by}+({cy})}}{{3}} = {gy}$. Vậy $G({gx}; {gy})$."
        return q

    # 5. Trung điểm B của AC tìm C trong Oxy
    if q.get("part") == 1 and "oxy" in low and "trung điểm" in low and "đảo" in low:
        ax, ay = rng.randint(1, 4), rng.randint(1, 4)
        bx, by = ax + rng.randint(2, 5), ay + rng.randint(2, 5)
        cx, cy = 2 * bx - ax, 2 * by - ay
        q["text"] = f"Trên bản đồ hàng hải gắn hệ trục tọa độ $Oxy$, một tàu thủy xuất phát từ cảng $A({ax}; {ay})$, đi thẳng đến trạm tiếp nhiên liệu $B({bx}; {by})$ rồi tiếp tục đi thẳng cùng hướng đến đảo $C$ sao cho $B$ là trung điểm của đoạn $AC$. Tọa độ của đảo $C$ là:"
        q["options"], q["answer"] = _shuffle_mcq(
            f"$C({cx}; {cy})$.",
            [f"$C({cx - 2}; {cy})$.", f"$C({cx}; {cy - 1})$.", f"$C({(ax + bx) // 2}; {(ay + by) // 2})$."],
            rng
        )
        q["solution"] = f"Vì $B$ là trung điểm của $AC$ nên $x_C = 2\\cdot {bx} - {ax} = {cx}$ và $y_C = 2\\cdot {by} - {ay} = {cy}$. Vậy $C({cx}; {cy})$."
        return q

    # 6. Phần III: Đẳng thức vectơ p*NA + q*NB = 0 tính NB
    if q.get("part") == 3 and "đẳng thức vectơ" in low and "nb" in low:
        p, q_coef = rng.choice([(3, 2), (4, 3), (5, 2), (3, 4), (2, 3)])
        mul = rng.choice([2, 3])
        ab = (p + q_coef) * mul
        nb = p * mul
        q["text"] = f"Cho đoạn thẳng $AB$ có độ dài bằng ${ab}$ cm. Biết rằng điểm $N$ thỏa mãn đẳng thức vectơ ${p}\\overrightarrow{{NA}} + {q_coef}\\overrightarrow{{NB}} = \\vec{{0}}$. Tính độ dài đoạn thẳng $NB$ (đơn vị: cm)."
        q["answer"] = str(nb)
        q["solution"] = f"Ta có ${p}(\\overrightarrow{{NB}} + \\overrightarrow{{BA}}) + {q_coef}\\overrightarrow{{NB}} = \\vec{{0}} \\Leftrightarrow {p + q_coef}\\overrightarrow{{NB}} = {p}\\overrightarrow{{AB}} \\Rightarrow NB = \\dfrac{{{p}}}{{{p + q_coef}}}\\cdot {ab} = {nb}$ cm."
        return q

    # ==================== TOÁN 12 (Oxyz, Tiệm cận, Thống kê, Cực trị) ====================
    # 7. Phép toán vectơ a +/- b trong Oxyz
    if q.get("part") == 1 and "oxyz" in low and "vectơ" in low and ("\\vec{a}" in txt and "\\vec{b}" in txt):
        ax, ay, az = rng.randint(-4, 5), rng.randint(-4, 5), rng.randint(-4, 5)
        bx, by, bz = rng.randint(-3, 4), rng.randint(-3, 4), rng.randint(-3, 4)
        is_sub = "-" in txt or "−" in txt
        rx, ry, rz = (ax - bx, ay - by, az - bz) if is_sub else (ax + bx, ay + by, az + bz)
        wx, wy, wz = (ax + bx, ay + by, az + bz) if is_sub else (ax - bx, ay - by, az - bz)
        op = "-" if is_sub else "+"
        q["text"] = f"Trong không gian $Oxyz$, cho hai vectơ $\\vec{{a}} = ({ax}; {ay}; {az})$ và $\\vec{{b}} = ({bx}; {by}; {bz})$. Tọa độ của vectơ $\\vec{{a}} {op} \\vec{{b}}$ là"
        q["options"], q["answer"] = _shuffle_mcq(
            f"$({rx}; {ry}; {rz})$.",
            [f"$({wx}; {wy}; {wz})$.", f"$({-rx}; {-ry}; {-rz})$.", f"$({rx + 1}; {ry}; {rz - 1})$."],
            rng
        )
        q["solution"] = f"Ta có $\\vec{{a}} {op} \\vec{{b}} = ({rx}; {ry}; {rz})$."
        return q

    # 8. Trung điểm I trong Oxyz (tọa độ luôn nguyên đẹp)
    if q.get("part") == 1 and "oxyz" in low and "trung điểm" in low:
        ix, iy, iz = rng.randint(-3, 4), rng.randint(-3, 4), rng.randint(-3, 4)
        dx, dy, dz = rng.randint(1, 4), rng.randint(1, 4), rng.randint(1, 4)
        ax, ay, az = ix - dx, iy - dy, iz - dz
        bx, by, bz = ix + dx, iy + dy, iz + dz
        q["text"] = f"Trong không gian $Oxyz$, cho hai điểm $A({ax}; {ay}; {az})$ và $B({bx}; {by}; {bz})$. Trung điểm $I$ của đoạn thẳng $AB$ có tọa độ là"
        q["options"], q["answer"] = _shuffle_mcq(
            f"$({ix}; {iy}; {iz})$.",
            [f"$({ax + bx}; {ay + by}; {az + bz})$.", f"$({bx - ax}; {by - ay}; {bz - az})$.", f"$({ix + 1}; {iy - 1}; {iz})$."],
            rng
        )
        q["solution"] = f"Trung điểm $I$ có tọa độ $\\left(\\dfrac{{{ax}+{bx}}}{{2}}; \\dfrac{{{ay}+{by}}}{{2}}; \\dfrac{{{az}+{bz}}}{{2}}\\right) = ({ix}; {iy}; {iz})$."
        return q

    # 9. Tiệm cận ngang / đứng của hàm phân thức y = (ax + b)/(x - c)
    if q.get("part") == 1 and ("tiệm cận ngang" in low or "tiệm cận đứng" in low) and "hình" not in low and "bảng" not in low:
        a = rng.choice([-3, -2, 2, 3, 4])
        c = rng.choice([1, 2, 3, 4, 5])
        while c == a:
            c = rng.choice([1, 2, 3, 4, 5])
        b = rng.choice([-3, -1, 1, 2, 3])
        if a * c + b == 0:
            b += 1
        b_str = f"+ {b}" if b > 0 else f"- {abs(b)}"
        is_tcn = "ngang" in low
        q["text"] = f"Phương trình đường tiệm cận {'ngang' if is_tcn else 'đứng'} của đồ thị hàm số $y = \\dfrac{{{a}x {b_str}}}{{x - {c}}}$ là"
        correct = f"$y = {a}$." if is_tcn else f"$x = {c}$."
        dis = [f"$x = {c}$.", f"$x = {a}$.", f"$y = {c}$.", f"$y = {-a}$.", f"$x = {-c}$."]
        q["options"], q["answer"] = _shuffle_mcq(correct, dis, rng)
        q["solution"] = f"Đường tiệm cận {'ngang là $y = ' + str(a) + '$' if is_tcn else 'đứng là $x = ' + str(c) + '$'}."
        return q

    # 10. Độ lệch chuẩn từ phương sai (số thập phân chính phương đẹp)
    if q.get("part") == 1 and "phương sai" in low and "độ lệch chuẩn" in low:
        s_val = rng.choice([0.2, 0.3, 0.4, 0.5, 0.6, 0.8, 1.2])
        v_val = round(s_val * s_val, 2)
        v_str = f"{v_val:.2f}".replace(".", "{,}")
        s_str = f"{s_val:.1f}".replace(".", "{,}")
        q["text"] = f"Cho một mẫu số liệu ghép nhóm có phương sai bằng ${v_str}$. Độ lệch chuẩn của mẫu số liệu ghép nhóm đã cho bằng"
        q["options"], q["answer"] = _shuffle_mcq(
            f"${s_str}$.",
            [f"${(v_val / 2):.3f}$.".replace(".", "{,}"), f"${(s_val / 10):.2f}$.".replace(".", "{,}"), f"${(v_val * v_val):.4f}$.".replace(".", "{,}")],
            rng
        )
        q["solution"] = f"Độ lệch chuẩn là $s = \\sqrt{{{v_str}}} = {s_str}$."
        return q

    # 11. Phần III: Số điểm cực trị từ f'(x) = x(x^2 - k^2)
    if q.get("part") == 3 and "cực trị" in low and "f'(x)" in txt:
        k_val = rng.choice([2, 3, 4, 5, 6])
        use_even = rng.choice([True, False])
        if use_even:
            q["text"] = f"Cho hàm số $y = f(x)$ có đạo hàm $f'(x) = x^2(x^2 - {k_val * k_val}),\\; \\forall x \\in \\mathbb{{R}}$. Hàm số $y = f(x)$ có tất cả bao nhiêu điểm cực trị?"
            q["answer"] = "2"
            q["solution"] = f"$f'(x) = 0$ có nghiệm bội chẵn $x = 0$ và 2 nghiệm đơn $x = \\pm {k_val}$ nên có $2$ điểm cực trị."
        else:
            q["text"] = f"Cho hàm số $y = f(x)$ có đạo hàm $f'(x) = x(x^2 - {k_val * k_val}),\\; \\forall x \\in \\mathbb{{R}}$. Hàm số $y = f(x)$ có tất cả bao nhiêu điểm cực trị?"
            q["answer"] = "3"
            q["solution"] = f"$f'(x) = 0$ có 3 nghiệm đơn $x \\in \\{{-{k_val}; 0; {k_val}\\}}$ nên có $3$ điểm cực trị."
        return q

    # ==================== LỚP 2: TRÁO PHƯƠNG ÁN A/B/C/D ====================
    if q.get("part") == 1 and isinstance(q.get("options"), list) and len(q["options"]) == 4:
        letters = ["A", "B", "C", "D"]
        ans_idx = letters.index(q["answer"]) if q.get("answer") in letters else 0
        paired = [(opt, i == ans_idx) for i, opt in enumerate(q["options"])]
        rng.shuffle(paired)
        new_ans = letters[next(i for i, (_, ok) in enumerate(paired) if ok)]
        q["options"] = [t for t, _ in paired]
        q["answer"] = new_ans
        if q.get("solution"):
            q["solution"] = re.sub(r"(Chọn\s+)[A-D](\.?)", rf"\g<1>{new_ans}\g<2>", q["solution"])
    return q


# =========================================================================
# BỘ HÀM KIỂM ĐỊNH 4 LỚP (ĐÁP ÁN • TÍNH TOÁN • HÌNH VẼ • BẢNG BIỂU)
# =========================================================================
def _verify_math_item(q: dict) -> list:
    """Lớp 2: Tự tính toán lại độc lập bằng Python cho các dạng thay số."""
    errs = []
    txt = str(q.get("text", ""))
    part = q.get("part")
    ans = q.get("answer")
    opts = q.get("options") or []
    letters = ["A", "B", "C", "D"]
    ans_opt = opts[letters.index(ans)] if (part == 1 and ans in letters and len(opts) == 4) else ""

    # 1) Trọng tâm tam giác Oxy: A(ax;ay), B(bx;by), C(cx;cy)
    m_g = re.search(r"A\((-?\d+);\s*(-?\d+)\).*?B\((-?\d+);\s*(-?\d+)\).*?C\((-?\d+);\s*(-?\d+)\).*?trọng tâm", txt, re.I)
    if m_g and part == 1:
        ax, ay, bx, by, cx, cy = map(int, m_g.groups())
        if (ax + bx + cx) % 3 == 0 and (ay + by + cy) % 3 == 0:
            gx, gy = (ax + bx + cx) // 3, (ay + by + cy) // 3
            if f"({gx}; {gy})" not in ans_opt.replace(";", "; ") and f"({gx};{gy})" not in ans_opt.replace(" ", ""):
                errs.append(f"Sai tính toán trọng tâm G({gx};{gy}) != {ans_opt}")

    # 2) Độ dài vectơ MN trong Oxy
    m_d = re.search(r"M\((-?\d+);\s*(-?\d+)\).*?N\((-?\d+);\s*(-?\d+)\).*?Độ dài", txt, re.I)
    if m_d and part == 1:
        mx, my, nx, ny = map(int, m_d.groups())
        d = math.isqrt((nx - mx) ** 2 + (ny - my) ** 2)
        if d * d == (nx - mx) ** 2 + (ny - my) ** 2 and str(d) not in ans_opt:
            errs.append(f"Sai tính toán độ dài MN={d} != {ans_opt}")

    # 3) Đẳng thức vectơ p*NA + q*NB = 0 tính NB
    m_v = re.search(r"độ dài bằng \$?(\d+)\$?.*?\$?(\d+)\\overrightarrow\{NA\}\s*\+\s*(\d+)\\overrightarrow\{NB\}", txt)
    if m_v and part == 3:
        ab, p, q_c = map(int, m_v.groups())
        if (p * ab) % (p + q_c) == 0:
            nb = (p * ab) // (p + q_c)
            if str(nb) != str(ans).strip():
                errs.append(f"Sai tính toán NB={nb} != {ans}")

    return errs


def validate_bundle(bundle: dict) -> dict:
    """Kiểm định 4 lớp toàn bộ 24 mã đề trước khi xuất."""
    critical = []
    warnings = []
    exams = bundle.get("exams") or []
    total_q = 0

    for ex in exams:
        code = ex.get("code", "?")
        for it in ex.get("items") or []:
            total_q += 1
            part = it.get("part")
            qnum = it.get("qNum")
            tag = f"Đề {code} P{part}.C{qnum}"
            txt = str(it.get("text", ""))
            svg = str(it.get("svg", ""))
            sol = re.sub(r"<[^>]+>", " ", str(it.get("solution", ""))).strip()
            combined = txt + " " + svg

            # --- LỚP 1: ĐÁP ÁN & PHƯƠNG ÁN ---
            if part == 1:
                opts = it.get("options") or []
                ans = it.get("answer")
                if len(opts) != 4 or any(not str(o).strip() or str(o).strip() == "..." for o in opts):
                    critical.append(f"{tag}: Thiếu phương án A/B/C/D")
                norm_opts = [re.sub(r"\s+", "", str(o)).lower() for o in opts]
                if len(set(norm_opts)) < len(opts):
                    critical.append(f"{tag}: Có 2 phương án trùng nhau")
                if ans not in ("A", "B", "C", "D"):
                    critical.append(f"{tag}: Đáp án không hợp lệ ({ans})")
                cm = re.search(r"Chọn\s+([A-D])\b", sol, re.I)
                if cm and cm.group(1).upper() != str(ans).upper():
                    warnings.append(f"{tag}: Lệch đáp án ({ans}) vs lời giải (Chọn {cm.group(1).upper()})")
            elif part == 2:
                ans = it.get("answer")
                stmts = it.get("statements") or []
                if len(stmts) != 4 or not isinstance(ans, list) or len(ans) != 4 or any(v not in ("Đ", "S") for v in ans):
                    critical.append(f"{tag}: Phần II thiếu 4 mệnh đề hoặc đáp án Đ/S lỗi")
            elif part == 3:
                ans = str(it.get("answer", "")).strip()
                if not ans or "nan" in ans.lower() or "undefined" in ans.lower():
                    critical.append(f"{tag}: Đáp án Phần III trống hoặc lỗi ({ans})")

            # --- LỚP 2: TÍNH TOÁN LẠI BẰNG PYTHON ---
            for merr in _verify_math_item(it):
                critical.append(f"{tag}: {merr}")

            # --- LỚP 3: HÌNH VẼ (SVG & IMG) ---
            if "<svg" in combined and "</svg>" not in combined:
                critical.append(f"{tag}: Thẻ <svg> bị lỗi thiếu </svg>")
            for src in re.findall(r'<img[^>]+src="([^"]*)"', combined, re.I):
                if not src.strip() or "undefined" in src.lower():
                    critical.append(f"{tag}: Ảnh <img> có src rỗng/lỗi")
            if re.search(r"(như hình vẽ|hình bên|hình dưới đây|bảng biến thiên)", txt, re.I) and ("<svg" not in combined and "<img" not in combined):
                warnings.append(f"{tag}: Đề nhắc hình vẽ/BBT nhưng không thấy ảnh/SVG")

            # --- LỚP 4: BẢNG BIỂU HTML ---
            if "<table" in txt:
                if "</table>" not in txt:
                    critical.append(f"{tag}: Thẻ <table> thiếu </table>")
                rows = re.findall(r"<tr\b[^>]*>([\s\S]*?)</tr>", txt, re.I)
                if len(rows) < 2:
                    warnings.append(f"{tag}: Bảng số liệu có ít hơn 2 hàng")
                else:
                    col_counts = [len(re.findall(r"<t[hd]\b", r, re.I)) for r in rows]
                    if len(set(col_counts)) > 1:
                        warnings.append(f"{tag}: Số cột các hàng trong bảng không đều ({col_counts})")
                if "NaN" in txt or "undefined" in txt:
                    critical.append(f"{tag}: Bảng chứa giá trị NaN/undefined")

    return {
        "passed": len(critical) == 0,
        "checkedExams": len(exams),
        "checkedQuestions": total_q,
        "criticalCount": len(critical),
        "warningCount": len(warnings),
        "criticalErrors": critical[:15],
        "warnings": warnings[:15]
    }


def _balanced_letters(n: int, rng: random.Random) -> list:
    """Sinh chuỗi đáp án cân bằng (3A-3B-3C-3D với n=12) và không có 3 chữ cái giống nhau liên tiếp."""
    letters = ["A", "B", "C", "D"]
    seq = [letters[i % 4] for i in range(n)]
    for _ in range(40):
        rng.shuffle(seq)
        if not any(i >= 2 and seq[i] == seq[i - 1] == seq[i - 2] for i in range(n)):
            return seq
    return seq


def _place_answer_at(q: dict, target_letter: str, rng: random.Random):
    """Đặt phương án đúng của câu Phần I vào đúng vị trí target_letter (A/B/C/D) và đồng bộ lời giải."""
    letters = ["A", "B", "C", "D"]
    opts = q.get("options") or []
    if len(opts) != 4 or target_letter not in letters:
        return
    cur_idx = letters.index(q["answer"]) if q.get("answer") in letters else 0
    correct_opt = opts[cur_idx]
    others = [opts[i] for i in range(4) if i != cur_idx]
    rng.shuffle(others)
    t_idx = letters.index(target_letter)
    others.insert(t_idx, correct_opt)
    q["options"] = others
    q["answer"] = target_letter
    if q.get("solution"):
        q["solution"] = re.sub(r"(Chọn\s+)[A-D](\.?)", rf"\g<1>{target_letter}\g<2>", q["solution"])


def build_24_bundle(payload: dict) -> dict:
    title = str(payload.get("title") or "Bộ đề mới")
    grade = str(payload.get("grade") or "12")
    base_code = int(payload.get("baseCode") or 201)
    count = max(1, min(24, int(payload.get("count") or 24)))
    base_items = payload.get("items") or []
    has_p4 = bool(payload.get("hasPart4")) or any(it.get("part") == 4 for it in base_items)
    max_score = int(payload.get("maxScore") or 10)

    exams = []
    for k in range(count):
        code = str(base_code + k)
        rng = random.Random(base_code * 1000 + k * 131)
        mutated = [mutate_question(it, seed=base_code * 1000 + k * 97 + idx) for idx, it in enumerate(base_items)]

        # 1) Tráo thứ tự câu hỏi Phần I + cân bằng đáp án 3A-3B-3C-3D (không 3 câu liên tiếp trùng)
        p1 = [q for q in mutated if q.get("part") == 1]
        p2 = [q for q in mutated if q.get("part") == 2]
        p3 = [q for q in mutated if q.get("part") == 3]
        p4 = [q for q in mutated if q.get("part") == 4]

        rng.shuffle(p1)
        targets = _balanced_letters(len(p1), rng)
        for idx, q in enumerate(p1):
            q["qNum"] = idx + 1
            q["id"] = f"p1_{idx + 1}"
            _place_answer_at(q, targets[idx], rng)

        # 2) Tráo 4 mệnh đề a/b/c/d trong từng câu Phần II
        for q in p2:
            stmts = q.get("statements") or []
            ans = q.get("answer") or []
            if len(stmts) == 4 and len(ans) == 4:
                paired = list(zip(stmts, ans))
                rng.shuffle(paired)
                ls = ["a", "b", "c", "d"]
                q["statements"] = [{"letter": ls[i], "text": paired[i][0]["text"]} for i in range(4)]
                q["answer"] = [paired[i][1] for i in range(4)]

        exams.append({
            "code": code,
            "grade": grade,
            "label": f"📘 [Khối {grade}] {title} — Mã {code}",
            "maxScore": max_score,
            "hasPart4": has_p4,
            "items": p1 + p2 + p3 + p4
        })

    bundle = {
        "bundleId": f"bundle_{grade}_{base_code}_{count}",
        "title": f"{title} ({count} mã đề)",
        "grade": grade,
        "count": count,
        "maxScore": max_score,
        "exams": exams
    }
    bundle["qaReport"] = validate_bundle(bundle)
    return bundle


class handler(BaseHTTPRequestHandler):
    def do_POST(self):
        try:
            length = int(self.headers.get("Content-Length", 0))
            body = json.loads(self.rfile.read(length).decode("utf-8"))
            bundle = build_24_bundle(body)
            qa = bundle.get("qaReport", {})
            status_code = 200 if qa.get("passed", True) else 422
            resp = json.dumps(bundle, ensure_ascii=False).encode("utf-8")
            self.send_response(status_code)
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self.send_header("Access-Control-Allow-Origin", "*")
            self.end_headers()
            self.wfile.write(resp)
        except Exception as e:
            err = json.dumps({"error": str(e)}).encode("utf-8")
            self.send_response(400)
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self.end_headers()
            self.wfile.write(err)

    def do_OPTIONS(self):
        self.send_response(204)
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.end_headers()
