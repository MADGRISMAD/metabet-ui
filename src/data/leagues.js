// Single source of truth for sports/leagues.
//
// SPORTS drives the sport picker (replacing the hard-coded <select> that used
// to live in index.html). Each entry has the API slug (`value`), a
// human-readable `name`, a `category` for grouping, and `ctv` eligibility.
export const SPORTS = [
  { value: 'nfl', name: 'National Football League', short: 'NFL', category: 'Football', ctv: true },
  { value: 'ncaaf', name: 'NCAA Football', short: 'NCAAF', category: 'Football', ctv: true },
  { value: 'cfl', name: 'Canadian Football League', short: 'CFL', category: 'Football', ctv: false },
  { value: 'ufl', name: 'United Football League', short: 'UFL', category: 'Football', ctv: false },
  { value: 'af2', name: 'Arena Football 2', short: 'AF2', category: 'Football', ctv: false },
  { value: 'nfleuropa', name: 'NFL Europa', short: 'NFLEUROPA', category: 'Football', ctv: false },
  { value: 'afl', name: 'Australian Football League', short: 'AFL', category: 'Football', ctv: false },
  { value: 'aussiefootball', name: 'Australian Football', short: 'AUSSIE', category: 'Football', ctv: false },

  { value: 'nba', name: 'National Basketball Association', short: 'NBA', category: 'Basketball', ctv: true },
  { value: 'ncaab', name: "NCAA Basketball (Men's)", short: 'NCAAB', category: 'Basketball', ctv: true },
  { value: 'ncaabw', name: "NCAA Basketball (Women's)", short: 'NCAABW', category: 'Basketball', ctv: false },
  { value: 'wnba', name: "Women's National Basketball Association", short: 'WNBA', category: 'Basketball', ctv: false },
  { value: 'nbdl', name: 'NBA G League', short: 'NBDL', category: 'Basketball', ctv: false },
  { value: 'nbl', name: 'National Basketball League', short: 'NBL', category: 'Basketball', ctv: false },
  { value: 'cba', name: 'Chinese Basketball Association', short: 'CBA', category: 'Basketball', ctv: false },

  { value: 'mlb', name: 'Major League Baseball', short: 'MLB', category: 'Baseball & Softball', ctv: true },
  { value: 'ncaabaseball', name: 'NCAA Baseball', short: 'NCAABASEBALL', category: 'Baseball & Softball', ctv: false },
  { value: 'ncaasoftball', name: 'NCAA Softball', short: 'NCAASOFTBALL', category: 'Baseball & Softball', ctv: false },
  { value: 'kbo', name: 'Korea Baseball Organization', short: 'KBO', category: 'Baseball & Softball', ctv: false },
  { value: 'wbc', name: 'World Baseball Classic', short: 'WBC', category: 'Baseball & Softball', ctv: false },
  { value: 'llws', name: 'Little League World Series', short: 'LLWS', category: 'Baseball & Softball', ctv: false },

  { value: 'nhl', name: 'National Hockey League', short: 'NHL', category: 'Hockey', ctv: false },
  { value: 'ahl', name: 'American Hockey League', short: 'AHL', category: 'Hockey', ctv: false },
  { value: 'echl', name: 'East Coast Hockey League', short: 'ECHL', category: 'Hockey', ctv: false },
  { value: 'chl', name: 'Canadian Hockey League', short: 'CHL', category: 'Hockey', ctv: false },
  { value: 'ncaah', name: 'NCAA Hockey', short: 'NCAAH', category: 'Hockey', ctv: false },

  { value: 'soccer', name: 'Soccer', short: 'SOCCER', category: 'Soccer', ctv: true },

  { value: 'mma', name: 'Mixed Martial Arts', short: 'MMA', category: 'Combat', ctv: true },
  { value: 'boxing', name: 'Boxing', short: 'BOXING', category: 'Combat', ctv: false },

  { value: 'racing', name: 'Racing', short: 'RACING', category: 'Motorsport', ctv: false },
  { value: 'horse', name: 'Horse Racing', short: 'HORSE', category: 'Motorsport', ctv: false },

  { value: 'rugbyleague', name: 'Rugby League', short: 'RUGBYLEAGUE', category: 'Rugby', ctv: false },
  { value: 'rugbyunion', name: 'Rugby Union', short: 'RUGBYUNION', category: 'Rugby', ctv: false },

  { value: 'golf', name: 'Golf', short: 'GOLF', category: 'Individual', ctv: false },
  { value: 'tennis', name: 'Tennis', short: 'TENNIS', category: 'Individual', ctv: false },
  { value: 'cycling', name: 'Cycling', short: 'CYCLING', category: 'Individual', ctv: false },
  { value: 'trackandfield', name: 'Track & Field', short: 'TRACKANDFIELD', category: 'Individual', ctv: false },
  { value: 'bowling', name: 'Bowling', short: 'BOWLING', category: 'Individual', ctv: false },

  { value: 'olympics', name: 'Olympics', short: 'OLYMPICS', category: 'Multi-sport', ctv: false },
  { value: 'commgames', name: 'Commonwealth Games', short: 'COMMGAMES', category: 'Multi-sport', ctv: false },

  { value: 'cricket', name: 'Cricket', short: 'CRICKET', category: 'Other', ctv: false },
  { value: 'lacrosse', name: 'Lacrosse', short: 'LACROSSE', category: 'Other', ctv: false },
  { value: 'netball', name: 'Netball', short: 'NETBALL', category: 'Other', ctv: false },
  { value: 'rodeo', name: 'Rodeo', short: 'RODEO', category: 'Other', ctv: false },
  { value: 'poker', name: 'Poker', short: 'POKER', category: 'Other', ctv: false },
  { value: 'esports', name: 'Esports', short: 'ESPORTS', category: 'Other', ctv: false },
  { value: 'general', name: 'General', short: 'GENERAL', category: 'Other', ctv: false },
];

