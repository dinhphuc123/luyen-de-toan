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

    # ==================== TOÁN 12 (Oxyz, Tiệm cận, Thống kê) ====================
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
        mutated = [mutate_question(it, seed=base_code * 1000 + k * 97 + idx) for idx, it in enumerate(base_items)]
        exams.append({
            "code": code,
            "grade": grade,
            "label": f"📘 [Khối {grade}] {title} — Mã {code}",
            "maxScore": max_score,
            "hasPart4": has_p4,
            "items": mutated
        })

    return {
        "bundleId": f"bundle_{grade}_{base_code}_{count}",
        "title": f"{title} ({count} mã đề)",
        "grade": grade,
        "count": count,
        "maxScore": max_score,
        "exams": exams
    }


class handler(BaseHTTPRequestHandler):
    def do_POST(self):
        try:
            length = int(self.headers.get("Content-Length", 0))
            body = json.loads(self.rfile.read(length).decode("utf-8"))
            bundle = build_24_bundle(body)
            resp = json.dumps(bundle, ensure_ascii=False).encode("utf-8")
            self.send_response(200)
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
