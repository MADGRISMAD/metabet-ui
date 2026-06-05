// Orchestrator: wires central state to the components, keeps API/analytics
// behaviour, and drives the redesigned, more guided UI.
import { inject } from '@vercel/analytics';
import { mount } from './dom.js';
import { createStore } from './state.js';
import { fetchGames, getFallbackGames } from './api.js';
import { trackEvent } from './analytics.js';
import { SPORTS, getSport, getLeagueName } from './data/leagues.js';
import { sportPicker } from './components/sportPicker.js';
import { eventCard } from './components/eventCard.js';
import { costsDrawer } from './components/costsDrawer.js';
import { resultsToolbar } from './components/resultsToolbar.js';
import { stateView } from './components/stateView.js';

// Initialize Vercel Web Analytics
inject();

// --- DOM references --------------------------------------------------------
const tabsEl = document.getElementById('tabs');
const startDateInput = document.getElementById('startDate');
const endDateInput = document.getElementById('endDate');
const fetchBtn = document.getElementById('fetchBtn');
const helpToggle = document.getElementById('helpToggle');
const costToggle = document.getElementById('costToggle');
const costFab = document.getElementById('costFab');
const intro = document.getElementById('intro');

const pickerMount = document.getElementById('sportPickerMount');
const toolbarMount = document.getElementById('toolbarMount');
const resultsArea = document.getElementById('resultsArea');
const drawerMount = document.getElementById('drawerMount');

// --- Date helpers ----------------------------------------------------------
function toLocalInput(d) {
  const offsetMs = d.getTimezoneOffset() * 60 * 1000;
  return new Date(d.getTime() - offsetMs).toISOString().slice(0, 16);
}

const now = new Date();
const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);
startDateInput.value = toLocalInput(now);
endDateInput.value = toLocalInput(tomorrow);

// --- State -----------------------------------------------------------------
const store = createStore({
  tab: 'display',
  sport: 'nfl',
  start: now.getTime(),
  end: tomorrow.getTime(),
  status: 'idle', // idle | loading | success | error
  results: [],
  meta: null,
  query: '',
  sort: 'date-asc',
  usedFallback: false,
  errorMessage: '',
});

let drawerOpen = false;
// Track what each region was last rendered with, so we only rebuild a region
// when its inputs actually change. This keeps the sport dropdown from closing
// and the search box from losing focus on every keystroke.
let lastTab = null;
let lastSport = null;
let lastResults = null;
let lastStatus = null;

// --- Derived data ----------------------------------------------------------
function searchableText(item) {
  return [
    getLeagueName(item),
    item.competition,
    item.location,
    item.broadcast,
    item.round,
    item.headline,
    item.team1Name,
    item.team2Name,
    item.team1City,
    item.team2City,
  ].filter(Boolean).join(' ').toLowerCase();
}

function deriveResults(state) {
  let rows = state.results.slice();
  const q = state.query.trim().toLowerCase();
  if (q) rows = rows.filter((item) => searchableText(item).includes(q));

  if (state.sort === 'date-desc') rows.sort((a, b) => b.date - a.date);
  else if (state.sort === 'league') rows.sort((a, b) => getLeagueName(a).localeCompare(getLeagueName(b)));
  else rows.sort((a, b) => a.date - b.date);

  return rows;
}

// --- API flow --------------------------------------------------------------
async function load() {
  const { tab, sport, start, end } = store.getState();
  trackEvent('fetch_feeds', { tab, sport, startDate: start, endDate: end });
  store.setState({ status: 'loading', usedFallback: false, errorMessage: '' });

  try {
    const { results, meta } = await fetchGames({ sport, start, end });
    trackEvent('fetch_success', { tab, sport, count: results.length });
    store.setState({ status: 'success', results, meta, usedFallback: false });
  } catch (err) {
    const message = String((err && err.message) || err);
    trackEvent('fetch_error', { tab, sport, message });
    // Graceful fallback so the demo stays usable without a live API.
    store.setState({
      status: 'success',
      results: getFallbackGames(),
      meta: null,
      usedFallback: true,
      errorMessage: 'Live API unreachable - showing sample data so you can preview the UI.',
    });
  }
}

// --- Rendering -------------------------------------------------------------
function renderPicker(state) {
  const ctvOnly = state.tab === 'ctv';
  mount(pickerMount, sportPicker({
    sports: SPORTS,
    value: state.sport,
    ctvOnly,
    onSelect: (value) => {
      trackEvent('select_sport', { sport: value, tab: store.getState().tab });
      store.setState({ sport: value, query: '' });
      load();
    },
  }));
}

function renderDrawer(state) {
  mount(drawerMount, costsDrawer({
    tab: state.tab,
    open: drawerOpen,
    onClose: () => setDrawer(false),
  }));
}

