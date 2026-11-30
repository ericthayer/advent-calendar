/**
 * Santa Cruz easter eggs. Each one has a tap target in the world and a typed
 * code, so keyboard players can find them too. Codes are case-insensitive and
 * ignored while a dialog is open or a text field has focus.
 */
export type EggId = 'caveman' | 'dipper' | 'surf' | 'sky';

export interface Egg {
  id: EggId;
  code: string;
  /** Toast copy when found. */
  found: string;
}

export const EGGS: readonly Egg[] = [
  { id: 'caveman', code: 'OOGA', found: 'The caveman still rides the Sky Glider. Ooga!' },
  { id: 'dipper', code: '1924', found: 'Giant Dipper, rolling since 1924. Keep your arms inside!' },
  { id: 'surf', code: 'SURF', found: 'Surf’s up at the point below the lighthouse.' },
  { id: 'sky', code: 'SANTACRUZ', found: 'Santa Cruz, day or night. Tap the sun or moon again any time.' },
];

export interface EggDetail {
  id: EggId;
}

const MAX_CODE = Math.max(...EGGS.map((e) => e.code.length));

/** Listens for typed codes on the document. Returns a cleanup function. */
export function listenForCodes(onCode: (id: EggId) => void): () => void {
  let buffer = '';
  const onKey = (e: KeyboardEvent): void => {
    if (e.altKey || e.metaKey || e.ctrlKey || e.key.length !== 1) return;
    if (document.querySelector('dialog[open]')) return;
    if ((e.target as Element | null)?.closest?.('input, textarea, select, [contenteditable]')) return;
    buffer = (buffer + e.key.toUpperCase()).slice(-MAX_CODE);
    const hit = EGGS.find((egg) => buffer.endsWith(egg.code));
    if (!hit) return;
    buffer = '';
    onCode(hit.id);
  };
  document.addEventListener('keydown', onKey);
  return () => document.removeEventListener('keydown', onKey);
}