const SPORTS_BY_VALUE = Object.fromEntries(SPORTS.map((s) => [s.value, s]));

export function getSport(value) {
  return SPORTS_BY_VALUE[value];
}

// Group sports by category, preserving the declared order. Optionally filter to
// CTV-eligible sports only (used when the CTV tab is active).
export function groupSports(sports = SPORTS, { ctvOnly = false } = {}) {
  const groups = new Map();
  for (const sport of sports) {
    if (ctvOnly && !sport.ctv) continue;
    if (!groups.has(sport.category)) groups.set(sport.category, []);
    groups.get(sport.category).push(sport);
  }
  return Array.from(groups, ([category, items]) => ({ category, items }));
}

// Human-readable league names keyed by the API's league code, used to replace
// cryptic codes (e.g. "BMM", "RACNS") in event cards.
export const LEAGUE_NAMES = {
  NFL: 'National Football League',
  NBA: 'National Basketball Association',
  WNBA: "Women's National Basketball Association",
  MLB: 'Major League Baseball',
  NHL: 'National Hockey League',
  AHL: 'American Hockey League',
  ECHL: 'East Coast Hockey League',
  CHL: 'Canadian Hockey League',
  MLS: 'Major League Soccer',
  CFL: 'Canadian Football League',
  UFL: 'United Football League',
  AFL: 'Australian Football League',
  AF2: 'Arena Football 2',
  NCAAF: 'NCAA Football',
  NCAAB: "NCAA Basketball (Men's)",
  NCAABW: "NCAA Basketball (Women's)",
  NCAAH: 'NCAA Hockey',
  NCAABASEBALL: 'NCAA Baseball',
  NCAASOFTBALL: 'NCAA Softball',
  MMA: 'Mixed Martial Arts',
  KBO: 'Korea Baseball Organization',
  NBDL: 'NBA G League',
  NBL: 'National Basketball League',
  WBC: 'World Baseball Classic',
  LLWS: 'Little League World Series',
  CBA: 'Chinese Basketball Association',
  BMM: "Basketball (Men's)",
  BMW: "Basketball (Women's)",
  RACNS: 'NASCAR',
  RACF1: 'Formula 1',
  RACINDY: 'IndyCar',
  RACNHRA: 'NHRA Drag Racing',
  RACMOTO: 'MotoGP',
};

// Heuristic to detect strings that look like raw codes (e.g. "BMM", "RACNS")
// vs. human-readable names (e.g. "Formula 1", "NFL Football"). Cards should
// never show raw codes.
function looksLikeCode(value) {
  if (!value) return true;
  const trimmed = String(value).trim();
  return trimmed.length <= 8 && /^[A-Z0-9]+$/.test(trimmed);
}

// Resolve the clearest possible league NAME for a card. Always returns a
// human-readable label (never the raw league code). The code is still exposed
// on the card via a tooltip for technical reference.
export function getLeagueName(item) {
  const code = item.leagueCode;
  if (code && LEAGUE_NAMES[code]) return LEAGUE_NAMES[code];
  if (!looksLikeCode(item.competition)) return item.competition;
  if (!looksLikeCode(item.label)) return item.label;
  const sport = getSport((item.sport || '').toLowerCase());
  if (sport) return sport.name;
  return 'Event';
}
