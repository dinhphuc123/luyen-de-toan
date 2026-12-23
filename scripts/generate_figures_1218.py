"""
Sinh bộ hình vẽ Toán học chuẩn SGK (SVG) bằng Python (matplotlib + numpy)
cho Đề kiểm tra cuối HK I Toán 12 — Sở GD&ĐT Hà Nội (Mã đề 1218).
"""
import os
import numpy as np
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt

OUT_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "assets", "img", "1218")
os.makedirs(OUT_DIR, exist_ok=True)

plt.rcParams.update({
    "font.family": "serif",
    "font.serif": ["Times New Roman", "DejaVu Serif"],
    "mathtext.fontset": "stix",
    "svg.fonttype": "none",
    "axes.edgecolor": "none",
})


def setup_axes(ax, xlim, ylim, xlabel_offset=(0.0, -0.35), ylabel_offset=(0.2, 0.0), o_offset=(-0.22, -0.32)):
    ax.set_xlim(xlim)
    ax.set_ylim(ylim)
    ax.set_aspect("equal", adjustable="box")
    ax.axis("off")

    # Trục Ox và Oy có mũi tên chuẩn SGK
    ax.annotate("", xy=(xlim[1], 0), xytext=(xlim[0], 0),
                arrowprops=dict(arrowstyle="-|>", color="#0f172a", lw=1.25, mutation_scale=11))
    ax.annotate("", xy=(0, ylim[1]), xytext=(0, ylim[0]),
                arrowprops=dict(arrowstyle="-|>", color="#0f172a", lw=1.25, mutation_scale=11))

    ax.text(xlim[1] + xlabel_offset[0] - 0.12, xlabel_offset[1], r"$x$",
            fontsize=13, style="italic", color="#0f172a", ha="center", va="center")
    ax.text(ylabel_offset[0], ylim[1] + ylabel_offset[1] - 0.15, r"$y$",
            fontsize=13, style="italic", color="#0f172a", ha="center", va="center")
    ax.text(o_offset[0], o_offset[1], r"$O$",
            fontsize=12, style="italic", color="#0f172a", ha="center", va="center")


def save_svg(fig, name):
    path = os.path.join(OUT_DIR, name)
    fig.savefig(path, format="svg", bbox_inches="tight", pad_inches=0.06, facecolor="white")
    plt.close(fig)
    print(f"Saved: {path}")


# =========================================================================
# 1. Phần I - Câu 4: y = -x^3 + 3x^2 - 1 trên [-1; 2]
#    Qua (-1; 3), CT (0; -1), CĐ (2; 3)
# =========================================================================
def draw_p1_c4():
    fig, ax = plt.subplots(figsize=(3.4, 3.0))
    setup_axes(ax, (-1.8, 3.5), (-1.9, 4.3), xlabel_offset=(0.0, -0.35), ylabel_offset=(0.28, 0.0), o_offset=(-0.24, -0.32))

    x = np.linspace(-1.12, 3.05, 400)
    y = -x**3 + 3*x**2 - 1
    mask = (y >= -1.8) & (y <= 4.1)
    ax.plot(x[mask], y[mask], color="#1d4ed8", lw=2.0)

    # Đường gióng nét đứt chuẩn SGK
    ax.plot([-1, -1], [0, 3], ls="--", color="#475569", lw=1.0)
    ax.plot([2, 2], [0, 3], ls="--", color="#475569", lw=1.0)
    ax.plot([-1, 2], [3, 3], ls="--", color="#475569", lw=1.0)

    # Điểm cực trị & nhãn tọa độ
    ax.scatter([0, 2, -1], [-1, 3, 3], color="#0f172a", s=16, zorder=5)
    ax.text(-1, -0.35, r"$-1$", fontsize=11.5, ha="center", va="top")
    ax.text(2, -0.35, r"$2$", fontsize=11.5, ha="center", va="top")
    ax.text(-0.22, 3.0, r"$3$", fontsize=11.5, ha="right", va="center")
    ax.text(-0.22, -1.0, r"$-1$", fontsize=11.5, ha="right", va="center")

    save_svg(fig, "p1_c4.svg")


