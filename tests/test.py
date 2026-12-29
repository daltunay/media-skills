# /// script
# requires-python = ">=3.10"
# dependencies = ["pillow"]
# ///
"""Runs the tools against stand-ins for codex and agy, in a home folder with a space in its name. Uses no plan.

usage: uv run tests/test.py
"""
import json, os, pathlib, shutil, subprocess, sys, tempfile

from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parent.parent
IMAGE, LEFT = ROOT / "skills/images/scripts/image.py", ROOT / "shared/left.py"
CUT = ROOT / "skills/film/scripts/cut.py"
STAND_IN = r'''
import json, pathlib, sys
from PIL import Image
name, args, home = sys.argv[1], sys.argv[2:], pathlib.Path.home()
mode = (home / "mode").read_text()
if args[:2] == ["login", "status"]:
    sys.exit(mode == "signed out")
if args == ["models"]:
    print("sign in first" if mode == "signed out" else "gemini-x")
elif args == ["usage", "--json"]:
    print(json.dumps({"command": {"data": {"groups": [{"name": "Gemini Models", "buckets": [
        {"window": "weekly", "remaining_fraction": 0.8, "reset_time": "2027-01-04T13:02:21Z"}, {"window": "5h", "remaining_fraction": 1}]}]}}}))
elif args == ["app-server"]:
    for text in sys.stdin:
        ask = json.loads(text)
        if ask.get("id") == 1: print('{"id":1,"result":{}}', flush=True)
        if ask.get("id") == 2: print(json.dumps({"id": 2, "result": {"rateLimits": {"primary": {"usedPercent": 63, "windowDurationMins": 10080, "resetsAt": 1799105041}, "secondary": None}}}), flush=True)
else:
    words = sys.stdin.buffer.read().decode("utf-8")
    (home / "asked.json").write_text(json.dumps({"args": args, "words": words}))
    if mode == "limit":
        print("You have hit your usage limit"); sys.exit(1)
    if name == "codex":
        folder = home / ".codex" / "generated_images" / "run-1"
        print("session id: run-1")
    else:
        one = "0a1b2c3d-0000-4000-8000-0123456789ab"
        folder = home / ".gemini" / "antigravity-cli" / "brain" / one
        print(json.dumps({"conversation": one}))
    folder.mkdir(parents=True, exist_ok=True)
    if name == "codex": Image.new("RGBA", (30, 20), (255, 0, 0, 0)).save(folder / "picture.png")
    else: Image.new("RGB", (30, 20), "red").save(folder / "picture.jpg")
'''

