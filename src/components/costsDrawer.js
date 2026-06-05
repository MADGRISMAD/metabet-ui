import { el } from '../dom.js';
import { COST_ROWS, COST_FOOTER_NOTE, ODDS_ROWS } from '../data/costs.js';

// Slide-over drawer for the Estimated Cost Reference. The table is large, so it
// lives off-canvas and opens on demand from a button, keeping the results area
// full-width and uncluttered while staying one click away.
export function costsDrawer({ tab, open, onClose }) {
  const isCtv = tab === 'ctv';

  const rows = COST_ROWS.map((row) => {
    const dimmed = isCtv && ODDS_ROWS.includes(row.feed);
    return el('tr', { class: dimmed ? 'cost-row dimmed' : 'cost-row' },
      el('td', {}, row.feed),
      el('td', {}, row.weekly),
      el('td', {}, row.monthly),
      el('td', {}, row.season),
    );
  });

  const table = el('table', { class: 'costs-table' },
    el('thead', {},
      el('tr', {},
        el('th', {}, 'Feed'),
        el('th', {}, 'Weekly'),
        el('th', {}, 'Monthly'),
        el('th', {}, 'Season'),
      ),
    ),
    el('tbody', {}, rows),
    el('tfoot', {},
      el('tr', {}, el('td', { class: 'costs-footer-row', colspan: '4' }, COST_FOOTER_NOTE)),
    ),
  );

  const intro = el('p', { class: 'costs-intro' },
    isCtv
      ? 'Indicative pricing per feed. Odds feeds are dimmed - they are not available on CTV.'
      : 'Indicative pricing per feed to estimate campaign cost while you review events.',
  );

  const panel = el('aside', {
    class: 'drawer',
    role: 'dialog',
    'aria-modal': 'true',
    'aria-label': 'Estimated Cost Reference',
  },
    el('header', { class: 'drawer-header' },
      el('span', { class: 'drawer-title' }, 'Estimated Cost Reference'),
      el('button', { class: 'drawer-close', type: 'button', 'aria-label': 'Close', onClick: onClose }, '\u00d7'),
    ),
    el('div', { class: 'drawer-body' }, intro, el('div', { class: 'costs-table-wrapper' }, table)),
  );

  return el('div', {
    class: `drawer-overlay${open ? ' open' : ''}`,
    onClick: (e) => { if (e.target.classList.contains('drawer-overlay')) onClose(); },
  }, panel);
}
