import { h } from './dom.js';

// The strip is drawn at 32 × 44 per cell and displayed at exactly 2×.
const FRAME_WIDTH = 64;
const FRAME_HEIGHT = 88;
const DECK_HEIGHT = 10;
export const SKATE_CYCLE = ['cruise', 'plant', 'push', 'recover'] as const;
type Frame = (typeof SKATE_CYCLE)[number] | 'rider' | 'deck';
const CELL: Readonly<Record<Frame, number>> = { cruise: 0, plant: 1, push: 2, recover: 3, rider: 4, deck: 5 };

export function skaterFrame(pose: Frame, className = ''): HTMLSpanElement {
  const frame = h('span', { class: `bw-skater-art ${className}`.trim(), 'aria-hidden': 'true' });
  const top = pose === 'deck' ? FRAME_HEIGHT - DECK_HEIGHT : 0;
  const height = pose === 'rider' ? FRAME_HEIGHT - DECK_HEIGHT : FRAME_HEIGHT - top;
  frame.style.width = `${FRAME_WIDTH}px`;
  frame.style.height = `${height}px`;
  frame.style.backgroundPosition = `${-CELL[pose] * FRAME_WIDTH}px ${-top}px`;
  return frame;
}
