const SECTION_IDS = [
  'hero',
  'about',
  'skills',
  'experience',
  'projects',
  'contact',
] as const;

type SectionId = (typeof SECTION_IDS)[number];

function initActiveSection() {
  const links = Array.from(
    document.querySelectorAll<HTMLAnchorElement>('[data-nav-link]'),
  );
  if (links.length === 0) return;

  // Only sections that actually exist on this page can become active by
  // scrolling. Pages without any of them (case studies, 404) keep their
  // server-rendered state untouched.
  const present = SECTION_IDS.filter((id) => document.getElementById(id));
  if (present.length === 0) return;

  const setActive = (activeId: SectionId | null) => {
    links.forEach((link) => {
      const isActive = activeId !== null && link.dataset.navLink === activeId;

      if (isActive) {
        link.setAttribute('aria-current', 'location');
      } else {
        link.removeAttribute('aria-current');
      }

      link.classList.toggle('text-rose-600', isActive);
      link.classList.toggle('dark:text-rose-400', isActive);
      link.classList.toggle('text-gray-900', !isActive);
      link.classList.toggle('dark:text-gray-100', !isActive);

      const bar = link.querySelector<HTMLElement>('[data-nav-bar]');
      if (bar) {
        bar.classList.toggle('w-full', isActive);
        bar.classList.toggle('w-0', !isActive);
      }
    });
  };

  let frame = 0;

  const update = () => {
    frame = 0;

    const probe = window.scrollY + 200;
    let active: SectionId = SECTION_IDS[0];

    for (const id of present) {
      const section = document.getElementById(id);
      if (!section) continue;
      const top = section.getBoundingClientRect().top + window.scrollY;
      if (top <= probe) {
        active = id;
      }
    }

    // At the very bottom of the page the last present section wins, even
    // when its top sits below the probe line of a short final section.
    const atBottom =
      window.innerHeight + window.scrollY >=
      document.documentElement.scrollHeight - 2;
    if (atBottom) {
      active = present[present.length - 1] ?? active;
    }

    setActive(active);
  };

  const schedule = () => {
    if (frame === 0) {
      frame = window.requestAnimationFrame(update);
    }
  };

  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule);
  window.addEventListener('hashchange', schedule);
  update();
}

// Bind once even if this module is ever included more than once.
const activeSectionGlobalWindow = window as unknown as Record<
  string,
  unknown
>;
if (!activeSectionGlobalWindow.__mkActiveSectionInitialized) {
  activeSectionGlobalWindow.__mkActiveSectionInitialized = true;
  initActiveSection();
}
