---
name: images
description: Make or edit a real picture (icon, illustration, mock-up, photo) with GPT Image or Nano Banana, on the user's plans. Not for charts or code drawings.
---

# Images

Two ways to make the same picture. **Look which one is ready; do not ask the user to choose:**

1. **By program,** only when it is already there and signed in: `uv --version` works, and `codex login status` says
   logged in (for `gpt`) or `agy models` lists models (for `nano`). Then use the script below.
2. **In the browser,** in every other case: the ChatGPT or Gemini page, `references/web.md`. This is a normal way, not an
   error. Do not install a program, start its sign-in, or report it as missing.

After a picture made in the browser, you may offer the program once, as the last line: `$HOME/.media-skills/shared/programs.md`.

```
uv run -q "$HOME/.media-skills/skills/images/scripts/image.py" [--with gpt|nano] OUT.png "what to draw" [reference.png ...]
```

| Use | For |
| --- | --- |
| `gpt`, the default: GPT Image, through `codex` or the ChatGPT page | New pictures, words in the picture, interface mock-ups, icons, transparent backgrounds |
| `nano`: Nano Banana, through `agy` or the Gemini page | Changing one thing in a picture and keeping the rest, a second take in another style |
| Nano Banana inside Flow: 0 credits, 2K, knows a film's characters | Many pictures for one film: the `video` skill |
| SVG written by hand | Logos and simple icons; generate only to explore ideas |
| The `video` skill | Anything that moves |
| The `music` skill | Songs and music |

What the user names wins. No API key, no bill: it uses the ChatGPT and Google plans, 30 to 120 seconds each.
Several at once is fine: start each in the background with its own OUT. Ask before more than about twenty.

Long words, or words with quotes in them: save them to a file and give `--prompt-file FILE` in their place.

**Say what is left** (by program; the ChatGPT and Gemini pages do not show it, so say only how many you made): `uv run -q "$HOME/.media-skills/shared/left.py" gpt` (or `nano`) prints the percent left on the plan
and when it resets. Run it before a batch of five or more, and at the end always: "3 pictures; ChatGPT plan 80% left this week".

**When it fails**, by exit code:

- `3`, the command is missing or signed out: go on in the browser, `references/web.md`, with the same maker.
- `4`, usage limit or no capacity: try the other maker if it suits, and say which one drew it. The web page shares
  the plan, so it is no way round a limit.
- `1`: read the message. A refusal needs another prompt, not another try.

**Every result:**

- **Show it in the chat, with a link to the file and a link to its page when it has one:** `$HOME/.media-skills/shared/show.md`.
  The script prints the first two ready to paste.
- Look at it before showing or using it. The size is not exact: crop or resize after.
- Transparency: ask for it, then check that the script says `fully opaque: False`, and look at the edges. If it
  fails, ask for one flat background colour and remove that.
- To edit, pass the picture as the only reference: "Change one thing in this picture: … Keep everything else exactly as it is:
  framing, pose, face, light, line and colours." One change at a time. `gpt` does this well too, in a drawn film even better.
- Several pictures that must match: say what each reference is for, in order ("1 the fox, 2 the meadow"), and repeat the same
  paragraph about line, colours and light word for word. More: `$HOME/.media-skills/skills/film/references/prompts.md`.

OpenCode's own `generate_image` lists only paid services: do not use it.
