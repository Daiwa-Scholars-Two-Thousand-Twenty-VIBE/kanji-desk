#!/usr/bin/env python3
"""Cut the fonts into web-sized files in fonts/ (needs fonttools and brotli).

  uv run --with fonttools --with brotli python tools/build_fonts.py <folder with the .ttf files>

From github.com/google/fonts, all under the SIL Open Font License (fonts/OFL-*.txt):
  MPLUSRounded1c-Medium.ttf, MPLUSRounded1c-ExtraBold.ttf   headings, numbers, buttons (Latin only)
  KleeOne-SemiBold.ttf, ShipporiMincho-Medium.ttf           the pen and mincho typefaces for questions

The Japanese two hold kana, the everyday kanji (JIS level 1) and every kanji in data/keisei.json.
A browser only downloads them once a typeface setting asks for them. A character outside the set
falls back to the device's own font.
"""
import json, pathlib, subprocess, sys

root = pathlib.Path(__file__).resolve().parent.parent
src = pathlib.Path(sys.argv[1])
out = root / "fonts"
out.mkdir(exist_ok=True)

def level1(c):
    try:
        b = chr(c).encode("shift_jis")
    except UnicodeEncodeError:
        return False
    return len(b) == 2 and (0x88, 0x9F) <= tuple(b) <= (0x98, 0x72)

latin = set(range(0x20, 0x7F)) | {ord(c) for c in " ·×–—‘’“”…→←↑↓▲▼✓"}
kana = set(range(0x3041, 0x3100)) | {ord(c) for c in "　、。々〇〜ー・"}
extra = {ord(c) for k in json.loads((root / "data/keisei.json").read_text("utf8"))["kanji"] for c in k}
kanji = {c for c in range(0x4E00, 0xA000) if level1(c)} | extra

for ttf, name, points in [
    ("MPLUSRounded1c-Medium.ttf", "rounded-500", latin),
    ("MPLUSRounded1c-ExtraBold.ttf", "rounded-800", latin),
    ("KleeOne-SemiBold.ttf", "klee-600", kana | kanji),
    ("ShipporiMincho-Medium.ttf", "mincho-500", kana | kanji),
]:
    to = out / f"{name}.woff2"
    subprocess.run([sys.executable, "-m", "fontTools.subset", str(src / ttf), f"--output-file={to}", "--flavor=woff2",
                    "--layout-features=kern,tnum,palt", "--unicodes=" + ",".join(f"{p:X}" for p in sorted(points))], check=True)
    print(to.name, len(points), "characters,", to.stat().st_size // 1024, "KB")
