"""
Biên dịch bảng biến thiên bằng LaTeX (tkz-tab) -> PDF -> SVG (dvisvgm --pdf --no-fonts)
cho:
  1. Mã đề 1218 — Sở GD&ĐT Hà Nội (Câu 5): assets/img/1218/p1_c5_bbt.svg
  2. Bộ 24 mã đề 101–124 (Câu 1): assets/img/bbt/bbt_101.svg .. bbt_124.svg
"""
import os
import subprocess
import tempfile
from concurrent.futures import ThreadPoolExecutor

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_1218 = os.path.join(ROOT, "assets", "img", "1218")
OUT_BBT = os.path.join(ROOT, "assets", "img", "bbt")
os.makedirs(OUT_1218, exist_ok=True)
os.makedirs(OUT_BBT, exist_ok=True)

TEX_TEMPLATE = r"""\documentclass[border=4pt]{standalone}
\usepackage{amsmath,amssymb}
\usepackage{tikz}
\usepackage{tkz-tab}
\begin{document}
%BODY%
\end{document}
"""


def compile_tkz_to_svg(body_tex: str, out_svg_path: str):
    with tempfile.TemporaryDirectory() as tmp:
        tex_path = os.path.join(tmp, "fig.tex")
        pdf_path = os.path.join(tmp, "fig.pdf")
        with open(tex_path, "w", encoding="utf-8") as f:
            f.write(TEX_TEMPLATE.replace("%BODY%", body_tex))

        res = subprocess.run(
            ["pdflatex", "-interaction=nonstopmode", "-halt-on-error", "fig.tex"],
            cwd=tmp, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True
        )
        if res.returncode != 0 or not os.path.exists(pdf_path):
            raise RuntimeError(f"pdflatex failed for {out_svg_path}:\n{res.stdout[-800:]}")

        res2 = subprocess.run(
            ["dvisvgm", "--pdf", "--no-fonts", "-o", out_svg_path, pdf_path],
            cwd=tmp, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True
        )
        if res2.returncode != 0 or not os.path.exists(out_svg_path):
            raise RuntimeError(f"dvisvgm failed for {out_svg_path}:\n{res2.stdout[-800:]}")
    return out_svg_path


def make_1218_c5_tex():
    return r"""\begin{tikzpicture}
\tkzTabInit[nocadre=false,lgt=1.3,espcl=2.1,deltacl=0.6]
{$x$ /0.7, $f'(x)$ /0.7, $f(x)$ /2.0}
{$-\infty$, $-3$, $-1$, $1$, $+\infty$}
\tkzTabLine{ , + , 0 , - , d , - , 0 , + , }
\tkzTabVar{-/$-\infty$, +/$-5$, -D+/$-\infty$/$+\infty$, -/$3$, +/$+\infty$}
\end{tikzpicture}"""


def make_cubic_bbt_tex(k: int):
    x1 = -3 + (k % 3)
    x2 = 1 + (k % 4)
    a_pos = (k % 2 == 0)
    y1 = (3 + (k % 5)) if a_pos else (-4 - (k % 4))
    y2 = (-2 - (k % 4)) if a_pos else (2 + (k % 5))
    if a_pos:
        line = r"\tkzTabLine{ , + , 0 , - , 0 , + , }"
        var = rf"\tkzTabVar{{-/$-\infty$, +/${y1}$, -/${y2}$, +/$+\infty$}}"
    else:
        line = r"\tkzTabLine{ , - , 0 , + , 0 , - , }"
        var = rf"\tkzTabVar{{+/$+\infty$, -/${y1}$, +/${y2}$, -/$-\infty$}}"
    return (
        r"\begin{tikzpicture}" + "\n"
        r"\tkzTabInit[nocadre=false,lgt=1.3,espcl=2.2,deltacl=0.6]" + "\n"
        r"{$x$ /0.7, $f'(x)$ /0.7, $f(x)$ /2.0}" + "\n"
        rf"{{$-\infty$, ${x1}$, ${x2}$, $+\infty$}}" + "\n"
        + line + "\n"
        + var + "\n"
        r"\end{tikzpicture}"
    )


def main():
    tasks = [(make_1218_c5_tex(), os.path.join(OUT_1218, "p1_c5_bbt.svg"))]
    for k in range(24):
        code = 101 + k
        tasks.append((make_cubic_bbt_tex(k), os.path.join(OUT_BBT, f"bbt_{code}.svg")))

    # Biên dịch 1 file trước để MiKTeX tự tải gói tkz-tab (nếu chưa có) không bị tranh chấp
    print("Compiling first tkz-tab SVG (1218)...")
    compile_tkz_to_svg(*tasks[0])
    print("Done:", tasks[0][1])

    with ThreadPoolExecutor(max_workers=4) as ex:
        futs = [ex.submit(compile_tkz_to_svg, tex, path) for tex, path in tasks[1:]]
        for f in futs:
            f.result()
    print(f"Hoan tat bien dich {len(tasks)} bang bien thien tkz-tab -> SVG!")


if __name__ == "__main__":
    main()
