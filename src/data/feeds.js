// Feed availability rules, centralised so they can later be replaced with real
// per-sport / per-tab data without touching the rendering code.
//
// Current behaviour matches the original POC: Scores and Team Names are always
// available; Odds are available on Display but not on CTV.
export function getFeedAvailability(item, tab) {
  const isDisplay = tab === 'display';
  return [
    { label: 'Scores', available: true },
    { label: 'Odds', available: isDisplay },
    { label: 'Team Names', available: true },
  ];
}
