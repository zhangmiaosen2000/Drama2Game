#!/usr/bin/env python3
"""Prepare one local drama project. A human or video-capable model chooses all timestamps."""
import argparse
import json
import math
import os
from pathlib import Path
import subprocess
import tempfile
from fractions import Fraction

ROLES = ("scene", "character", "enemy")


def seconds(value):
    """Read seconds, MM:SS or HH:MM:SS on the source playback clock."""
    parts = value.split(":")
    if not 1 <= len(parts) <= 3:
        raise ValueError("Expected seconds or HH:MM:SS.sss")
    result = 0
    for i, part in enumerate(parts):
        n = float(part)
        if not math.isfinite(n) or n < 0 or (i and n >= 60) or (i < len(parts)-1 and n % 1):
            raise ValueError("Invalid time " + value)
        result = 60 * result + n
    return result


def init(root):
    for folder in ("source", *ROLES, "clips", "work"):
        (root / folder).mkdir(parents=True, exist_ok=True)


def probe(path):
    raw = subprocess.check_output([
        "ffprobe", "-v", "error", "-show_format", "-show_streams", "-of", "json", str(path)
    ])
    data = json.loads(raw)
    tracks = data["streams"]
    v = next((s for s in tracks if s["codec_type"] == "video"
              and not s.get("disposition", {}).get("attached_pic")), None)
    if not v:
        raise ValueError(f"No video stream in {path}")
    duration = float(v.get("duration") or data["format"].get("duration") or 0)
    if duration <= 0 or not math.isfinite(duration):
        raise ValueError(f"Cannot determine duration of {path}")
    rotation = next((s["rotation"] for s in v.get("side_data_list", []) if "rotation" in s),
                    v.get("tags", {}).get("rotate", 0))
    w, h = v["width"], v["height"]
    sar = v.get("sample_aspect_ratio", "1:1")
    if sar not in ("0:1", "N/A"):
        w *= float(Fraction(sar.replace(":", "/")))
    if int(float(rotation)) % 180 == 90:
        w, h = h, w
    return dict(duration=duration, stream=v["index"], width=round(w), height=round(h),
                fps=v.get("avg_frame_rate"), base_fps=v.get("r_frame_rate"),
                audio=any(s["codec_type"] == "audio" for s in tracks))


def scale(info, edge):
    w, h = info["width"], info["height"]
    ratio = min(1, edge / max(w, h)) if edge else 1
    w, h = (max(2, 2 * round(v * ratio / 2)) for v in (w, h))
    return f"scale={w}:{h}:flags=lanczos,setsar=1"


def ffmpeg(*args):
    subprocess.run(["ffmpeg", "-nostdin", "-hide_banner", "-loglevel", "error", "-xerror",
                    *map(str, args)], check=True)


def check_targets(targets, source, replace):
    for path in targets:
        if path.is_symlink() or path.resolve() == source:
            raise ValueError(f"Refusing to overwrite input or symlink {path}")
        if path.exists() and not replace:
            raise ValueError(f"Already exists: {path}. Inspect it first or choose another workspace.")


def cut(args, source, info):
    start, end = args.start, args.end
    if not 0 < start < end < info["duration"]:
        raise ValueError("Need 0 < fight start < fight end < video duration")
    dest = args.root / "clips"
    names = ("before", "fight", "after")
    times = [0, start, end, info["duration"]]
    paths = [dest / (name + ".mp4") for name in names]
    manifest = dest / "cuts.json"
    check_targets([*paths, manifest], source, args.replace)
    report = {"source_name": source.name, "source": info, "clips": {}}
    # Avoid a discarded last B-frame on variable-rate clips with older MP4 muxers.
    reorder = ["-bf", "0"] if info["fps"] != info["base_fps"] else []
    # Decode to the requested boundaries. A stream-copy seek can include the previous shot.
    with tempfile.TemporaryDirectory(dir=dest) as tmp:
        for name, path, lo, hi in zip(names, paths, times, times[1:]):
            target = Path(tmp) / path.name
            bounds = f"start={lo:.9f}" + (f":end={hi:.9f}" if name != "after" else "")
            graph = (f"[0:{info['stream']}]trim={bounds},setpts=PTS-STARTPTS,"
                     f"{scale(info, args.max_edge)}[picture]")
            audio = ["-an"]
            if info["audio"]:
                graph += (f";[0:a:0]atrim={bounds},asetpts=PTS-{lo:.9f}/TB,"
                          "aresample=async=1:first_pts=0[sound]")
                audio = ["-map", "[sound]", "-c:a", "aac", "-b:a", "160k"]
            ffmpeg("-i", source, "-filter_complex", graph, "-map", "[picture]",
                   "-vsync", "vfr", "-c:v", "libx264", "-preset", "veryfast", *reorder,
                   "-crf", args.crf, "-pix_fmt", "yuv420p", *audio,
                   "-map_metadata", "-1", "-map_chapters", "-1", "-movflags", "+faststart", target)
            actual = probe(target)
            report["clips"][name] = dict(start=lo, end=hi, media=actual, bytes=target.stat().st_size)
        for path in paths:
            os.replace(Path(tmp) / path.name, path)
        doc = Path(tmp) / manifest.name
        doc.write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        os.replace(doc, manifest)
    print(manifest)
    print(json.dumps(report, ensure_ascii=False, indent=2))


