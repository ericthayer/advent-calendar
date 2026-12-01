// birthday.js: the door 4 bonus. December 4 is Eric's birthday, so door 4 opens onto a
// full-page celebration before its project. Content lives in data.js (ADVENT.birthday).
// Layout: one full-bleed orange poster (no cards), so it reads differently from the calendar.
// Exposes window.AtlasBirthday: open(opener) -> Promise (resolves on close), confetti().
// A native modal <dialog> traps focus and closes on Escape; focus returns to the opener.
(() => {
  const data = window.ADVENT && window.ADVENT.birthday;
  if (!data) return;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const pad = (n) => String(n).padStart(2, "0");

  const el = (tag, props = {}, kids = []) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) {
      if (k === "text") n.textContent = v;
      else if (k === "class") n.className = v;
      else n.setAttribute(k, v);
    }
    n.append(...kids);
    return n;
  };
  const icon = (id, size = 18) => {
    const ns = "http://www.w3.org/2000/svg";
    const s = document.createElementNS(ns, "svg"), u = document.createElementNS(ns, "use");
    s.setAttribute("width", size); s.setAttribute("height", size); s.setAttribute("aria-hidden", "true"); s.setAttribute("focusable", "false");
    u.setAttribute("href", `#${id}`); s.append(u);
    return s;
  };
  const pill = (text) => el("span", { class: "pill" }, [el("span", { class: "dot" }), el("span", { text })]);

  // ---------- markup (built once, on first open) ----------
  let dlg, status, flame, wishBtn, resolveClose = null, opener = null;
  function build() {
    const day = pad(data.day), t = data.onThisDay;
    status = el("p", { class: "sr-only", role: "status", "aria-live": "polite" });
    const close = el("button", { class: "bday-x", type: "button", "aria-label": "Close the birthday page" }, [icon("i-close", 18)]);
    close.addEventListener("click", () => dlg.close());

    // Cake: three tiers of bento blocks, one candle.
    flame = el("span", { class: "bday-flame" });
    const cake = el("div", { class: "bday-cake", "aria-hidden": "true" }, [
      el("span", { class: "bday-candle" }, [flame]),
      el("span", { class: "tier t1" }), el("span", { class: "tier t2" }), el("span", { class: "tier t3" }),
    ]);
    wishBtn = el("button", { class: "btn btn-amber", type: "button", "aria-pressed": "false" }, [el("span", { text: "Blow out the candle" })]);
    wishBtn.addEventListener("click", wish);

    const facts = el("ol", { class: "bday-facts" }, data.tidbits.map((f) =>
      el("li", { class: f.placeholder ? "is-placeholder" : "" }, [el("small", { text: f.label }), el("span", { text: f.text })])));
    const also = el("ul", { class: "bday-also" }, t.also.map((p) => el("li", {}, [el("b", { text: p.name }), el("span", { text: String(p.year) })])));

    const toDoor = el("button", { class: "btn bday-go", type: "button" }, [el("span", { text: `See door ${data.day}` }), icon("i-right", 16)]);
    toDoor.addEventListener("click", () => dlg.close());

    // One full-bleed poster, no cards: headline and cake up top, two text columns under a hairline.
    const label = (text) => el("p", { class: "bday-label", text });
    dlg = el("dialog", { id: "bday", class: "bday", "aria-labelledby": "bday-h", "aria-describedby": "bday-lede" }, [
      el("div", { class: "bday-confetti", "aria-hidden": "true" }),
      el("span", { class: "b-num", "aria-hidden": "true", text: day }),
      el("div", { class: "bday-wrap" }, [
        el("header", { class: "bday-top" }, [pill(`Dec ${day} · Door ${data.day} bonus`), close]),
        el("section", { class: "bday-hero", "aria-labelledby": "bday-h" }, [
          el("div", { class: "bday-hero-copy" }, [
            label(`December ${data.day} · It's a birthday`),
            el("h2", { id: "bday-h", text: data.headline }),
            el("p", { id: "bday-lede", class: "b-lede", text: data.lede }),
          ]),
          el("div", { class: "bday-wish", role: "group", "aria-label": "Birthday cake" }, [cake, wishBtn]),
        ]),
        el("div", { class: "bday-cols" }, [
          el("section", { class: "bday-otd", "aria-labelledby": "bday-otd" }, [
            label("On this day"),
            el("h3", { id: "bday-otd", text: t.title }),
            el("p", { text: t.body }),
            el("p", { class: "b-muted", text: t.bowling }),
            label(`Also born December ${data.day}`),
            also,
            ...(t.alsoNote ? [el("p", { class: "b-muted b-note", text: t.alsoNote })] : []),
            ...(t.art ? [el("img", { class: "bday-art", src: t.art.src, alt: t.art.alt, width: t.art.width, height: t.art.height, loading: "lazy", decoding: "async" })] : []),
          ]),
          el("section", { class: "bday-about", "aria-labelledby": "bday-about" }, [
            label(`About ${data.name}`),
            el("h3", { id: "bday-about", text: `A few things about ${data.name}` }),
            facts,
          ]),
        ]),
        el("footer", { class: "bday-foot" }, [el("span", { text: "Made with care, on the calendar he built." }), toDoor]),
      ]),
      status,
    ]);
    dlg.addEventListener("close", onClose);
    document.body.append(dlg);
  }

  function wish() {
    const out = wishBtn.getAttribute("aria-pressed") === "true";
    wishBtn.setAttribute("aria-pressed", String(!out));
    dlg.classList.toggle("is-wished", !out);
    wishBtn.firstChild.textContent = out ? "Blow out the candle" : "Light it again";
    status.textContent = out ? "The candle is lit again." : "Wish made. We won't ask what it was.";
    if (!out) confetti(36);
  }

  // ---------- confetti: small bento tiles in the Atlas palette ----------
  // No orange: the page itself is orange, so orange confetti would vanish.
  const COLORS = ["#ffffff", "#f7a928", "#1f5bff", "#0e0e0c", "#ffe8dc"];
  function confetti(n = 70) {
    const gsap = window.gsap;
    if (reduced || !gsap || !dlg) return;
    const layer = dlg.querySelector(".bday-confetti"), W = innerWidth, H = innerHeight;
    for (let i = 0; i < n; i++) {
      const s = el("i");
      const size = 6 + Math.random() * 10;
      s.style.cssText = `width:${size}px;height:${size * (Math.random() > .5 ? 1 : .55)}px;background:${COLORS[i % COLORS.length]};border-radius:${Math.random() > .6 ? "50%" : "3px"}`;
      layer.append(s);
      gsap.fromTo(s, { x: W * Math.random(), y: -30 - Math.random() * H * .3, rotate: Math.random() * 360 },
        { y: H + 40, x: `+=${(Math.random() - .5) * 240}`, rotate: `+=${360 + Math.random() * 540}`,
          duration: 2.4 + Math.random() * 1.8, delay: Math.random() * .5, ease: "power1.in", onComplete: () => s.remove() });
    }
  }

  function intro() {
    const gsap = window.gsap;
    if (reduced || !gsap) return;
    gsap.from(dlg.querySelectorAll(".bday-hero-copy > *, .bday-wish, .bday-cols > section, .bday-foot"), { y: 28, opacity: 0, duration: .8, ease: "power3.out", stagger: .07, clearProps: "transform,opacity" });
    gsap.from(dlg.querySelector(".b-num"), { scale: 1.3, xPercent: 16, yPercent: 16, opacity: 0, duration: 1.4, ease: "expo.out", delay: .1, clearProps: "transform,opacity" });
  }

  function onClose() {
    document.documentElement.classList.remove("bday-open");
    if (!document.querySelector("dialog[open]")) document.documentElement.style.overflow = "";
    if (opener && opener.isConnected) opener.focus();
    const done = resolveClose; resolveClose = null; opener = null;
    if (done) done();
  }

  function open(from = document.activeElement) {
    if (!dlg) build();
    if (dlg.open) return Promise.resolve();
    opener = from instanceof HTMLElement ? from : null;
    dlg.classList.remove("is-wished");
    wishBtn.setAttribute("aria-pressed", "false"); wishBtn.firstChild.textContent = "Blow out the candle";
    status.textContent = "";
    dlg.showModal();
    dlg.scrollTop = 0;
    document.documentElement.style.overflow = "hidden";
    document.documentElement.classList.add("bday-open");
    // Land focus on the heading so screen readers start with the greeting, not the close button.
    const h = dlg.querySelector("#bday-h"); h.tabIndex = -1; h.focus({ preventScroll: true });
    intro(); confetti();
    return new Promise((r) => (resolveClose = r));
  }

  window.AtlasBirthday = { open, confetti, day: data.day };
})();