with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as folder:
    home = pathlib.Path(folder).resolve() / "Ann Lee"
    tools = home / "tools"
    tools.mkdir(parents=True)
    (tools / "stand_in.py").write_text(STAND_IN, encoding="utf-8")
    for name in ("codex", "agy"):
        if os.name == "nt":
            (tools / f"{name}.cmd").write_text(f'@"{sys.executable}" "%~dp0stand_in.py" {name} %*\n')
        else:
            (tools / name).write_text(f'#!/bin/sh\nexec "{sys.executable}" "{tools}/stand_in.py" {name} "$@"\n')
            (tools / name).chmod(0o755)
    env = {key: value for key, value in os.environ.items() if key != "CODEX_HOME"}
    env |= {"HOME": str(home), "USERPROFILE": str(home), "PATH": str(tools) + os.pathsep + env["PATH"]}

    def go(script, *args, code=0, mode="fine"):
        (home / "mode").write_text(mode)
        done = subprocess.run([sys.executable, str(script), *map(str, args)], cwd=home, env=env, capture_output=True, text=True, encoding="utf-8")
        assert done.returncode == code, f"{script.name} {args}: exit {done.returncode}, not {code}\n{done.stdout}{done.stderr}"
        return done.stdout + done.stderr

    def asked():
        return json.loads((home / "asked.json").read_text())

    assert "a.png 30x20 PNG, fully opaque: False" in go(IMAGE, "a.png", "a red kite")
    assert "a red kite" in asked()["words"]
    told = go(IMAGE, "shown.png", "x")  # ready to paste, also with the space in this home folder
    assert f"![shown](<{(home / 'shown.png').as_posix()}>)" in told and f"[shown.png]({(home / 'shown.png').as_uri()})" in told, told
    assert "exists" in go(IMAGE, "a.png", "x", code=1)
    (home / "words.txt").write_text('a sign: "ÉTÉ"\nsecond line', encoding="utf-8")
    go(IMAGE, "--prompt-file", "words.txt", "new folder/b.jpg", "a.png")
    assert 'a sign: "ÉTÉ"\nsecond line' in asked()["words"] and str(home / "a.png") in asked()["args"]
    with Image.open(home / "new folder/b.jpg") as made:
        assert made.format == "JPEG" and min(made.getpixel((5, 5))) > 250  # white behind, not black
    assert "PNG, fully opaque: True" in go(IMAGE, "--with", "nano", "c.png", "a leaf", "a.png")
    assert str(home / "a.png") in json.loads(asked()["words"])["message"]["content"]
    go(IMAGE, "d.png", "x", "missing.png", code=2)
    for maker in ("gpt", "nano"):
        go(IMAGE, "--with", maker, "d.png", "x", code=3, mode="signed out")
        go(IMAGE, "--with", maker, "d.png", "x", code=4, mode="limit")
    print("pictures: fine")

    told = go(LEFT)
    assert "ChatGPT plan, week: 37% left, resets" in told and "Gemini, week: 80% left, resets" in told and "Gemini, 5 hours: 100% left" in told, told
    print("what is left: fine")

    if shutil.which("ffmpeg"):  # two clips of another length and loudness, a bed shorter than the scene, music with a dip
        def make(*args): subprocess.run(["ffmpeg", "-v", "error", *args], cwd=home, check=True)
        for name, colour, volume in (("one.mp4", "red", 0.02), ("two.mp4", "blue", 0.5)):
            make("-f", "lavfi", "-i", f"color={colour}:s=320x180:r=24:d=3", "-f", "lavfi", "-i", f"sine=440:d=3,volume={volume}", "-shortest", name)
        make("-f", "lavfi", "-i", "anoisesrc=d=1", "bed.wav")
        make("-f", "lavfi", "-i", "sine=220:d=6", "song.wav")
        plan = {"out": "scene.mp4", "size": [320, 180], "fade_out": 0.5, "shots": [{"file": "one.mp4", "from": 0.5, "to": 2.5}, {"file": "two.mp4"}],
                "bed": [{"file": "bed.wav"}], "music": {"file": "song.wav", "at": -0.5, "gain": -6, "dips": [[1, 2, -10]]}}
        (home / "cut.json").write_text(json.dumps(plan))
        told = go(CUT, "cut.json")
        assert "scene.mp4  5.0 s" in told and "cut to shot 2 at 2.00 s" in told and "colour jumps" in told, told
        assert (home / "scene-cuts.jpg").is_file()
        with Image.open(home / "a.png") as made: made.convert("RGB").resize((320, 180)).save(home / "still.png")
        plan["shots"] = [{"file": "still.png", "to": 1.5}, {"file": "one.mp4", "to": 1}, {"file": "still.png", "to": 1}]  # a rough cut
        plan["music"] = [{"file": "song.wav", "end": 2}, {"file": "song.wav", "at": 1.5}]
        (home / "rough.json").write_text(json.dumps(plan | {"out": "rough.mp4"}))
        assert "rough.mp4  3.5 s" in go(CUT, "rough.json")
        print("joining shots: fine")

    for tool in tools.iterdir():
        tool.unlink()
    env["PATH"] = str(tools)
    for maker in ("gpt", "nano"):  # no program at all: exit 3 sends the agent to the browser
        assert "references/web.md" in go(IMAGE, "--with", maker, "d.png", "x", code=3)
    print("no programs: fine")
