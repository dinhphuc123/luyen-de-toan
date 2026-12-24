"""
Vẽ 2 hình chuẩn SGK sạch sẽ (không lộ đáp án) cho Đề Toán 10 — Đề số 02:
  1. p3_c2_duong_ham.png / .svg   (Đường hầm xuyên núi AB: CA=120m, CB=150m, góc C=60°)
  2. p3_c4_keo_thung_hang.png / .svg (Kéo thùng hàng: F=80N, d=10m, góc 30°)
"""
import os
import numpy as np
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.patches import Polygon, Rectangle, Arc

OUT_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "assets", "img", "toan10_de02")
os.makedirs(OUT_DIR, exist_ok=True)

plt.rcParams.update({
    "font.family": "serif",
    "font.serif": ["Times New Roman", "DejaVu Serif"],
    "mathtext.fontset": "stix",
    "svg.fonttype": "none",
})


def save_both(fig, stem):
    for ext in ("png", "svg"):
        path = os.path.join(OUT_DIR, f"{stem}.{ext}")
        fig.savefig(path, format=ext, dpi=300, bbox_inches="tight", pad_inches=0.08, facecolor="white")
        print("Saved:", path)
    plt.close(fig)


# =========================================================================
# 1. Đường hầm xuyên núi AB (CA = 120 m, CB = 150 m, góc ACB = 60°)
# =========================================================================
def draw_tunnel():
    fig, ax = plt.subplots(figsize=(4.2, 3.0))
    ax.set_aspect("equal")
    ax.axis("off")

    # Tọa độ chuẩn tỉ lệ: C=(0,0), A ở góc 125°, B ở góc 65° (hiệu 60°)
    C = np.array([0.0, 0.0])
    ang_A, ang_B = np.deg2rad(125), np.deg2rad(65)
    A = np.array([1.2 * np.cos(ang_A), 1.2 * np.sin(ang_A)]) * 2.2
    B = np.array([1.5 * np.cos(ang_B), 1.5 * np.sin(ang_B)]) * 2.2

    # Hình ngọn núi nằm giữa A và B
    m_left = A + 0.14 * (B - A)
    m_right = A + 0.86 * (B - A)
    m_mid = (A + B) / 2
    mountain_pts = [
        m_left,
        m_left + np.array([0.55, 0.95]),
        m_mid + np.array([0.05, 0.65]),
        m_right + np.array([-0.55, 1.05]),
        m_right
    ]
    ax.add_patch(Polygon(mountain_pts, closed=True, facecolor="#e2e8f0", edgecolor="#475569", lw=1.4, zorder=1))
    ax.text(m_mid[0], m_mid[1] + 0.36, "Núi", fontsize=12, style="italic", color="#334155", ha="center", va="center", zorder=2)

    # Đoạn AB nét đứt đỏ (đường hầm cần tính, chỉ ghi dấu ?)
    ax.plot([A[0], B[0]], [A[1], B[1]], ls="--", color="#dc2626", lw=2.0, zorder=3)
    ax.text(m_mid[0], m_mid[1] - 0.18, r"$AB = \ ?$", fontsize=11.5, color="#dc2626", fontweight="bold", ha="center", va="top")

    # Hai cạnh CA và CB
    ax.plot([C[0], A[0]], [C[1], A[1]], color="#0f172a", lw=1.8, zorder=4)
    ax.plot([C[0], B[0]], [C[1], B[1]], color="#0f172a", lw=1.8, zorder=4)

    # Cung góc 60° tại C
    arc = Arc(C, 0.95, 0.95, angle=0, theta1=65, theta2=125, color="#1d4ed8", lw=1.4)
    ax.add_patch(arc)
    ax.text(0.02, 0.68, r"$60^\circ$", fontsize=11, color="#1d4ed8", ha="center", va="center")

    # Điểm A, B, C
    for pt in (A, B, C):
        ax.scatter([pt[0]], [pt[1]], color="#0f172a", s=26, zorder=5)
    ax.text(A[0] - 0.22, A[1] + 0.05, r"$A$", fontsize=13, style="italic", ha="center", va="center")
    ax.text(B[0] + 0.22, B[1] + 0.05, r"$B$", fontsize=13, style="italic", ha="center", va="center")
    ax.text(C[0], C[1] - 0.26, r"$C$", fontsize=13, style="italic", ha="center", va="center")

    # Nhãn độ dài 120 m và 150 m
    mid_CA = (C + A) / 2
    mid_CB = (C + B) / 2
    ax.text(mid_CA[0] - 0.48, mid_CA[1] - 0.08, r"$120\text{ m}$", fontsize=11.5, ha="center", va="center")
    ax.text(mid_CB[0] + 0.52, mid_CB[1] - 0.08, r"$150\text{ m}$", fontsize=11.5, ha="center", va="center")

    ax.set_xlim(-2.1, 2.2)
    ax.set_ylim(-0.45, 4.15)
    save_both(fig, "p3_c2_duong_ham")


