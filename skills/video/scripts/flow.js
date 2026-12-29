// Known controls of Google Flow (flow.google.com), run inside the page by whichever browser the agent has.
// Selectors first learned from github.com/GTAI-1/flow-mcp (ISC, (c) 2026 GTAI-1), rewritten and checked live 2026-12-29.
// Every call returns plain data. An error names the control that was not found: then read the page and click it yourself.
// Flow's labels are English when the address has ?hl=en.
(() => {
  if (!/^en/.test(document.documentElement.lang)) throw new Error(`Flow is in "${document.documentElement.lang}": open this address again with ?hl=en`);
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  performance.setResourceTimingBufferSize(10000);
  const shown = (e) => e.getClientRects().length > 0;
  const label = (e) =>
    (e.getAttribute("aria-label") || [...(e.labels || [])].map((l) => l.innerText).join(" ") || e.innerText || "").replace(/\s+/g, " ").trim();
  const css = { button: "button,[role=button]", radio: "[role=radio],input[type=radio]", slider: "[role=slider],input[type=range]" };
  const all = (role, name, root = document) =>
    [...root.querySelectorAll(css[role] || `[role=${role}]`)].filter((e) => shown(e) && name.test(label(e)));
  const need = async (role, name, root) => {
    for (let i = 0; i < 20; i++) {
      const [hit] = all(role, name, root);
      if (hit) return hit;
      await wait(250);
    }
    throw new Error(`Flow: no ${role} matching ${name}`);
  };
  const ends = (text) => new RegExp(`(^|\\s)${text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i"); // icons put their name before the label
  const press = async (role, name, root) => {
    (await need(role, name, root)).click();
    await wait(500);
  };
  const box = () => document.querySelector("flow-project-page flow-prompt-box .ProseMirror");
  const attached = () => all("button", /^(Image ingredient|Ingredient)$/).length;
  const panel = () => document.querySelector(".cdk-overlay-pane:has(.credit-cost-label)");
  const quote = () => {
    const found = /([\d,]+)\s+credits?/.exec(panel()?.innerText || "");
    return found ? Number(found[1].replace(/,/g, "")) : null;
  };
  const settings = async (open) => {
    if (!!panel() !== open) await press("button", /^Settings trigger/);
    for (let i = 0; i < 20 && !!panel() !== open; i++) await wait(250);
    if (!!panel() !== open) throw new Error(`Flow: the settings panel did not ${open ? "open" : "close"}`);
  };
  const tiles = () =>
    [...document.querySelectorAll("flow-grid-tile-container")].map((t) => {
      const video = !!t.querySelector("flow-video-tile");
      const percent = t.innerText.match(/\d+%/)?.[0];
      const failed = t.querySelector("flow-error-tile");
      // For its first seconds a new tile shows no percentage: a video then has no thumbnail, a picture no menu.
      const image = !!t.querySelector("flow-image-tile");
      const made = video ? 'img[alt="Generated video thumbnail"],video' : image ? 'button[aria-label="More options"]' : "*";
      const ready = !failed && !percent && !!t.querySelector(made);
      return {
        title: t.getAttribute("aria-label") || "",
        kind: video ? "video" : image ? "image" : "other",
        state: failed ? "failed" : ready ? "ready" : percent || "starting",
        ...(failed && { reason: failed.innerText.replace(/\s+/g, " ").trim() }),
      };
    });

  window.flow = {
    // What is on screen. `notice` holds Google's warnings, such as "unusual activity": stop there.
    state: () => ({
      project: /\/project\/([^/?]+)/.exec(location.pathname)?.[1] || null,
      settings: all("button", /^Settings trigger/)[0]?.innerText.replace(/\s+/g, " ").trim(),
      prompt: box()?.innerText.trim() || "",
      attached: attached(),
      notice: [...document.querySelectorAll("[role=alert],[role=status],simple-snack-bar,mat-snack-bar-container")]
        .filter(shown).map((e) => e.innerText.trim()).filter(Boolean),
      tiles: tiles(),
    }),
    // What is left on the plan: { left, resets }.
    async credits() {
      await press("button", /^Account details/);
      const line = () => document.querySelector(".credits-info-wrapper")?.innerText.replace(/\s+/g, " ") || "";
      for (let i = 0; i < 20 && !/[\d,]+ Google Flow credits/.test(line()); i++) await wait(250);
      const all = document.querySelector(".credits-info-wrapper")?.closest(".cdk-overlay-pane")?.innerText.replace(/\s+/g, " ") || line();
      await press("button", /^Close account panel/);
      const left = /([\d,]+) Google Flow credits/.exec(all);
      if (!left) throw new Error("Flow: no balance in the account panel");
      return { left: Number(left[1].replace(/,/g, "")), resets: /Resets (.+? [AP]M)/.exec(all)?.[1] || null };
    },
    // set({ mode, from, aspect, model, resolution, seconds, count }) sets what is given and returns the price.
    // mode: Image | Video. from (video): Ingredients | Frames.
    async set({ mode, from, aspect, model, resolution, seconds, count }) {
      await settings(true);
      const radio = (text) => press("radio", ends(text), panel());
      if (mode) await radio(mode);
      if (from) await radio(from);
      if (model) {
        await press("button", /^Select model family/);
        await press("menuitem", ends(model));
      }
      if (aspect) {
        const menu = all("button", /^Aspect ratio:/, panel())[0]; // a menu for images, two buttons for video
        if (menu) {
          menu.click();
          await press("menuitemradio", new RegExp(`(^|\\s)${aspect}(\\s|$)`));
        } else await radio(aspect);
      }
      if (resolution) await radio(resolution);
      if (seconds) {
        const slider = all("slider", /Length/, panel())[0];
        if (slider) {
          // The slider counts steps, not seconds: walk it until the text beside it is right.
          const put = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
          for (let v = Number(slider.min || 0); v <= Number(slider.max || 20); v++) {
            put.call(slider, String(v));
            for (const type of ["input", "change"]) slider.dispatchEvent(new Event(type, { bubbles: true }));
            await wait(120);
            if (new RegExp(`\\b${seconds} Sec`, "i").test(panel().innerText)) break;
          }
          if (!new RegExp(`\\b${seconds} Sec`, "i").test(panel().innerText)) throw new Error(`Flow: no length of ${seconds} s for this model`);
        } else await radio(`${seconds}s`);
      }
      if (count) await radio(`x${count}`);
      await wait(500);
      const now = panel().innerText.replace(/\s+/g, " ");
      const chosen = all("radio", /./, panel()).filter((e) => e.checked || e.getAttribute("aria-checked") === "true").map((e) => label(e).split(" ").pop());
      const credits = quote();
      await settings(false);
      return { credits, chosen, text: now };
    },
    // Uses what is already in the project, by name: { start, end } or { refs: [...] }; a ref is a picture's file name or
    // a character's name. In Image mode only refs. Empties the prompt box first, so call it before prompt(). Returns
    // how many are attached.
    async pictures({ start, end, refs }) {
      if (/^Video/.test(all("button", /^Settings trigger/)[0]?.innerText.trim() || "")) await window.flow.set({ from: refs ? "Ingredients" : "Frames" });
      else if (!refs) throw new Error("Flow: a first or last frame needs Video mode: set({ mode: \"Video\" }) first");
      const clear = all("button", /^Clear prompt$/)[0];
      if (clear) {
        clear.click();
        await wait(700);
      }
      const jobs = refs ? refs.map((name) => [/^Add ingredients/, name]) : [[/^Start$/, start], [/^End$/, end]].filter(([, name]) => name);
      for (const [opener, name] of jobs) {
        await press("button", opener);
        await press("option", new RegExp(`(^|\\s)${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(\\s|$)`));
        await wait(1000);
      }
      const got = attached();
      if (got !== jobs.length) throw new Error(`Flow: ${got} pictures attached, not ${jobs.length}`);
      return got;
    },
    // Puts the prompt in, in one line because Enter submits.
    async prompt(text) {
      const target = box();
      if (!target) throw new Error("Flow: no prompt box; open a project first");
      const line = text.replace(/\s*\n+\s*/g, " ").trim();
      target.focus();
      document.execCommand("selectAll");
      document.execCommand("insertText", false, line);
      await wait(400);
      const got = target.innerText.trim();
      if (got !== line) throw new Error(`Flow: the prompt box holds "${got.slice(0, 80)}", not the prompt`);
      return got.length;
    },
    // Reads the price again and starts only when it is known and at most `max`. Never repeat it to fix a lost file.
    // Pictures: Flow ignores a click made by a script, so this only checks the price and gives { click }: click that
    // button yourself.
    async start(max) {
      await settings(true);
      const credits = quote();
      await settings(false);
      if (credits === null || !(credits <= max)) throw new Error(`Flow asks ${credits} credits, more than the ${max} allowed: not started`);
      const before = tiles().map((t) => t.title);
      const go = await need("button", /^Start generation/);
      if (go.disabled) throw new Error("Flow: Start generation is disabled");
      if (!/^Video/.test(all("button", /^Settings trigger/)[0].innerText.trim())) return { credits, before, click: "Start generation" };
      go.click();
      await wait(4000);
      return { credits, before, now: window.flow.state() };
    },
    // The clip's own page, a link for the user. Opens the clip, reads the address and goes back.
    async page(title) {
      const find = () => [...document.querySelectorAll("flow-grid-tile-container")].find((t) => t.getAttribute("aria-label") === title);
      const tile = find();
      if (!tile) throw new Error(`Flow: no tile titled "${title}" on screen`);
      const open = tile.querySelector('img[alt="Generated video thumbnail"],video,img');
      if (!open) throw new Error("Flow: this tile has nothing to open yet");
      open.click();
      for (let i = 0; i < 40 && !/\/edit\//.test(location.pathname); i++) await wait(250);
      if (!/\/edit\//.test(location.pathname)) throw new Error("Flow: the clip did not open; give the project's address instead");
      const url = location.origin + location.pathname;
      history.back();
      for (let i = 0; i < 40 && !find(); i++) await wait(250);
      return url;
    },
    // The signed address of a finished clip or picture made here, for curl; it lasts some hours and needs no sign-in. Flow fetches the clip
    // before saving it, and Chrome drops that save after the first one, so take the address and not the saved file.
    // size: "Original" is free. An upscale may cost credits.
    async link(title, size = "Original") {
      const tile = [...document.querySelectorAll("flow-grid-tile-container")].find((t) => t.getAttribute("aria-label") === title);
      if (!tile) throw new Error(`Flow: no tile titled "${title}" on screen`);
      tile.scrollIntoView({ block: "center" });
      const more = tile.querySelector('button[aria-label="More options"]'); // hidden until hover, still clickable
      if (!more) throw new Error("Flow: this tile has no More options button");
      const files = () => performance.getEntriesByType("resource").map((e) => e.name).filter((u) => /flow-content\.google\/(video|image)\//.test(u));
      const before = files().length;
      more.click();
      await wait(700);
      await press("menuitem", /Download$/);
      await press("menuitem", new RegExp(size, "i"));
      for (let i = 0; i < 60 && files().length === before; i++) await wait(500);
      if (files().length === before) throw new Error("Flow: the clip was not fetched; look at the page and the downloads");
      return files().at(-1);
    },
  };
  return Object.keys(window.flow);
})();
