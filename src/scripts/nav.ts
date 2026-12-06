function initNav() {
  const button = document.querySelector<HTMLButtonElement>(
    '[data-mobile-menu-button]',
  );
  const panel = document.getElementById('mobile-menu');

  if (!button || !panel) return;

  const openIcon = button.querySelector<HTMLElement>('[data-menu-icon="open"]');
  const closeIcon = button.querySelector<HTMLElement>(
    '[data-menu-icon="close"]',
  );

  const isOpen = () => button.getAttribute('aria-expanded') === 'true';

  const setOpen = (open: boolean) => {
    button.setAttribute('aria-expanded', String(open));
    panel.hidden = !open;
    openIcon?.classList.toggle('hidden', open);
    closeIcon?.classList.toggle('hidden', !open);
  };

  const close = (returnFocus: boolean) => {
    if (!isOpen()) return;
    setOpen(false);
    if (returnFocus) button.focus();
  };

  button.addEventListener('click', () => {
    setOpen(!isOpen());
  });

  // Esc closes the menu and returns focus to the toggle button, wherever
  // focus currently sits inside it.
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && isOpen()) {
      close(true);
    }
  });

  // Choosing a link closes the menu (focus follows the navigation anchor).
  panel.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      setOpen(false);
    });
  });

  // Keep the expanded state honest if the viewport grows past the mobile
  // dropdown breakpoint while the menu is open.
  const desktop = window.matchMedia('(min-width: 768px)');
  desktop.addEventListener('change', (event) => {
    if (event.matches) setOpen(false);
  });
}

// Bind once even if this module is ever included more than once.
const navGlobalWindow = window as unknown as Record<string, unknown>;
if (!navGlobalWindow.__mkNavInitialized) {
  navGlobalWindow.__mkNavInitialized = true;
  initNav();
}
