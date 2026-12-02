import { describe, expect, it } from 'vitest';
import { CERTIFICATE, certificatePreviewRequested, certificateText, emailHref, formatIssued, issueCertificate } from './certificate/core';

function memoryStorage(): Pick<Storage, 'getItem' | 'setItem'> {
  const map = new Map<string, string>();
  return { getItem: (key) => map.get(key) ?? null, setItem: (key, value) => void map.set(key, value) };
}

const sample = { id: '3f2b8c1e-9d4a-4c7b-8e21-5a6f0d9c4b12', issuedAt: '2026-12-24T18:00:00Z', site: 'The Tower', siteUrl: 'https://advent-design.netlify.app', correct: 21, preview: false };

describe('quiz certificate', () => {
  it('issues one UUID per browser and keeps it', () => {
    const storage = memoryStorage();
    const first = issueCertificate(storage);
    expect(first.id).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
    expect(issueCertificate(storage)).toEqual(first);
  });

  it('replaces an unreadable saved entry', () => {
    const storage = memoryStorage();
    storage.setItem(CERTIFICATE.storageKey, '{"id":"nope"}');
    expect(issueCertificate(storage).id).toHaveLength(36);
  });

  it('still issues an ID without storage', () => {
    expect(issueCertificate(null).id).toHaveLength(36);
  });

  it('prints the ID, score, date and terms', () => {
    const text = certificateText(sample);
    expect(text).toContain(sample.id);
    expect(text).toContain('21 of them right');
    expect(text).toContain(formatIssued(sample.issuedAt));
    expect(text).toContain('December 1–31, 2026');
    expect(certificateText({ ...sample, preview: true })).toContain('not valid');
  });

  it('writes the email only when an address is set', () => {
    const href = emailHref(sample);
    if (CERTIFICATE.email) {
      expect(href).toContain(encodeURIComponent(sample.id));
      expect(href).toContain(encodeURIComponent(sample.site));
    }
    else expect(href).toBeNull();
  });

  it('spells out the one-per-person policy', () => {
    expect(CERTIFICATE.terms).toContain('per person');
    expect(CERTIFICATE.policy).toContain('per email address');
  });

  it('previews with ?certificate', () => {
    expect(certificatePreviewRequested('?certificate')).toBe(true);
    expect(certificatePreviewRequested('?now=2026-12-24')).toBe(false);
  });
});
