// Draws the certificate onto a canvas in one calendar's look and returns a PNG.
// Canvas text uses the page's own loaded web fonts, so each app passes its font stacks.
import { CERTIFICATE, type CertificateData, formatIssued } from './core.js';

export interface CertificateTheme {
  paper: string;
  ink: string;
  muted: string;
  /** Seal fill and the thin highlight rule. */
  accent: string;
  /** Text drawn on the accent seal. */
  onAccent: string;
  /** CSS font families (no size or weight). */
  display: string;
  body: string;
  mono: string;
  /** Weight for the display face, e.g. '600'. */
  displayWeight: string;
  /** Hard pixel edges and an offset shadow on the frame, for the 8-bit calendar. */
  pixel: boolean;
  /** Corner radius of the outer frame in canvas pixels. */
  radius: number;
}

export const CERTIFICATE_SIZE = { width: 1600, height: 1000 } as const;

type Ctx = CanvasRenderingContext2D;

function wrap(ctx: Ctx, text: string, maxWidth: number): string[] {
  const lines: string[] = [];
  let line = '';
  for (const word of text.split(' ')) {
    const next = line ? `${line} ${word}` : word;
    if (ctx.measureText(next).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else line = next;
  }
  if (line) lines.push(line);
  return lines;
}

/** Shrinks a font until one line of text fits. Returns the size used. */
function fit(ctx: Ctx, text: string, weight: string, family: string, start: number, maxWidth: number): number {
  let size = start;
  ctx.font = `${weight} ${size}px ${family}`;
  while (ctx.measureText(text).width > maxWidth && size > 12) {
    size -= 2;
    ctx.font = `${weight} ${size}px ${family}`;
  }
  return size;
}

function frame(ctx: Ctx, t: CertificateTheme, x: number, y: number, w: number, h: number): void {
  ctx.beginPath();
  if (t.radius > 0 && typeof ctx.roundRect === 'function') ctx.roundRect(x, y, w, h, t.radius);
  else ctx.rect(x, y, w, h);
}

async function loadFonts(t: CertificateTheme): Promise<void> {
  if (!('fonts' in document)) return;
  const specs = [`${t.displayWeight} 64px ${t.display}`, `400 28px ${t.body}`, `600 28px ${t.body}`, `400 28px ${t.mono}`];
  await Promise.all(specs.map((spec) => document.fonts.load(spec).catch(() => [])));
}

export async function renderCertificate(data: CertificateData, t: CertificateTheme): Promise<Blob> {
  await loadFonts(t);
  const { width: W, height: H } = CERTIFICATE_SIZE;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D is unavailable');
  ctx.imageSmoothingEnabled = !t.pixel;
  ctx.textBaseline = 'alphabetic';

  // Paper and frame.
  ctx.fillStyle = t.paper;
  ctx.fillRect(0, 0, W, H);
  const m = 56;
  if (t.pixel) {
    ctx.fillStyle = t.ink;
    ctx.fillRect(m + 12, m + 12, W - m * 2, H - m * 2);
    ctx.fillStyle = t.paper;
    ctx.fillRect(m, m, W - m * 2, H - m * 2);
  }
  ctx.strokeStyle = t.ink;
  ctx.lineWidth = t.pixel ? 8 : 3;
  frame(ctx, t, m, m, W - m * 2, H - m * 2);
  ctx.stroke();
  ctx.strokeStyle = t.accent;
  ctx.lineWidth = t.pixel ? 4 : 2;
  frame(ctx, t, m + 18, m + 18, W - (m + 18) * 2, H - (m + 18) * 2);
  ctx.stroke();

  const left = 140;
  const textWidth = W - left - 460;

  // Eyebrow.
  ctx.fillStyle = t.muted;
  ctx.font = `400 24px ${t.mono}`;
  ctx.fillText(`ADVENT 2026 · ${data.site.toUpperCase()}`, left, 190);

  // Title.
  ctx.fillStyle = t.ink;
  const titleSize = fit(ctx, 'Certificate of', t.displayWeight, t.display, t.pixel ? 64 : 96, textWidth);
  ctx.fillText('Certificate of', left, 190 + titleSize * 1.35);
  ctx.fillText('Completion', left, 190 + titleSize * 2.5);
  let y = 190 + titleSize * 2.5 + 64;

  // Body.
  ctx.font = `400 34px ${t.body}`;
  const lines = wrap(
    ctx,
    `Awarded for answering all ${CERTIFICATE.questions} Laws of UX questions, ${data.correct} of them right, on ${formatIssued(data.issuedAt)}.`,
    textWidth,
  );
  for (const line of lines) {
    ctx.fillText(line, left, y);
    y += 48;
  }
  y += 14;
  ctx.font = `600 34px ${t.body}`;
  for (const line of wrap(ctx, `Good for ${CERTIFICATE.prize}. Send it to ${CERTIFICATE.ownerFirst} to redeem.`, textWidth)) {
    ctx.fillText(line, left, y);
    y += 48;
  }
  ctx.fillStyle = t.muted;
  ctx.font = `400 28px ${t.body}`;
  for (const line of wrap(ctx, CERTIFICATE.terms, textWidth)) {
    ctx.fillText(line, left, y);
    y += 40;
  }

  // Seal.
  const cx = W - 300;
  const cy = 330;
  const r = 150;
  ctx.fillStyle = t.accent;
  if (t.pixel) ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  else {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = t.ink;
  ctx.lineWidth = t.pixel ? 8 : 3;
  if (t.pixel) ctx.strokeRect(cx - r + 14, cy - r + 14, (r - 14) * 2, (r - 14) * 2);
  else {
    ctx.beginPath();
    ctx.arc(cx, cy, r - 14, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = t.onAccent;
  ctx.textAlign = 'center';
  fit(ctx, `${CERTIFICATE.questions}/${CERTIFICATE.questions}`, t.displayWeight, t.display, t.pixel ? 52 : 92, r * 1.5);
  ctx.fillText(`${CERTIFICATE.questions}/${CERTIFICATE.questions}`, cx, cy + (t.pixel ? 10 : 20));
  ctx.font = `400 22px ${t.mono}`;
  ctx.fillText('LAWS OF UX', cx, cy + 66);
  ctx.textAlign = 'start';

  // ID band.
  const bandY = H - 290;
  ctx.fillStyle = t.ink;
  ctx.fillRect(left, bandY, W - left * 2, t.pixel ? 4 : 2);
  ctx.fillStyle = t.muted;
  ctx.font = `400 22px ${t.mono}`;
  ctx.fillText('CERTIFICATE ID', left, bandY + 54);
  ctx.fillStyle = t.ink;
  fit(ctx, data.id, '400', t.mono, 48, W - left * 2);
  ctx.fillText(data.id, left, bandY + 116);
  ctx.fillStyle = t.muted;
  ctx.font = `400 22px ${t.mono}`;
  const host = data.siteUrl.replace(/^https?:\/\//, '').replace(/\/$/, '');
  const signoff = `${CERTIFICATE.owner} · ${host}`.toUpperCase();
  fit(ctx, signoff, '400', t.mono, 22, W - left * 2);
  ctx.fillText(signoff, left, bandY + 168);

  if (data.preview) {
    ctx.save();
    ctx.translate(W / 2, H / 2);
    ctx.rotate(-0.22);
    ctx.globalAlpha = 0.16;
    ctx.fillStyle = t.ink;
    ctx.textAlign = 'center';
    ctx.font = `${t.displayWeight} 220px ${t.display}`;
    fit(ctx, 'PREVIEW', t.displayWeight, t.display, 220, W * 0.8);
    ctx.fillText('PREVIEW', 0, 70);
    ctx.restore();
  }

  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('Could not encode the certificate'))), 'image/png'),
  );
}
