#!/usr/bin/env python3
"""Joins AI clips, or still pictures for a rough cut, into one scene without holes in the sound, then checks every cut.

usage: cut.py CUT.json          paths in it are relative to that file
{
  "out": "hill.mp4", "size": [1280, 720], "fade_out": 1.2,
  "shots": [{"file": "climb.mp4", "from": 0, "to": 4.0, "gain": 0}],
  "bed":   [{"file": "cicadas.mp3", "gain": -30, "start": 0, "end": 20}],
  "music": {"file": "hill.mp3", "at": 0.3, "gain": -2, "dips": [[10.5, 20.0, -8]]}
}
A shot's own noises start before its picture and end after it (0.4 s, when the clip has them), so no sound stops on a
cut. "bed" is sound that runs under all shots and loops; "start", "end" and gains (dB) are optional. "at" may be
negative: the music then starts inside the file. Several pieces: a list; "end" fades one out over its last 2 s.
Another shape is cropped at the edges, never stretched. A picture is a shot too: {"file": "fox.png", "to": 3}. Beside the film comes NAME-cuts.jpg: the last picture before and
the first after each cut, side by side.
"""
import json, pathlib, re, shutil, subprocess, sys, tempfile

LAP, RATE = 0.4, 24


def run(*args):
    done = subprocess.run([str(a) for a in args], capture_output=True)
    if done.returncode:
        sys.exit(f"{args[0]} failed:\n{done.stderr.decode()[-1500:]}")
    return done


