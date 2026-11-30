// eggs.js: Atlas easter eggs, each one a Law of UX you can feel.
//   CHUNK  Miller's Law: the 24 satellites regroup into four chunks of six. Or tap the orbit 7 times.
//   WIRE   Aesthetic-Usability Effect: the page drops its looks for a few seconds. Or tap the big 24 three times.
//   DUDE   Replays the door 4 birthday page (birthday.js). So does ?birthday.
// Codes are typed anywhere on the page, outside dialogs and form fields. Found eggs are saved per browser.
// advent.js calls AtlasEggs.init(app) at boot and AtlasEggs.afterDoorOpen(d) when a door first opens.
(() => {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const EGGS = ["chunk", "wire", "birthday"];
  let app = null;

  // ---------- found-egg tally ----------
  const found = () => new Set(app.store.get("eggs", []));
  function mark(id) {
    const f = found(), fresh = !f.has(id);
    f.add(id); app.store.set("eggs", [...f]);
    return { fresh, n: f.size, of: EGGS.length };
  }
  const tally = ({ n, of }) => (n >= of ? "All eggs found." : `Egg ${n} of ${of}.`);

  // ---------- Miller's Law: four chunks of six ----------
  let chunked = false;
  function chunk() {
    const sats = [...document.querySelectorAll("#sats .sat")];
    if (!sats.length || chunked) return;
    chunked = true;
    const gsap = window.gsap, home = sats.map((s) => s.style.getPropertyValue("--a"));
    // Six per group, packed into a 50° arc around 45°, 135°, 225° and 315°.
    const target = (i) => `${Math.floor(i / 6) * 90 + 20 + (i % 6) * 10}deg`;
    const go = (to, dur) => sats.forEach((s, i) => {
      const v = to(i);
      if (gsap && !reduced) gsap.to(s, { "--a": v, duration: dur, ease: "power3.inOut", delay: (i % 6) * .025 });
      else s.style.setProperty("--a", v);
    });
    go(target, 1.1);
    document.querySelector(".c-orbit")?.classList.add("is-chunked");
    const r = mark("chunk");
    window.Bento.toast(`Miller's Law: 24 is a lot to hold. Four chunks of six is easy. ${tally(r)}`);
    setTimeout(() => {
      go((i) => home[i], 1.2);
      document.querySelector(".c-orbit")?.classList.remove("is-chunked");
      setTimeout(() => (chunked = false), 1300);
    }, 4200);
  }

  // ---------- Aesthetic-Usability Effect: the page without its looks ----------
  let wireTimer = 0;
  function wire() {
    const root = document.documentElement;
    if (root.classList.contains("egg-wire")) return unwire();
    root.classList.add("egg-wire");
    const r = mark("wire");
    window.Bento.toast(`Aesthetic-Usability Effect: good looks make things feel easier. Here's the page without them. ${tally(r)}`);
    clearTimeout(wireTimer); wireTimer = setTimeout(unwire, 7000);
  }
  function unwire() { clearTimeout(wireTimer); document.documentElement.classList.remove("egg-wire"); }
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && document.documentElement.classList.contains("egg-wire")) unwire(); });

  // ---------- birthday ----------
  function birthday(opener) {
    if (!window.AtlasBirthday) return Promise.resolve();
    mark("birthday");
    return window.AtlasBirthday.open(opener);
  }
  // First time door 4 opens (any way: midnight, a tap, or early with a question), and once on
  // December 4 itself even if the door was opened early. Resolves when the page closes.
  function afterDoorOpen(d) {
    if (!app || !window.AtlasBirthday || d !== window.AtlasBirthday.day) return Promise.resolve();
    const seen = app.store.get("bday", {});
    if (seen.door && !(app.isBirthday() && !seen.day)) return Promise.resolve();
    app.store.set("bday", { door: true, day: seen.day || app.isBirthday() });
    return birthday();
  }

  // ---------- typed codes ----------
  const CODES = { CHUNK: chunk, WIRE: wire, DUDE: () => birthday() };
  const longest = Math.max(...Object.keys(CODES).map((c) => c.length));
  let typed = "";
  document.addEventListener("keydown", (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey || e.key.length !== 1) return;
    if (document.querySelector("dialog[open]") || e.target.closest?.("input, textarea, select, [contenteditable]")) return;
    typed = (typed + e.key.toUpperCase()).slice(-longest);
    const hit = Object.keys(CODES).find((c) => typed.endsWith(c));
    if (hit) { typed = ""; CODES[hit](); }
  });

  // ---------- taps (touch screens have no keyboard) ----------
  function taps(el, need, fn, hit = () => true) {
    if (!el) return;
    let n = 0, t = 0;
    el.addEventListener("click", (e) => {
      if (e.target.closest("a, button") || !hit(e)) return;
      n = performance.now() - t < 600 ? n + 1 : 1; t = performance.now();
      if (n >= need) { n = 0; fn(); }
    });
  }

  function init(a) {
    app = a;
    taps(document.querySelector(".c-orbit"), 7, chunk);
    // The hero numeral ignores the pointer, so test the tap against its box.
    const num = document.querySelector(".hero-num");
    taps(document.querySelector(".c-hero"), 3, wire, (e) => {
      const b = num.getBoundingClientRect();
      return e.clientX >= b.left && e.clientX <= b.right && e.clientY >= b.top && e.clientY <= b.bottom;
    });
    const seen = app.store.get("bday", {});
    if (new URLSearchParams(location.search).has("birthday")) setTimeout(() => birthday(), 600);
    // On December 4, a door 4 opened early still gets its party, once.
    else if (app.isBirthday() && app.isOpen(window.AtlasBirthday?.day) && !seen.day) {
      app.store.set("bday", { door: true, day: true });
      setTimeout(() => birthday(), 900);
    }
  }

  window.AtlasEggs = { init, afterDoorOpen, birthday };
})();
