import { el } from '../dom.js';

// Toolbar above the results grid: live count, search-within-results, and sort.
export function resultsToolbar({ total, shown, query, sort, onQuery, onSort, disabled }) {
  const countText = total === shown
    ? `${total} event${total === 1 ? '' : 's'}`
    : `${shown} of ${total} events`;

  const search = el('input', {
    type: 'search',
    class: 'toolbar-search',
    placeholder: 'Search within results...',
    value: query || '',
    disabled: disabled ? true : false,
    'aria-label': 'Search within results',
    onInput: (e) => onQuery(e.target.value),
  });

  const sortSelect = el('select', {
    class: 'toolbar-sort',
    disabled: disabled ? true : false,
    'aria-label': 'Sort results',
    onChange: (e) => onSort(e.target.value),
  },
    el('option', { value: 'date-asc' }, 'Date (earliest first)'),
    el('option', { value: 'date-desc' }, 'Date (latest first)'),
    el('option', { value: 'league' }, 'League (A-Z)'),
  );
  sortSelect.value = sort || 'date-asc';

  return el('div', { class: 'results-toolbar' },
    el('span', { class: 'results-count' }, countText),
    el('div', { class: 'toolbar-controls' }, search, sortSelect),
  );
}