# =========================================================================
# 2. Phần I - Câu 6: y = (2x - 1) / (x - 1) -> TCĐ x = 1, TCN y = 2
# =========================================================================
def draw_p1_c6():
    fig, ax = plt.subplots(figsize=(3.4, 2.9))
    setup_axes(ax, (-2.6, 4.6), (-1.6, 5.2), xlabel_offset=(0.0, -0.35), ylabel_offset=(0.3, 0.0), o_offset=(-0.28, -0.35))

    x1 = np.linspace(-2.4, 0.72, 250)
    x2 = np.linspace(1.28, 4.4, 250)
    ax.plot(x1, (2*x1 - 1)/(x1 - 1), color="#1d4ed8", lw=2.0)
    ax.plot(x2, (2*x2 - 1)/(x2 - 1), color="#1d4ed8", lw=2.0)

    # Tiệm cận đứng x=1, tiệm cận ngang y=2
    ax.plot([1, 1], [-1.5, 5.0], ls="--", color="#dc2626", lw=1.2)
    ax.plot([-2.4, 4.4], [2, 2], ls="--", color="#dc2626", lw=1.2)

    ax.text(1.18, -0.38, r"$1$", fontsize=11.5, color="#dc2626", ha="left", va="top")
    ax.text(-0.22, 2.15, r"$2$", fontsize=11.5, color="#dc2626", ha="right", va="bottom")

    save_svg(fig, "p1_c6.svg")


# =========================================================================
# 3. Phần I - Câu 7: y = x^3 - 3x -> CĐ (-1; 2), CT (1; -2)
# =========================================================================
def draw_p1_c7():
    fig, ax = plt.subplots(figsize=(3.3, 3.0))
    setup_axes(ax, (-2.6, 2.8), (-3.1, 3.2), xlabel_offset=(0.0, -0.32), ylabel_offset=(0.25, 0.0), o_offset=(-0.22, -0.3))

    x = np.linspace(-2.15, 2.15, 400)
    y = x**3 - 3*x
    mask = (y >= -2.95) & (y <= 3.0)
    ax.plot(x[mask], y[mask], color="#1d4ed8", lw=2.0)

    ax.plot([-1, -1], [0, 2], ls="--", color="#475569", lw=1.0)
    ax.plot([-1, 0], [2, 2], ls="--", color="#475569", lw=1.0)
    ax.plot([1, 1], [0, -2], ls="--", color="#475569", lw=1.0)
    ax.plot([0, 1], [-2, -2], ls="--", color="#475569", lw=1.0)

    ax.scatter([-1, 1], [2, -2], color="#0f172a", s=16, zorder=5)
    ax.text(-1, -0.32, r"$-1$", fontsize=11.5, ha="center", va="top")
    ax.text(1, 0.25, r"$1$", fontsize=11.5, ha="center", va="bottom")
    ax.text(0.18, 2.0, r"$2$", fontsize=11.5, ha="left", va="center")
    ax.text(-0.18, -2.0, r"$-2$", fontsize=11.5, ha="right", va="center")

    save_svg(fig, "p1_c7.svg")


# =========================================================================
# 4. Phần I - Câu 12: Hình lăng trụ ABC.A'B'C'
# =========================================================================
def draw_p1_c12():
    fig, ax = plt.subplots(figsize=(3.1, 2.7))
    ax.set_aspect("equal")
    ax.axis("off")

    A, B, C = np.array([0.0, 2.2]), np.array([1.15, 1.45]), np.array([2.8, 2.2])
    shift = np.array([0.0, -2.1])
    Ap, Bp, Cp = A + shift, B + shift, C + shift

    # Cạnh thấy (nét liền)
    visible = [(A, B), (B, C), (C, A), (A, Ap), (B, Bp), (C, Cp), (Ap, Bp), (Bp, Cp)]
    for p1, p2 in visible:
        ax.plot([p1[0], p2[0]], [p1[1], p2[1]], color="#0f172a", lw=1.5)
    # Cạnh khuất A'C' (nét đứt)
    ax.plot([Ap[0], Cp[0]], [Ap[1], Cp[1]], color="#475569", lw=1.25, ls="--")

    labels = [
        (A, r"$A$", (-0.2, 0.08)), (B, r"$B$", (0.12, -0.22)), (C, r"$C$", (0.18, 0.06)),
        (Ap, r"$A'$", (-0.24, -0.05)), (Bp, r"$B'$", (0.0, -0.26)), (Cp, r"$C'$", (0.2, -0.06)),
    ]
    for pt, txt, off in labels:
        ax.text(pt[0] + off[0], pt[1] + off[1], txt, fontsize=12.5, style="italic", ha="center", va="center")

    ax.set_xlim(-0.55, 3.3)
    ax.set_ylim(-0.5, 2.65)
    save_svg(fig, "p1_c12.svg")


