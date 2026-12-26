export const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || 'https://gridironpulse-backend.onrender.com/api';

export interface Team {
  abbr: string;
  city: string;
  name: string;
  conference: 'AFC' | 'NFC';
  division: string;
  accentColor: string;
  secondaryColor: string;
  record: { wins: number; losses: number; ties: number };
  offense: {
    epaPerPlay: number;
    successRate: number;
    proe: number;
    passEpa: number;
    rushEpa: number;
    redZoneTdPct: number;
    thirdDownPct: number;
    earlyDownEpa: number;
    twoMinuteEpa: number;
    garbageFilteredEpa: number;
    pointsPerGame: number;
  };
  defense: {
    epaPerPlayAllowed: number;
    successRateAllowed: number;
    pressureRate: number;
    blitzRate: number;
    manRate: number;
    twoHighRate: number;
    redZoneTdAllowedPct: number;
    pointsAllowedPerGame: number;
  };
  specialTeams: {
    stEpa: number;
    fieldPositionNetYards: number;
  };
}

export interface Player {
  slug: string;
  name: string;
  position: 'QB' | 'RB' | 'WR' | 'TE';
  teamAbbr: string;
  jerseyNumber: number;
  age: number;
  experience: number;
  riserDelta: number;
  metrics: {
    epaPerPlay: number;
    cpoe: number;
    successRate: number;
    targetShare: number;
    airYardsShare: number;
    wopr: number;
    redZoneUsagePct: number;
    routeParticipationPct: number;
    yardsPerRouteRun: number;
    snapSharePct: number;
    fantasyPtsPerGame: number;
    fantasyProjection: number;
  };
  percentiles: {
    overall: number;
    efficiency: number;
    volume: number;
    explosiveness: number;
  };
  weeklyTrends: Array<{
    week: number;
    opponent: string;
    fantasyPts: number;
    epa: number;
    usage: number;
    yards: number;
    touchdowns: number;
  }>;
  splits: {
    homeEpa: number;
    awayEpa: number;
    domeEpa: number;
    outdoorEpa: number;
    vsManEpa: number;
    vsZoneEpa: number;
  };
  propLines: Array<{
    market: string;
    line: number;
    hitRateLast5: number;
    hitRateLast10: number;
    hitRateSeason: number;
    projectedValue: number;
  }>;
  comparablePlayers: string[];
}

export interface Matchup {
  slug: string;
  week: number;
  season: number;
  status: 'LIVE' | 'UPCOMING' | 'FINAL';
  kickoffEt: string;
  quarter: string;
  clock: string;
  homeTeamAbbr: string;
  awayTeamAbbr: string;
  homeScore: number;
  awayScore: number;
  homeTeam?: Team | null;
  awayTeam?: Team | null;
  venue: { stadium: string; city: string; surface: string; roof: string };
  weather: { tempF: number; windMph: number; condition: string };
  bettingContext: {
    spread: string;
    total: number;
    impliedHomeTotal: number;
    impliedAwayTotal: number;
  };
  tacticalEdges: {
    homeOffVsAwayDefEpa: number;
    awayOffVsHomeDefEpa: number;
    paceEdge: string;
    keyMatchupNote: string;
  };
}

export interface HistoricalSeason {
  _id: string;
  season: number;
  teamAbbr: string;
  teamName: string;
  wins: number;
  losses: number;
  playoffResult: string;
  offEpaPerPlay: number;
  defEpaPerPlay: number;
  pointDiff: number;
  qbLeader: string;
  draftHighlight: string;
  firstRoundPick: string;
}

export interface Plan {
  id: string;
  name: string;
  badge: string;
  monthlyPrice: number;
  annualPrice: number;
  tagline: string;
  features: string[];
  exportSupport: string;
}

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  tier: 'ROOKIE' | 'VARSITY' | 'PRO_BETTOR' | 'SYNDICATE';
  billingCycle: 'MONTHLY' | 'ANNUAL';
  apiKey: string;
  addOns: string[];
}

export async function apiFetch<T>(
  path: string,
  options?: RequestInit,
): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    cache: 'no-store',
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options?.headers || {}),
    },
  });
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(errText || `API error ${res.status}`);
  }
  return res.json() as Promise<T>;
}
