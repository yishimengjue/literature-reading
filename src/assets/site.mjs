import { matchesPaper } from './filters.mjs';

const table = document.querySelector('[data-paper-table]');
if (table) {
  const search = document.querySelector('#paper-search');
  const buttons = [...document.querySelectorAll('[data-filter]')];
  const rows = [...table.querySelectorAll('tbody tr')];
  const counter = document.querySelector('#result-count');
  const empty = document.querySelector('#empty-state');
  let category = 'all';
  const update = () => {
    let count = 0;
    for (const row of rows) {
      row.hidden = !matchesPaper(row.dataset, category, search.value);
      if (!row.hidden) count++;
    }
    counter.textContent = `${count} / ${rows.length} 篇`;
    empty.hidden = count > 0;
  };
  for (const button of buttons) {
    button.addEventListener('click', () => {
      category = button.dataset.filter;
      for (const item of buttons) item.setAttribute('aria-pressed', String(item === button));
      update();
    });
  }
  search.addEventListener('input', update);
  document.querySelector('#clear-filters').addEventListener('click', () => {
    search.value = '';
    buttons[0].click();
    search.focus();
  });
  update();
}