def frames(args, source, info):
    # Keep supplied artwork separate from generated reference stills.
    dest = args.root / args.role
    if args.id:
        if args.id in (".", "..") or any(c in args.id for c in ("/", "\\", ":")):
            raise ValueError("Use a single folder name for --id")
        dest /= args.id
    dest /= "frames"
    if args.root not in dest.resolve().parents:
        raise ValueError("Reference folder must stay in the project")
    dest.mkdir(parents=True, exist_ok=True)
    if any(t >= info["duration"] for t in args.times):
        raise ValueError("Frame timestamp is outside the video")
    paths = [dest / f"t{round(t * 1000000):012d}us.png" for t in args.times]
    if len(set(paths)) != len(paths):
        raise ValueError("Repeated frame timestamp")
    check_targets(paths, source, args.replace)
    with tempfile.TemporaryDirectory(dir=dest) as tmp:
        for path, t in zip(paths, args.times):
            frame = Path(tmp) / path.name
            ffmpeg("-ss", f"{t:.9f}", "-i", source, "-map", f"0:{info['stream']}",
                   "-vf", scale(info, 0), "-frames:v", "1", frame)
            if not frame.is_file() or not frame.stat().st_size:
                raise ValueError(f"No decoded frame at {t}s. Select a nearby earlier time.")
        for path, t in zip(paths, args.times):
            os.replace(Path(tmp) / path.name, path)
            print(f"{t:.6f}s  {path}")


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    subs = cli.add_subparsers(dest="cmd", required=True)
    for name in ("init", "probe", "cut", "frames"):
        p = subs.add_parser(name)
        if name != "probe":
            p.add_argument("root", type=Path)
        if name != "init":
            p.add_argument("video", type=Path)
        if name in ("cut", "frames"):
            p.add_argument("--replace", action="store_true", help="Replace this command's outputs")
        if name == "cut":
            p.add_argument("start", type=seconds, help="first instant of combat")
            p.add_argument("end", type=seconds, help="first instant of the aftermath")
            p.add_argument("--max-edge", type=int, default=0, help="limit longer side in pixels")
            p.add_argument("--crf", type=int, default=19)
        if name == "frames":
            p.add_argument("role", choices=ROLES)
            p.add_argument("times", nargs="+", type=seconds)
            p.add_argument("--id", help="optional character or location subfolder")
    args = cli.parse_args()
    try:
        if args.cmd != "probe":
            args.root = args.root.expanduser().resolve()
            init(args.root)
        if args.cmd == "init":
            print(args.root)
            return
        source = args.video.expanduser().resolve(strict=True)
        info = probe(source)
        if args.cmd == "probe":
            print(json.dumps(info, indent=2))
        elif args.cmd == "cut":
            if not 0 <= args.crf <= 51 or args.max_edge < 0:
                raise ValueError("Use CRF 0–51 and a nonnegative max edge")
            cut(args, source, info)
        else:
            frames(args, source, info)
    except (OSError, ValueError, subprocess.CalledProcessError) as exc:
        cli.error(str(exc))


if __name__ == "__main__":
    main()
