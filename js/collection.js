(() => {
  const controls = document.querySelector('.collection-controls');
  const buttons = controls.querySelectorAll('button');
  const search = controls.querySelector('input');
  const category = controls.querySelector('[name="category"]');
  const year = controls.querySelector('[name="year"]');
  const empty = document.querySelector('.collection-empty');
  const subtitle = document.querySelector('.collection .header-subtitle');
  const original = subtitle.textContent;
  const dialog = document.querySelector('.collection-detail');
  const body = dialog.querySelector('.detail-body');
  const grid = document.querySelector('.collection-grid');
  const items = [...grid.children].map(element => ({
    element,
    groups: element.dataset.groups.split(' '),
    categories: element.dataset.categories.split(' '),
    text: (element.textContent + element.querySelector('template').content.textContent).toLowerCase()
  }));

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
    const group = controls.querySelector('[aria-pressed="true"]').value;
    const query = search.value.trim().toLowerCase();
    let count = 0;
    for (const { element, text, groups, categories } of items) {
      element.hidden = (group && !groups.includes(group)) ||
        (category.value && !categories.includes(category.value)) ||
        (year?.value && year.value !== element.dataset.year) || !text.includes(query);
      if (!element.hidden) count++;
    }
    empty.hidden = count > 0;
    subtitle.textContent = count === items.length ? original :
      `筛选结果 · ${count} / ${items.length} ${year ? '部' : '本'}`;
  }

  buttons.forEach(button => button.addEventListener('click', () => {
    buttons.forEach(option => option.setAttribute('aria-pressed', option === button));
    filter();
  }));
  controls.addEventListener('input', filter);
  controls.hidden = false;
  subtitle.setAttribute('aria-live', 'polite');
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
    detail.querySelector('.detail-heading').prepend(entry.querySelector('.collection-cover').cloneNode(true));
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
