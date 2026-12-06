/**
 * Contact mailto-compose (Astro-native, no framework, no backend).
 *
 * The contact form never sends anything from this page: on submit it
 * `preventDefault`s, builds a `mailto:` URL addressed to Mukesh from the
 * Name/Email/Message fields (subject/body percent-encoded), and assigns it
 * to `window.location.href` so the visitor's own mail client opens with the
 * message ready. There is no EmailJS, no server endpoint, and no fake
 * "message sent" state — delivery, if any, happens in the visitor's client
 * after they choose to send.
 */
import { site } from '../data/site';

export interface MailtoComposeValues {
  name: string;
  email: string;
  message: string;
}

export function buildMailtoUrl(values: MailtoComposeValues): string {
  const name = values.name.trim();
  const email = values.email.trim();
  const message = values.message.trim();
  const subject = name ? `Portfolio contact from ${name}` : 'Portfolio contact';
  const body = [`Name: ${name}`, `Email: ${email}`, '', message].join('\n');
  return `mailto:${site.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

function initMailtoCompose() {
  const form = document.querySelector<HTMLFormElement>('[data-contact-form]');
  if (!form) return;

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const read = (key: string): string => {
      const value = data.get(key);
      return typeof value === 'string' ? value : '';
    };
    window.location.href = buildMailtoUrl({
      name: read('name'),
      email: read('email'),
      message: read('message'),
    });
  });
}

// Bind once even if this module is ever included more than once.
const mailtoComposeGlobalWindow = window as unknown as Record<string, unknown>;
if (!mailtoComposeGlobalWindow.__mkMailtoComposeInitialized) {
  mailtoComposeGlobalWindow.__mkMailtoComposeInitialized = true;
  initMailtoCompose();
}
