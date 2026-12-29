# Film many pictures in Vids, one after the other

For a film: every shot has its own finished picture. Tested: 44 clips of 3 to 5 s, about 40 s each with saving, none refused.

1. Write the list as `shots.json`: `[{ "name": "s01a", "picture": "/full/path/s01a.png", "seconds": 4, "prompt": "…" }]`.
   Prompts: `$HOME/.media-skills/skills/film/references/prompts.md`.
2. Set the page up: `drive` from `$HOME/.media-skills/shared/browser.md`, then with `p = drive(tabID)`

   ```js
   const tabID = (await B.tabs.open({ url: "https://docs.google.com/videos/create" })).id, p = drive(tabID)
   await p.wait(14000)
   await p.load(PAGE, `${HOME}/.media-skills/skills/video/scripts/vids.js`)
   await p.run(`return await vids.open("clip")`)
   return await p.run(`return await vids.set({ tab: "animate" })`) // .left: seconds left this month
   ```

   Add up the seconds of the list and compare. Keep about a tenth for clips to film again.
3. In the same tab run `return await film(p, shots)` for **at most 20 shots per tab** (about 13 minutes). A tab takes 64 MB of uploads and then refuses more: close it, open the file again, go on with the next 20.

```js
const film = async (p, shots) => {
  const done = []
  const videos = (state) => state.media.filter((m) => m.kind === "video").length // videos come first in .media, so this is the next number
  for (const s of shots) {
    if (done.filter((d) => d.failed).length > 3) break
    let step = "open"
    try {
      if (!(await p.run(`return vids.state().panel`))) await p.run(`return await vids.open("clip")`) // it closes itself at times
      const before = videos(await p.run(`return vids.state()`))
      step = "set"
      const { left } = await p.run(`return await vids.set({ tab: "animate", aspect: "16:9", seconds: ${s.seconds}, count: 1 })`)
      step = "picture"
      await p.run(`return await vids.field()`)
      await p.upload("agent upload", s.picture)
      await p.wait(6000)
      step = "prompt"
      await p.run(`return await vids.prompt(${JSON.stringify(s.prompt)})`)
      step = "start" // from here on the seconds are spent
      await p.run(`return await vids.start()`)
      let now
      for (let i = 0; i < 40; i++) {
        await p.wait(3000)
        now = await p.run(`return vids.state()`)
        if (videos(now) > before || (!now.progress && i > 6)) break
      }
      if (videos(now) === before && now.progress) { // the next shot would get this clip's file
        done.push({ name: s.name, failed: "still running: wait, save it, then go on with the next shot" })
        break
      }
      if (videos(now) === before) { done.push({ name: s.name, failed: now.panel.slice(-300) }); continue }
      step = "save"
      let parts
      for (let i = 0; i < 3 && !parts; i++) {
        try { parts = await p.save(await p.run(`return await vids.save(${before}, "${s.name}.mp4")`)) }
        catch (e) { if (i === 2) throw e; await p.wait(3000) }
      }
      done.push({ name: s.name, parts, left }) // left: before this clip
    } catch (e) {
      done.push({ name: s.name, failed: step, why: String(e).slice(-200) })
    }
  }
  return done
}
```

4. Join the parts of each clip in order (`cat`), also when there is one.
5. **Failed before "start":** nothing was spent, run that shot again. **At "save":** the clip is there, save it again with its number
   from `vids.state().media`; do not film it again. **No clip:** read the text of the panel. A refusal costs nothing: say it more
   plainly once, then choose another angle.
6. Look at every clip, 4 pictures a second, before you cut:
   `ffmpeg -i s01a.mp4 -vf "fps=4,scale=330:-1,tile=6x4" -frames:v 1 s01a.jpg`
