#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.10"
# ///
"""What is left on the plans that make pictures: one line each. Flow, Vids and Flow Music show theirs on their page only.

usage: uv run -q left.py [gpt] [nano]      (both when none is given)
It asks the codex and agy commands themselves. Same file on Mac, Linux and Windows.
"""
import datetime, json, shutil, subprocess, sys, threading

def line(name, window, used, reset):
    when = "" if not reset else f", resets {reset.astimezone():%a %d %b %H:%M}"
    print(f"{name}, {window}: {100 - used:.0f}% left{when}")


def gpt():
    child = subprocess.Popen([shutil.which("codex") or "codex", "app-server"], stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL, text=True, encoding="utf-8")
    late = threading.Timer(30, child.kill)
    late.start()

    def send(**message):
        child.stdin.write(json.dumps(message) + "\n")
        child.stdin.flush()

    try:
        send(id=1, method="initialize", params={"clientInfo": {"name": "media-skills", "version": "1"}})
        for text in child.stdout:
            message = json.loads(text)
            if message.get("id") == 1:
                send(method="initialized")
                send(id=2, method="account/rateLimits/read")
            if message.get("id") == 2:
                limits = message["result"]["rateLimits"]
                for one in filter(None, (limits["primary"], limits["secondary"])):
                    window = "week" if one["windowDurationMins"] == 10080 else f"{one['windowDurationMins'] / 60:.0f} hours"
                    line("ChatGPT plan", window, one["usedPercent"], one["resetsAt"] and datetime.datetime.fromtimestamp(one["resetsAt"], datetime.timezone.utc))
                return
        raise RuntimeError("codex gave no answer")
    finally:
        late.cancel()
        child.stdin.close()  # it ends by itself then, also behind the codex.cmd that Windows starts
        try:
            child.wait(5)
        except subprocess.TimeoutExpired:
            child.kill()


def nano():
    out = subprocess.run([shutil.which("agy") or "agy", "usage", "--json"], stdin=subprocess.DEVNULL, capture_output=True, text=True, encoding="utf-8", timeout=60).stdout
    group = next(one for one in json.loads(out)["command"]["data"]["groups"] if one["name"].startswith("Gemini"))
    for one in group["buckets"]:
        reset = one.get("reset_time")
        line("Google plan, Gemini", "5 hours" if one["window"] == "5h" else "week", 100 - 100 * one["remaining_fraction"], reset and datetime.datetime.fromisoformat(reset.replace("Z", "+00:00")))


PLANS = {"gpt": ("ChatGPT plan", gpt), "nano": ("Google plan, Gemini", nano)}
for plan in sys.argv[1:] or PLANS:
    if plan not in PLANS:
        sys.exit("gpt or nano")
    try:
        PLANS[plan][1]()
    except Exception as problem:  # any reason: the caller must see that the number is missing
        print(f"{PLANS[plan][0]}: could not be read ({type(problem).__name__})")
