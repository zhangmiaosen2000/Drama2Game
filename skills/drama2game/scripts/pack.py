#!/usr/bin/env python3
"""Bundle a local classic-script page with only explicitly selected assets."""
import argparse
import base64
import json
import mimetypes
import os
from pathlib import Path
import re
import tempfile
from html.parser import HTMLParser

LIMIT = 100_000_000
MARK = "<!--D2G-->"
TYPES = {".mp4": "video/mp4", ".m4a": "audio/mp4", ".glb": "model/gltf-binary",
         ".webp": "image/webp", ".wav": "audio/wav", ".woff2": "font/woff2"}


class ResourceCheck(HTMLParser):
    """Catch ordinary static dependencies. Dynamic loads still need an offline test."""

    def handle_starttag(self, tag, attrs):
        for name, value in attrs:
            if not value:
                continue
            if name == "srcset":
                raise ValueError("Replace srcset with an embedded image")
            if name in ("src", "poster", "xlink:href") or (
                    name == "href" and tag != "a") or (name == "data" and tag == "object"):
                if not value.lstrip().lower().startswith(("data:", "#")):
                    raise ValueError(f"External dependency on <{tag}>: {value[:120]}")


def bundle(args):
    root = args.root.expanduser().resolve(strict=True)
    target = root / "index.html"
    if target.is_symlink() or (target.exists() and not args.replace):
        raise ValueError("Inspect existing index.html before replacing it with --replace")

    def local(name):
        path = (root / name).resolve(strict=True)
        if root not in path.parents or path == target or not path.is_file():
            raise ValueError(f"Expected a project file: {name}")
        return path

    page = local(args.page).read_text(encoding="utf-8")
    if page.count(MARK) != 1:
        raise ValueError(f"Put exactly one {MARK} after the UI elements in the page")
    ResourceCheck().feed(page)
    for css in re.findall(r"<style\b[^>]*>(.*?)</style>", page, re.I | re.S):
        if re.search(r"@import\b|url\((?!\s*['\"]?(?:data:|#))", css, re.I):
            raise ValueError("Embed stylesheet resources or set them from D2G_ASSETS")

    inputs = {"before": local("clips/before.mp4"), "after": local("clips/after.mp4")}
    for entry in args.asset:
        key, sep, filename = entry.partition("=")
        if not sep or not re.fullmatch(r"[A-Za-z][\w.-]*", key) or key in inputs:
            raise ValueError(f"Use a unique key=project/path: {entry}")
        path = local(filename)
        if path == (root / "clips/fight.mp4").resolve():
            raise ValueError("Keep the fight reference out of the playable page")
        inputs[key] = path
    scripts = []
    if args.combat:
        scripts.append(Path(__file__).resolve().parents[1] / "assets" / "combat.js")
    scripts.extend(local(name) for name in args.script)
    tags = []
    for path in scripts:
        js = path.read_text(encoding="utf-8")
        if re.search(r"</script\b", js, re.I):
            raise ValueError(f"Escape literal closing script tags inside {path.name}")
        tags.append("<script>\n" + js + "\n</script>")

    raw_size = 0
    for name, path in inputs.items():
        size = path.stat().st_size
        if not size:
            raise ValueError(f"Empty asset: {path}")
        cost = 4 * ((size + 2) // 3)
        raw_size += cost
        print(f"{name:<20} {size:>10} bytes, {cost:>10} base64 bytes")
    if raw_size >= LIMIT:
        raise ValueError(f"Base64 alone requires {raw_size} bytes. Reduce large sources.")
    urls = {}
    for name, path in inputs.items():
        mime = TYPES.get(path.suffix.lower()) or mimetypes.guess_type(path.name)[0]
        urls[name] = "data:" + (mime or "application/octet-stream") + ";base64," + (
            base64.b64encode(path.read_bytes()).decode("ascii"))
    literal = json.dumps(urls, separators=(",", ":")).replace("<", r"\u003c")
    tags.insert(0, "<script>globalThis.D2G_ASSETS=" + literal + ";</script>")
    data = page.replace(MARK, "\n".join(tags)).encode("utf-8")
    if len(data) >= LIMIT:
        raise ValueError(f"{len(data)} bytes is over the single-file budget")
    with tempfile.NamedTemporaryFile(dir=root, delete=False) as tmp:
        tmp.write(data)
    try:
        os.replace(tmp.name, target)
    finally:
        if os.path.exists(tmp.name):
            os.unlink(tmp.name)
    print(f"{target}  {len(data)} bytes")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("root", type=Path)
    parser.add_argument("--page", default="work/page.html")
    parser.add_argument("--asset", action="append", default=[], metavar="NAME=PATH")
    parser.add_argument("--script", action="append", default=[], metavar="PATH")
    parser.add_argument("--combat", action="store_true", help="Include the neutral combat simulation")
    parser.add_argument("--replace", action="store_true", help="Replace an existing generated index.html")
    try:
        bundle(parser.parse_args())
    except (OSError, ValueError) as exc:
        parser.error(str(exc))
