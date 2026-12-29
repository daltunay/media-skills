// Known controls of Google Flow Music (flowmusic.app), run inside the page by whichever browser the agent has.
// Needs shared/page.js loaded first. What the site can do was learned from
// github.com/ByteLandTechnology/flow-music-mcp (MIT); this drives the visible page instead. Checked live 2026-12-29.
// An error names the control that was not found: then read the page and click it yourself.
(() => {
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const shown = (e) => e.getClientRects().length > 0;
  const label = (e) => (e.getAttribute("aria-label") || e.innerText || "").replace(/\s+/g, " ").trim();
  const all = (name) => [...document.querySelectorAll("button,[role=button],[role=menuitem]")].filter((e) => shown(e) && name.test(label(e)));
  const need = async (name, seconds = 6) => {
    for (let i = 0; i < seconds * 4; i++) {
      const hit = all(name).at(-1);
      if (hit) return hit;
      await wait(250);
    }
    throw new Error(`Flow Music: no button matching ${name}`);
  };
  const press = async (name, known) => { // menus open on pointerdown, sheets on click
    const e = known || (await need(name));
    for (const type of ["pointerdown", "mousedown", "pointerup", "mouseup", "click"])
      e.dispatchEvent(new (type.startsWith("p") ? PointerEvent : MouseEvent)(type, { bubbles: true, cancelable: true, view: window, button: 0 }));
    await wait(900);
  };
  const escape = async () => {
    for (let i = 0; i < 3 && document.querySelector("[role=menu],[role=dialog]"); i++) {
      (document.activeElement || document.body).dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", code: "Escape", bubbles: true }));
      await wait(600);
    }
  };
  const { play } = HTMLMediaElement.prototype; // a finished song may start playing by itself
  HTMLMediaElement.prototype.play = function () { this.muted = true; return play.call(this); };
  for (const e of document.querySelectorAll("audio,video")) e.muted = true;
  const rows = () => [...document.querySelectorAll("main [data-clip-row]")];
  const songs = () =>
    rows().map((row) => {
      const link = row.querySelector('a[href^="/song/"]');
      const [length, ...style] = (row.querySelector("[data-row-subtext]")?.innerText || "").split(" • ");
      return { title: link?.innerText.trim() || "", id: link?.getAttribute("href").split("/").pop() || null, url: link?.href || null, length, style: style.join(" • ") };
    });
  // Runs `go`, which makes the page save a file, and returns that file instead of letting the page save it.
  const caught = async (go) => {
    const { createObjectURL } = URL, { click } = HTMLAnchorElement.prototype;
    let blob = null;
    URL.createObjectURL = (b) => { if (b instanceof Blob && /audio|zip|video|octet/.test(b.type)) blob = b; return createObjectURL.call(URL, b); };
    HTMLAnchorElement.prototype.click = function () { if (!this.download) click.call(this); };
    try {
      await go();
      for (let i = 0; i < 240 && !blob; i++) await wait(500);
    } finally {
      URL.createObjectURL = createObjectURL;
      HTMLAnchorElement.prototype.click = click;
    }
    if (!blob) throw new Error("Flow Music: no file came after 2 minutes");
    return blob;
  };

  window.music = {
    state: () => ({
      busy: document.querySelectorAll("main [class*=animate-]").length > 0 || /\bGenerating\b/.test(document.querySelector("main")?.innerText || ""),
      songs: songs(),
      choose: all(/^Choose( the (first|second) take)?$/).length, // two takes to pick from, before the work goes on
      stems: all(/^Download all stems$/).length,
      last: (document.querySelector("main")?.innerText || "").replace(/\s+/g, " ").trim().slice(-400),
    }),
    async credits() {
      await escape();
      const settings = /^Settings( menu)?$/; // "Settings menu" sits in the sidebar of a wide page, "Settings" in the menu of a narrow one
      if (!all(settings).length) await press(/^Open navigation menu$/);
      await press(settings);
      const left = Number(label(await need(/^[\d,]+ credits$/)).replace(/\D/g, ""));
      await escape();
      return left;
    },
    // Says something to the Producer, the site's own agent. It spends credits as soon as this is sent.
    async send(words) {
      const box = document.querySelector('textarea[aria-label="Chat message"]');
      if (!box) throw new Error("Flow Music: no chat box");
      Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value").set.call(box, words);
      box.dispatchEvent(new Event("input", { bubbles: true }));
      await wait(500);
      const button = await need(/^Send message$/);
      if (button.disabled) throw new Error("Flow Music: cannot send yet, it is still busy");
      button.click();
      await wait(3000);
      return location.pathname;
    },
    // Opens a field for p.upload("agent upload", path). kind: audio | image
    field(kind) {
      const input = [...document.querySelectorAll("input[type=file]")].filter((e) => e.accept.startsWith(`${kind}/`)).at(-1);
      if (!input) throw new Error(`Flow Music: no ${kind} field`);
      return agentPage.field(input);
    },
    // Edits come back as two takes. They are the last two of state().songs; n is 0 or 1.
    async choose(n) {
      const button = all(/^Choose( the (first|second) take)?$/).slice(-2)[n];
      if (!button || button.disabled) throw new Error("Flow Music: that take cannot be chosen yet");
      button.click();
      await press(/^Keep both$/); // the other choice deletes the take not picked
      await wait(2000);
      return window.music.state();
    },
    // id from state().songs. as: wav | mp3 | m4a | stems (a zip of the last split)
    async save(id, as = "mp3") {
      await escape();
      const row = rows().find((e) => e.querySelector(`a[href="/song/${id}"]`));
      if (!row) throw new Error(`Flow Music: no song ${id} on this page`);
      const menu = [...row.querySelectorAll("button")].find((e) => /^More options/.test(label(e)));
      if (!menu && as !== "stems") throw new Error("Flow Music: this song has no menu yet; choose a take first");
      const title = row.querySelector('a[href^="/song/"]').innerText.trim();
      const blob = await caught(async () => {
        if (as === "stems") return press(/^Download all stems$/);
        await press(null, menu);
        await press(/^Download$/);
        await press(new RegExp(`^${as}$`, "i"));
      });
      await escape();
      return agentPage.offer(blob, `${title.replace(/[^\p{L}\p{N}]+/gu, "-")}.${as === "stems" ? "zip" : as}`);
    },
  };
  return Object.keys(window.music);
})();
