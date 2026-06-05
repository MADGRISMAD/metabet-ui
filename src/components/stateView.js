import { el } from '../dom.js';

// Loading skeleton: a few placeholder cards so the layout doesn't jump.
function loadingView() {
  const skeletons = Array.from({ length: 6 }, () =>
    el('div', { class: 'card skeleton' },
      el('div', { class: 'skeleton-line skeleton-line--title' }),
      el('div', { class: 'skeleton-line' }),
      el('div', { class: 'skeleton-line' }),
      el('div', { class: 'skeleton-line skeleton-line--short' }),
    ),
  );
  return el('div', { class: 'cards-grid', 'aria-busy': 'true' }, skeletons);
}

function emptyView(message) {
  return el('div', { class: 'state-view' },
    el('div', { class: 'state-icon' }, 'No results'),
    el('p', { class: 'state-title' }, 'Nothing to show yet'),
    el('p', { class: 'state-text' }, message || 'Try a different sport or widen the date range.'),
  );
}

function errorView(message, onRetry) {
  return el('div', { class: 'state-view state-view--error' },
    el('p', { class: 'state-title' }, 'We could not load the feeds'),
    el('p', { class: 'state-text' }, message || 'Something went wrong while contacting the API.'),
    onRetry ? el('button', { class: 'primary-btn', onClick: onRetry }, 'Retry') : null,
  );
}

// Render a non-result state (loading / empty / error).
export function stateView(status, { message, onRetry } = {}) {
  if (status === 'loading') return loadingView();
  if (status === 'error') return errorView(message, onRetry);
  return emptyView(message);
}
