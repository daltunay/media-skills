# media-skills

Ask your AI agent for pictures, videos, voices and music. It makes them with the ChatGPT and Google accounts you already
have, in its own browser. No coding needed.

## Install

You need a **desktop app with a built-in browser** (Claude Code, Codex, OpenCode or Antigravity), on Mac or Windows.
Paste this into it:

```text
Install the media skills from https://github.com/daltunay/media-skills for me.
Read the README there and follow the section "For the agent".
```

Then open a new chat and ask for what you want. The first time, it asks you to sign in to the site it uses.

## Which tool for what

Just say what you want: the agent picks the tool. To choose yourself, name it: "use Nano Banana", "make it with Vids".

| You want | For example | Tool | Uses up |
| --- | --- | --- | --- |
| **A new picture,** icon or logo idea, words in a picture, a transparent background | "An app icon of a red kite, transparent background" | **GPT Image** (ChatGPT) | ChatGPT limit |
| **To change a picture** and keep the rest, or try another style | "Make the kite blue, keep everything else" | **Nano Banana** (Gemini) | Google limit |
| **A video clip** from words, or from your picture | "A 5 second clip of waves at sunset" | **Google Flow** | 1 to 3 credits a second |
| **A short film,** several shots that belong together | "A one minute film about a fox who finds a kite" | All of these, directed by the `film` skill | The sum |
| **A longer clip,** or one when Flow credits are gone | "Make this clip 5 seconds longer" | **Google Vids** | 500 seconds a month |
| **A person talking** to the camera | "A presenter who says: welcome to my shop" | **Google Vids** | 25 a month |
| **A text read out loud** | "Read this in a calm voice" | **Google Vids** | Included |
| **A song,** background music or a jingle | "A calm 30 second lo-fi track, no vocals" | **Google Flow Music** | About 5 credits a song |

You can combine them: a picture of a character, then clips that start from it, then a voice and music.

Limits are for the Google AI Pro plan in December 2026: 1,000 Flow credits a month plus 50 extra each day, and 10,000 Flow
Music credits a month. Flow and Vids count apart, so a long film can use both. Other plans differ. The agent asks before a big job.

**From a picture to a film:** the best clips start from a finished picture. Make the picture, change it until you like it, then
say "make this move: she looks up and smiles".

**You always get** the result in the chat, a link to the file on your computer, and a link to its page on the site if it
has one.

## Make a short film

Say what it is about, who it is for and what they should feel. You need no script:

> Make a 40 second film for my daughter about a fox who finds a red kite and is afraid to let it fly. Drawn, warm, no speech.

The agent then works in this order, and you decide at four points:

1. **The story,** as a short list of scenes. Add what must be in it: small true details make the film.
2. **The faces and the look.** Say now what is not right: here it is one picture, later it is every shot.
3. **All shots as pictures, side by side.** Look for clothes, things in hands, and what does not belong.
4. **The film.** Your ears matter: the agent cannot hear. Say the minute and what bothers you: "at 0:26 the bag is on the wrong side".

Start with 30 to 60 seconds. For size: a film of 3 minutes with 54 shots used about 250 of the 500 monthly Vids seconds, 2 songs
and some 70 pictures, which can be most of a week's ChatGPT limit.

## Good to know

- **It clicks through these websites as you.** Their terms may not allow that, and your account could be limited or
  suspended. That is your call and your risk.
- **Mostly tested on a Mac, in OpenCode.** On Windows, installing is tested; making things in the browser is not yet.

## For the agent

The user may not be a developer: run every step yourself, use plain words, and never ask them to type a command.

1. **Install.** `dir` is `.claude/skills` for Claude Code, `.agents/skills` for Codex, OpenCode and Antigravity. To
   update, run it again.

   Mac or Linux:

   ```sh
   dir="$HOME/.claude/skills"
   new="$HOME/.media-skills"
   mkdir -p "$new" "$dir"
   curl -fsSL https://github.com/daltunay/media-skills/archive/refs/heads/main.tar.gz | tar -xz --strip-components=1 -C "$new"
   for s in images video film music; do
     if [ -e "$dir/$s" ] && ! grep -q media-skills "$dir/$s/SKILL.md"; then echo "$s: name taken, left alone"
     else rm -rf "$dir/$s" && cp -R "$new/skills/$s" "$dir/$s" && echo "$s: ready"; fi
   done
   ```

   Windows, in PowerShell:

   ```powershell
   $dir = "$HOME\.claude\skills"
   $new = "$HOME\.media-skills"
   mkdir -Force $new, $dir | Out-Null
   curl.exe -fsSL https://github.com/daltunay/media-skills/archive/refs/heads/main.tar.gz -o "$new\new.tar.gz"
   & "$env:SystemRoot\System32\tar.exe" -xzf "$new\new.tar.gz" --strip-components=1 -C $new
   foreach ($s in "images", "video", "film", "music") {
     $to = "$dir\$s"
     if ((Test-Path $to) -and -not (Select-String -Quiet "media-skills" "$to\SKILL.md")) { "${s}: name taken, left alone" }
     else { if (Test-Path $to) { Remove-Item -Recurse -Force $to }; Copy-Item -Recurse "$new\skills\$s" $to; "${s}: ready" }
   }
   ```

   If a name is taken, that is another skill: ask the user before replacing it.

2. **Install `ffmpeg`** if `ffmpeg -version` does not work. It is free, and checks, cuts and joins clips and music. Say in
   one line that you are adding it. If it fails, go on: the rest works.

   - Windows: `winget install -e --id Gyan.FFmpeg --accept-source-agreements --accept-package-agreements`
   - Mac with Homebrew, or Linux: `brew install ffmpeg`, or the system's own package manager
   - Mac without Homebrew:

     ```sh
     bin="$HOME/.media-skills/bin"
     mkdir -p "$bin"
     [ "$(uname -m)" = arm64 ] && cpu=arm64 || cpu=amd64
     for p in ffmpeg ffprobe; do
       curl -fsSL "https://ffmpeg.martin-riedl.de/redirect/latest/macos/$cpu/release/$p.zip" -o "$bin/$p.zip" && unzip -oq "$bin/$p.zip" -d "$bin" && rm "$bin/$p.zip"
     done
     ```

   Install nothing else here: not `codex`, `agy`, `git` or `uv`.

3. **Explain what they can do now,** short and in plain words:
   - each of the five tools and what it is for, from the table above
   - you pick the tool, and they can always ask for a specific one
   - what they always get, and the risk in "Good to know"
   - on Windows, if you added `ffmpeg`: restart this app once
   - two or three things to try in a new chat, where the skills appear; the first time, they sign in to the site
4. **Last, one optional offer:** if `codex` or `agy` is not there and signed in, say that pictures can also be made without
   opening a browser, with a small extra program, and that you can set it up. Everything works without it.
   Only after a yes: `$HOME/.media-skills/shared/programs.md`.

---

[MIT licence](LICENSE). Not connected to OpenAI or Google. Learned from [vids-mcp](https://github.com/GTAI-1/vids-mcp) and
[flow-music-mcp](https://github.com/ByteLandTechnology/flow-music-mcp).
