#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.10"
# dependencies = ["pillow"]
# ///
"""Make or edit one image on the user's own plan. No API key is read, so nothing is billed per image.

usage: uv run -q image.py [--with gpt|nano] OUT.png "what to draw" [reference.png ...]   (references: gpt 5, nano 3)
       --prompt-file FILE instead of the words, for long ones or ones with quotes in them

gpt = GPT Image through the codex command (default). nano = Nano Banana through the agy command.
Exit 3: that command is missing or signed out, use its web page (references/web.md). Exit 4: usage limit or no
capacity. Exit 1: anything else. It never tries twice: a failed run may already have used quota.
Same file on Mac, Linux and Windows.
"""
import argparse, json, os, pathlib, re, shutil, signal, subprocess, sys, tempfile

from PIL import Image

WINDOWS = os.name == "nt"
FORMATS = {".jpg": "JPEG", ".jpeg": "JPEG", ".webp": "WEBP"}  # any other name gets PNG


def stop(code, message):
    print(message, file=sys.stderr)
    sys.exit(code)


def run(command, log, cwd=None, send="", env=None, seconds=400):
    """Runs to the end or the time limit; everything it prints goes to the log. True when it went well."""
    with open(log, "wb") as out:
        child = subprocess.Popen(command, stdin=subprocess.PIPE, stdout=out, stderr=subprocess.STDOUT, cwd=cwd, env=env, start_new_session=not WINDOWS)
        try:
            child.communicate(send.encode(), timeout=seconds)
        except subprocess.TimeoutExpired:  # stop its helpers too, or they go on using quota
            if WINDOWS:
                subprocess.run(["taskkill", "/T", "/F", "/PID", str(child.pid)], capture_output=True)
            else:
                os.killpg(child.pid, signal.SIGKILL)
            child.wait()
            out.write(f"\nstopped after {seconds} s".encode())
            return False
    return child.returncode == 0


