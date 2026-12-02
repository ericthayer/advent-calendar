// Making Advent 2026: doors, trivia, reward and the fullscreen viewer.
// Depends on data.js (window.ADVENT), bento-core.js (window.Bento) and, optionally, GSAP.
// Testing: ?date=2026-12-10 pretends it's noon MST that day; ?at=2026-12-06T23:59:50-07:00
// starts the clock at that instant (watch a door open at midnight); ?reset clears progress.
(() => {
  const { config: C, projects: P, trivia: T, owner } = window.ADVENT;
  const B = window.Bento;
  const gsap = window.gsap;
  const reduced = B.reduced;
  const animate = !!gsap && !reduced;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const pad = (n) => String(n).padStart(2, "0");
  const byDay = (list) => Object.fromEntries(list.map((x) => [x.day, x]));
  // Escape text that goes inside an HTML attribute (alt text and titles can hold quotes).
  const esc = (v) => String(v).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const proj = byDay(P), quiz = byDay(T);
  // Easter eggs and the door 4 birthday page (eggs.js, birthday.js). Optional: no-ops if missing.
  const eggs = window.AtlasEggs || { init() {}, afterDoorOpen: () => Promise.resolve(), birthday: () => Promise.resolve() };

  // ---------- clock (MST, fixed UTC−7 in December) ----------
  const params = new URLSearchParams(location.search);
  const offsetMs = C.utcOffsetHours * 36e5;
  const loadedAt = Date.now();
  let base = null;
  if (params.get("at")) base = new Date(params.get("at")).getTime();
  else if (/^\d{4}-\d{2}-\d{2}$/.test(params.get("date") || "")) {
    const [y, m, d] = params.get("date").split("-").map(Number);
    base = Date.UTC(y, m - 1, d, 12) - offsetMs;
  }
  if (Number.isNaN(base)) base = null;
  const now = () => (base == null ? Date.now() : base + (Date.now() - loadedAt));
  const unlockAt = (d) => Date.UTC(C.year, C.month - 1, d) - offsetMs; // 12:00am MST
  const isUnlocked = (d) => now() >= unlockAt(d);
  const mst = (t) => new Date(t + offsetMs); // read with getUTC*()
  const weekday = (d) => new Date(Date.UTC(C.year, C.month - 1, d)).toLocaleDateString("en-US", { weekday: "long", timeZone: "UTC" });
  const dayLabel = (d) => `Dec ${pad(d)}`;
  const longDay = (d) => `December ${d}`;
  function until(ms) {
    if (ms <= 0) return "now";
    const s = Math.floor(ms / 1000), d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60);
    if (d) return `${d}d ${h}h`;
    if (h) return `${h}h ${pad(m)}m`;
    return `${m}m ${pad(s % 60)}s`;
  }

  // ---------- state (per browser) ----------
  B.store.prefix = `advent-${C.year}:`;
  if (params.has("reset")) { B.store.set("opened", []); B.store.set("answers", {}); }
  const opened = new Set(B.store.get("opened", []));
  const answers = B.store.get("answers", {});
  const save = () => { B.store.set("opened", [...opened]); B.store.set("answers", answers); };
  const stateOf = (d) => (opened.has(d) ? "open" : isUnlocked(d) ? "ready" : "locked");
  const answeredCount = () => Object.keys(answers).length;

  // ---------- generated art: door thumbnails always use it; the detail view shows project.image when set ----------
  function rng(seed) { let s = seed * 9301 + 49297; return () => ((s = (s * 9301 + 49297) % 233280) / 233280); }
  // A missing or broken image falls back to the generated art (see fallbackToArt below).
  const shot = (p, alt = "") => p.image ? `<img src="${esc(p.image)}" alt="${esc(alt)}" loading="lazy" decoding="async" width="1600" height="900" data-day="${p.day}">` : art(p);
  function fallbackToArt(e) {
    const img = e.target;
    if (!(img instanceof HTMLImageElement) || !img.dataset.day) return;
    const tpl = document.createElement("template");
    tpl.innerHTML = art(proj[+img.dataset.day]);
    const svg = tpl.content.firstElementChild;
    // The image carried the description; keep it on the art so screen readers still hear it.
    if (img.alt) { svg.removeAttribute("aria-hidden"); svg.setAttribute("role", "img"); svg.setAttribute("aria-label", img.alt); }
    img.replaceWith(svg);
  }
  function art(p) {
    const [bg, a, l, s] = p.palette, r = rng(p.day * 17), W = 640, H = 360;
    let g = "";
    switch (p.motif) {
      case "grid": for (let x = 0; x < 8; x++) for (let y = 0; y < 5; y++) { const c = r(); g += `<rect x="${40 + x * 72}" y="${20 + y * 66}" width="60" height="54" rx="${c > .8 ? 27 : 6}" fill="${c > .86 ? a : c > .7 ? l : s}" opacity="${c > .7 ? 1 : .35}"/>`; } break;
      case "type": g = `<text x="-12" y="300" font-family="Inter Tight, sans-serif" font-weight="600" font-size="300" letter-spacing="-18" fill="${l}">${p.title.slice(0, 2).toUpperCase()}</text><rect x="0" y="318" width="${W}" height="10" fill="${a}"/><path d="M560 0h80v80z" fill="${a}"/>`; break;
      case "blueprint": for (let i = 0; i <= 16; i++) g += `<path d="M${i * 40} 0V${H}" stroke="${s}" stroke-width=".8"/>`; for (let i = 0; i <= 9; i++) g += `<path d="M0 ${i * 40}H${W}" stroke="${s}" stroke-width=".8"/>`;
        g += `<rect x="80" y="80" width="300" height="200" fill="none" stroke="${l}" stroke-width="3"/><rect x="400" y="80" width="160" height="90" fill="${a}"/><rect x="400" y="190" width="160" height="90" fill="none" stroke="${l}" stroke-width="2"/><path d="M80 300h480" stroke="${a}" stroke-width="2" stroke-dasharray="6 6"/>`; break;
      case "bands": g = `<rect y="0" width="${W}" height="120" fill="${s}"/><rect y="150" width="${W}" height="90" fill="${a}"/><circle cx="470" cy="110" r="70" fill="${l}"/><rect x="60" y="270" width="220" height="36" rx="18" fill="${l}"/>`; break;
      case "strands": for (let i = 0; i < 16; i++) { const y0 = 380 - i * 6, y1 = 20 + i * 22; const d = `M-20 ${y0} C ${180 + i * 12} ${y0 - 50}, ${360 - i * 8} ${y1 + 120}, 660 ${y1}`;
          g += `<path d="${d}" fill="none" stroke="${s}" stroke-opacity=".7" stroke-width="1.2"/>`; if (i % 3 !== 1) g += `<path d="${d}" fill="none" stroke="${i % 2 ? a : l}" stroke-width="3" stroke-linecap="round" pathLength="100" stroke-dasharray="10 90" stroke-dashoffset="${-(i * 13) % 100}"><animate attributeName="stroke-dashoffset" from="${-(i * 13) % 100}" to="${-(i * 13) % 100 - 100}" dur="${4 + (i % 4)}s" repeatCount="indefinite"/></path>`; } break;
      case "mosaic": { const cols = [a, l, s, bg]; for (let x = 0; x < 3; x++) for (let y = 0; y < 3; y++) g += `<rect x="${110 + x * 142}" y="${20 + y * 110}" width="134" height="102" rx="10" fill="${cols[(x + y * 2 + Math.floor(r() * 4)) % 4]}" stroke="${s}"/>`; break; }
      case "layers": for (let i = 0; i < 5; i++) g += `<rect x="${150 + i * 34}" y="${60 + i * 26}" width="300" height="180" rx="18" fill="${i === 4 ? a : s}" opacity="${.35 + i * .16}" stroke="${l}" stroke-opacity=".3"/>`; break;
      case "orbit": g = `<circle cx="320" cy="180" r="130" fill="none" stroke="${l}" stroke-width="1.5"/><circle cx="320" cy="180" r="80" fill="none" stroke="${s}" stroke-dasharray="3 6"/>`;
        for (let i = 0; i < 9; i++) { const t = (i / 9) * Math.PI * 2 + r(); g += `<circle cx="${320 + 130 * Math.cos(t)}" cy="${180 + 130 * Math.sin(t)}" r="${5 + r() * 12}" fill="${i % 3 ? l : a}"/>`; }
        g += `<circle cx="320" cy="180" r="26" fill="${a}"/>`; break;
      case "blocks": { const cols = [a, l, s, P[8].palette[1]]; g = `<rect x="0" y="0" width="220" height="${H}" fill="${cols[0]}"/><rect x="220" y="0" width="420" height="200" fill="${cols[2]}"/><rect x="220" y="200" width="250" height="160" fill="${cols[3]}"/><text x="30" y="200" font-family="Georgia, serif" font-size="150" fill="${bg}">24</text>`; break; }
      case "gauge": g = `<path d="M150 260a170 170 0 0 1 340 0" fill="none" stroke="${l}" stroke-width="56" stroke-linecap="round" opacity=".25"/><path d="M150 260a170 170 0 0 1 270 -138" fill="none" stroke="${a}" stroke-width="56" stroke-linecap="round"/><rect x="250" y="290" width="140" height="32" rx="16" fill="${s}"/>`; break;
      case "cells": { const spans = [[0, 0, 3, 2], [3, 0, 2, 1], [5, 0, 1, 2], [3, 1, 2, 1], [0, 2, 2, 1], [2, 2, 4, 1]]; spans.forEach(([x, y, w, h], i) => { g += `<rect x="${30 + x * 98}" y="${24 + y * 106}" width="${w * 98 - 10}" height="${h * 106 - 10}" rx="18" fill="${[a, l, s][i % 3]}" opacity="${i === 0 ? 1 : .8}"/>`; }); break; }
      case "bars": for (let i = 0; i < 24; i++) { const h = 20 + Math.pow(r(), 2) * 240; g += `<rect x="${40 + i * 24}" y="${320 - h}" width="16" height="${h}" rx="3" fill="${i === 14 || i === 3 ? a : l}" opacity="${i === 14 || i === 3 ? 1 : .55}"/>`; } break;
      case "waves": for (let k = 0; k < 7; k++) { let d = `M0 ${120 + k * 32}`; for (let x = 0; x <= W; x += 20) d += ` L${x} ${120 + k * 32 + Math.sin(x / 60 + k * .7) * (18 + k * 3)}`; g += `<path d="${d}" fill="none" stroke="${k === 3 ? a : l}" stroke-width="${k === 3 ? 4 : 1.5}" opacity="${k === 3 ? 1 : .55}"/>`; }
        g += `<circle cx="510" cy="80" r="34" fill="${a}"/>`; break;
      case "rings": for (let i = 8; i > 0; i--) g += `<circle cx="320" cy="180" r="${i * 22}" fill="${i % 2 ? a : l}" opacity="${i % 2 ? 1 : .95}"/>`; g += `<circle cx="320" cy="180" r="14" fill="${bg}"/>`; break;
      case "timeline": g = `<path d="M40 200H600" stroke="${s}" stroke-width="2"/>`; for (let i = 0; i < 8; i++) { const x = 60 + i * 74, up = i % 2; g += `<circle cx="${x}" cy="200" r="7" fill="${i === 5 ? a : bg}" stroke="${l}" stroke-width="2"/><rect x="${x - 30}" y="${up ? 80 : 226}" width="60" height="${50 + r() * 40}" fill="${i === 5 ? a : s}" opacity=".85"/>`; } break;
      case "nodes": { const pts = Array.from({ length: 12 }, () => [60 + r() * 520, 40 + r() * 280]); pts.forEach((p1, i) => pts.slice(i + 1).forEach((p2) => { if (Math.hypot(p1[0] - p2[0], p1[1] - p2[1]) < 190) g += `<path d="M${p1[0]} ${p1[1]}L${p2[0]} ${p2[1]}" stroke="${s}" stroke-width="1.2"/>`; }));
        pts.forEach(([x, y], i) => (g += `<circle cx="${x}" cy="${y}" r="${i % 4 ? 6 : 12}" fill="${i % 4 ? l : a}"/>`)); break; }
      case "rows": for (let i = 0; i < 6; i++) g += `<rect x="70" y="${40 + i * 48}" width="500" height="36" rx="10" fill="${i === 1 ? s : l}" opacity="${i === 1 ? 1 : .12}"/><circle cx="96" cy="${58 + i * 48}" r="8" fill="${i === 1 ? l : a}"/><rect x="118" y="${52 + i * 48}" width="${120 + r() * 200}" height="12" rx="6" fill="${i === 1 ? l : a}" opacity="${i === 1 ? 1 : .6}"/>`; break;
      default: g = `<circle cx="320" cy="180" r="90" fill="${a}"/>`;
    }
    return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="${W}" height="${H}" fill="${bg}"/>${g}</svg>`;
  }

  // ---------- header ----------
  $$("[data-owner]").forEach((el) => (el.textContent = owner.name));
  $$("[data-year]").forEach((el) => (el.textContent = C.year));
  if (base != null) { const pp = $("#preview-pill"); pp.hidden = false; pp.lastElementChild.textContent = "Preview clock"; }
  function paintClock() {
    const t = mst(now());
    const h = t.getUTCHours(), ap = h < 12 ? "AM" : "PM";
    $("#now-label").textContent = `${t.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", timeZone: "UTC" })} · ${(h % 12) || 12}:${pad(t.getUTCMinutes())} ${ap} ${C.tzLabel}`;
  }

  // ---------- countdown dial: 24 ticks, one per day ----------
  const dial = $("#dial"), ticks = [];
  for (let k = 0; k < C.days; k++) {
    const a0 = (k / C.days) * 360 + 2, a1 = ((k + 1) / C.days) * 360 - 2;
    const t = B.svg("path", { d: B.arc(100, 100, 84, a0, a1), class: "tick", fill: "none", "stroke-linecap": "round" });
    t.style.strokeWidth = 9; dial.append(t); ticks.push(t);
  }
  function paintDial() {
    ticks.forEach((t, k) => t.classList.toggle("on", isUnlocked(k + 1)));
    const next = Array.from({ length: C.days }, (_, i) => i + 1).find((d) => !isUnlocked(d));
    if (!next) { $("#dial-label").textContent = "All doors"; $("#countdown").textContent = "Open"; $("#countdown-sub").textContent = "Happy holidays"; return; }
    $("#dial-label").textContent = `${dayLabel(next)} opens in`;
    $("#countdown").textContent = until(unlockAt(next) - now());
    $("#countdown-sub").textContent = `${weekday(next)} at 12:00am ${C.tzLabel}`;
  }

  // ---------- trivia orbit: 24 satellites ----------
  const sats = $("#sats"), ring = $(".orbit-ring");
  for (let d = 1; d <= C.days; d++) {
    const s = document.createElement("span");
    s.className = "sat"; s.style.cssText = `--s:${d % 6 === 0 ? 12 : 8}px;--a:${(360 / C.days) * (d - 1)}deg`;
    s.setAttribute("aria-hidden", "true"); sats.append(s);
  }
  new ResizeObserver(() => $$(".sat", sats).forEach((s) => s.style.setProperty("--rad", ring.offsetWidth / 2 + "px"))).observe(ring);

  // ---------- reward ring ----------
  const prize = $("#prize"), segs = [];
  for (let k = 0; k < C.days; k++) {
    const p = B.svg("path", { d: B.arc(100, 100, 84, (k / C.days) * 360 + 3, ((k + 1) / C.days) * 360 - 3), class: "seg" });
    prize.append(p); segs.push(p);
  }

  function paintProgress() {
    const n = answeredCount(), right = Object.values(answers).filter((a) => a.correct).length;
    $("#answered-count").textContent = n; $("#prize-count").textContent = n;
    $$(".sat", sats).forEach((s, i) => { const a = answers[i + 1]; s.classList.toggle("on", !!a); s.classList.toggle("off", !a); });
    segs.forEach((s, i) => { const a = answers[i + 1]; s.classList.toggle("on", !!a); s.classList.toggle("right", !!a?.correct); });
    const won = n >= C.days, claim = $("#claim"), card = $("#reward");
    claim.setAttribute("aria-disabled", String(!won));
    claim.tabIndex = won ? 0 : -1;
    if (won) claim.setAttribute("role", "button"); else claim.removeAttribute("role");
    $("#claim-label").textContent = won ? "Get your certificate" : `${C.days - n} to go`;
    $("#next-q").hidden = won;
    if (won && !card.classList.contains("is-won")) {
      card.classList.add("is-won");
      $("#reward-h").innerHTML = `All 24 answered. <em>Your free year of ${C.reward.name} is ready.</em>`;
      $("#reward-copy").textContent = `You got ${right} of 24 right. ${C.reward.blurb}`;
    }
    $("#reward-fine").textContent = `${right} correct so far. Progress is saved in this browser.`;
  }

  // ---------- certificate (loaded on demand) ----------
  const showCertificate = (preview) => {
    const right = Object.values(answers).filter((a) => a.correct).length;
    import("./certificate-dialog.js").then((m) => m.openCertificate({ correct: preview ? 21 : right, preview }));
  };
  $("#claim").addEventListener("click", (e) => {
    if (answeredCount() < C.days) return;
    e.preventDefault();
    showCertificate(false);
  });
  // ?certificate previews it (the real one once all 24 are answered).
  if (new URLSearchParams(location.search).has("certificate")) showCertificate(answeredCount() < C.days);

  // ---------- door wall ----------
  const FEATURES = new Set([1, 19, 24]); // big 2×2 doors; the other shapes are pinned in advent.css
  const wall = $("#wall");
  for (let d = 1; d <= C.days; d++) {
    const p = proj[d];
    const el = document.createElement("div");
    el.className = "door" + (FEATURES.has(d) ? " feature" : "");
    el.dataset.day = d;
    el.innerHTML = `
      <div class="inside">
        <div class="art">${art(p)}</div>
        <span class="day-tag">${dayLabel(d)}</span>
        <span class="quiz-dot quiz-only" aria-hidden="true"></span>
        <div class="meta"><small>${p.kind}${p.when ? " · " + p.when : ""}</small><b>${p.title}</b></div>
      </div>
      <div class="leaf" aria-hidden="true">
        <div class="top-row"><span class="pill"><span class="dot"></span>${dayLabel(d)}</span><span class="lock"><svg width="14" height="14"><use href="#i-lock"/></svg></span></div>
        <p class="when"><b>${weekday(d)}</b><span class="status"></span></p>
        <span class="num">${d}</span>
      </div>
      <button type="button"></button>`;
    el.querySelector("button").addEventListener("click", () => onDoor(d));
    wall.append(el);
  }
  const doorEl = (d) => wall.querySelector(`.door[data-day="${d}"]`);
  function paintDoor(d) {
    const el = doorEl(d), st = stateOf(d), p = proj[d], a = answers[d];
    el.classList.toggle("is-open", st === "open");
    el.classList.toggle("is-ready", st === "ready");
    el.classList.toggle("is-locked", st === "locked");
    const status = el.querySelector(".status");
    if (st === "ready") status.textContent = "Ready. Open it.";
    else if (st === "locked") { const ms = unlockAt(d) - now(); status.textContent = ms < 864e5 ? "Opens tonight at 12:00am" : `Opens in ${until(ms)}`; }
    el.querySelector(".leaf .lock").innerHTML = `<svg width="14" height="14"><use href="#${st === "ready" ? "i-gift" : "i-lock"}"/></svg>`;
    const dot = el.querySelector(".quiz-dot");
    dot.classList.toggle("done", !!a);
    dot.innerHTML = `<svg width="13" height="13"><use href="#${a ? "i-check" : "i-q"}"/></svg>`;
    const btn = el.querySelector("button");
    btn.setAttribute("aria-label",
      st === "open" ? `${longDay(d)}: ${p.title}. ${a ? "Question answered." : "Question not answered yet."} Open full screen.`
      : st === "ready" ? `${longDay(d)} is ready. Open the door.`
      : quizOn ? `${longDay(d)}, locked. Answer a Laws of UX question to open it early.`
      : `${longDay(d)}, locked until its date. Open it early.`);
  }
  const paintDoors = () => { for (let d = 1; d <= C.days; d++) paintDoor(d); };

  function openDoor(d) {
    opened.add(d); save();
    const el = doorEl(d), leaf = el.querySelector(".leaf"), artEl = el.querySelector(".inside .art");
    return new Promise((resolve) => {
      if (!animate) { paintDoor(d); return resolve(); }
      el.classList.add("is-opening");
      el.classList.remove("is-locked", "is-ready");
      gsap.timeline({ onComplete: () => { el.classList.remove("is-opening"); gsap.set([leaf, artEl], { clearProps: "transform" }); paintDoor(d); resolve(); } })
        .to(leaf, { rotateY: -14, duration: .18, ease: "power2.out" })
        .to(leaf, { rotateY: -108, duration: .85, ease: "power3.inOut" })
        .from(artEl, { scale: 1.18, duration: 1.1, ease: "power3.out" }, "<");
    });
  }

  async function onDoor(d) {
    const st = stateOf(d);
    if (st === "open") return openTheater(d);
    if (st === "ready") { await openDoor(d); await eggs.afterDoorOpen(d); return openTheater(d); }
    const answered = quizOn ? await askQuiz(d, "skip") : true;
    if (answered) { doorEl(d).scrollIntoView({ block: "nearest", behavior: reduced ? "auto" : "smooth" }); await openDoor(d); await eggs.afterDoorOpen(d); openTheater(d); }
  }

  // ---------- quiz on/off (per browser). Off: locked doors open early without a question ----------
  let quizOn = B.store.get("quiz", true) !== false;
  // One switch above the doors, one in the viewer, both showing the same choice.
  const quizToggles = [$("#quiz-toggle"), $("#theater-quiz")];
  function applyQuiz() {
    document.documentElement.dataset.quiz = quizOn ? "on" : "off";
    quizToggles.forEach((t) => t.setAttribute("aria-checked", String(quizOn)));
  }
  quizToggles.forEach((t) => t.addEventListener("click", () => { quizOn = !quizOn; B.store.set("quiz", quizOn); applyQuiz(); paintDoors(); }));
  applyQuiz();

  // ---------- trivia dialog (quiz.js) ----------
  const qd = $("#quiz");
  const quizDialog = window.AtlasQuiz.create({
    root: qd, questions: quiz, gsap, animate,
    copy: {
      pill: (d, q) => `${dayLabel(d)} · ${q.law}`,
      title: (d, mode) => (mode === "skip" ? `Open ${longDay(d)} early` : `${longDay(d)}'s law`),
      hint: (d, mode) => mode === "skip"
        ? `This door opens on its own ${weekday(d)} at 12:00am ${C.tzLabel}. Answer one question to open it now. Right or wrong, it counts toward the reward.`
        : "Right or wrong, any answer counts toward your free year of Univia.",
      done: (d, mode) => (mode === "skip" ? `Open ${longDay(d)}` : "Done"),
    },
    onAnswer: (d, result) => {
      answers[d] = result; save();
      paintProgress(); paintDoor(d); refreshSlide(d);
      return answeredCount();
    },
  });
  const askQuiz = (d, mode) => quizDialog.ask(d, mode);

  $("#next-q").addEventListener("click", () => {
    const d = Array.from({ length: C.days }, (_, i) => i + 1).find((x) => !answers[x]);
    if (d) onDoorQuestion(d);
  });
  async function onDoorQuestion(d) {
    if (stateOf(d) === "locked") return onDoor(d);
    await askQuiz(d, "inline");
  }

  // ---------- theater: fullscreen carousel ----------
  const th = $("#theater"), track = $("#track"), dots = $("#dots"), ambient = $("#ambient");
  let list = [], idx = 0;
  function slideHTML(d) {
    const p = proj[d], q = quiz[d], a = answers[d];
    // Narrow slides show a one-word label; the full label stays in the accessible name.
    const shortLabel = (text) => /^visit\b/i.test(text) ? "Visit" : /github/i.test(text) ? "GitHub" : text;
    const visitLink = (href, text) => `<a class="btn btn-ghost" href="${esc(href)}" target="_blank" rel="noopener"><span><span class="lbl-full">${esc(text)}</span><span class="lbl-short" aria-hidden="true">${esc(shortLabel(text))}</span><span class="sr-only"> (opens in a new tab)</span></span><svg class="ext" width="14" height="14" aria-hidden="true" focusable="false"><use href="#i-arrow"/></svg></a>`;
    const visits = p.links ? p.links.map((l) => visitLink(l.href, l.label))
      : p.href ? [visitLink(p.href, `Visit ${new URL(p.href).hostname}`)] : [];
    if (p.repo) visits.push(visitLink(p.repo.href, p.repo.label));
    if (p.audio) visits.push(AtlasListen.html(p.audio, esc));
    if (window.AtlasBirthday && d === AtlasBirthday.day) visits.push(`<button class="btn btn-amber" type="button" data-bday>Birthday bonus</button>`);
    const visit = visits.length > 1 ? `<div class="visits">${visits.join("")}</div>` : visits.join("");
    return `<article class="slide" data-day="${d}" aria-roledescription="slide" aria-label="${esc(`${longDay(d)}: ${p.title}`)}">
      <div class="frame">${shot(p, p.imageAlt || `Screenshot of ${p.title}`)}<span class="shine"></span></div>
      <div class="copy">
        <div><span class="k">${dayLabel(d)} · ${p.kind}${p.when ? " · " + p.when : ""}${p.client ? " · Client work" : ""}</span><h2>${p.title}</h2>
          <div class="detail" id="detail-${d}"><p>${p.summary}</p>
          <div class="tags">${p.tags.map((t) => `<span>${t}</span>`).join("")}</div></div>
          <button class="more" type="button" aria-expanded="false" aria-controls="detail-${d}">More<span class="sr-only"> about ${esc(p.title)}</span></button></div>
        <div class="side">${visit}
          <div class="inline-quiz quiz-only${a ? " done" : ""}">${a
            ? `<p><b>${a.correct ? "You got" : "You answered"} ${q.law}.</b> <a href="${q.url}" target="_blank" rel="noopener" style="color:var(--amber)">Read more ↗</a></p>`
            : `<p>Today's law: <b>${q.law}</b><span class="quiz-pitch">. Answer its question to count it toward your free year of Univia.</span></p><button class="btn btn-amber" type="button" data-ask="${d}"><span>Answer<span class="quiz-pitch"> the question</span></span></button>`}
          </div>
        </div>
      </div>
    </article>`;
  }
  function refreshSlide(d) {
    const s = track.querySelector(`.slide[data-day="${d}"]`);
    if (!s) return;
    const fresh = document.createElement("div"); fresh.innerHTML = slideHTML(d);
    s.querySelector(".side").replaceWith(fresh.querySelector(".side"));
    if (s.getAttribute("aria-current") !== "true") $$("a, button", s).forEach((el) => (el.tabIndex = -1));
  }
  function buildTheater() {
    list = [...opened].sort((a, b) => a - b);
    track.innerHTML = list.map(slideHTML).join("");
    dots.innerHTML = list.map((d) => `<button type="button" data-go="${d}" aria-label="${longDay(d)}"></button>`).join("");
  }
  function frameOf(d) { return track.querySelector(`.slide[data-day="${d}"] .frame`); }
  function setIndex(i, { instant = false } = {}) {
    if (Math.max(0, Math.min(list.length - 1, i)) !== idx) AtlasListen.stop();
    idx = Math.max(0, Math.min(list.length - 1, i));
    const slides = $$(".slide", track), d = list[idx];
    slides.forEach((s, k) => {
      const current = k === idx;
      s.setAttribute("aria-current", String(current));
      // Side slides are dimmed and their copy is hidden: keep their links out of the tab order
      // and the accessibility tree, but leave them clickable so a tap still moves to that day.
      if (current) s.removeAttribute("aria-hidden"); else s.setAttribute("aria-hidden", "true");
      $$("a, button", s).forEach((el) => (current ? el.removeAttribute("tabindex") : (el.tabIndex = -1)));
    });
    // Arrowing away while focus sat on the old slide's link would strand it in hidden content.
    if (document.activeElement?.closest(".slide[aria-hidden='true']")) $("#theater-close").focus();
    $$("button", dots).forEach((b, k) => b.setAttribute("aria-current", String(k === idx)));
    const x = -(slides[idx].offsetLeft - slides[0].offsetLeft);
    if (animate && !instant) {
      gsap.to(track, { x, duration: .75, ease: "power3.out" });
      gsap.fromTo(slides[idx].querySelector(".copy"), { y: 16 }, { y: 0, duration: .6, ease: "power3.out" });
    } else if (gsap) gsap.set(track, { x }); else track.style.transform = `translateX(${x}px)`;
    ambient.innerHTML = shot(proj[d]);
    if (animate) gsap.fromTo(ambient, { opacity: 0 }, { opacity: .45, duration: .8 });
    $("#theater-pill").lastElementChild.textContent = `${dayLabel(d)} · ${idx + 1} of ${list.length} open`;
    $("#prev").disabled = idx === 0; $("#next").disabled = idx === list.length - 1;
  }

  // Snapshots are square-cornered (the door's art is rounded by its .inside parent), so the
  // corners are drawn on the snapshot images themselves, eased from source to target radius.
  // Clipping the group instead crops the art as the aspect ratio changes.
  const radiusOf = (el) => getComputedStyle(el.closest(".inside, .frame") || el).borderRadius;
  function withTransition(update, { from, to } = {}) {
    if (!document.startViewTransition || reduced) { update(); return Promise.resolve(); }
    const r0 = from && radiusOf(from);
    let r1;
    if (from) from.style.viewTransitionName = "day-art";
    const vt = document.startViewTransition(() => {
      if (from) from.style.viewTransitionName = "";
      update();
      const target = typeof to === "function" ? to() : to;
      if (target) { target.style.viewTransitionName = "day-art"; r1 = radiusOf(target); }
    });
    vt.ready.then(() => {
      if (!r0 || !r1) return;
      for (const part of ["old", "new"]) {
        document.documentElement.animate({ borderRadius: [r0, r1] },
          { duration: 600, easing: "cubic-bezier(.22, 1, .36, 1)", fill: "both", pseudoElement: `::view-transition-${part}(day-art)` });
      }
    }).catch(() => {});
    return vt.finished.finally(() => $$("[style*='view-transition-name']").forEach((el) => (el.style.viewTransitionName = "")));
  }

  function openTheater(d) {
    buildTheater();
    const doorArt = doorEl(d).querySelector(".inside .art");
    const show = () => { th.showModal(); document.documentElement.style.overflow = "hidden"; setIndex(list.indexOf(d), { instant: true }); };
    withTransition(show, { from: doorArt, to: () => frameOf(d) }).then(() => {
      if (!document.startViewTransition && animate) gsap.from(".stage", { opacity: 0, scale: .97, duration: .5, ease: "power3.out" });
      $("#theater-close").focus();
    });
  }
  let closing = false;
  function closeTheater() {
    if (closing || !th.open) return;
    closing = true;
    const d = list[idx], door = doorEl(d);
    door.scrollIntoView({ block: "center" });
    // The flying art sits above the page, so the door's labels would pop in when it lands.
    // Hide them in the snapshot and fade them in once the morph finishes.
    const land = () => { th.close(); door.classList.add("is-landing"); };
    withTransition(land, { from: frameOf(d), to: door.querySelector(".inside .art") })
      .then(() => door.querySelector("button").focus())
      .finally(() => { closing = false; requestAnimationFrame(() => door.classList.remove("is-landing")); });
  }
  // Every close, including one the browser forces on a repeated Escape, unlocks the page
  // scroll and puts focus back on the door that was showing.
  th.addEventListener("close", () => {
    AtlasListen.stop();
    document.documentElement.style.overflow = "";
    if (!closing) doorEl(list[idx]).querySelector("button").focus();
  });
  $("#theater-close").addEventListener("click", closeTheater);
  th.addEventListener("cancel", (e) => { e.preventDefault(); closeTheater(); });
  track.addEventListener("error", fallbackToArt, true);
  ambient.addEventListener("error", fallbackToArt, true);
  $("#prev").addEventListener("click", () => setIndex(idx - 1));
  $("#next").addEventListener("click", () => setIndex(idx + 1));
  dots.addEventListener("click", (e) => { const b = e.target.closest("[data-go]"); if (b) setIndex(list.indexOf(+b.dataset.go)); });
  track.addEventListener("click", (e) => {
    const ask = e.target.closest("[data-ask]");
    if (ask) return askQuiz(+ask.dataset.ask, "inline");
    const more = e.target.closest(".slide[aria-current=\"true\"] .more");
    if (more) {
      const open = more.getAttribute("aria-expanded") !== "true";
      more.setAttribute("aria-expanded", String(open));
      more.firstChild.textContent = open ? "Less" : "More";
      return;
    }
    const bday = e.target.closest("[data-bday]");
    if (bday) return eggs.birthday(bday);
    const listen = e.target.closest("[data-listen]");
    if (listen) return AtlasListen.toggle(listen);
    const s = e.target.closest(".slide");
    if (s && s.getAttribute("aria-current") !== "true") setIndex(list.indexOf(+s.dataset.day));
  });
  th.addEventListener("keydown", (e) => {
    if (qd.open) return;
    if (e.key === "ArrowRight") { e.preventDefault(); setIndex(idx + 1); }
    if (e.key === "ArrowLeft") { e.preventDefault(); setIndex(idx - 1); }
  });
  let sx = null;
  $("#viewport").addEventListener("pointerdown", (e) => (sx = e.clientX));
  $("#viewport").addEventListener("pointerup", (e) => { if (sx == null) return; const dx = e.clientX - sx; sx = null; if (Math.abs(dx) > 50) setIndex(idx + (dx < 0 ? 1 : -1)); });
  addEventListener("resize", () => { if (th.open) setIndex(idx, { instant: true }); });

  // ---------- start over ----------
  const reset = $("#reset"), resetStart = $("#reset-start"), resetConfirm = $("#reset-confirm");
  function askReset(on) {
    reset.classList.toggle("is-asking", on);
    resetConfirm.hidden = !on;
    resetStart.setAttribute("aria-expanded", String(on));
    if (on) {
      $("#reset-count").textContent = answeredCount();
      if (animate) gsap.from(resetConfirm, { y: 10, opacity: 0, duration: .4, ease: "power3.out" });
      $("#reset-no").focus();
    } else resetStart.focus();
  }
  resetStart.addEventListener("click", () => askReset(true));
  $("#reset-no").addEventListener("click", () => askReset(false));
  resetConfirm.addEventListener("keydown", (e) => { if (e.key === "Escape") askReset(false); });
  $("#reset-yes").addEventListener("click", () => {
    B.store.set("opened", []); B.store.set("answers", {});
    const url = new URL(location.href); url.searchParams.delete("reset");
    const go = () => location.replace(url);
    const leaves = $$(".door.is-open .leaf", wall);
    if (!animate || !leaves.length) return go();
    // Swing the open doors shut, then reload into a fresh calendar.
    leaves.forEach((l) => (l.style.visibility = "visible"));
    gsap.fromTo(leaves, { rotateY: -108 }, { rotateY: 0, duration: .6, ease: "power3.inOut", stagger: .04, onComplete: go });
  });

  // ---------- midnight: open the new door ----------
  let unlockedCount = Array.from({ length: C.days }, (_, i) => i + 1).filter(isUnlocked).length;
  function latestUnlocked() { for (let d = C.days; d >= 1; d--) if (isUnlocked(d)) return d; return 0; }
  // Days before today are already open, as in Tower and Boardwalk; only today's door waits to swing open.
  function openPastDays() {
    const today = latestUnlocked();
    let added = false;
    for (let d = 1; d < today; d++) if (!opened.has(d)) { opened.add(d); added = true; }
    if (added) save();
  }
  async function autoOpen(d, message) {
    if (!d || opened.has(d) || th.open || qd.open) return;
    doorEl(d).scrollIntoView({ block: "center", behavior: reduced ? "auto" : "smooth" });
    await new Promise((r) => setTimeout(r, reduced ? 0 : 500));
    await openDoor(d);
    B.toast(message);
    await eggs.afterDoorOpen(d);
  }
  function tick() {
    paintClock(); paintDial();
    const n = Array.from({ length: C.days }, (_, i) => i + 1).filter(isUnlocked).length;
    if (n !== unlockedCount) { unlockedCount = n; openPastDays(); paintDoors(); autoOpen(latestUnlocked(), `It's midnight. ${longDay(latestUnlocked())} is open.`); }
    else $$(".door.is-locked", wall).forEach((el) => paintDoor(+el.dataset.day));
  }

  // ---------- boot ----------
  openPastDays();
  paintClock(); paintDial(); paintDoors(); paintProgress();
  eggs.init({
    store: B.store,
    isOpen: (d) => opened.has(d),
    isBirthday: () => { const t = mst(now()); return t.getUTCMonth() === C.month - 1 && t.getUTCDate() === (window.AtlasBirthday?.day ?? 0); },
  });
  B.spotlight(".door");
  B.magnetic(".btn-amber", .18);
  B.reveal(".reveal");
  if (animate) {
    gsap.from(".door", { y: 26, opacity: 0, rotateX: -10, transformOrigin: "50% 100%", duration: .7, ease: "power3.out", stagger: { each: .035, grid: "auto", from: "start" }, clearProps: "transform,opacity" });
    // Numerals slide in from past the bottom-right corner, oversized, and settle smaller so they read.
    gsap.from(".leaf .num", { scale: 1.4, xPercent: 22, yPercent: 22, opacity: 0, duration: 1.2, ease: "expo.out", delay: .2, stagger: { each: .035, grid: "auto", from: "start" }, clearProps: "transform,opacity" });
    gsap.from(".hero-num", { scale: 1.3, xPercent: 16, yPercent: 16, opacity: 0, duration: 1.4, ease: "expo.out", delay: .1, clearProps: "transform,opacity" });
    gsap.from(".c-hero h1 > span, .c-hero h1", { y: 20, opacity: 0, duration: .8, ease: "power3.out", stagger: .08 });
  }
  setInterval(tick, 1000);
  // Today's door opens by itself on the first visit after midnight.
  const today = latestUnlocked();
  if (today && !opened.has(today)) setTimeout(() => autoOpen(today, `${longDay(today)} is open. Merry making.`), animate ? 1300 : 0);
})();
