// The certificate panel: image, ID, and the ways to send it. Each app styles the
// .cert* classes in its own CSS and passes its button classes, so the panel looks native.
import {
  CERTIFICATE,
  type CertificateAction,
  type CertificateData,
  canShareFiles,
  certificateFilename,
  certificateText,
  copyText,
  downloadBlob,
  emailHref,
  shareCertificate,
} from './core.js';
import { type CertificateTheme, CERTIFICATE_SIZE, renderCertificate } from './render.js';

export interface CertificatePanelOptions {
  data: CertificateData;
  theme: CertificateTheme;
  /** Class for every action button, e.g. 'button'. */
  buttonClass?: string;
  /** Extra class for the main action, e.g. 'button--primary'. */
  primaryClass?: string;
  onAction?: (action: CertificateAction) => void;
}

function el<K extends keyof HTMLElementTagNameMap>(tag: K, className: string, text?: string): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

export function createCertificatePanel(options: CertificatePanelOptions): HTMLElement {
  const { data, theme, onAction } = options;
  const buttonClass = options.buttonClass ?? '';
  const primary = `${buttonClass} ${options.primaryClass ?? ''}`.trim();

  const root = el('section', 'cert');
  root.setAttribute('aria-label', 'Your certificate of completion');
  if (data.preview) root.dataset.preview = '';

  const figure = el('figure', 'cert__figure');
  figure.setAttribute('aria-busy', 'true');
  const image = el('img', 'cert__image');
  image.width = CERTIFICATE_SIZE.width;
  image.height = CERTIFICATE_SIZE.height;
  image.alt = certificateText(data);
  image.decoding = 'async';
  figure.append(image);

  const idLine = el('p', 'cert__id');
  idLine.append(el('span', 'cert__id-label', 'Certificate ID'), el('code', 'cert__id-value', data.id));

  const status = el('p', 'cert__status');
  status.setAttribute('role', 'status');
  const say = (text: string): void => {
    status.textContent = text;
  };

  const actions = el('div', 'cert__actions');
  const download = el('button', primary, 'Download certificate');
  download.type = 'button';
  download.disabled = true;
  actions.append(download);

  const mail = emailHref(data);
  if (mail) {
    const link = el('a', buttonClass, `Email it to ${CERTIFICATE.ownerFirst}`);
    link.href = mail;
    link.addEventListener('click', () => onAction?.({ kind: 'email', href: mail }));
    actions.append(link);
  }

  const share = canShareFiles() ? el('button', buttonClass, 'Share…') : null;
  if (share) {
    share.type = 'button';
    share.disabled = true;
    actions.append(share);
  }

  const copy = el('button', buttonClass, 'Copy ID');
  copy.type = 'button';
  copy.addEventListener('click', async () => {
    const ok = await copyText(data.id);
    say(ok ? 'Certificate ID copied.' : 'Copy failed. Select the ID above and copy it.');
    onAction?.({ kind: 'copy', ok });
  });
  actions.append(copy);

  const note = el(
    'p',
    'cert__note',
    mail
      ? `Download the image, then email it to ${CERTIFICATE.ownerFirst}. The ID is your proof. ${CERTIFICATE.policy}`
      : `Download the image and send it to ${CERTIFICATE.owner}. The ID is your proof. ${CERTIFICATE.policy}`,
  );

  root.append(figure, idLine, actions, note, status);

  renderCertificate(data, theme)
    .then((blob) => {
      image.src = URL.createObjectURL(blob);
      figure.removeAttribute('aria-busy');
      download.disabled = false;
      download.addEventListener('click', () => {
        const filename = certificateFilename(data);
        downloadBlob(blob, filename);
        say('Certificate downloaded.');
        onAction?.({ kind: 'download', filename });
      });
      if (share) {
        share.disabled = false;
        share.addEventListener('click', async () => {
          const result = await shareCertificate(blob, data);
          if (result === 'unsupported') say('Sharing is not available here. Download the certificate instead.');
          onAction?.({ kind: 'share', result });
        });
      }
    })
    .catch(() => {
      figure.removeAttribute('aria-busy');
      figure.hidden = true;
      say('The certificate image could not be drawn here. Your ID above is still valid proof.');
    });

  return root;
}
