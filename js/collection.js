(() => {
  const controls = document.querySelector('.collection-controls');
  const types = controls.querySelector('.collection-types');
  const buttons = types.querySelectorAll('[aria-pressed]');
  const more = types.querySelector('.collection-more');
  const search = controls.querySelector('[type="search"]');
  const toggle = controls.querySelector('.collection-toggle');
  const filters = controls.querySelector('.collection-filters');
  const { kind, group, year, noted, order, completed } = filters.elements;
  const filterCount = controls.querySelector('.filter-count');
  const empty = document.querySelector('.collection-empty');
  const dialog = document.querySelector('.collection-detail');
  const body = dialog.querySelector('.detail-body');
  const grid = document.querySelector('.collection-grid');
  const items = [...grid.children].map(element => ({
    element,
    categories: element.dataset.categories.split(' '),
    text: [element.dataset.aliases, element.textContent, element.querySelector('template').content.textContent]
      .join(' ').toLowerCase()
  }));
  let currentOrder = '';
  const sorters = {
    title: (a, b) => a.element.dataset.title.localeCompare(b.element.dataset.title, 'zh-CN'),
    time: (a, b) => b.element.dataset.seconds - a.element.dataset.seconds,
    recent: (a, b) => a.element.dataset.recent - b.element.dataset.recent || b.element.dataset.seconds - a.element.dataset.seconds
  };

  document.querySelectorAll('.collection-cover img').forEach(image => {
    function showTitle() {
      const title = document.createElement('span');
      title.textContent = image.closest('.collection-entry').querySelector('h2').textContent;
      image.replaceWith(title);
    }
    if (image.complete && !image.naturalWidth) showTitle();
    else image.addEventListener('error', showTitle, { once: true });
  });

  function filter() {
    const category = types.querySelector('[aria-pressed="true"]').value;
    const query = search.value.trim().toLowerCase();
    const active = [kind?.value, group.value, year?.value, noted?.checked, order?.value, completed?.checked].filter(Boolean).length;
    filterCount.textContent = active || '';
    if (order && currentOrder !== order.value) {
      currentOrder = order.value;
      const sorted = currentOrder ? [...items].sort(sorters[currentOrder]) : items;
      grid.append(...sorted.map(item => item.element));
    }
    let count = 0;
    for (const { element, text, categories } of items) {
      element.hidden = (category && !categories.includes(category)) ||
        (completed?.checked && !element.hasAttribute('data-completed')) ||
        (kind?.value && kind.value !== element.dataset.kind) ||
        (group.value && group.value !== element.dataset.group) ||
        (year?.value && year.value !== element.dataset.year) ||
        (noted?.checked && !element.hasAttribute('data-noted')) || !text.includes(query);
      if (!element.hidden) count++;
    }
    empty.hidden = count > 0;
  }

  more.addEventListener('click', event => {
    const firstHidden = event.detail === 0 && [...buttons].find(button => !button.offsetWidth);
    const expanded = types.classList.toggle('expanded');
    more.setAttribute('aria-expanded', expanded);
    more.textContent = expanded ? '收起' : '更多';
    if (expanded && firstHidden) firstHidden.focus();
  });
  toggle.addEventListener('click', () => {
    filters.hidden = !filters.hidden;
    toggle.setAttribute('aria-expanded', !filters.hidden);
  });
  filters.addEventListener('reset', () => requestAnimationFrame(filter));
  buttons.forEach(button => button.addEventListener('click', () => {
    buttons.forEach(option => option.setAttribute('aria-pressed', option === button));
    filter();
  }));
  controls.addEventListener('input', filter);
  const initialQuery = new URLSearchParams(location.search).get('q');
  if (initialQuery) search.value = initialQuery;
  controls.hidden = false;
  filter();

  // Keep the original link available to modified clicks and browsers without dialog support.
  grid.addEventListener('keydown', event => {
    if (event.target.matches('[role="button"]') && ['Enter', ' '].includes(event.key)) {
      event.preventDefault();
      event.target.click();
    }
  });
  grid.addEventListener('click', event => {
    const entry = event.target.closest('.collection-entry');
    if (!entry || !dialog.showModal || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const detail = entry.nextElementSibling.content.cloneNode(true);
    const cover = entry.querySelector('.collection-cover').cloneNode(true);
    const poster = cover.querySelector('img');
    if (poster) {
      poster.loading = 'eager';
      poster.decoding = 'sync';
    }
    detail.querySelector('.detail-heading').prepend(cover);
    body.replaceChildren(detail);
    dialog.showModal();
    body.scrollTop = 0;
  });
  dialog.querySelector('button').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener('close', () => body.replaceChildren());
})();
