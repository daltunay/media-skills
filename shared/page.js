// Shared by the page scripts of clips and music. Load it into the page first.
(() => {
  const PART = 4.5e6; // OpenCode hands over files up to 5 MB and drops saves above about 10 MB
  window.agentPage = {
    // Uncovers one of the page's own file fields and names it "agent upload", for the browser's upload tool.
    field(input) {
      for (const old of document.querySelectorAll('[aria-label="agent upload"]')) old.removeAttribute("aria-label");
      input.setAttribute("aria-label", "agent upload");
      input.classList.remove("hidden");
      input.style.cssText = "display:block;position:fixed;top:0;left:0;z-index:2147483647";
      return input.accept.slice(0, 60);
    },
    // Shows one link per part of a finished file. Press each with the browser's own click: after the first file,
    // Chrome silently drops downloads no real click asked for.
    offer(blob, name) {
      document.getElementById("agent-save")?.remove();
      const bar = Object.assign(document.createElement("div"), { id: "agent-save" });
      bar.style.cssText = "position:fixed;top:0;left:0;right:0;z-index:2147483647;background:#fff;padding:12px;pointer-events:auto";
      const parts = Math.max(1, Math.ceil(blob.size / PART));
      for (let i = 0; i < parts; i++) {
        const link = Object.assign(document.createElement("a"), {
          href: URL.createObjectURL(blob.slice(i * PART, (i + 1) * PART, "application/octet-stream")),
          download: `${name}.part${i + 1}`,
          textContent: `agent save ${i + 1}`,
        });
        link.style.cssText = "display:inline-block;color:#000;margin-right:16px";
        bar.append(link);
      }
      document.body.append(bar);
      return { name, bytes: blob.size, parts };
    },
  };
})();
