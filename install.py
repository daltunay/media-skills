#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.10"
# ///
"""Puts the skills where the agent apps look for them, then lists the programs they need. Installs nothing else.

usage: uv run install.py claude|agents [claude|agents] [--remove]
claude = ~/.claude/skills (Claude Code). agents = ~/.agents/skills (Codex, OpenCode, Antigravity).
Mac and Linux get links. Windows gets copies, as Codex has overlooked linked folders there: run it again after an update.
A skill of the same name that is not ours is left alone.
"""
import os, pathlib, shutil, sys

HERE, HOME = pathlib.Path(__file__).resolve().parent, pathlib.Path.home()
FOLDERS = {"claude": HOME / ".claude" / "skills", "agents": HOME / ".agents" / "skills"}
MARK = ".from-media-skills"
PROGRAMS = {
    "codex": "GPT Image, signed in with ChatGPT",
    "agy": "Nano Banana, signed in with Google",
    "ffmpeg": "checking and cutting clips and music",
}
wanted = [word for word in sys.argv[1:] if word != "--remove"]
if not wanted or any(word not in FOLDERS for word in wanted):
    sys.exit(__doc__)

trouble = False
for word in wanted:
    folder = FOLDERS[word]
    for skill in sorted((HERE / "skills").iterdir()):
        place = folder / skill.name
        linked = place.is_symlink() and place.resolve() == skill
        copied = not place.is_symlink() and (place / MARK).is_file()
        if os.path.lexists(place) and not (linked or copied):
            print(f"{place}: another skill has this name, left alone")
            trouble = True
            continue
        if linked:
            place.unlink()
        elif copied:
            shutil.rmtree(place)
        if "--remove" in sys.argv:
            print(f"{place}: removed" if linked or copied else f"{place}: was not there")
            continue
        folder.mkdir(parents=True, exist_ok=True)
        if os.name == "nt":
            shutil.copytree(skill, place)
            (place / MARK).write_text("A copy made by install.py; an update replaces it.\n")
        else:
            place.symlink_to(skill, target_is_directory=True)
        print(f"{place}: ready")

if "--remove" not in sys.argv:
    print()
    for program, use in PROGRAMS.items():
        print(f"{'ok     ' if shutil.which(program) else 'missing'} {program}: {use}")
sys.exit(1 if trouble else 0)
