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
- **Tested on one Mac, in OpenCode, on Google AI Pro.** The page steps have not been tried in the other apps. Linux may
  need small fixes; Windows is not supported.
- **Websites change.** When a button moves, the agent is told to read the page and carry on by hand.

## For the agent

Follow these steps in order. Ask before you install any program or replace anything.

1. **Get the files.** The place matters: the guides use this path.

   ```sh
   git clone https://github.com/daltunay/media-skills.git ~/.media-skills
   ```

   If `~/.media-skills` is already there, run `git -C ~/.media-skills pull --ff-only` instead.

2. **Link the three skills** into the folder the user's app reads. Claude Code: `~/.claude/skills`. Codex, OpenCode and
   Antigravity: `~/.agents/skills`. Run it for both only if the user has Claude Code and also Codex or Antigravity;
   OpenCode reads both folders, so one is enough.

   ```sh
   dir=~/.claude/skills   # or ~/.agents/skills
   mkdir -p "$dir"
   for s in images video music; do
     if [ -e "$dir/$s" ] || [ -L "$dir/$s" ]; then echo "$s: already there, left alone"
     else ln -s ~/.media-skills/skills/$s "$dir/$s" && echo "$s: linked"; fi
   done
   ```

   If a name is taken by another skill, tell the user and let them choose.

3. **Check the programs** and list the missing ones with what they are for. Install only what the user agrees to.

   ```sh
   for c in codex agy ffmpeg magick jq timeout codexbar; do command -v $c >/dev/null && echo "ok      $c" || echo "missing $c"; done
   ```

   | Program | For | On a Mac |
   | --- | --- | --- |
   | `codex`, signed in with ChatGPT | GPT Image | <https://developers.openai.com/codex> |
   | `agy`, signed in with Google | Nano Banana | <https://antigravity.google> |
   | `magick`, `jq`, `timeout` | Pictures | `brew install imagemagick jq coreutils` |
   | `ffmpeg` | Checking and cutting clips and music | `brew install ffmpeg` |
   | `codexbar` | Optional: how much of the ChatGPT and Google plans is left | <https://codexbar.app> |

   One of `codex` and `agy` is enough to start. Signing in is the user's step: never ask for a password.

4. **Try it, with the user's yes** (it uses one picture of their plan; with only `agy`, add `--with nano` first):

   ```sh
   ~/.media-skills/skills/images/scripts/image.sh ~/Desktop/kite.png "flat icon of a red kite on white"
   ```

5. **Tell the user** what was linked, what is missing and what that rules out, that the skills appear in a new chat,
   and the first point of "Good to know".

**Update:** `git -C ~/.media-skills pull --ff-only`. **Remove:** delete the three links, then `~/.media-skills`.

## Thanks

How two of the sites work was learned from [vids-mcp](https://github.com/GTAI-1/vids-mcp) and
[flow-music-mcp](https://github.com/ByteLandTechnology/flow-music-mcp); the code here is our own.
[MIT licence](LICENSE). Not connected to OpenAI or Google.
