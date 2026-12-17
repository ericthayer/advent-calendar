import '../styles/credits.css';
import { creditsFor } from './credits/content';
import { defineCreditsDialog } from './credits/element';

/** Fills <credits-dialog> with the Tower's credits. Element and words live in shared/credits/. */
export function mountCredits(): void {
  defineCreditsDialog();
  const dialog = document.querySelector('credits-dialog');
  if (dialog) dialog.content = creditsFor('tower');
}
