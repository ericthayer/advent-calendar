// Atlas: the Laws of UX question dialog. Classic script, exposes window.AtlasQuiz.create().
// Markup lives in index.html (#quiz). advent.js owns the data, storage and door state;
// this file owns the dialog: rendering, the hint disclosure, grading and the result view.
(() => {
  const KEYS = "ABCDEFGH";

  /**
   * @typedef {{ law: string, q: string, options: string[], answer: number, url: string }} Question
   * @typedef {"skip" | "inline"} Mode
   * @typedef {{
   *   root: HTMLDialogElement,
   *   questions: Record<number, Question>,
   *   gsap?: any, animate: boolean,
   *   copy: { pill(d: number, q: Question): string, title(d: number, mode: Mode): string, hint(d: number, mode: Mode): string, done(d: number, mode: Mode): string },
   *   onAnswer(d: number, result: { choice: number, correct: boolean }): number
   * }} QuizOptions
   * @param {QuizOptions} o
   * @returns {{ ask(d: number, mode: Mode): Promise<boolean> }}
   */
  function create({ root, questions, gsap, animate, copy, onAnswer }) {
    const $ = (s) => root.querySelector(s);
    const form = $("#quiz-form"), list = $("#quiz-options"), result = $("#quiz-result"), status = $("#quiz-status");
    const submit = $("#quiz-submit"), later = $("#quiz-later"), info = $("#quiz-info"), why = $("#quiz-why");
    /** @type {{ d: number, mode: Mode, answered: boolean, resolve?: (v: boolean) => void } | null} */
    let state = null;

    // ---------- hint disclosure (button + panel, light-dismiss, Escape) ----------
    const hintOpen = () => info.getAttribute("aria-expanded") === "true";
    function setHint(open, { refocus = false } = {}) {
      info.setAttribute("aria-expanded", String(open));
      why.hidden = !open;
      if (open && animate) gsap.from(why, { y: -6, opacity: 0, duration: .25, ease: "power2.out" });
      if (refocus) info.focus();
    }
    info.addEventListener("click", () => setHint(!hintOpen()));
    // Escape closes the hint first, the dialog second.
    root.addEventListener("cancel", (e) => { if (hintOpen()) { e.preventDefault(); setHint(false, { refocus: true }); } });
    root.addEventListener("keydown", (e) => { if (e.key === "Escape" && hintOpen()) { e.preventDefault(); setHint(false, { refocus: true }); } }, true);
    root.addEventListener("pointerdown", (e) => { if (hintOpen() && !why.contains(e.target) && !info.contains(e.target)) setHint(false); });

    // ---------- options ----------
    function option(d, i, text) {
      const label = document.createElement("label");
      label.className = "opt";
      label.htmlFor = `opt-${d}-${i}`;
      const input = Object.assign(document.createElement("input"), { type: "radio", name: "opt", id: label.htmlFor, value: String(i) });
      const key = Object.assign(document.createElement("span"), { className: "opt-key", textContent: KEYS[i] });
      key.setAttribute("aria-hidden", "true");
      const body = Object.assign(document.createElement("span"), { className: "opt-text", textContent: text });
      const tag = Object.assign(document.createElement("span"), { className: "opt-tag" });
      label.append(input, key, body, tag);
      return label;
    }

    function setResult(lead, tone, rest) {
      result.replaceChildren();
      const b = Object.assign(document.createElement("b"), { textContent: lead });
      result.append(b, ...rest);
      result.className = `result${tone ? ` ${tone}` : ""}`;
      result.hidden = false;
      if (animate) gsap.from(result, { y: 6, opacity: 0, duration: .3, ease: "power2.out" });
    }

    function collapse(els) {
      if (!animate || !els.length) { els.forEach((el) => (el.hidden = true)); return; }
      gsap.to(els, {
        height: 0, opacity: 0, paddingTop: 0, paddingBottom: 0, marginTop: -6, overflow: "hidden",
        duration: .32, ease: "power2.inOut",
        onComplete: () => els.forEach((el) => { el.hidden = true; gsap.set(el, { clearProps: "all" }); }),
      });
    }

    function ask(d, mode) {
      const q = questions[d];
      state = { d, mode, answered: false };
      $("#quiz-pill").lastElementChild.textContent = copy.pill(d, q);
      $("#quiz-title").textContent = copy.title(d, mode);
      $("#quiz-q").textContent = q.q;
      why.textContent = copy.hint(d, mode);
      setHint(false);
      list.replaceChildren(...q.options.map((text, i) => option(d, i, text)));
      result.hidden = true; result.replaceChildren(); status.textContent = "";
      submit.textContent = "Submit answer"; later.hidden = false;
      root.showModal();
      list.querySelector("input")?.focus(); // start on the answers, not the hint button
      if (animate) gsap.from(form, { y: 24, opacity: 0, scale: .97, duration: .5, ease: "power3.out" });
      return new Promise((resolve) => (state.resolve = resolve));
    }

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!state) return;
      if (state.answered) { root.close(); return; }
      const { d, mode } = state, q = questions[d];
      const picked = form.querySelector("input[name=opt]:checked");
      if (!picked) {
        setResult("Pick an answer first.", "", [" Any answer counts."]);
        status.textContent = "Pick an answer first. Any answer counts.";
        return;
      }
      const choice = +picked.value, correct = choice === q.answer;
      const count = onAnswer(d, { choice, correct });
      state.answered = true;

      const opts = [...list.children];
      opts.forEach((o, i) => {
        o.querySelector("input").disabled = true;
        const tag = o.querySelector(".opt-tag");
        if (i === q.answer) { o.classList.add("right"); tag.textContent = i === choice ? "Your answer · Correct" : "Correct answer"; }
        else if (i === choice) { o.classList.add("wrong"); tag.textContent = "Your answer"; }
      });
      // Correct: only the answer stays. Wrong: the pick and the answer stay.
      collapse(opts.filter((_, i) => i !== q.answer && i !== choice));

      const link = Object.assign(document.createElement("a"), { href: q.url, target: "_blank", rel: "noopener", textContent: `Read about ${q.law} ↗` });
      setResult(correct ? "Correct." : "Not quite, but it counts.", correct ? "good" : "", [` ${count} of 24 answered. `, link]);
      status.textContent = correct
        ? `Correct. ${count} of 24 answered.`
        : `Not quite. The answer is: ${q.options[q.answer]}. It still counts. ${count} of 24 answered.`;

      later.hidden = true;
      submit.textContent = copy.done(d, mode);
      submit.focus();
    });

    root.querySelectorAll("[data-close]").forEach((b) => b.addEventListener("click", () => root.close()));
    root.addEventListener("close", () => {
      setHint(false);
      status.textContent = "";
      if (state?.resolve) { const r = state.resolve; state.resolve = undefined; r(state.answered); }
    });

    return { ask };
  }

  window.AtlasQuiz = { create };
})();
