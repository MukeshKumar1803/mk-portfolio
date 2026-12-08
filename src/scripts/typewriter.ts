/**
 * Hero typewriter (Astro-native, no framework).
 *
 * Loops only evidenced phrases, shows a `|` caret, and honours
 * `prefers-reduced-motion` by rendering the first phrase as static text
 * with no animation. The animated span lives inside an `aria-hidden`
 * wrapper in Hero.astro, alongside one static sr-only sentence, and the
 * server-rendered first word reserves the line height (no CLS).
 */

export const TYPEWRITER_WORDS = [
  'Full-stack developer',
  'Python & TypeScript',
  'Local LLM systems',
  'RAG pipelines',
  'Vector search',
] as const;

export const TYPEWRITER_TYPE_SPEED = 70;
export const TYPEWRITER_DELETE_SPEED = 50;
export const TYPEWRITER_DELAY_SPEED = 1500;

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

function parseWords(el: HTMLElement): string[] {
  const raw = el.dataset.words;
  if (raw) {
    try {
      const parsed: unknown = JSON.parse(raw);
      if (
        Array.isArray(parsed) &&
        parsed.length > 0 &&
        parsed.every((word) => typeof word === 'string' && word.length > 0)
      ) {
        return parsed;
      }
    } catch {
      // Fall through to the built-in evidenced list.
    }
  }
  return [...TYPEWRITER_WORDS];
}

function initTypewriter(el: HTMLElement) {
  const words = parseWords(el);
  const firstWord = words[0] ?? '';
  const motion = window.matchMedia(REDUCED_MOTION_QUERY);

  let timer: number | undefined;
  let wordIndex = 0;
  let charIndex = firstWord.length;
  let deleting = false;

  const stop = () => {
    if (timer !== undefined) {
      window.clearTimeout(timer);
      timer = undefined;
    }
  };

  /** Reduced motion: first phrase static, no typing, deletion, or caret. */
  const showStatic = () => {
    stop();
    el.textContent = firstWord;
    const cursor = el.parentElement?.querySelector<HTMLElement>(
      '[data-typewriter-cursor]',
    );
    if (cursor) cursor.hidden = true;
  };

  const tick = () => {
    if (motion.matches) {
      showStatic();
      return;
    }

    const word = words[wordIndex] ?? firstWord;

    if (deleting) {
      charIndex -= 1;
      el.textContent = word.slice(0, Math.max(charIndex, 0));
      if (charIndex <= 0) {
        deleting = false;
        wordIndex = (wordIndex + 1) % words.length;
        timer = window.setTimeout(tick, TYPEWRITER_TYPE_SPEED);
      } else {
        timer = window.setTimeout(tick, TYPEWRITER_DELETE_SPEED);
      }
      return;
    }

    charIndex += 1;
    el.textContent = word.slice(0, charIndex);
    if (charIndex >= word.length) {
      deleting = true;
      timer = window.setTimeout(tick, TYPEWRITER_DELAY_SPEED);
    } else {
      timer = window.setTimeout(tick, TYPEWRITER_TYPE_SPEED);
    }
  };

  const start = () => {
    const cursor = el.parentElement?.querySelector<HTMLElement>(
      '[data-typewriter-cursor]',
    );
    if (cursor) cursor.hidden = false;
    wordIndex = 0;
    charIndex = firstWord.length;
    deleting = true;
    el.textContent = firstWord;
    timer = window.setTimeout(tick, TYPEWRITER_DELAY_SPEED);
  };

  if (motion.matches) {
    showStatic();
  } else {
    start();
  }

  // Follow a live change of the motion preference without a reload.
  motion.addEventListener('change', (event) => {
    if (event.matches) {
      showStatic();
    } else {
      start();
    }
  });
}

function initTypewriters() {
  document
    .querySelectorAll<HTMLElement>('[data-typewriter]')
    .forEach((el) => initTypewriter(el));
}

// Bind once even if this module is ever included more than once.
const typewriterGlobalWindow = window as unknown as Record<string, unknown>;
if (!typewriterGlobalWindow.__mkTypewriterInitialized) {
  typewriterGlobalWindow.__mkTypewriterInitialized = true;
  initTypewriters();
}