# =========================================================================
# 5. Phần II - Câu 3: Lăng trụ đứng ABC.A'B'C' gắn hệ trục Oxyz
#    A = O(0,0,0), B(6,0,0) trên Ox, C(0,3,0) trên Oy, A'(0,0,3) trên Oz
# =========================================================================
def draw_p2_c3():
    fig, ax = plt.subplots(figsize=(3.5, 3.0))
    ax.set_aspect("equal")
    ax.axis("off")

    # Phép chiếu song song chuẩn SGK: Ox nghiêng góc -140 độ tỉ lệ 0.52, Oy ngang, Oz đứng
    def proj(x, y, z):
        ang = np.deg2rad(-140)
        return np.array([y + 0.52 * x * np.cos(ang), z + 0.52 * x * np.sin(ang)])

    A = proj(0, 0, 0)
    B = proj(6, 0, 0)
    C = proj(0, 3, 0)
    Ap = proj(0, 0, 3)
    Bp = proj(6, 0, 3)
    Cp = proj(0, 3, 3)

    # Hệ trục Oxyz
    ox_end = proj(8.0, 0, 0)
    oy_end = proj(0, 4.4, 0)
    oz_end = proj(0, 0, 4.3)
    for end, lbl, off in [(ox_end, r"$x$", (-0.22, -0.15)), (oy_end, r"$y$", (0.22, 0.0)), (oz_end, r"$z$", (-0.2, 0.05))]:
        ax.annotate("", xy=end, xytext=A, arrowprops=dict(arrowstyle="-|>", color="#0f172a", lw=1.2, mutation_scale=11))
        ax.text(end[0] + off[0], end[1] + off[1], lbl, fontsize=12.5, style="italic", ha="center", va="center")

    # Cạnh thấy
    for p1, p2 in [(Ap, Bp), (Bp, Cp), (Cp, Ap), (B, Bp), (C, Cp), (B, C)]:
        ax.plot([p1[0], p2[0]], [p1[1], p2[1]], color="#0f172a", lw=1.55)
    # Cạnh trùng trục (nét liền đậm vừa)
    for p1, p2 in [(A, B), (A, C), (A, Ap)]:
        ax.plot([p1[0], p2[0]], [p1[1], p2[1]], color="#0f172a", lw=1.4)

    # Nhãn đỉnh & độ dài cạnh
    for pt, txt, off in [
        (A, r"$A$", (-0.26, 0.16)), (B, r"$B$", (-0.28, 0.12)), (C, r"$C$", (0.05, 0.25)),
        (Ap, r"$A'$", (0.26, 0.22)), (Bp, r"$B'$", (-0.3, 0.12)), (Cp, r"$C'$", (0.22, 0.18))
    ]:
        ax.text(pt[0] + off[0], pt[1] + off[1], txt, fontsize=12, style="italic", ha="center", va="center")

    # Ghi số đo cạnh AB=6, AC=3, AA'=3
    mid_AB = (A + B) / 2
    mid_AC = (A + C) / 2
    mid_AAp = (A + Ap) / 2
    ax.text(mid_AB[0] - 0.18, mid_AB[1] + 0.22, r"$6$", fontsize=11, color="#dc2626", fontweight="bold")
    ax.text(mid_AC[0], mid_AC[1] - 0.3, r"$3$", fontsize=11, color="#dc2626", fontweight="bold", ha="center")
    ax.text(mid_AAp[0] + 0.18, mid_AAp[1], r"$3$", fontsize=11, color="#dc2626", fontweight="bold")

    ax.set_xlim(-3.7, 4.9)
    ax.set_ylim(-3.1, 4.6)
    save_svg(fig, "p2_c3.svg")


