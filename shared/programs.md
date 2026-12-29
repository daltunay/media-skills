# Optional programs

Nothing here is needed: everything works through the browser. Use a program only when it is already there and signed in.
Never install one, or start a sign-in, unless the user said yes to your offer.

**The offer:** one plain sentence at the very end of a reply, once per chat, when a picture had to be made in the browser:
"Pictures can also be made without opening a browser, with a small free program from OpenAI. Want me to set it up?"
For Nano Banana the program is Google's. If the user says no or nothing, drop it.

**When the user says yes,** you run the commands; they only sign in, in the window that opens. Pictures by program need
`uv` and one of `codex` and `agy`. Offer `ffmpeg` only when a job needs it, such as joining clips.

| Program | For | Mac | Windows, in PowerShell |
| --- | --- | --- | --- |
| `uv` | Runs the picture script | `curl -LsSf https://astral.sh/uv/install.sh \| sh` | first line below |
| `codex` | GPT Image, ChatGPT plan. Sign in: `codex login` | `curl -fsSL https://chatgpt.com/codex/install.sh \| sh` | second line below |
| `agy` | Nano Banana, Google plan. Sign in: `agy login` | `curl -fsSL https://antigravity.google/cli/install.sh \| bash` | third line below |
| `ffmpeg` | Joining and cutting clips and music | `brew install ffmpeg` | `winget install Gyan.FFmpeg` |

```powershell
powershell -ExecutionPolicy ByPass -c "irm https://astral.sh/uv/install.ps1 | iex"
powershell -ExecutionPolicy ByPass -c "`$env:CODEX_NON_INTERACTIVE='1'; irm https://chatgpt.com/codex/install.ps1 | iex"
powershell -ExecutionPolicy ByPass -c "irm https://antigravity.google/cli/install.ps1 | iex"
```

A new program is found only after the user's app is restarted: say so.
