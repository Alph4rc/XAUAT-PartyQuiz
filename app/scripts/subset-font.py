#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Subset LXGW WenKai to the characters used by the app.

Usage:
    python scripts/subset-font.py \
        --regular /path/to/LXGWWenKai-Regular.ttf \
        --medium /path/to/LXGWWenKai-Medium.ttf

Requires: pip install fonttools brotli
After adding questions or UI text with new Chinese characters, rerun this script.
"""
import argparse
import string
import subprocess
import sys
import tempfile
from pathlib import Path

APP = Path(__file__).resolve().parent.parent
OUT_DIR = APP / "src" / "assets" / "fonts"
EXTRA = "，。、；：！？“”‘’（）《》〈〉【】「」『』—…·〇①②③④⑤⑥⑦⑧⑨⑩→←↑↓×÷℃％"


def collect_chars() -> str:
    chars = set(string.printable) | set(EXTRA)
    files = list((APP / "src").rglob("*")) + [APP / "index.html"]
    for path in files:
        if path.is_file() and path.suffix in {".ts", ".tsx", ".json", ".css", ".html", ".svg"}:
            chars |= set(path.read_text(encoding="utf-8"))
    # keep only characters that are not control characters
    chars = {c for c in chars if c.isprintable() or c in "\n\r\t"}
    return "".join(sorted(chars))


def subset(src: Path, dst: Path, text_file: Path) -> None:
    cmd = [
        sys.executable, "-m", "fontTools.subset", str(src),
        f"--text-file={text_file}",
        "--flavor=woff2",
        "--layout-features=kern,liga,ccmp,locl",
        "--no-hinting",
        "--name-IDs=*",
        f"--output-file={dst}",
    ]
    subprocess.run(cmd, check=True)


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--regular", required=True, type=Path)
    parser.add_argument("--medium", required=True, type=Path)
    args = parser.parse_args()
    for font in (args.regular, args.medium):
        if not font.exists():
            parser.error(f"font not found: {font}")
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    text = collect_chars()
    with tempfile.NamedTemporaryFile("w", encoding="utf-8", suffix=".txt", delete=False) as fh:
        fh.write(text)
        text_file = Path(fh.name)
    try:
        subset(args.regular, OUT_DIR / "lxgw-wenkai-regular.woff2", text_file)
        subset(args.medium, OUT_DIR / "lxgw-wenkai-medium.woff2", text_file)
    finally:
        text_file.unlink(missing_ok=True)
    for name in ("lxgw-wenkai-regular.woff2", "lxgw-wenkai-medium.woff2"):
        path = OUT_DIR / name
        print(f"{name}: {path.stat().st_size / 1024:.0f} KB")
    print(f"characters: {len(text)}")


if __name__ == "__main__":
    main()
