// Single source of truth for the Estimated Cost Reference table.
export const COST_ROWS = [
  { feed: 'Scores', weekly: '$1,000', monthly: '$2,250', season: '$5,000' },
  { feed: 'Excitement Ratings', weekly: '$1,000', monthly: '$2,250', season: '$5,000' },
  { feed: 'Players', weekly: '$1,000', monthly: '$2,250', season: '$5,000' },
  { feed: 'Schedules', weekly: '$1,000', monthly: '$2,250', season: '$5,000' },
  { feed: 'Standings', weekly: '$1,000', monthly: '$2,250', season: '$5,000' },
  { feed: 'Teams', weekly: '$1,000', monthly: '$2,250', season: '$5,000' },
  { feed: 'Personal Information', weekly: '$1,000', monthly: '$2,250', season: '$5,000' },
  { feed: 'Stats', weekly: '$2,400', monthly: '$5,000', season: '$11,000' },
  { feed: 'Odds', weekly: '$1,800', monthly: '$3,900', season: '$7,500' },
  { feed: 'Scores + Odds', weekly: '$2,400', monthly: '$5,000', season: '$12,500' },
  { feed: 'Stats + Odds', weekly: '$2,750', monthly: '$6,500', season: '$16,500' },
  { feed: 'Media Assets', weekly: '$2,580', monthly: '$5,375', season: '$11,825' },
  { feed: 'Injuries', weekly: '$2,580', monthly: '$5,375', season: '$11,825' },
];

export const COST_FOOTER_NOTE =
  'NBA & NFL Scores: $4,500/month  |  Scores + Stats: $7,250/month  |  Min. campaign value: $75k to include MetaBet';

// Feed rows that involve odds. On the CTV tab odds are not available, so these
// rows are de-emphasised in the cost reference to keep the estimate relevant.
export const ODDS_ROWS = ['Odds', 'Scores + Odds', 'Stats + Odds'];
