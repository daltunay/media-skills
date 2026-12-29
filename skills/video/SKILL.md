---
name: video
description: Make AI video clips, talking avatars and voice-overs on the user's Google plan, through Google Flow and Google Vids in the browser.
---

# Video

| Need | Use | Cost |
| --- | --- | --- |
| A clip from words, with a last picture, with several reference pictures, or a cheap 360p try | **Flow** | Credits: 1,000 a month, plus 50 extra each day. Omni: 1 a second at 360p, 3 at 720p, double past 10 s |
| A person talking to camera | **Vids**, avatar | 25 a month |
| A voice reading a text | **Vids**, voice | in the plan |
| Music | the `music` skill; **Vids**, music, only when that is down | in the plan |
| A clip from its exact first picture (every shot of a film), or a finished clip made longer without a cut | **Vids**, clip, 720p, 3 to 15 s, about 40 s each with setup and saving | 500 seconds a month |
| A still picture, also as a first frame | the `images` skill | |
| Many pictures with this project's characters | **Flow**, Nano Banana 3, 2K | 0 credits |

What the user names wins, also when the table says otherwise. Several shots that belong together: first read
`$HOME/.media-skills/skills/film/SKILL.md`.

(Limits are Google's published ones for AI Pro; the page shows what is left.)

**A film of many clips:** Vids first, then Flow for what is left over: given the same first picture they look equally good. Flow
runs several at once, Vids one by one. The 50 a day are no ceiling, the 1,000 can all go in one day. Flow and Vids count apart, so add
them up: 500 Vids seconds plus about 330 Flow seconds at 720p a month. Nothing carries over: Vids starts again on the
1st, Flow on the date `flow.credits()` gives. Read both, then spend first what resets first.

First read `$HOME/.media-skills/shared/browser.md`: the rules, and the `drive` helper used here.

- **Go ahead without asking up to about 100 credits or 60 Vids seconds;** above that ask.
- **From words:** draft in Flow at 360p, 3 to 5 s, then the final version. **From a finished picture:** straight in Vids.

## Prompt

**The surest way to a good clip is a good first picture:** make it with the `images` skill, correct it until it is right, then
animate it. The prompt then only says what moves. Patterns: `$HOME/.media-skills/skills/film/references/prompts.md`.

From words alone say: subject and one action, shot and one camera move, place, style, light, sound. English. End with "one continuous
shot, no cuts", or write out each shot: "Three shots with clean cuts. Shot 1, …".

- One clear action with an end. Fit it to the seconds; people speak about 2.5 words a second.
- Repeat the full description of a person or product in every clip: nothing is remembered between clips. A character
  (below) helps, it does not replace that.
- Spoken words go in quotes with who says them. Otherwise write "no speech".
- Do not name what must not appear: naming it brings it in. Models break on small flying parts, objects changing
  hands, vehicles turning and readable text: add text in the edit.
- A longer scene: Vids "extend", or in Flow the last frame of clip 1 (`ffmpeg -sseof -0.1 -i a.mp4 -frames:v 1 last.png`)
  as the start of clip 2, joined with ffmpeg.

## Make it

### Flow

Open `https://flow.google.com/?hl=en`, click "New project", wait for `/project/` in the address, then the lines below.
Keep `?hl=en` in the address when you open a project again: `flow.js` needs the page in English.

```js
await p.load(PAGE, `${HOME}/.media-skills/skills/video/scripts/flow.js`)
await p.run(`return await flow.credits()`) // what is left: before, and again at the end
await p.run(`return await flow.set({ mode: "Video", from: "Ingredients", model: "Omni 1.2 Flash", aspect: "16:9", resolution: "360p", seconds: 4, count: 1 })`) // gives .credits
await p.run(`return await flow.prompt("…")`)
await p.run(`return await flow.start(4)`) // refuses above this many credits
await p.run(`return flow.state()`)        // tiles: "23%", ready or failed; a clip takes 1 to 3 minutes and gets a new title
await p.run(`return await flow.link("title of the ready tile")`) // then: curl -fsS -o clip.mp4 "<link>" (curl.exe on Windows)
await p.run(`return await flow.page("title of the ready tile")`) // the clip's own page, a link for the user
```

- **With pictures:** `B.files.drop` them on the page's `[main]`, wait until each is a `ready` tile, then before `prompt`:
  `flow.pictures({ start: "a.png", end: "b.png" })` for the first and last frame (one is enough), or
  `flow.pictures({ refs: ["fox.png", "kite.png"] })` to put those things in a new scene ("the fox from the first picture").
- **A character** is a person kept in the project, used by name: `refs: ["Fox", "kite.png"]`. Make it once: drop the sheet
  into the project, then by hand "Characters" on the left, "Add from project", the sheet, "Edit name", "Done editing".
- **Pictures:** `flow.set({ mode: "Image", aspect: "16:9", count: 1 })`, `pictures({ refs })`, `prompt`, `start(0)`. That only checks
  the price: then click it yourself, `p.click("Start generation")`. `link` works for them too (a JPEG).
- Clips are 16:9 or 9:16 only. Another shape: pad the picture first, crop the clip after.
- The next job can start while the first still runs: change settings and prompt, `start` again.

### Vids

Open `https://docs.google.com/videos/create`. The page is in the account's language: tried in French; the English names are in the script but not tried.

```js
await p.load(PAGE, `${HOME}/.media-skills/skills/video/scripts/vids.js`)
await p.run(`return await vids.open("music")`)      // clip | avatar | voice | music
await p.run(`return await vids.prompt("…")`)
await p.run(`return await vids.song({ short: true, instrumental: true })`)                       // music only
await p.run(`return await vids.set({ tab: "create", aspect: "16:9", seconds: 4, count: 1 })`) // clip only; gives .uses and .left
await p.run(`return await vids.start()`)
await p.run(`return vids.state()`)                 // .progress, then a new entry in .media
await p.save(await p.run(`return await vids.save(0, "voice.wav")`)) // number from .media
```

- **Avatar and voice:** first `p.click("Scripts", "form")` and `B.press({ tabID, key: "Meta+A" })` (`Control+A` on Windows), then `vids.prompt`. The
  voice starts as one in the account's language: `vids.voice("Bristol")` picks another by its name or by its language and region as the
  page writes them ("Anglais").
- **Avatar:** `start` once makes the preview, a second time makes the video (1 to 2 minutes).
- `.media` is only what this page load made: save before reloading.
- A scene holds one voice-over: a second one asks to replace it ("Remplacer"). Save the first before that.
- **From a picture:** `vids.set({ tab: "animate" })`, `vids.field()`, `p.upload("agent upload", path)`, a few seconds'
  wait, then `prompt` and `start`.
  For several clips in a row do these lines again for each: `set` with a tab takes the old picture out. Wait until `.media` has
  one more. Nothing new and no progress: read the panel. A refusal ("semble enfreindre nos conditions") costs nothing. Harmless
  scenes get it too, above all close-ups of a child: say it more plainly once, then take another shot.
- **Many in a row:** a tested loop is in `$HOME/.media-skills/skills/video/references/many-shots.md`.
- **Longer:** `vids.extend()` takes the newest clip made in this visit; `prompt` what happens next, `set({ seconds: 3 })`
  without a tab, `start`. The new file holds both parts; only the added seconds count.

## Before showing it

**Show it in the chat, with a link to the file and a link to its page:** `$HOME/.media-skills/shared/show.md`.
End with the spending line: "Flow: 12 credits spent, 639 left, resets 23 Jan"; Vids in seconds.

`ffprobe` the length and size, look at frames across the whole clip, listen to or transcribe any speech.
