import { el, mount } from '../dom.js';
import { groupSports } from '../data/leagues.js';

// Searchable, grouped sport picker that replaces the long native <select>.
// Shows human-readable names, filters as you type, and (on the CTV tab) only
// lists CTV-eligible sports. Calls onSelect(value) when a sport is chosen.
export function sportPicker({ sports, value, ctvOnly = false, onSelect }) {
  let open = false;
  let query = '';

  const selected = () => sports.find((s) => s.value === value);

  const triggerLabel = el('span', { class: 'combobox-value' });
  const trigger = el('button', {
    type: 'button',
    class: 'combobox-trigger',
    'aria-haspopup': 'listbox',
    onClick: () => setOpen(!open),
  }, triggerLabel, el('span', { class: 'combobox-caret', html: '&#9662;' }));

  const search = el('input', {
    type: 'search',
    class: 'combobox-search',
    placeholder: 'Search sports or leagues...',
    'aria-label': 'Search sports',
    onInput: (e) => {
      query = e.target.value;
      renderList();
    },
    onKeydown: (e) => {
      if (e.key === 'Escape') setOpen(false);
    },
  });

  const list = el('div', { class: 'combobox-list', role: 'listbox' });
  const panel = el('div', { class: 'combobox-panel' }, search, list);
  const root = el('div', { class: 'combobox' }, trigger, panel);

  function onDocClick(e) {
    if (!root.contains(e.target)) setOpen(false);
  }

  function setOpen(next) {
    open = next;
    root.classList.toggle('open', open);
    if (open) {
      query = '';
      search.value = '';
      renderList();
      document.addEventListener('click', onDocClick);
      search.focus();
    } else {
      document.removeEventListener('click', onDocClick);
    }
  }

  function matches(sport, q) {
    if (!q) return true;
    const needle = q.toLowerCase();
    return (
      sport.name.toLowerCase().includes(needle) ||
      sport.short.toLowerCase().includes(needle) ||
      sport.value.toLowerCase().includes(needle) ||
      sport.category.toLowerCase().includes(needle)
    );
  }

  function renderList() {
    const visible = sports.filter((s) => matches(s, query));
    const groups = groupSports(visible, { ctvOnly });

    if (!groups.length) {
      mount(list, el('div', { class: 'combobox-empty' }, 'No sports match your search.'));
      return;
    }

    const nodes = [];
    for (const group of groups) {
      nodes.push(el('div', { class: 'combobox-group-label' }, group.category));
      for (const sport of group.items) {
        const isSelected = sport.value === value;
        nodes.push(el('button', {
          type: 'button',
          class: `combobox-option${isSelected ? ' selected' : ''}`,
          role: 'option',
          'aria-selected': isSelected ? 'true' : 'false',
          onClick: () => {
            setOpen(false);
            if (sport.value !== value) onSelect(sport.value);
          },
        },
          el('span', { class: 'option-name' }, sport.name),
          sport.ctv ? el('span', { class: 'option-tag' }, 'CTV') : null,
        ));
      }
    }
    mount(list, ...nodes);
  }

  function renderTrigger() {
    const sport = selected();
    triggerLabel.textContent = sport ? sport.name : 'Choose a sport';
    triggerLabel.classList.toggle('placeholder', !sport);
  }

  renderTrigger();
  return root;
}
