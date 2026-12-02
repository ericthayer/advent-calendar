// Certificate of completion for the Laws of UX quiz, shared by all three calendars.
//
// Each app gets a copy at sync time (shared/sync.mjs --certificate=<dir>): TypeScript for
// Tower and Boardwalk, type-stripped ES modules for Atlas. Edit here, never the copies.
//
// There is no server. The certificate ID is a random UUID made once per browser and kept in
// localStorage, so reopening the certificate always shows the same ID. Eric honors each ID
// once during December 2026; the ID is the proof, the image is the keepsake.

/** Where certificates are sent, and the terms printed on them. */
export const CERTIFICATE = {
  owner: 'Eric Thayer',
  ownerFirst: 'Eric',
  /** Address the "Email it to Eric" button writes to. Empty hides that button. */
  email: 'hello@univia.help',
  prize: 'a free year of Univia',
  questions: 24,
  /** Last day a certificate is honored, in the calendar's own time zone. */
  honorThrough: '2026-12-31',
  /** Printed on the certificate image and in its text. */
  terms: 'One free year per person, honored December 1–31, 2026.',
  /** Shown on the claim step. Each calendar is its own site, so one person can earn three IDs. */
  policy: "One free year per person and per email address. Extra certificates, from any calendar, don't add more. Honored December 1–31, 2026.",
  storageKey: 'advent-2026:certificate',
  /** The ID shown in ?certificate previews. Never honored. */
  previewId: '00000000-0000-4000-8000-000000000000',
} as const;

export interface CertificateRecord {
  id: string;
  /** ISO timestamp of the moment the visitor first finished all questions. */
  issuedAt: string;
}

export interface CertificateData extends CertificateRecord {
  /** Calendar name as printed, e.g. "The Tower". */
  site: string;
  siteUrl: string;
  correct: number;
  preview: boolean;
}

export type CertificateAction =
  | { kind: 'download'; filename: string }
  | { kind: 'share'; result: 'shared' | 'cancelled' | 'unsupported' }
  | { kind: 'copy'; ok: boolean }
  | { kind: 'email'; href: string };

function randomId(): string {
  if (typeof crypto.randomUUID === 'function') return crypto.randomUUID();
  // randomUUID needs a secure context; getRandomValues does not.
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = ((bytes[6] ?? 0) & 0x0f) | 0x40;
  bytes[8] = ((bytes[8] ?? 0) & 0x3f) | 0x80;
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

function isRecord(value: unknown): value is CertificateRecord {
  if (typeof value !== 'object' || value === null) return false;
  const v = value as Record<string, unknown>;
  return typeof v.id === 'string' && /^[0-9a-f-]{36}$/i.test(v.id) && typeof v.issuedAt === 'string';
}

/** The visitor's certificate, made on first call and the same on every call after. */
export function issueCertificate(storage: Pick<Storage, 'getItem' | 'setItem'> | null = safeStorage()): CertificateRecord {
  try {
    const saved: unknown = JSON.parse(storage?.getItem(CERTIFICATE.storageKey) ?? 'null');
    if (isRecord(saved)) return saved;
  } catch {
    // Unreadable entry: issue a fresh one below.
  }
  const record: CertificateRecord = { id: randomId(), issuedAt: new Date().toISOString() };
  try {
    storage?.setItem(CERTIFICATE.storageKey, JSON.stringify(record));
  } catch {
    // Private mode: the ID lasts for this visit only.
  }
  return record;
}

function safeStorage(): Storage | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

/** True when the page was opened with ?certificate, to preview the certificate. */
export function certificatePreviewRequested(search: string = location.search): boolean {
  return new URLSearchParams(search).has('certificate');
}

export function previewRecord(): CertificateRecord {
  return { id: CERTIFICATE.previewId, issuedAt: new Date().toISOString() };
}

/** "December 14, 2026" in US order. */
export function formatIssued(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
}

/** Plain-text certificate: alt text, email body, and share text all use it. */
export function certificateText(data: CertificateData): string {
  return [
    `Certificate of completion: ${data.site}, Advent 2026.`,
    `All ${CERTIFICATE.questions} Laws of UX questions answered, ${data.correct} of them right, on ${formatIssued(data.issuedAt)}.`,
    `Certificate ID: ${data.id}`,
    `Good for ${CERTIFICATE.prize}. ${CERTIFICATE.terms}`,
    data.preview ? 'PREVIEW ONLY. This ID is not valid.' : '',
  ]
    .filter(Boolean)
    .join('\n');
}

/** mailto: link to Eric, or null while no address is configured. */
export function emailHref(data: CertificateData): string | null {
  if (!CERTIFICATE.email) return null;
  // Site and full ID in the subject, so claims are easy to search and duplicates stand out in the inbox.
  const subject = `Advent 2026 certificate · ${data.site} · ${data.id}`;
  const body = `Hi ${CERTIFICATE.ownerFirst},\n\nI finished the quiz on ${data.site} (${data.siteUrl}).\n\n${certificateText(data)}\n\n(The certificate image is attached.)\n`;
  return `mailto:${CERTIFICATE.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export function certificateFilename(data: CertificateData): string {
  return `advent-2026-certificate-${data.id.slice(0, 8)}.png`;
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

/** Opens the system share sheet with the image and text, where the browser can. */
export async function shareCertificate(blob: Blob, data: CertificateData): Promise<'shared' | 'cancelled' | 'unsupported'> {
  const file = new File([blob], certificateFilename(data), { type: 'image/png' });
  const payload: ShareData = { title: 'Advent 2026 certificate', text: certificateText(data), files: [file] };
  if (typeof navigator.share !== 'function' || !navigator.canShare?.(payload)) return 'unsupported';
  try {
    await navigator.share(payload);
    return 'shared';
  } catch {
    return 'cancelled';
  }
}

export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

export function canShareFiles(): boolean {
  if (typeof navigator.share !== 'function' || typeof navigator.canShare !== 'function') return false;
  try {
    return navigator.canShare({ files: [new File([''], 'x.png', { type: 'image/png' })] });
  } catch {
    return false;
  }
}
