import '../styles/certificate.css';
import { config } from '../data/config';
import { issueCertificate, previewRecord, type CertificateData } from './certificate/core';
import { createCertificatePanel } from './certificate/panel';
import type { CertificateTheme } from './certificate/render';

/** The lithograph: stone paper, black ink, the lamp's yellow on the seal. */
const THEME: CertificateTheme = {
  paper: '#f1f1ea',
  ink: '#000000',
  muted: '#3d3d39',
  accent: '#ffd84a',
  onAccent: '#000000',
  display: "'Bodoni Moda', 'Didot', serif",
  displayWeight: '600',
  body: "'Jost', 'Futura', sans-serif",
  mono: "'Jost', 'Futura', sans-serif",
  pixel: false,
  radius: 0,
};

let cached: { key: string; panel: HTMLElement } | null = null;

/**
 * Puts the certificate panel in the ledger's slot. The ledger redraws its body on
 * every answer, so the panel is built once and moved, not redrawn.
 */
export function mountCertificate(slot: HTMLElement, options: { correct: number; preview: boolean }): void {
  const key = `${options.correct}:${options.preview}`;
  if (cached?.key !== key) {
    const record = options.preview ? previewRecord() : issueCertificate();
    const data: CertificateData = { ...record, site: config.siteName, siteUrl: config.siteUrl, correct: options.correct, preview: options.preview };
    cached = { key, panel: createCertificatePanel({ data, theme: THEME, buttonClass: 'button', primaryClass: 'button--primary' }) };
  }
  slot.replaceChildren(cached.panel);
}
