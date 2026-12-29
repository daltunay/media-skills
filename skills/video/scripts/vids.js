// Known controls of Google Vids (docs.google.com/videos), run inside the page by whichever browser the agent has.
// Vids shows the account's language whatever the address says, so this goes by class names, order and numbers.
// Flow of the work learned from github.com/GTAI-1/vids-mcp (ISC), written anew and checked live 2026-12-29.
// An error names the control that was not found: then read the page and click it yourself.
(() => {
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const shown = (e) => e.getClientRects().length > 0;
  const find = (css, root = document) => [...root.querySelectorAll(css)].filter(shown);
  const text = (e) => (e?.innerText || "").replace(/\s+/g, " ").trim();
  const named = (e) => text(e) || e.getAttribute("aria-label") || ""; // some buttons are only an icon
  const need = async (what, get) => {
    for (let i = 0; i < 24; i++) {
      const hit = get();
      if (hit) return hit;
      await wait(250);
    }
    throw new Error(`Vids: no ${what}`);
  };
  performance.setResourceTimingBufferSize(10000); // Vids fills Chrome's default list of 250 requests while loading
  const real = (e) => ["mouseover", "mousedown", "mouseup", "click"].forEach((type) => e.dispatchEvent(new MouseEvent(type, { bubbles: true, cancelable: true, view: window })));
  const side = () => find("[role=complementary]").at(-1);
  const RAIL = { // the button's name, English | French
    clip: /AI video clip|clip vidéo IA|extrait vidéo IA|vidéo IA/i,
    avatar: /generate an avatar|AI avatar|générer un avatar/i,
    voice: /voice ?over|voix off/i,
    music: /generate (a song|music)|générer de la musique/i,
  };
  const TABS = ["create", "edit", "animate", "extend"];
  const slider = () => find("input[type=range]").find((e) => e.closest("[role=dialog]"));
  const put = (input, value) => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(input, String(value));
    for (const type of ["input", "change"]) input.dispatchEvent(new Event(type, { bubbles: true }));
  };
  const settings = async (open) => {
    if (!!slider() !== open)
      (await need("generation settings button", () => find("[class*=GenerationSettingsButton]")[0])).click();
    await need(`settings panel that is ${open ? "open" : "closed"}`, () => !!slider() === open);
  };
  const unfold = async () => { // the prompt box folds away after each clip
    if (find("[class*=GenerationSettingsButton]")[0]) return;
    find("[class*=ToggleExpansionButton]", side())[0]?.click();
    await wait(1000);
  };
  // Everything made in this visit that can be saved. Sound has no player on the page, only its request.
  const media = () => {
    const seen = new Map();
    for (const v of document.querySelectorAll("video"))
      if (/^https:.*usercontent/.test(v.src)) seen.set(v.src, { kind: "video", seconds: v.duration || null, about: v.getAttribute("aria-label") || "" });
    for (const { name } of performance.getEntriesByType("resource"))
      if (/\.usercontent\.google.*[?&]filename=[^&]*\.(wav|mp3)/.test(name) && !seen.has(name)) seen.set(name, { kind: "sound", seconds: null, about: "" });
    return [...seen].map(([url, m], i) => ({ i, url, ...m }));
  };

  window.vids = {
    state: () => ({
      page: location.origin + location.pathname, // the video file: a link for the user
      panel: text(side()).slice(0, 700),
      progress: text(side()).match(/\d+\s?%/)?.[0] || null,
      dialog: find("[role=dialog]").map((e) => text(e).slice(0, 300)),
      notice: find("[role=alert]").map(text).filter(Boolean),
      media: media().map(({ url, ...m }) => m),
    }),
    // name: clip | avatar | voice | music
    async open(name) {
      const welcome = find("[role=dialog]").find((e) => /(^|\s)(vids|avatars?)\b/i.test(text(e).slice(0, 40)));
      if (welcome) {
        real(find("button,[role=button]", welcome).find((e) => /^(close|fermer)/i.test(e.getAttribute("aria-label") || "")) || welcome);
        await wait(1000);
      }
      const button = await need(`${name} button in the right-hand bar`, () => find("button,[role=button]").find((e) => RAIL[name].test(e.getAttribute("aria-label") || "") && !side()?.contains(e)));
      if (button.getAttribute("aria-pressed") !== "true") button.click();
      await wait(2500);
      if (name === "clip" && !find("[class*=GenerationSettingsButton]")[0]) {
        // A new file shows examples over a folded prompt box.
        const gallery = find("[class*=InspirationGalleryButton]", side())[0];
        if (gallery?.getAttribute("aria-pressed") === "true") gallery.click();
        await wait(700);
        await unfold();
      }
      return text(side()).slice(0, 500);
    },
    // Clip panel. tab: create | edit | animate | extend. Returns the seconds of allowance it will use and what is left.
    // With a tab it also takes out the pictures of the clip before.
    async set({ tab, aspect, seconds, count }) {
      await unfold();
      if (tab) {
        (await need("clip tabs", () => find("[role=tab][class*=collapsiblePromptBox]")[TABS.indexOf(tab)])).click();
        await wait(1000);
        // Changing tab with something in the box asks first, and empties the box.
        find("[role=dialog] [data-mdc-dialog-action=ok]")[0]?.click();
        await wait(600);
        for (let i = 0; i < 7; i++) {
          const old = find("button", side()).find((e) => /^(supprimer l.(image|ingrédient)|(remove|delete) (the )?(image|ingredient))/i.test(e.getAttribute("aria-label") || ""));
          if (!old) break;
          old.click();
          await wait(500);
        }
      }
      await settings(true);
      const panel = slider().closest("[role=dialog]");
      const groups = find("[role=radiogroup]", panel).map((g) => find("[role=radio],input[type=radio]", g));
      const pick = async (list, at, what) => {
        if (!list?.[at]) throw new Error(`Vids: no ${what} choice`);
        list[at].click();
        await wait(300);
      };
      if (aspect) await pick(groups[0], ["16:9", "9:16"].indexOf(aspect), "shape");
      if (count) await pick(groups[1], count - 1, "count");
      if (seconds) put(slider(), seconds);
      await wait(700);
      const got = Number(slider().value), all = text(panel);
      if (seconds && got !== seconds) throw new Error(`Vids set ${got} s, not ${seconds} s`);
      const [uses, left] = [...all.matchAll(/(\d+)\s*(?:s\b|sec)/gi)].map((m) => Number(m[1])).slice(-2);
      await settings(false);
      return { seconds: got, uses, left, text: all };
    },
    // Clip panel, tabs create (up to three pictures), edit and animate: opens a field for p.upload("agent upload", path).
    async field() {
      const add = await need("button to add a picture or video", () => find("button,[role=button]", side()).find((e) => /^(ajouter (un|des)|add (an?|images?|videos?|ingredients?)\b)/i.test(e.getAttribute("aria-label") || text(e))));
      if (add.getAttribute("aria-expanded") !== "true") add.click();
      return agentPage.field(await need("file field", () => [...document.querySelectorAll("input[type=file]")].at(-1)));
    },
    // Clip panel: takes the newest finished clip into the "extend" tab. Then prompt() what happens next, set() the
    // seconds without a tab, start(). Only clips made in this visit can be extended.
    async extend() {
      const press = await need("Extend button under a finished clip", () => find("button", side()).filter((e) => e.getAttribute("role") !== "tab" && /^(prolonger|extend)/i.test(e.getAttribute("aria-label") || text(e))).at(-1)); // newest is last
      press.click();
      await need("clip in the extend tab", () => find("[role=tab][class*=collapsiblePromptBox]")[3]?.getAttribute("aria-selected") === "true");
      await wait(1000);
      return true;
    },
    // Fills the open panel: a clip or song description, or the avatar / voice-over script.
    async prompt(words) {
      const script = find("[role=form][class*=ScriptsSidebar]")[0];
      if (!script) {
        const box = await need("prompt box", () => find("textarea,[contenteditable=true],[role=textbox]", side())[0]);
        box.focus();
        document.execCommand("selectAll");
        document.execCommand("insertText", false, words);
        await wait(600);
        const got = (box.value ?? box.innerText).replace(/\s+/g, " ").trim();
        if (got !== words.replace(/\s+/g, " ").trim()) throw new Error(`Vids: the box holds "${got.slice(0, 80)}"`);
        return got.length;
      }
      // The script editor is Google Docs' own: only a real click wakes it, then it takes text as a paste in a hidden frame.
      if (text(side()).includes(words.replace(/\s+/g, " ").trim())) return words.length;
      const inner = await need("script editor", () => document.querySelector(".docs-texteventtarget-iframe")?.contentDocument?.querySelector("[contenteditable=true]"));
      if (document.activeElement?.contentDocument !== inner.ownerDocument) throw new Error('Vids: with the browser, click the form "Scripts" and press Meta+A (Control+A on Windows), then call prompt again');
      const data = new DataTransfer();
      data.setData("text/plain", words);
      inner.dispatchEvent(new ClipboardEvent("paste", { clipboardData: data, bubbles: true, cancelable: true }));
      await wait(1500);
      if (!text(side()).includes(words.replace(/\s+/g, " ").trim())) throw new Error("Vids: the script did not arrive; look at the panel, it may hold an older script");
      return words.length;
    },
    // Avatar or voice-over panel: picks the voice by its name (Dane) or by what its line says ("Anglais (Bristol)").
    async voice(want) {
      real(await need("voice button", () => find("[class*=ChangeMediaButton] [role=button]", side())[0]));
      const dialog = await need("voice list", () => find("[role=dialog]").find((d) => d.querySelector("[role=menuitemradio]")));
      put(find("input", dialog)[0], want);
      await wait(1500);
      const row = find("[role=menuitemradio]", dialog)[0];
      if (!row) throw new Error(`Vids: no voice for "${want}"`);
      row.click();
      await wait(500);
      const chosen = text(row);
      real(find("button", dialog).filter((e) => text(e)).at(-1)); // Select
      await wait(1500);
      return chosen;
    },
    // Song panel. Songs are 30 s or full length (about 3 minutes).
    async song({ short = true, instrumental = true } = {}) {
      const menu = await need("song settings", () => find("[class*=DropdownSurfaceButtonDropdownButton]", side())[0]);
      const toggle = () => find("[role=switch]").at(-1);
      if (!toggle()) menu.click();
      await need("song settings panel", toggle);
      find("[role=radio],input[type=radio]")[short ? 0 : 1].click();
      await wait(300);
      if ((toggle().getAttribute("aria-checked") === "true") !== instrumental) toggle().click();
      await wait(300);
      menu.click();
      await wait(700);
      return text(menu);
    },
    // Presses the open panel's main button: Generate, Insert voice-over, or for an avatar Preview and then, on a second
    // call, Generate. Never repeat it to fix a lost file.
    async start() {
      const button = await need("main button that can be pressed", () =>
        find("[class*=GenerateButton],[class*=docs-gm3-filled-button]", side())
          .find((e) => named(e) && !/Cancel/.test(e.className) && !e.disabled && e.getAttribute("aria-disabled") !== "true"));
      const pressed = named(button);
      if (button.tagName === "BUTTON") button.click();
      else real(button);
      await wait(4000);
      return { pressed, now: window.vids.state() };
    },
    // Fetches media()[i] and offers it for saving. Needs shared/page.js.
    async save(i, name) {
      const item = media()[i];
      if (!item) throw new Error(`Vids: nothing number ${i} to save`);
      const reply = await fetch(item.url, { credentials: "include" });
      if (!reply.ok) throw new Error(`Vids: the file answered ${reply.status}; reload is not a fix, look at the page`);
      return agentPage.offer(await reply.blob(), name);
    },
  };
  return Object.keys(window.vids);
})();