def main():
    for stream in (sys.stdout, sys.stderr):
        stream.reconfigure(encoding="utf-8", errors="replace")
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--with", dest="maker", choices=["gpt", "nano"], default="gpt")
    parser.add_argument("--prompt-file", type=pathlib.Path)
    parser.add_argument("out", type=pathlib.Path)
    parser.add_argument("words", nargs="*", help="what to draw, then the reference pictures")
    args = parser.parse_intermixed_args()
    if args.prompt_file:
        prompt, refs = args.prompt_file.read_text(encoding="utf-8-sig").strip(), args.words
    else:
        prompt, refs = (args.words or [""])[0], args.words[1:]
    if not prompt:
        parser.error("say what to draw")
    refs = [pathlib.Path(ref).resolve() for ref in refs]
    name, most = ("codex", 5) if args.maker == "gpt" else ("agy", 3)
    if args.out.exists():
        stop(1, f"{args.out} exists; choose another name")
    if len(refs) > most:
        stop(2, f"at most {most} reference images with {args.maker}")
    for ref in refs:
        if not ref.is_file():
            stop(2, f"no such reference: {ref}")
    command = shutil.which(name)  # on Windows this also finds codex.cmd
    if not command:
        stop(3, f"{name} is not installed: use the web page, references/web.md")

    with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as folder:
        work = pathlib.Path(folder).resolve()
        log, started = work / "log", work / "started"
        started.touch()

        def read_log():
            return log.read_text(encoding="utf-8", errors="replace")

        def fail():
            text = read_log()
            print(f"{name} made no image:\n{text[-1500:]}", file=sys.stderr)
            if re.search(r"usage limit|rate.?limit|quota|RESOURCE_EXHAUSTED|429|503|no capacity", text, re.I):
                sys.exit(4)
            sys.exit(3 if re.search(r"not (logged|signed) in|sign in again|log in again|401 unauthorized", text, re.I) else 1)

        def signed_out():
            stop(3, f"{name} is signed out: use the web page, references/web.md")

        if args.maker == "gpt":
            if not run([command, "login", "status"], log, seconds=60):
                signed_out()
            # A small model at low effort only passes the request on; the picture comes from the image tool either way.
            # --ephemeral keeps the image data out of the session logs. Read-only: we take the file ourselves.
            ask = [command, "exec", "--ephemeral", "--ignore-user-config", "--skip-git-repo-check", "--sandbox", "read-only",
                   "-m", os.environ.get("IMAGE_MODEL", "gpt-6-luna"), "--effort", "low", "-C", str(work)]
            for ref in refs:
                ask += ["-i", str(ref)]
            words = ("Call your image generation tool exactly once with the request below, word for word, then stop."
                     + (" The\nattached images are its reference images." if refs else "")
                     + f" Do not draw with code, run commands or open files.\n\n{prompt}\n")
            env = {key: value for key, value in os.environ.items() if key != "OPENAI_API_KEY"}
            if not run([*ask, "--", "-"], log, send=words, env=env):
                fail()
            # The folder comes from codex's own header, never from what the model says, so parallel runs cannot mix.
            session = re.search(r"^session id: (\S+)", read_log(), re.M)
            home = pathlib.Path(os.environ.get("CODEX_HOME") or pathlib.Path.home() / ".codex")
            made = [home / "generated_images" / session[1]] if session else []
        else:
            if not run([command, "models"], log, seconds=60) or not re.search(r"^gemini", read_log(), re.M):
                signed_out()
            listed = "".join(f"\n{n}. {ref}" for n, ref in enumerate(refs, 1))
            words = ("Generate exactly one image: call your image generator once with the request between the tags, word for word."
                     " Use no commands, web, or file edits." + (f" Its reference images, in order:{listed}" if refs else "")
                     + f"\n<request>\n{prompt}\n</request>\nReply with only the absolute path of the saved image.")
            ask = json.dumps({"event": "user", "message": {"role": "user", "content": words}}) + "\n"
            if not run([command, "--input-format", "stream-json", "--output-format", "stream-json", "--mode", "accept-edits"], log, cwd=work, send=ask):
                fail()
            # agy hands the work to a helper with its own folder, so collect every folder this run's log names.
            brain = pathlib.Path.home() / ".gemini" / "antigravity-cli" / "brain"
            made = [brain / one for one in sorted(set(re.findall(r"[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}", read_log())))]

        # Newest picture this run made (newer than its own request, so an attached reference is never taken).
        since = started.stat().st_mtime
        pictures = [file for one in made if one.is_dir() for file in one.rglob("*")
                    if file.suffix.lower() in (".png", ".jpg", ".jpeg", ".webp") and file.stat().st_mtime > since]
        if not pictures:
            fail()
        got = max(pictures, key=lambda file: file.stat().st_mtime)
        want = FORMATS.get(args.out.suffix.lower(), "PNG")
        args.out.parent.mkdir(parents=True, exist_ok=True)
        with Image.open(got) as picture:
            picture.load()
            clear = "A" in picture.getbands() or "transparency" in picture.info
            opaque = not clear or picture.convert("RGBA").getchannel("A").getextrema()[0] == 255
            if picture.format == want:
                shutil.copyfile(got, args.out)
            else:  # Nano Banana saves JPEG whatever the name says: convert to what was asked for
                if want == "JPEG":  # it has no transparency: put white behind
                    picture = Image.alpha_composite(Image.new("RGBA", picture.size, "white"), picture.convert("RGBA")).convert("RGB")
                picture.save(args.out, want)
            opaque = opaque or want == "JPEG"
            print(f"{args.out.name} {picture.width}x{picture.height} {want}, fully opaque: {opaque}")
            full = args.out.resolve()
            shown = full.as_posix()
            print(f"for the chat: ![{full.stem}]({f'<{shown}>' if ' ' in shown else shown}) and [{full.name}]({full.as_uri()})")


main()
