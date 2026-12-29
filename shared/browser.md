# Making pictures, clips and music on a web page

Shared by the `images`, `music` and `video` skills. You do every step in a visible browser; the user has nothing to
click, paste or save. Checked live 2026-12-29 in OpenCode; the other apps' browsers are not tried yet.

## Rules

- **Which browser:** the app's built-in one (OpenCode `tools.browser`, Codex `@Browser`, Claude Code's browser pane,
  Antigravity's browser). A terminal app without one: the user's Chrome, if you have a tool that drives it.
- **Signed out:** ask the user to sign in in that tab, then go on. Never type a password.
- **`ffmpeg` and `ffprobe`** check, cut and join clips and music. Not found? Look in `$HOME/.media-skills/bin`, then
  install them (`brew install ffmpeg`; Windows `winget install -e --id Gyan.FFmpeg`) and say so in one line. If that
  fails, still give the file, and say what you did not check.
- **Stop at a limit, "unusual activity" or a human check** and tell the user. Do not switch accounts.
- **Say the cost first** when it spends credits. Each skill names the amount above which you ask.
- **Read what is left before and after,** see "What is left".
- **Never make something again to get back a file.** It is still in the project or chat: save it again.
- **Upload** only files the user gave or that we made. Never publish, share or delete on the site.
- Several jobs at once are fine, each in its own tab and new project or chat. Leave the user's own alone.
- Known controls first. When a script throws, read the page and do that one step by hand; if a control has moved for
  good, fix the script.
- At the end: check the file, show it with its links as in `$HOME/.media-skills/shared/show.md`, close your tabs, give the
  spending line.

## What is left

Read it before the first job and after the last one, then end your reply with one line per service used:

> Flow: 18 credits spent, 633 left, resets 23 Jan.

| Service | Read it with |
| --- | --- |
| ChatGPT plan (GPT Image), Google plan (Nano Banana) | `uv run -q "$HOME/.media-skills/shared/left.py"`: percent left and reset. Add `gpt` or `nano` for one |
| Flow | `flow.credits()`: `.left` and `.resets` |
| Flow Music | `music.credits()`: a number, no reset date |
| Vids clips | `vids.set({ tab: "create" })`: `.left` in seconds |
| Vids avatars, voices, songs | not shown on the page: count what you made |

The two plans are shared with the user's other chats, so their percent moves for other reasons too: give what is left
and how many pictures you made, not a "spent". When a number cannot be read, say so; never work one out silently.

## Drive a page

A page script (`flow.js`, `vids.js`, `music.js`) knows one site's controls. In OpenCode's `execute`, start with this,
then `const p = drive(tabID)` with the id from `B.tabs.open`:

```js
const HOME = "/Users/you" // put the real home folder here, on Windows like "C:/Users/you"
const B = tools.browser, PAGE = `${HOME}/.media-skills/shared/page.js`
const drive = (tabID) => {
  const wait = (delayMs) => B.wait({ tabID, delayMs }).catch(() => {}) // the page may move on meanwhile
  const run = async (script) => (await B.evaluate({ tabID, script })).value
  const click = async (text, role = "button") => { // a real click
    const { content } = await B.find({ tabID, text })
    await B.click({ tabID, ref: content.match(new RegExp(`@(e\\d+) \\[${role}\\]`))[1] })
  }
  const upload = async (field, path) => {
    const { content } = await B.find({ tabID, text: field })
    await B.files.upload({ tabID, ref: content.match(/@(e\d+)/)[1], paths: [path] })
  }
  const load = async (...files) => { // after every page load; the page takes scripts from the browser tool, not from itself
    for (const file of files) {
      await run(`const i = document.createElement("input"); i.type = "file"; i.id = "agent-file"; i.setAttribute("aria-label", "agent file"); i.style.cssText = "position:fixed;top:0;left:0;z-index:99999"; document.body.append(i); return 1`)
      await upload("agent file", file)
      await run(await run(`const i = document.getElementById("agent-file"), t = await i.files[0].text(); i.remove(); return t`) + "\nreturn 1")
    }
  }
  const save = async ({ name, parts }) => { // takes what a page script's save() returned
    const paths = []
    for (let n = 1; n <= parts; n++) {
      await click(`agent save ${n}`, "link")
      let file
      for (let i = 0; i < 15 && !file; i++) {
        await wait(1000)
        file = (await B.files.list({ tabID })).files.find((f) => f.name === `${name}.part${n}` && f.state === "completed")
      }
      if (!file) throw new Error(`part ${n} of ${name} was not saved: click "agent save ${n}" again`)
      paths.push((await B.files.get({ tabID, fileID: file.id })).files[0].path)
    }
    await run(`document.getElementById("agent-save")?.remove(); return 1`)
    return paths // join in this order: cat part1 part2 > out; on Windows: cmd /c "copy /b part1+part2 out"
  }
  return { run, wait, click, upload, load, save }
}
```

Always finish `save` by joining, also for one part: the parts carry a `.partN` name.
In another app, run the script files' text in the page with that browser's script tool, or click by the same names.
