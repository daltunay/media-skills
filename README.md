# media-skills

Teach your coding agent to make pictures, video clips, voice-overs and music, with the ChatGPT and Google plans you
already pay for. No API keys.

## Install

Paste this to your agent (Claude Code, Codex, OpenCode, Antigravity):

```text
Install the media skills from https://github.com/daltunay/media-skills for me.
Read the README there and follow the section "For the agent".
```

Then start a new chat and ask for what you want:

- "Make an app icon of a red kite, transparent background"
- "Make a 5 second clip of waves at sunset"
- "Read this text out loud in a calm voice"
- "Make a calm 30 second lo-fi track"

## What you get

| Skill | Makes | With | You need |
| --- | --- | --- | --- |
| `images` | Pictures, icons, edits | GPT Image, Nano Banana | ChatGPT plan, or Google AI plan |
| `video` | Clips, talking avatars, voice-overs | Google Flow, Google Vids | Google AI plan |
| `music` | Songs, instrumentals, separate tracks | Google Flow Music | Google AI plan |

The agent asks before a big job, and ends each one with what it spent and what is left, where the service shows it.

## Good to know

- **It clicks for you.** Flow, Vids and Flow Music are used through their web pages, in a visible browser, signed in
  as you. Google's terms may not allow automated use, and an account could be limited or suspended. That is your call
  and your risk.
- **Video and music need an agent with its own browser,** like the desktop apps. `images` also works in a terminal.
- **Mac, Windows and Linux.** Installing and the picture tool are tested on all three, on Windows and Linux without a
  signed-in plan. Clips and music have only been made on a Mac, in OpenCode, on Google AI Pro.
- **Websites change.** When a button moves, the agent is told to read the page and carry on by hand.

## For the agent

Follow these steps in order. Ask before you install any program or replace anything. The commands are the same in bash,
zsh and PowerShell; do not use the old Windows Command Prompt.

1. **Have `git` and `uv`.** `uv` runs the small Python tools here and brings its own Python. If one is missing, install it
   once the user agrees, then open a new terminal so it is found:

   | | Mac | Windows |
   | --- | --- | --- |
   | `git` | `xcode-select --install` | `winget install Git.Git` |
   | `uv` | `brew install uv` | `winget install astral-sh.uv` |

2. **Get the files.** The place matters: the guides use this path.

   ```sh
   git clone https://github.com/daltunay/media-skills.git "$HOME/.media-skills"
   ```

   If the folder is already there, run `git -C "$HOME/.media-skills" pull --ff-only` instead.

3. **Put the skills where the user's app looks:** `claude` for Claude Code, `agents` for Codex, OpenCode and Antigravity.
   Give both only if the user has Claude Code and also Codex or Antigravity; OpenCode reads both places.

   ```sh
   uv run "$HOME/.media-skills/install.py" claude
   ```

   It never replaces a skill that is not from here: if it says a name is taken, let the user choose. At the end it
   lists the other programs.

4. **Install the missing programs the user wants.** One of `codex` and `agy` is enough to start.

   | Program | For | Mac | Windows |
   | --- | --- | --- | --- |
   | `codex` | GPT Image | `brew install --cask codex` | first line below |
   | `agy` | Nano Banana | <https://antigravity.google/docs/cli/install> | second line below |
   | `ffmpeg` | Checking and cutting clips and music | `brew install ffmpeg` | `winget install Gyan.FFmpeg` |

   ```powershell
   powershell -ExecutionPolicy ByPass -c "`$env:CODEX_NON_INTERACTIVE='1'; irm https://chatgpt.com/codex/install.ps1 | iex"
   powershell -ExecutionPolicy ByPass -c "irm https://antigravity.google/cli/install.ps1 | iex"
   ```

   Open a new terminal afterwards, so they are found; if they are not, restart the agent's app too.
   Signing in is the user's step: they run `codex login`, or `agy`, once. Never ask for a password.

5. **Try it, with the user's yes** (it uses one picture of their plan; with only `agy`, add `--with nano` after `image.py"`):

   ```sh
   uv run -q "$HOME/.media-skills/skills/images/scripts/image.py" "$HOME/kite.png" "flat icon of a red kite on white"
   ```

6. **Tell the user** what was installed, what is missing and what that rules out, that the skills appear in a new chat,
   and the first point of "Good to know".

**Update:** steps 2 and 3 again. **Remove:** step 3 with `--remove` at the end, then delete the `.media-skills` folder.

## Thanks

How two of the sites work was learned from [vids-mcp](https://github.com/GTAI-1/vids-mcp) and
[flow-music-mcp](https://github.com/ByteLandTechnology/flow-music-mcp); the code here is our own.
[MIT licence](LICENSE). Not connected to OpenAI or Google.