def length(path):
    return float(run("ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path).stdout)


def main(plan_file):
    here = pathlib.Path(plan_file).resolve().parent
    plan = json.loads(pathlib.Path(plan_file).read_text())
    wide, high = plan.get("size", [1280, 720])
    out = here / plan["out"]
    inputs, pictures, graph, sounds, starts, now = [], [], [], [], [], 0.0

    def add(path, *before):
        path = here / pathlib.Path(path).expanduser()
        if not path.is_file():
            sys.exit(f"not found: {path}")
        inputs.extend([*before, "-i", path])
        return inputs.count("-i") - 1, path

    for n, shot in enumerate(plan["shots"]):
        still = pathlib.Path(shot["file"]).suffix.lower() in (".png", ".jpg", ".jpeg", ".webp")
        if still and "to" not in shot:
            sys.exit(f"shot {n + 1}: a picture needs \"to\", its seconds")
        i, path = add(shot["file"], *(["-loop", "1", "-framerate", RATE, "-t", shot["to"]] if still else []))
        whole = shot["to"] if still else length(path)
        first, last = shot.get("from", 0), min(shot.get("to", whole), whole)
        first, last = round(first * RATE) / RATE, round(last * RATE) / RATE  # whole frames, or picture and sound drift apart
        if last <= first:
            sys.exit(f"shot {n + 1}: nothing between {first} and {last}")
        pictures.append(f"[{i}:v]trim={first}:{last},setpts=PTS-STARTPTS,fps={RATE},scale={wide}:{high}:flags=lanczos:force_original_aspect_ratio=increase,crop={wide}:{high},setsar=1,format=yuv420p[v{n}]")
        early, late = min(LAP, first, now), min(LAP, whole - last)
        size = last - first + early + late
        heard = "anullsrc=r=48000:cl=stereo," if still else f"[{i}:a]"
        graph.append(f"{heard}atrim={first - early}:{last + late},asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,highpass=f=90,"
                     f"volume={shot.get('gain', 0)}dB,afade=t=in:d={max(early, 0.05)},afade=t=out:st={size - max(late, 0.15)}:d={max(late, 0.15)},"
                     f"adelay={round((now - early) * 1000)}:all=1[a{n}]")
        sounds.append(f"[a{n}]")
        starts.append(now)
        now += last - first
    total, fade = now, plan.get("fade_out", 0)

    for n, bed in enumerate(plan.get("bed", [])):
        i, _ = add(bed["file"], "-stream_loop", "-1")
        start, end = bed.get("start", 0), min(bed.get("end", total), total)
        graph.append(f"[{i}:a]atrim=0:{end - start},asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,volume={bed.get('gain', -30)}dB,"
                     f"afade=t=in:d=1.5,afade=t=out:st={max(end - start - 1.5, 0)}:d=1.5,adelay={round(start * 1000)}:all=1[b{n}]")
        sounds.append(f"[b{n}]")
    pieces = plan.get("music", [])
    for n, music in enumerate(pieces if isinstance(pieces, list) else [pieces]):
        i, _ = add(music["file"])
        at = music.get("at", 0)
        if "end" in music:  # its last 2 s fade out
            last = music["end"] - max(at, 0)
            fade_away = f"atrim=0:{last},afade=t=out:st={max(last - 2, 0)}:d=2,"
        else:
            fade_away = ""
        steps = "".join(f",volume='pow(10,{db}/20*min(1,min(max(0,t-{a}),max(0,{b}-t))/0.8))':eval=frame" for a, b, db in music.get("dips", []))
        graph.append(f"[{i}:a]atrim=start={max(-at, 0)},asetpts=PTS-STARTPTS,{fade_away}aresample=48000,aformat=channel_layouts=stereo,volume={music.get('gain', 0)}dB,"
                     f"adelay={round(max(at, 0) * 1000)}:all=1{steps}[m{n}]")
        sounds.append(f"[m{n}]")

    pictures.append("".join(f"[v{n}]" for n in range(len(starts))) + f"concat=n={len(starts)}:v=1:a=0" + (f",fade=t=out:st={total - fade}:d={fade}" if fade else "") + "[v]")
    graph.append("".join(sounds) + f"amix=inputs={len(sounds)}:normalize=0:duration=longest,atrim=0:{total}"
                 + (f",afade=t=out:st={total - fade}:d={fade}" if fade else "") + "[mix]")
    # One fixed gain for the whole scene: loudnorm in a single pass would lift the quiet moments up to the loud ones.
    heard = run("ffmpeg", *inputs, "-filter_complex", ";".join([*graph, "[mix]ebur128[a]"]), "-map", "[a]", "-f", "null", "-").stderr.decode()
    gain = -16 - float(re.findall(r"I:\s+(-?[\d.]+) LUFS", heard)[-1])
    graph.append(f"[mix]volume={gain}dB,alimiter=limit=0.84:level=0[a]")
    run("ffmpeg", "-v", "error", "-y", *inputs, "-filter_complex", ";".join([*pictures, *graph]), "-map", "[v]", "-map", "[a]", "-c:v", "libx264", "-crf", "16",
        "-preset", "medium", "-c:a", "aac", "-b:a", "256k", "-movflags", "+faststart", out)

    def colour(at, name):  # also keeps a small picture for the sheet
        raw = run("ffmpeg", "-v", "error", "-ss", max(at, 0), "-i", out, "-frames:v", "1", "-vf", "scale=1:1:flags=area,format=rgb24", "-f", "rawvideo", "-",
                  "-frames:v", "1", "-vf", "scale=320:-2", small / f"{name:03}.png").stdout
        return tuple(raw[:3])

    def loud(at):
        text = run("ffmpeg", "-ss", max(at, 0), "-t", "0.3", "-i", out, "-vn", "-af", "volumedetect", "-f", "null", "-").stderr.decode()
        return float(re.search(r"mean_volume: (\S+)", text)[1])

    print(f"{out}  {length(out):.1f} s")
    small = pathlib.Path(tempfile.mkdtemp())
    for n, at in enumerate(starts[1:], 2):
        one, two, a, b = colour(at - 0.1, 2 * n - 4), colour(at + 0.1, 2 * n - 3), loud(at - 0.35), loud(at + 0.05)
        jump = max(abs(x - y) for x, y in zip(one, two))
        notes = [f"colour jumps by {jump}: look"] * (jump > 30) + [f"sound jumps by {b - a:+.0f} dB: listen, or check that it is meant"] * (abs(b - a) > 6)
        print(f"cut to shot {n} at {at:.2f} s: colour {one} to {two}, sound {a:.0f} to {b:.0f} dB  {'; '.join(notes) or 'fine'}")
    if starts[1:]:  # three cuts in a row
        sheet = out.with_name(out.stem + "-cuts.jpg")
        run("ffmpeg", "-v", "error", "-y", "-i", small / "%03d.png", "-vf", f"tile=6x{(len(starts) + 1) // 3}:padding=3", "-frames:v", "1", "-update", "1", sheet)
        print(f"look at every cut: {sheet}")
    shutil.rmtree(small)


if len(sys.argv) != 2 or sys.argv[1] in ("-h", "--help"):
    sys.exit(__doc__)
main(sys.argv[1])
