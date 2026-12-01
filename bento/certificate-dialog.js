// Atlas certificate dialog. Loaded on demand by advent.js (dynamic import), so the
// page pays nothing for it until someone finishes the quiz or opens ?certificate.
// The panel itself comes from shared/certificate/ (copied to ./certificate/ by sync).
import { issueCertificate, previewRecord } from "./certificate/core.js";
import { createCertificatePanel } from "./certificate/panel.js";

/** Bento paper: warm card, near-black ink, the amber of the reward card. */
const THEME = {
  paper: "#f1f0ec",
  ink: "#0e0e0c",
  muted: "#57554e",
  accent: "#f7a928",
  onAccent: "#0b0b0a",
  display: '"Inter Tight", system-ui, sans-serif',
  displayWeight: "300",
  body: '"Inter Tight", system-ui, sans-serif',
  mono: '"JetBrains Mono", ui-monospace, monospace',
  pixel: false,
  radius: 40,
};

const SITE = { name: "Making Advent 2026", url: "https://advent-design-atlas.netlify.app" };

let dialog = null;
let built = "";

function loadStyles() {
  if (document.querySelector('link[data-certificate]')) return;
  const link = document.createElement("link");
  link.rel = "stylesheet";
  link.href = "certificate-dialog.css";
  link.dataset.certificate = "";
  document.head.append(link);
}

function ensureDialog() {
  if (dialog) return dialog;
  loadStyles();
  dialog = document.createElement("dialog");
  dialog.id = "certificate";
  dialog.setAttribute("aria-labelledby", "certificate-title");
  const card = document.createElement("div");
  card.className = "quiz cert-card";
  const top = document.createElement("header");
  top.className = "quiz-top";
  const pill = document.createElement("span");
  pill.className = "pill";
  pill.innerHTML = '<span class="dot" style="background:var(--amber)"></span>';
  pill.append("Certificate");
  const close = document.createElement("button");
  close.type = "button";
  close.className = "quiz-icon";
  close.setAttribute("aria-label", "Close");
  close.innerHTML = '<svg width="16" height="16" aria-hidden="true"><use href="#i-close"/></svg>';
  close.addEventListener("click", () => dialog.close());
  top.append(pill, close);
  const title = document.createElement("h2");
  title.id = "certificate-title";
  const slot = document.createElement("div");
  slot.className = "cert-slot";
  card.append(top, title, slot);
  dialog.append(card);
  dialog.addEventListener("click", (event) => { if (event.target === dialog) dialog.close(); });
  document.body.append(dialog);
  return dialog;
}

/** Opens the certificate. `preview` shows a sample with a never-honored ID. */
export function openCertificate({ correct, preview }) {
  const root = ensureDialog();
  const key = `${correct}:${preview}`;
  if (key !== built) {
    const record = preview ? previewRecord() : issueCertificate();
    const data = { ...record, site: SITE.name, siteUrl: SITE.url, correct, preview };
    root.querySelector("#certificate-title").textContent = preview ? "Your certificate (preview)" : "All 24 answered. Here is your certificate.";
    root.querySelector(".cert-slot").replaceChildren(
      createCertificatePanel({ data, theme: THEME, buttonClass: "btn btn-line", primaryClass: "btn-ink" }),
    );
    built = key;
  }
  if (!root.open) root.showModal();
}