function setDrawer(open) {
  drawerOpen = open;
  document.body.classList.toggle('no-scroll', open);
  if (open) trackEvent('open_cost_reference', { tab: store.getState().tab });
  renderDrawer(store.getState());
}

// Toolbar is rebuilt only when the result set or status changes (not on every
// keystroke), so the search input keeps focus while typing.
function renderToolbar(state) {
  const total = state.results.length;
  if (state.status === 'success' && total > 0) {
    mount(toolbarMount, resultsToolbar({
      total,
      shown: deriveResults(state).length,
      query: state.query,
      sort: state.sort,
      onQuery: (value) => {
        store.setState({ query: value });
        trackEvent('search_results', { query: value });
      },
      onSort: (value) => store.setState({ sort: value }),
    }));
  } else {
    mount(toolbarMount);
  }
}

// Body (notice/meta + grid or state view) is cheap to rebuild and never holds
// focusable inputs, so it can re-render freely on query/sort changes.
function renderBody(state) {
  const visible = deriveResults(state);
  const total = state.results.length;

  const countNode = toolbarMount.querySelector('.results-count');
  if (countNode) {
    countNode.textContent = total === visible.length
      ? `${total} event${total === 1 ? '' : 's'}`
      : `${visible.length} of ${total} events`;
  }

  const fragments = [];

  if (state.usedFallback && state.errorMessage) {
    const notice = document.createElement('div');
    notice.className = 'notice';
    notice.textContent = state.errorMessage;
    fragments.push(notice);
  } else if (state.meta) {
    const meta = document.createElement('div');
    meta.className = 'results-meta';
    meta.textContent = state.meta;
    fragments.push(meta);
  }

  if (state.status === 'loading') {
    fragments.push(stateView('loading'));
  } else if (state.status === 'error') {
    fragments.push(stateView('error', { message: state.errorMessage, onRetry: load }));
  } else if (visible.length === 0) {
    const message = total === 0
      ? 'No events for this sport and date range. Try another sport or widen the dates.'
      : 'No events match your search. Clear the search to see all results.';
    fragments.push(stateView('empty', { message }));
  } else {
    const grid = document.createElement('div');
    grid.className = 'cards-grid';
    for (const item of visible) grid.appendChild(eventCard(item, state.tab));
    fragments.push(grid);
  }

  mount(resultsArea, ...fragments);
}

function render(state) {
  if (state.tab !== lastTab || state.sport !== lastSport) {
    renderPicker(state);
    lastSport = state.sport;
  }
  if (state.tab !== lastTab) {
    renderDrawer(state);
  }

  // Rebuild the toolbar only when results/status change; otherwise keep it
  // (and the focused search box) intact and just refresh the body + count.
  if (state.results !== lastResults || state.status !== lastStatus || state.tab !== lastTab) {
    renderToolbar(state);
    lastResults = state.results;
    lastStatus = state.status;
  }
  renderBody(state);

  lastTab = state.tab;
}

// --- Event wiring ----------------------------------------------------------
tabsEl.addEventListener('click', (e) => {
  const btn = e.target.closest('.tab-btn');
  if (!btn) return;
  const tab = btn.dataset.tab;
  if (tab === store.getState().tab) return;

  tabsEl.querySelectorAll('.tab-btn').forEach((b) => b.classList.toggle('active', b === btn));
  trackEvent('switch_tab', { tab });

  // On CTV, ensure the selected sport is CTV-eligible.
  const patch = { tab };
  const current = getSport(store.getState().sport);
  let sportChanged = false;
  if (tab === 'ctv' && current && !current.ctv) {
    const firstCtv = SPORTS.find((s) => s.ctv);
    if (firstCtv) {
      patch.sport = firstCtv.value;
      sportChanged = true;
    }
  }

  store.setState(patch);
  if (sportChanged) load();
});

function applyDates() {
  const start = new Date(startDateInput.value).getTime();
  const end = new Date(endDateInput.value).getTime();
  store.setState({ start, end });
  load();
}
startDateInput.addEventListener('change', applyDates);
endDateInput.addEventListener('change', applyDates);
fetchBtn.addEventListener('click', load);

helpToggle.addEventListener('click', () => {
  const isOpen = intro.classList.toggle('hidden') === false;
  helpToggle.setAttribute('aria-expanded', String(isOpen));
  if (isOpen) trackEvent('open_help', {});
});

costToggle.addEventListener('click', () => setDrawer(!drawerOpen));
costFab.addEventListener('click', () => setDrawer(!drawerOpen));
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && drawerOpen) setDrawer(false);
});

// --- Boot ------------------------------------------------------------------
store.subscribe(render);
render(store.getState());
load();
