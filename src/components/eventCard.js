import { el } from '../dom.js';
import { getLeagueName } from '../data/leagues.js';
import { getFeedAvailability } from '../data/feeds.js';

function formatDate(ts) {
  const d = new Date(ts);
  const date = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  const time = d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  return `${date} \u00b7 ${time}`;
}

function matchup(item) {
  if (!(item.team1Name || item.team1City || item.team1Initials)) return null;
  const t1 = `${item.team1City || ''} ${item.team1Name || item.team1Initials || ''}`.trim();
  const t2 = `${item.team2City || ''} ${item.team2Name || item.team2Initials || ''}`.trim();
  if (!t1 || !t2) return null;
  return el('div', { class: 'matchup' },
    el('span', { class: 'team' }, t1),
    el('span', { class: 'vs' }, 'vs'),
    el('span', { class: 'team' }, t2),
  );
}

function infoRow(label, value, opts = {}) {
  return el('div', { class: 'card-row' },
    el('span', { class: 'card-label' }, label),
    el('span', { class: opts.wide ? 'card-val card-val--wide' : 'card-val' }, value),
  );
}

function buildInfoRows(item) {
  const rows = [];
  if (item.headline) rows.push(infoRow('Headline', item.headline, { wide: true }));
  if (item.round) rows.push(infoRow('Round', item.round));
  if (item.competition) rows.push(infoRow('Competition', item.competition));
  if (item.location) rows.push(infoRow('Location', item.location));
  if (item.broadcast) rows.push(infoRow('Broadcast', item.broadcast));
  if (!rows.length) rows.push(infoRow('Info', 'No supplementary information available.'));
  return rows;
}

function badges(item, tab) {
  return getFeedAvailability(item, tab).map((feed) =>
    el('span', {
      class: `badge ${feed.available ? 'avail' : 'unavail'}`,
      title: `${feed.label}: ${feed.available ? 'available' : 'not available'}`,
    },
      el('span', { class: 'badge-dot' }),
      feed.label,
    ),
  );
}

// Build a single event card node.
export function eventCard(item, tab) {
  const leagueName = getLeagueName(item);
  const league = el('span', { class: 'card-league' }, leagueName);
  if (item.leagueCode) league.title = `League code: ${item.leagueCode}`;

  const body = el('div', { class: 'card-body' });
  const mu = matchup(item);
  if (mu) body.appendChild(mu);
  for (const row of buildInfoRows(item)) body.appendChild(row);

  return el('div', { class: 'card' },
    el('div', { class: 'card-header' },
      league,
      el('span', { class: 'card-date' }, formatDate(item.date)),
    ),
    body,
    el('div', { class: 'card-footer' },
      el('div', { class: 'badges-title' }, 'Available feeds'),
      el('div', { class: 'badges' }, badges(item, tab)),
    ),
  );
}