# =========================================================================
# 2. Kéo thùng hàng trên sàn ngang (F = 80 N, d = 10 m, góc 30°)
# =========================================================================
def draw_crate():
    fig, ax = plt.subplots(figsize=(4.4, 2.5))
    ax.set_aspect("equal")
    ax.axis("off")

    # Mặt sàn ngang + gạch chéo
    ax.plot([-0.6, 5.4], [0, 0], color="#0f172a", lw=1.6)
    for xh in np.arange(-0.4, 5.3, 0.32):
        ax.plot([xh, xh - 0.16], [0, -0.22], color="#64748b", lw=0.9)

    # Thùng hàng
    ax.add_patch(Rectangle((0.1, 0.0), 1.45, 1.05, facecolor="#f8fafc", edgecolor="#0f172a", lw=1.6, zorder=2))
    ax.text(0.825, 0.525, "Thùng hàng", fontsize=11, ha="center", va="center", zorder=3)

    # Điểm đặt lực tại cạnh phải thùng hàng
    P = np.array([1.55, 0.52])

    # Phương ngang nét đứt
    ax.plot([P[0], 4.8], [P[1], P[1]], ls="--", color="#64748b", lw=1.1)

    # Vectơ lực F hợp góc 30°
    ang = np.deg2rad(30)
    F_end = P + np.array([2.5 * np.cos(ang), 2.5 * np.sin(ang)])
    ax.annotate("", xy=F_end, xytext=P, arrowprops=dict(arrowstyle="-|>", color="#dc2626", lw=2.1, mutation_scale=13))
    ax.text(F_end[0] + 0.12, F_end[1] + 0.1, r"$\vec{F}\ (80\text{ N})$", fontsize=12, color="#dc2626", ha="left", va="center")

    # Cung góc 30°
    arc = Arc(P, 1.35, 1.35, angle=0, theta1=0, theta2=30, color="#0f172a", lw=1.2)
    ax.add_patch(arc)
    ax.text(P[0] + 0.96, P[1] + 0.24, r"$30^\circ$", fontsize=10.5, ha="center", va="center")

    # Vectơ độ dịch chuyển d = 10 m
    ax.annotate("", xy=(4.75, 0.18), xytext=(1.7, 0.18), arrowprops=dict(arrowstyle="-|>", color="#1d4ed8", lw=1.9, mutation_scale=12))
    ax.text(3.22, 0.34, r"$\vec{d}\ (10\text{ m})$", fontsize=11.5, color="#1d4ed8", ha="center", va="bottom")

    ax.set_xlim(-0.7, 5.6)
    ax.set_ylim(-0.35, 2.2)
    save_both(fig, "p3_c4_keo_thung_hang")


if __name__ == "__main__":
    draw_tunnel()
    draw_crate()
    print("Done!")
