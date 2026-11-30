// One shared player for the recorded project summaries (shared/audio/).
// A Listen button is a toggle: aria-pressed says whether its summary is playing.
// Starting one summary stops any other; leaving a day or closing the viewer stops it too.
window.AtlasListen = (() => {
  const player = new Audio();
  player.preload = "none";
  const PLAY = '<path d="M7 4.5v15l12-7.5z" fill="currentColor" stroke="none"/>';
  const PAUSE = '<path d="M8 5v14M16 5v14"/>';
  const icon = (on) => `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true" focusable="false">${on ? PAUSE : PLAY}</svg>`;
  const abs = (src) => new URL(src, document.baseURI).href;

  function sync() {
    const playing = !player.paused && !player.ended ? player.src : "";
    document.querySelectorAll("[data-listen]").forEach((button) => {
      const on = playing !== "" && abs(button.dataset.listen) === playing;
      button.setAttribute("aria-pressed", String(on));
      const svg = button.querySelector("svg");
      if (svg) svg.outerHTML = icon(on);
    });
  }
  ["pause", "ended", "error", "play"].forEach((type) => player.addEventListener(type, sync));

  return {
    /** Markup for a Listen toggle; `esc` escapes attribute text. */
    html: (src, esc) => `<button class="btn btn-ghost" type="button" data-listen="${esc(src)}" aria-pressed="false"><span><span class="lbl-full">Listen to summary</span><span class="lbl-short" aria-hidden="true">Listen</span></span> ${icon(false)}</button>`,
    toggle(button) {
      const url = abs(button.dataset.listen);
      if (player.src === url && !player.paused) return player.pause();
      if (player.src !== url) player.src = url;
      player.play().catch(sync);
    },
    stop() { if (!player.paused) player.pause(); },
  };
})();
