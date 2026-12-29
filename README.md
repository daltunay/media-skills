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

## When to use what

You don't have to choose: say what you want and the agent picks. If you name a tool ("use Nano Banana"), it uses that.

| You want | It uses | What it takes from your plan |
| --- | --- | --- |
| A new picture, an icon, words in a picture, a transparent background | GPT Image | ChatGPT plan limit |
| To change one thing in a picture and keep the rest, or a second take in another style | Nano Banana | Google plan limit |
| A clip from words, from a first or last picture, or with your own character or product in it | Google Flow | Credits: 1 a second for a draft (360p), 3 at 720p, double past 10 seconds |
| To make a finished clip longer without a cut, or a clip when Flow credits are gone | Google Vids | 500 seconds a month |
| A person talking to the camera | Google Vids | 25 a month |
| A text read out loud | Google Vids | Included |
| A song, background music or a jingle; a new version of one; drums, bass and vocals as separate files | Google Flow Music | About 5 credits a song, of 10,000 a month |

The Google numbers are for Google AI Pro in December 2026, and other plans differ. Flow gives 1,000 credits a month and
50 a day. The pages show what you have.

The skills also work together. For a short film, ask for a picture of the character first, then clips that start from
it, then a voice-over and music. The agent can join them with `ffmpeg`.

**Better results:**

- **Pictures:** to edit one, say what changes and what must stay.
- **Clips:** one action and one camera move per clip. Describe the person or product again each time, as nothing is
  remembered between clips. Start with a cheap draft of 3 to 5 seconds.
- **Music:** give style, instruments, mood, tempo, and a voice or "no vocals". The length is only a hint, so expect to cut.

## How it works

A skill is a folder with a guide, `SKILL.md`, and small scripts. Your agent sees each skill's short description, and
opens the guide when your request fits. There is nothing to start.

1. **It picks the tool** from the table above and writes the full prompt.
2. **It makes the file.** For pictures, a script asks the `codex` or `agy` program, in 30 to 120 seconds. For clips,
   voices and music, the agent opens the Google page in its browser, fills it in and saves the result. You only sign in.
3. **It checks the file:** it looks at pictures and frames of a clip, and checks length and sound. It can't hear music, so
   listen yourself.
4. **It shows you the result in the chat,** with a link to the file on your computer and a link to its page on Flow, Flow
   Music, Vids, ChatGPT or Gemini. Pictures made through `codex` or `agy`, the usual way, have no online page: ask for
   "on the ChatGPT page" or "on the Gemini page" if you want one.
5. **It tells you the cost:** what it spent where that is shown, and what is left.

It asks first above about 20 pictures, 100 Flow credits, 60 seconds of Vids clips or 20 songs. At a limit it stops and
tells you, or offers the other tool.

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

   Show the picture in the chat, with a link to the file, as `$HOME/.media-skills/shared/show.md` says.

6. **Explain to the user what they can do now.** Do not skip this or shorten it to "installed". In plain words:

   - **Each tool, what it is for, and if it is ready:** one line each for GPT Image, Nano Banana, Google Flow, Google Vids
     and Google Flow Music, from "When to use what". Ready, or what is still missing: a program, a sign-in, or an app
     with a browser. Say "not checked" for a Google page you have not opened.
   - **They don't have to choose, but they can:** you pick the tool that fits, and they can always name one, like "use
     Nano Banana" or "make it with Vids".
   - **What they get each time:** the picture, clip or sound in the chat, a link to the file on their computer, a link to
     its page on the site where there is one, and what is left on the plan.
   - **Two or three things to try,** that work with what is ready, in a new chat: that is where the skills appear.
   - **The risk** in the first point of "Good to know".

**Update:** steps 2 and 3 again. **Remove:** step 3 with `--remove` at the end, then delete the `.media-skills` folder.

## Thanks

How two of the sites work was learned from [vids-mcp](https://github.com/GTAI-1/vids-mcp) and
[flow-music-mcp](https://github.com/ByteLandTechnology/flow-music-mcp); the code here is our own.
[MIT licence](LICENSE). Not connected to OpenAI or Google.