# =========================================================================
# 6. Phần III - Câu 1: y = (x^2 - x + 1)/(x - 1) = x + 1/(x - 1)
#    TCĐ x = 1, TCX y = x, cắt Oy tại (0; -1)
# =========================================================================
def draw_p3_c1():
    fig, ax = plt.subplots(figsize=(3.4, 3.0))
    setup_axes(ax, (-2.8, 4.6), (-3.2, 4.8), xlabel_offset=(0.0, -0.38), ylabel_offset=(0.3, 0.0), o_offset=(-0.28, -0.35))

    x1 = np.linspace(-2.6, 0.72, 300)
    x2 = np.linspace(1.28, 4.4, 300)
    y1 = x1 + 1.0 / (x1 - 1.0)
    y2 = x2 + 1.0 / (x2 - 1.0)
    m1 = (y1 >= -3.0) & (y1 <= 4.6)
    m2 = (y2 >= -3.0) & (y2 <= 4.6)
    ax.plot(x1[m1], y1[m1], color="#1d4ed8", lw=2.0)
    ax.plot(x2[m2], y2[m2], color="#1d4ed8", lw=2.0)

    # Tiệm cận đứng x=1 & Tiệm cận xiên y=x
    ax.plot([1, 1], [-3.0, 4.6], ls="--", color="#dc2626", lw=1.2)
    t = np.linspace(-2.7, 4.4, 100)
    ax.plot(t, t, ls="--", color="#dc2626", lw=1.2)

    ax.scatter([0], [-1], color="#dc2626", s=18, zorder=5)
    ax.text(1.18, -0.38, r"$1$", fontsize=11.5, color="#dc2626", ha="left", va="top")
    ax.text(-0.22, -1.0, r"$-1$", fontsize=11.5, ha="right", va="center")

    save_svg(fig, "p3_c1.svg")


# =========================================================================
# 7. Phần III - Câu 5: Khối chóp cụt tứ giác đều (đáy lớn = 3 * đáy nhỏ)
# =========================================================================
def draw_p3_c5():
    fig, ax = plt.subplots(figsize=(3.2, 2.5))
    ax.set_aspect("equal")
    ax.axis("off")

    def proj(x, y, z):
        ang = np.deg2rad(-145)
        return np.array([y + 0.45 * x * np.cos(ang), z + 0.45 * x * np.sin(ang)])

    # Đáy lớn cạnh 3 (tâm O), đáy nhỏ cạnh 1 (cao z = 2.4)
    R, r, h = 1.5, 0.5, 2.35
    B1, B2, B3, B4 = proj(R, -R, 0), proj(R, R, 0), proj(-R, R, 0), proj(-R, -R, 0)
    T1, T2, T3, T4 = proj(r, -r, h), proj(r, r, h), proj(-r, r, h), proj(-r, -r, h)

    # Cạnh khuất (nét đứt)
    hidden = [(B4, B1), (B4, B3), (B4, T4)]
    for p1, p2 in hidden:
        ax.plot([p1[0], p2[0]], [p1[1], p2[1]], color="#475569", lw=1.25, ls="--")

    # Cạnh thấy (nét liền)
    visible = [
        (B1, B2), (B2, B3),
        (T1, T2), (T2, T3), (T3, T4), (T4, T1),
        (B1, T1), (B2, T2), (B3, T3)
    ]
    for p1, p2 in visible:
        ax.plot([p1[0], p2[0]], [p1[1], p2[1]], color="#0f172a", lw=1.55)

    ax.set_xlim(-2.4, 2.4)
    ax.set_ylim(-1.1, 2.95)
    save_svg(fig, "p3_c5.svg")


if __name__ == "__main__":
    draw_p1_c4()
    draw_p1_c6()
    draw_p1_c7()
    draw_p1_c12()
    draw_p2_c3()
    draw_p3_c1()
    draw_p3_c5()
    print("Hoan tat sinh 7 hinh ve SGK chuan!")
