const root = document.querySelector<HTMLElement>('[data-project-filter]');

if (root) {
  const buttons = Array.from(
    root.querySelectorAll<HTMLButtonElement>('[data-filter]'),
  );
  const cards = Array.from(
    document.querySelectorAll<HTMLElement>('[data-project-card]'),
  );
  const count = document.querySelector<HTMLElement>('[data-project-count]');
  const empty = document.querySelector<HTMLElement>('[data-empty-state]');

  const canonicalTag = (tag: string): string => {
    const match = buttons.find(
      (button) => button.dataset.filter?.toLowerCase() === tag.toLowerCase(),
    );
    return match?.dataset.filter ?? tag;
  };

  const apply = (rawTag: string) => {
    const tag = rawTag === 'all' ? 'all' : canonicalTag(rawTag);
    let visible = 0;

    buttons.forEach((button) => {
      button.setAttribute(
        'aria-pressed',
        String(button.dataset.filter === tag),
      );
    });

    cards.forEach((card) => {
      const tags = (card.dataset.tags ?? '')
        .split('|')
        .map((value) => value.toLowerCase());
      const show = tag === 'all' || tags.includes(tag.toLowerCase());
      card.hidden = !show;
      if (show) visible += 1;
    });

    if (count) {
      count.textContent = `${visible} project${visible === 1 ? '' : 's'}`;
    }
    if (empty) empty.hidden = visible !== 0;

    const url = new URL(window.location.href);
    if (tag === 'all') url.searchParams.delete('tag');
    else url.searchParams.set('tag', tag);
    window.history.replaceState({}, '', url);
  };

  buttons.forEach((button) => {
    button.addEventListener('click', () => {
      apply(button.dataset.filter ?? 'all');
    });
  });

  const initial = new URLSearchParams(window.location.search).get('tag');
  if (
    initial &&
    buttons.some(
      (button) =>
        button.dataset.filter?.toLowerCase() === initial.toLowerCase(),
    )
  ) {
    apply(initial);
  }
}
