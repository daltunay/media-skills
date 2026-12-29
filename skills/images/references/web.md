# Pictures on the web page

The way to make pictures when the program for it is not there or not signed in, or when the user wants the picture on the
ChatGPT or Gemini site. If the page asks for a sign-in, ask the user to do it in that tab, then go on. No account for the
one: use the other. The rules, and which browser: `$HOME/.media-skills/shared/browser.md`
(its `drive` helper is not needed here).

## OpenCode

Run this in `execute` with the last line changed. Several pictures: several calls in one `Promise.allSettled`.

```js
const B = tools.browser
const NAMES = {
  gpt: { url: "https://chatgpt.com/images/", open: /@(e\d+) \[button\] "Generated image/, save: /@(e\d+) \[button\] "Download"/ },
  nano: { url: "https://gemini.google.com/image", open: /@(e\d+) \[button\] "(?:Plus d'options|More options)"/, save: /@(e\d+) \[menuitem\] "(?:Télécharger|Download)/ },
}
const pause = (tabID, delayMs) => B.wait({ tabID, delayMs }).catch(() => {})
const seen = async (tabID, re) => // a page that is just changing counts as "not there yet"
  (await B.snapshot({ tabID, interactive: true, maxChars: 60000 }).catch(() => ({ content: "" }))).content.match(re)?.[1]
const until = async (tabID, re, seconds) => {
  for (let i = 0; i < seconds / 3; i++) {
    const ref = await seen(tabID, re)
    if (ref) return ref
    await pause(tabID, 3000)
  }
  throw new Error(`no ${re} after ${seconds} s in ${tabID}: read that page and do this step by hand`)
}
async function collect(site, tabID) { // safe to repeat: it only saves
  const { open, save } = NAMES[site]
  for (let i = 0; i < 80; i++) {
    const ref = await seen(tabID, save)
    if (ref && (await B.click({ tabID, ref }).then(() => true, () => false)))
      for (let j = 0; j < 10; j++) {
        await pause(tabID, 2000)
        const file = (await B.files.list({ tabID })).files.find((f) => f.state === "completed" && f.mime.startsWith("image/") && !/^screenshot/.test(f.name))
        if (file) return { tabID, page: (await B.tabs.list()).tabs.find((t) => t.id === tabID)?.url, name: file.name, bytes: file.bytes, path: file.bytes < 5e6 ? (await B.files.get({ tabID, fileID: file.id })).files[0].path : null }
      }
    const picture = await seen(tabID, open) // shows before the picture is finished, so a click may do nothing yet
    if (picture) await B.click({ tabID, ref: picture }).catch(() => {})
    await pause(tabID, 3000)
  }
  throw new Error(`${site}: nothing saved from ${tabID}: read that page. Made already? Save it by hand, do not make it again`)
}
async function make(site, prompt, refs = []) {
  const { id: tabID } = await B.tabs.open({ url: NAMES[site].url })
  const box = /@(e\d+) \[textbox\] "(?:Describe|Saisissez un prompt|Enter a prompt|Ask)/, send = /@(e\d+) \[button\] "(?:Send|Envoyer)/
  await until(tabID, box, 45)
  await pause(tabID, 3000)
  if (refs.length) await B.files.drop({ tabID, ref: await until(tabID, box, 45), paths: refs })
  if (refs.length) await until(tabID, send, 45) // shows once the upload is in
  await B.fill({ tabID, ref: await until(tabID, box, 45), text: prompt })
  await B.click({ tabID, ref: await until(tabID, send, 45) }).catch(() => {}) // once only; the page moving on is no failure
  return collect(site, tabID)
}
return await make("gpt", "what to draw", ["/full/path/reference.png"]) // "nano": start the prompt with "Generate an image:"
```

If it fails after Send, run it again with `collect("gpt", "tab_…")` as the last line instead of `make`.

Copy `path` to where the picture belongs, then close the tab. Over 5 MB there is no `path`: find the file by `name`
in the folder `opencode-page-downloads`, on a Mac under `~/Library/Application Support/co.anomaly.opencode/browser-profile-*/opencode-page-downloads/`.

## Another browser

Same steps, by the same names: attach the reference, fill the text box, Send, wait for the picture, then
ChatGPT: click the picture, "Download". Gemini: "More options" on the picture, "Download". Labels follow the
account's language.
