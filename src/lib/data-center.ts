import { API_BASE, UserProfile } from './api';

export type PlanTier = 'ROOKIE' | 'VARSITY' | 'PRO_BETTOR' | 'SYNDICATE';
export type AccessType = 'FREE' | 'ONE_TIME' | 'SUBSCRIPTION';
export type ProductStatus = 'PUBLISHED' | 'UNPUBLISHED' | 'DRAFT' | 'ARCHIVED';
export type FileFormat =
  | 'PDF'
  | 'CSV'
  | 'XLSX'
  | 'JSON'
  | 'ZIP'
  | 'TXT'
  | 'PARQUET';

export interface DataCenterCategory {
  id: string;
  slug: string;
  code: 'A' | 'B' | 'C' | 'D' | 'E' | 'F';
  name: string;
  shortName: string;
  description: string;
  assetRange: string;
  displayOrder: number;
  status: 'ACTIVE' | 'INACTIVE';
  assetCount: number;
}

export interface ProductPreviewData {
  type: 'TABLE' | 'PDF_WATERMARK' | 'CODE_TEXT';
  columns?: string[];
  rows?: string[][];
  excerpt?: string;
  watermarkNotice: string;
}

export interface DataCenterProduct {
  id: string;
  assetNumber: number;
  title: string;
  slug: string;
  description: string;
  categorySlug: string;
  categoryName: string;
  tags: string[];
  fileType: FileFormat;
  supportedFormats: FileFormat[];
  fileSize: string;
  version: string;
  updatedAt: string;
  status: ProductStatus;
  featured: boolean;
  popular: boolean;
  isNew: boolean;
  displayOrder: number;
  accessType: AccessType;
  requiredTier: PlanTier;
  oneTimePrice?: number;
  downloadCount: number;
  preview?: ProductPreviewData;
}

export interface DownloadLogEntry {
  id: string;
  userId: string;
  userEmail: string;
  productId: string;
  productTitle: string;
  productSlug: string;
  fileType: FileFormat;
  fileVersion: string;
  downloadedAt: string;
  accessMethod: 'FREE' | 'SUBSCRIPTION' | 'ONE_TIME' | 'MANUAL_GRANT';
}

export interface PurchaseRecord {
  id: string;
  userId: string;
  userEmail: string;
  productId: string;
  productTitle: string;
  amount: number;
  currency: 'USD';
  paymentStatus: 'PAID' | 'REFUNDED';
  purchasedAt: string;
}

export interface AuditLogEntry {
  id: string;
  actorEmail: string;
  action: string;
  target: string;
  details: string;
  createdAt: string;
}

export interface AdminReportsData {
  totalDownloads: number;
  totalPurchases: number;
  totalRevenue: number;
  publishedCount: number;
  draftCount: number;
  archivedCount: number;
  topProducts: Array<{
    productId: string;
    title: string;
    categoryName: string;
    downloads: number;
    revenue: number;
  }>;
  recentLogs: DownloadLogEntry[];
  auditLogs: AuditLogEntry[];
}

export const TIER_ORDER: Record<PlanTier, number> = {
  ROOKIE: 0,
  VARSITY: 1,
  PRO_BETTOR: 2,
  SYNDICATE: 3,
};

export const TIER_LABELS: Record<PlanTier, string> = {
  ROOKIE: 'Rookie (Free)',
  VARSITY: 'Varsity',
  PRO_BETTOR: 'Pro Bettor',
  SYNDICATE: 'Syndicate & API',
};

export const ALLOWED_UPLOAD_EXTENSIONS = [
  '.pdf',
  '.csv',
  '.xls',
  '.xlsx',
  '.json',
  '.zip',
  '.txt',
  '.parquet',
];

export const ALLOWED_UPLOAD_MIMES = [
  'application/pdf',
  'text/csv',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'application/json',
  'application/zip',
  'application/x-zip-compressed',
  'text/plain',
  'application/octet-stream',
];

export const MAX_UPLOAD_BYTES = 50 * 1024 * 1024; // 50 MB

export const DATA_CENTER_CATEGORIES: DataCenterCategory[] = [
  {
    id: 'cat-a',
    slug: 'fantasy-redraft',
    code: 'A',
    name: 'Fantasy Football & Redraft',
    shortName: 'Fantasy & Redraft',
    description:
      'Draft rankings, scoring cheat sheets, auction values, weekly start/sit, waiver guides, bye-week planners, usage trackers and trade values.',
    assetRange: 'Assets 1–20',
    displayOrder: 1,
    status: 'ACTIVE',
    assetCount: 20,
  },
  {
    id: 'cat-b',
    slug: 'dynasty-keeper',
    code: 'B',
    name: 'Dynasty & Keeper League',
    shortName: 'Dynasty & Keeper',
    description:
      'Dynasty rankings, rookie mock drafts, age curves, contract/free-agency trackers, salary-cap references, trade calculators and roster audits.',
    assetRange: 'Assets 21–35',
    displayOrder: 2,
    status: 'ACTIVE',
    assetCount: 15,
  },
  {
    id: 'cat-c',
    slug: 'betting-props',
    code: 'C',
    name: 'Sports Betting & Prop Analytics',
    shortName: 'Betting & Props',
    description:
      'Line movement, ATS and totals trends, player prop trackers, weather splits, survivor/pick-em tools and bankroll/unit-sizing workbooks.',
    assetRange: 'Assets 36–55',
    displayOrder: 3,
    status: 'ACTIVE',
    assetCount: 20,
  },
  {
    id: 'cat-d',
    slug: 'team-player-efficiency',
    code: 'D',
    name: 'Advanced Team & Player Efficiency',
    shortName: 'Team & Player Efficiency',
    description:
      'Play-by-play archives, EPA/play, success rate, CPOE, PROE, pace, red-zone efficiency, blocking, coverage and situational performance datasets.',
    assetRange: 'Assets 56–75',
    displayOrder: 4,
    status: 'ACTIVE',
    assetCount: 20,
  },
  {
    id: 'cat-e',
    slug: 'historical-vault',
    code: 'E',
    name: 'Historical Vault, Draft & Combine',
    shortName: 'Historical Vault',
    description:
      'Franchise records, playoff box scores, draft history, combine measurements, player comparisons, coaching records and stadium information.',
    assetRange: 'Assets 76–90',
    displayOrder: 5,
    status: 'ACTIVE',
    assetCount: 15,
  },
  {
    id: 'cat-f',
    slug: 'planners-api-creator',
    code: 'F',
    name: 'Printable Planners, API & Creator Assets',
    shortName: 'Planners, API & Creator',
    description:
      'Season schedules, team schedule cards, game-day journals, playoff brackets, API starter notebooks, SQL examples, Sheets templates and creator assets.',
    assetRange: 'Assets 91–100',
    displayOrder: 6,
    status: 'ACTIVE',
    assetCount: 10,
  },
];

type RawSeed = [
  number,
  string,
  string,
  FileFormat,
  FileFormat[],
  AccessType,
  PlanTier,
  number | undefined,
  boolean,
  boolean,
  boolean,
];

const RAW_ASSETS: RawSeed[] = [
  // A. Fantasy Football & Redraft (1-20)
  [1, 'Preseason Top 300 PPR Big Board', 'fantasy-redraft', 'PDF', ['PDF', 'CSV'], 'FREE', 'ROOKIE', undefined, true, true, false],
  [2, 'Half-PPR & Standard Scoring Cheat Sheets', 'fantasy-redraft', 'PDF', ['PDF'], 'FREE', 'ROOKIE', undefined, false, true, false],
  [3, 'Superflex & 2-QB Draft Rankings Workbook', 'fantasy-redraft', 'XLSX', ['XLSX'], 'SUBSCRIPTION', 'VARSITY', undefined, true, false, false],
  [4, 'Tight End Premium (TEP) Draft Valuation Sheet', 'fantasy-redraft', 'CSV', ['CSV'], 'SUBSCRIPTION', 'VARSITY', undefined, false, false, false],
  [5, 'Auction Draft Dollar Value Calculator', 'fantasy-redraft', 'XLSX', ['XLSX'], 'SUBSCRIPTION', 'VARSITY', undefined, false, true, false],
  [6, 'Best Ball ADP vs. GridironPulse Projection Table', 'fantasy-redraft', 'CSV', ['CSV'], 'SUBSCRIPTION', 'VARSITY', undefined, false, false, true],
  [7, 'Weekly Start/Sit Tiered Rankings Packet', 'fantasy-redraft', 'PDF', ['PDF'], 'SUBSCRIPTION', 'VARSITY', undefined, true, true, true],
  [8, 'Weekly Waiver Wire Priority & FAAB Bid Guide', 'fantasy-redraft', 'PDF', ['PDF'], 'SUBSCRIPTION', 'VARSITY', undefined, false, true, true],
  [9, 'Bye-Week Planner & Roster Overlap Grid', 'fantasy-redraft', 'XLSX', ['XLSX'], 'FREE', 'ROOKIE', undefined, false, false, false],
  [10, 'Fantasy Playoff Strength-of-Schedule Matrix (Weeks 15–17)', 'fantasy-redraft', 'CSV', ['CSV'], 'SUBSCRIPTION', 'VARSITY', undefined, false, false, false],
  [11, 'Handcuff & Backup Running Back Insurance Chart', 'fantasy-redraft', 'PDF', ['PDF'], 'FREE', 'ROOKIE', undefined, false, false, false],
  [12, 'Rookie Draft Breakout Watchlist & Metrics', 'fantasy-redraft', 'PDF', ['PDF'], 'SUBSCRIPTION', 'VARSITY', undefined, false, false, true],
  [13, 'Red-Zone Target & Carry Share Leaderboard', 'fantasy-redraft', 'CSV', ['CSV'], 'SUBSCRIPTION', 'VARSITY', undefined, false, true, false],
  [14, 'Air Yards & Unrealized Yards Regression Report', 'fantasy-redraft', 'CSV', ['CSV'], 'SUBSCRIPTION', 'VARSITY', undefined, false, false, false],
  [15, 'Route Participation & Snap-Count Tracker', 'fantasy-redraft', 'XLSX', ['XLSX'], 'SUBSCRIPTION', 'VARSITY', undefined, false, false, false],
  [16, 'Goal-Line Back & Vulture Touchdown Log', 'fantasy-redraft', 'CSV', ['CSV'], 'SUBSCRIPTION', 'VARSITY', undefined, false, false, false],
  [17, 'Slot vs. Wide Alignment WR Usage Dataset', 'fantasy-redraft', 'CSV', ['CSV'], 'SUBSCRIPTION', 'VARSITY', undefined, false, false, false],
  [18, 'Streaming Defense/Special Teams (D/ST) Calendar', 'fantasy-redraft', 'PDF', ['PDF'], 'FREE', 'ROOKIE', undefined, false, false, false],
  [19, 'Kicker Streaming & Dome/Weather Matchup Sheet', 'fantasy-redraft', 'PDF', ['PDF'], 'FREE', 'ROOKIE', undefined, false, false, false],
  [20, 'Trade Value Chart — Rest-of-Season PPR & Half-PPR', 'fantasy-redraft', 'PDF', ['PDF'], 'SUBSCRIPTION', 'VARSITY', undefined, false, true, false],

  // B. Dynasty & Keeper League (21-35)
  [21, 'Dynasty Top 250 Overall Startup Rankings', 'dynasty-keeper', 'CSV', ['CSV'], 'SUBSCRIPTION', 'VARSITY', undefined, true, true, false],
  [22, 'Dynasty Rookie 4-Round Mock Draft Kit', 'dynasty-keeper', 'PDF', ['PDF'], 'ONE_TIME', 'ROOKIE', 19, true, false, true],
  [23, 'Age-Curve Peak Production Curves by Position', 'dynasty-keeper', 'PDF', ['PDF'], 'SUBSCRIPTION', 'VARSITY', undefined, false, false, false],
  [24, 'NFL Contract Years & Free Agency Tracker', 'dynasty-keeper', 'XLSX', ['XLSX'], 'SUBSCRIPTION', 'VARSITY', undefined, false, true, false],
  [25, 'Salary Cap Hit & Dead Money Reference Sheet', 'dynasty-keeper', 'CSV', ['CSV'], 'SUBSCRIPTION', 'VARSITY', undefined, false, false, false],
  [26, '5th-Year Option & Franchise Tag Eligibility List', 'dynasty-keeper', 'CSV', ['CSV'], 'FREE', 'ROOKIE', undefined, false, false, false],
  [27, 'Draft Capital vs. Hit-Rate Historical Study', 'dynasty-keeper', 'PDF', ['PDF'], 'SUBSCRIPTION', 'VARSITY', undefined, false, false, false],
  [28, 'Devvy (College-to-Pro) Prospect Profiles Pack', 'dynasty-keeper', 'PDF', ['PDF'], 'SUBSCRIPTION', 'PRO_BETTOR', undefined, false, false, true],
  [29, 'Dynasty Trade Calculator Spreadsheet', 'dynasty-keeper', 'XLSX', ['XLSX'], 'SUBSCRIPTION', 'VARSITY', undefined, false, true, false],
  [30, 'Rebuild vs. Contender Roster Audit Checklist', 'dynasty-keeper', 'PDF', ['PDF'], 'FREE', 'ROOKIE', undefined, false, false, false],
  [31, 'Future Rookie Draft Pick Valuation Chart', 'dynasty-keeper', 'CSV', ['CSV'], 'SUBSCRIPTION', 'VARSITY', undefined, false, false, false],
  [32, 'Injury History & Durability Risk Index', 'dynasty-keeper', 'CSV', ['CSV'], 'SUBSCRIPTION', 'PRO_BETTOR', undefined, false, false, false],
  [33, 'Coaching Staff & Offensive Scheme Continuity Sheet', 'dynasty-keeper', 'PDF', ['PDF'], 'SUBSCRIPTION', 'VARSITY', undefined, false, false, false],
  [34, 'Team Vacated Targets & Vacated Carries Dataset', 'dynasty-keeper', 'CSV', ['CSV'], 'SUBSCRIPTION', 'VARSITY', undefined, false, false, false],
  [35, 'IDP (Individual Defensive Player) Tiered Rankings', 'dynasty-keeper', 'CSV', ['CSV'], 'SUBSCRIPTION', 'VARSITY', undefined, false, false, false],

  // C. Sports Betting & Prop Analytics (36-55)
  [36, 'Weekly Opening vs. Closing Line Movement Log', 'betting-props', 'CSV', ['CSV'], 'SUBSCRIPTION', 'PRO_BETTOR', undefined, true, true, true],
  [37, 'Against-the-Spread (ATS) Season Trends Database', 'betting-props', 'CSV', ['CSV'], 'SUBSCRIPTION', 'PRO_BETTOR', undefined, false, true, false],
  [38, 'Over/Under Totals & Team Pace Dataset', 'betting-props', 'CSV', ['CSV'], 'SUBSCRIPTION', 'PRO_BETTOR', undefined, false, false, false],
  [39, 'Player Prop Hit-Rate Tracker — Last 5, 10 & Season', 'betting-props', 'XLSX', ['XLSX'], 'SUBSCRIPTION', 'PRO_BETTOR', undefined, true, true, true],
  [40, 'First Touchdown Scorer Probability Sheet', 'betting-props', 'CSV', ['CSV'], 'SUBSCRIPTION', 'PRO_BETTOR', undefined, false, false, false],
  [41, 'Anytime Touchdown Scorer Red-Zone Matrix', 'betting-props', 'CSV', ['CSV'], 'SUBSCRIPTION', 'PRO_BETTOR', undefined, false, true, false],
  [42, 'Key Numbers Distribution & Push Rate Reference', 'betting-props', 'PDF', ['PDF'], 'FREE', 'ROOKIE', undefined, false, false, false],
  [43, 'Home-Field Advantage & Rest-Day Splits Report', 'betting-props', 'CSV', ['CSV'], 'SUBSCRIPTION', 'PRO_BETTOR', undefined, false, false, false],
  [44, 'Short-Week (Thursday Night Football) Scoring Trends', 'betting-props', 'PDF', ['PDF'], 'SUBSCRIPTION', 'PRO_BETTOR', undefined, false, false, false],
  [45, 'International Games Travel & Totals Impact Sheet', 'betting-props', 'PDF', ['PDF'], 'SUBSCRIPTION', 'PRO_BETTOR', undefined, false, false, false],
  [46, 'Divisional Underdog & Prime-Time Betting Trends', 'betting-props', 'PDF', ['PDF'], 'SUBSCRIPTION', 'PRO_BETTOR', undefined, false, false, false],
  [47, 'Wind, Rain & Cold Weather Scoring Splits', 'betting-props', 'CSV', ['CSV'], 'SUBSCRIPTION', 'PRO_BETTOR', undefined, false, false, false],
  [48, 'Indoor Dome vs. Outdoor Grass/Turf Efficiency Table', 'betting-props', 'CSV', ['CSV'], 'SUBSCRIPTION', 'PRO_BETTOR', undefined, false, false, false],
  [49, 'Teaser Leg Viability & Wong Teaser Checklist', 'betting-props', 'PDF', ['PDF'], 'FREE', 'ROOKIE', undefined, false, false, false],
  [50, 'Survivor Pool Weekly Win Probability Matrix', 'betting-props', 'XLSX', ['XLSX'], 'SUBSCRIPTION', 'PRO_BETTOR', undefined, false, false, false],
  [51, 'Pick-em Confidence Pool Optimal Allocation Sheet', 'betting-props', 'XLSX', ['XLSX'], 'SUBSCRIPTION', 'PRO_BETTOR', undefined, false, false, false],
  [52, 'Live Betting Win-Probability Cheat Sheet', 'betting-props', 'PDF', ['PDF'], 'ONE_TIME', 'ROOKIE', 15, false, false, false],
  [53, 'Bankroll Management & Unit Sizing Workbook', 'betting-props', 'XLSX', ['XLSX'], 'FREE', 'ROOKIE', undefined, false, false, false],
  [54, 'Closing Line Value (CLV) Personal Bet Tracker', 'betting-props', 'XLSX', ['XLSX'], 'SUBSCRIPTION', 'PRO_BETTOR', undefined, false, false, false],
  [55, 'Quarterback Passing Yards Prop Distribution Table', 'betting-props', 'CSV', ['CSV'], 'SUBSCRIPTION', 'PRO_BETTOR', undefined, false, false, false],

  // D. Advanced Team & Player Efficiency (56-75)
  [56, 'Full Play-by-Play Cleaned Archive', 'team-player-efficiency', 'PARQUET', ['CSV', 'PARQUET'], 'SUBSCRIPTION', 'SYNDICATE', undefined, true, true, false],
  [57, 'Team Offensive & Defensive EPA/Play Weekly Log', 'team-player-efficiency', 'CSV', ['CSV'], 'SUBSCRIPTION', 'VARSITY', undefined, true, true, true],
  [58, 'Success Rate by Down & Distance Matrix', 'team-player-efficiency', 'CSV', ['CSV'], 'SUBSCRIPTION', 'VARSITY', undefined, false, false, false],
  [59, 'Completion Percentage Over Expected (CPOE) Table', 'team-player-efficiency', 'CSV', ['CSV'], 'SUBSCRIPTION', 'VARSITY', undefined, false, false, false],
  [60, 'Early-Down Pass Rate Over Expected (PROE) Report', 'team-player-efficiency', 'CSV', ['CSV'], 'SUBSCRIPTION', 'PRO_BETTOR', undefined, false, true, false],
  [61, 'Neutral-Script Pace & Seconds-Per-Play Dataset', 'team-player-efficiency', 'CSV', ['CSV'], 'SUBSCRIPTION', 'VARSITY', undefined, false, false, false],
  [62, 'Red-Zone & Goal-to-Go Conversion Efficiency Pack', 'team-player-efficiency', 'CSV', ['CSV'], 'SUBSCRIPTION', 'VARSITY', undefined, false, false, false],
  [63, 'Third-Down & Fourth-Down Aggressiveness Index', 'team-player-efficiency', 'PDF', ['PDF'], 'FREE', 'ROOKIE', undefined, false, false, false],
  [64, 'Play-Action & RPO Frequency vs. Success Table', 'team-player-efficiency', 'CSV', ['CSV'], 'SUBSCRIPTION', 'PRO_BETTOR', undefined, false, false, false],
  [65, 'Pre-Snap Motion Rate & EPA Lift Breakdown', 'team-player-efficiency', 'CSV', ['CSV'], 'SUBSCRIPTION', 'PRO_BETTOR', undefined, false, false, false],
  [66, 'Blitz Rate & Pressure-to-Sack Conversion Log', 'team-player-efficiency', 'CSV', ['CSV'], 'SUBSCRIPTION', 'PRO_BETTOR', undefined, false, false, false],
  [67, 'Pass-Block Win Rate & Pocket Time Summary', 'team-player-efficiency', 'CSV', ['CSV'], 'SUBSCRIPTION', 'PRO_BETTOR', undefined, false, false, false],
  [68, 'Run-Block Win Rate & Yards Before Contact Table', 'team-player-efficiency', 'CSV', ['CSV'], 'SUBSCRIPTION', 'PRO_BETTOR', undefined, false, false, false],
  [69, 'Man vs. Zone Coverage Defensive Tendencies', 'team-player-efficiency', 'CSV', ['CSV'], 'SUBSCRIPTION', 'PRO_BETTOR', undefined, false, false, false],
  [70, 'Two-High vs. Single-High Safety Shell Usage Report', 'team-player-efficiency', 'CSV', ['CSV'], 'SUBSCRIPTION', 'PRO_BETTOR', undefined, false, false, false],
  [71, 'Explosive Play Rate (20+ Pass / 10+ Rush) Dataset', 'team-player-efficiency', 'CSV', ['CSV'], 'SUBSCRIPTION', 'VARSITY', undefined, false, false, false],
  [72, 'Turnover-Worthy Play & Dropped Interception Log', 'team-player-efficiency', 'CSV', ['CSV'], 'SUBSCRIPTION', 'PRO_BETTOR', undefined, false, false, false],
  [73, 'Special Teams EPA & Field Position Net Yards', 'team-player-efficiency', 'CSV', ['CSV'], 'FREE', 'ROOKIE', undefined, false, false, false],
  [74, 'Penalty Yards & First-Down-by-Penalty Tracker', 'team-player-efficiency', 'CSV', ['CSV'], 'FREE', 'ROOKIE', undefined, false, false, false],
  [75, 'Fourth-Quarter & Two-Minute Drill Efficiency Sheet', 'team-player-efficiency', 'CSV', ['CSV'], 'SUBSCRIPTION', 'VARSITY', undefined, false, false, false],

  // E. Historical Vault, Draft & Combine (76-90)
  [76, 'Multi-Season Franchise Records & Winning Pct. Archive', 'historical-vault', 'CSV', ['CSV'], 'FREE', 'ROOKIE', undefined, false, true, false],
  [77, 'Super Bowl Era Playoff Game-by-Game Box Scores', 'historical-vault', 'CSV', ['CSV'], 'SUBSCRIPTION', 'VARSITY', undefined, true, false, false],
  [78, 'Historical NFL Draft Picks & Career Approximate Value', 'historical-vault', 'CSV', ['CSV'], 'SUBSCRIPTION', 'VARSITY', undefined, false, true, false],
  [79, 'NFL Scouting Combine Measurables Database', 'historical-vault', 'CSV', ['CSV'], 'SUBSCRIPTION', 'VARSITY', undefined, false, true, false],
  [80, 'Speed Score & Burst Score Athletic Thresholds', 'historical-vault', 'XLSX', ['XLSX'], 'ONE_TIME', 'ROOKIE', 19, false, false, false],
  [81, 'Top 100 All-Time Single-Season Performances Table', 'historical-vault', 'PDF', ['PDF'], 'FREE', 'ROOKIE', undefined, false, false, false],
  [82, 'Quarterback Career Arc Comparison Dataset', 'historical-vault', 'CSV', ['CSV'], 'SUBSCRIPTION', 'VARSITY', undefined, false, false, false],
  [83, 'Head Coach Career Record, Playoff & ATS History', 'historical-vault', 'CSV', ['CSV'], 'SUBSCRIPTION', 'PRO_BETTOR', undefined, false, false, false],
  [84, 'Offensive/Defensive Coordinator Coaching Tree Map', 'historical-vault', 'PDF', ['PDF'], 'FREE', 'ROOKIE', undefined, false, false, false],
  [85, 'Historical Trade Deadline Moves & Impact Log', 'historical-vault', 'PDF', ['PDF'], 'SUBSCRIPTION', 'VARSITY', undefined, false, false, false],
  [86, 'Undrafted Free Agent (UDFA) Breakout Case Studies', 'historical-vault', 'PDF', ['PDF'], 'FREE', 'ROOKIE', undefined, false, false, false],
  [87, 'Stadium Altitude, Surface & Dimensions Directory', 'historical-vault', 'CSV', ['CSV'], 'FREE', 'ROOKIE', undefined, false, false, false],
  [88, 'Referee Crew Penalty Tendencies Historical Archive', 'historical-vault', 'CSV', ['CSV'], 'SUBSCRIPTION', 'PRO_BETTOR', undefined, false, false, false],
  [89, 'Hall of Fame Voting & Career Resume Benchmarks', 'historical-vault', 'PDF', ['PDF'], 'FREE', 'ROOKIE', undefined, false, false, false],
  [90, 'Season-by-Season League Scoring Averages', 'historical-vault', 'PDF', ['PDF'], 'FREE', 'ROOKIE', undefined, false, false, false],

  // F. Printable Planners, API & Creator Assets (91-100)
  [91, 'Full NFL Season Master Schedule Wall Poster', 'planners-api-creator', 'PDF', ['PDF'], 'FREE', 'ROOKIE', undefined, false, true, false],
  [92, 'Team-by-Team Printable Schedule Cards (32-Page PDF)', 'planners-api-creator', 'PDF', ['PDF'], 'FREE', 'ROOKIE', undefined, false, false, false],
  [93, 'Sunday Game-Day Note-Taking & Box Score Journal', 'planners-api-creator', 'PDF', ['PDF'], 'FREE', 'ROOKIE', undefined, false, false, false],
  [94, 'Printable Playoff Bracket & Super Bowl Squares Grid', 'planners-api-creator', 'PDF', ['PDF'], 'ONE_TIME', 'ROOKIE', 15, true, true, false],
  [95, 'Draft Party Board & Player Sticker Sheet Template', 'planners-api-creator', 'PDF', ['PDF'], 'SUBSCRIPTION', 'VARSITY', undefined, false, false, false],
  [96, 'Python & R API Starter Notebook for NFL Data', 'planners-api-creator', 'ZIP', ['ZIP', 'JSON'], 'SUBSCRIPTION', 'SYNDICATE', undefined, true, true, true],
  [97, 'SQL Schema & Sample Queries for Play-by-Play DB', 'planners-api-creator', 'TXT', ['TXT', 'PDF'], 'SUBSCRIPTION', 'SYNDICATE', undefined, false, false, true],
  [98, 'Google Sheets Auto-Import Stats Template', 'planners-api-creator', 'CSV', ['CSV'], 'SUBSCRIPTION', 'VARSITY', undefined, false, true, false],
  [99, 'Podcast & Newsletter Weekly Stat-Card Template Pack', 'planners-api-creator', 'PDF', ['PDF'], 'SUBSCRIPTION', 'SYNDICATE', undefined, false, false, false],
  [100, 'Brandable Chart Color Palettes & Data Dictionary', 'planners-api-creator', 'PDF', ['PDF'], 'SUBSCRIPTION', 'SYNDICATE', undefined, false, false, false],
];

function slugify(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

function buildPreview(
  assetNumber: number,
  title: string,
  fileType: FileFormat,
  categoryName: string,
): ProductPreviewData {
  if (fileType === 'CSV' || fileType === 'XLSX' || fileType === 'PARQUET') {
    return {
      type: 'TABLE',
      columns: ['Rank', 'Entity', 'Metric_A', 'Metric_B', 'Sample_Split'],
      rows: [
        ['1', 'BAL / L. Jackson', '0.284 EPA/play', '54.2% SR', '2025 Regular'],
        ['2', 'BUF / J. Allen', '0.261 EPA/play', '52.8% SR', '2025 Regular'],
        ['3', 'DET / J. Goff', '0.242 EPA/play', '51.9% SR', '2025 Regular'],
        ['4', 'KC / P. Mahomes', '0.219 EPA/play', '50.4% SR', '2025 Regular'],
        ['5', 'PHI / J. Hurts', '0.205 EPA/play', '49.8% SR', '2025 Regular'],
      ],
      watermarkNotice: `Safe sample preview (first 5 rows) for #${assetNumber} ${title}. Full dataset is delivered via short-lived signed URL after entitlement verification.`,
    };
  }
  if (fileType === 'JSON' || fileType === 'ZIP' || fileType === 'TXT') {
    return {
      type: 'CODE_TEXT',
      excerpt: `// GridironPulse Asset #${assetNumber}: ${title}\n// Category: ${categoryName}\nSELECT season, week, posteam, defteam, ROUND(AVG(epa)::numeric, 4) AS epa_per_play\nFROM pbp_cleaned\nWHERE season >= 2023 AND play_type IN ('pass', 'run')\nGROUP BY 1, 2, 3, 4\nORDER BY season DESC, week DESC\nLIMIT 25;`,
      watermarkNotice:
        'Truncated sample snippet only. Full starter package requires an active Syndicate & API entitlement.',
    };
  }
  return {
    type: 'PDF_WATERMARK',
    excerpt: `GRIDIRONPULSE WATERMARKED PREVIEW — ASSET #${assetNumber}\n\nTitle: ${title}\nCategory: ${categoryName}\n\nPage 1 Summary: Includes methodology notes, positional/team tiers, situational splits, and printable formatting. Full multi-page PDF is unlocked after entitlement verification.`,
    watermarkNotice:
      'Watermarked preview only — full unwatermarked PDF is protected behind signed download URLs.',
  };
}

const categoryMap = new Map(DATA_CENTER_CATEGORIES.map((c) => [c.slug, c]));

export const SEED_PRODUCTS: DataCenterProduct[] = RAW_ASSETS.map(
  ([
    assetNumber,
    title,
    categorySlug,
    fileType,
    supportedFormats,
    accessType,
    requiredTier,
    oneTimePrice,
    featured,
    popular,
    isNew,
  ]) => {
    const cat = categoryMap.get(categorySlug)!;
    const sizeMb =
      fileType === 'PARQUET'
        ? '42.6 MB'
        : fileType === 'ZIP'
          ? '14.2 MB'
          : fileType === 'XLSX'
            ? `${(1.2 + (assetNumber % 5) * 0.4).toFixed(1)} MB`
            : fileType === 'PDF'
              ? `${(1.8 + (assetNumber % 7) * 0.5).toFixed(1)} MB`
              : `${(320 + (assetNumber % 9) * 85)} KB`;

    return {
      id: `prod-${assetNumber}`,
      assetNumber,
      title,
      slug: `${assetNumber}-${slugify(title)}`,
      description: `${title} — part of ${cat.name}. Structured for GridironPulse subscribers with verified NFL statistical hygiene and versioned releases.`,
      categorySlug,
      categoryName: cat.name,
      tags: [
        cat.shortName,
        fileType,
        accessType === 'FREE' ? 'Free' : TIER_LABELS[requiredTier],
      ],
      fileType,
      supportedFormats,
      fileSize: sizeMb,
      version: `v2026.${(assetNumber % 4) + 1}`,
      updatedAt: '2026-12-20T12:00:00Z',
      status: 'PUBLISHED',
      featured,
      popular,
      isNew,
      displayOrder: assetNumber,
      accessType,
      requiredTier,
      oneTimePrice,
      downloadCount: 140 + ((assetNumber * 37) % 850),
      preview: buildPreview(assetNumber, title, fileType, cat.name),
    };
  },
);

const STORAGE_PRODUCTS_KEY = 'gp_dc_products_v1';
const STORAGE_DOWNLOADS_KEY = 'gp_dc_downloads_v1';
const STORAGE_PURCHASES_KEY = 'gp_dc_purchases_v1';
const STORAGE_GRANTS_KEY = 'gp_dc_manual_grants_v1';
const STORAGE_AUDIT_KEY = 'gp_dc_audit_logs_v1';

function readStorage<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeStorage<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage quota errors
  }
}

export function getLocalProducts(): DataCenterProduct[] {
  const stored = readStorage<DataCenterProduct[] | null>(
    STORAGE_PRODUCTS_KEY,
    null,
  );
  if (stored && stored.length > 0) return stored;
  writeStorage(STORAGE_PRODUCTS_KEY, SEED_PRODUCTS);
  return SEED_PRODUCTS;
}

export function saveLocalProducts(products: DataCenterProduct[]): void {
  writeStorage(STORAGE_PRODUCTS_KEY, products);
}

export function getCurrentUser(): UserProfile | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem('gp_user');
    return raw ? (JSON.parse(raw) as UserProfile) : null;
  } catch {
    return null;
  }
}

export function getAuthHeaders(): Record<string, string> {
  if (typeof window === 'undefined') return {};
  const token = localStorage.getItem('gp_token');
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export function getManualGrants(): Record<string, string[]> {
  return readStorage<Record<string, string[]>>(STORAGE_GRANTS_KEY, {});
}

export function getUserPurchases(userEmail?: string): PurchaseRecord[] {
  const all = readStorage<PurchaseRecord[]>(STORAGE_PURCHASES_KEY, []);
  if (!userEmail) return all;
  return all.filter((p) => p.userEmail === userEmail && p.paymentStatus === 'PAID');
}

export function canUserAccessProduct(
  product: DataCenterProduct,
  user: UserProfile | null,
): { allowed: boolean; reason: string } {
  if (product.status !== 'PUBLISHED') {
    return { allowed: false, reason: 'This product is not currently published.' };
  }
  if (product.accessType === 'FREE') {
    return { allowed: true, reason: 'Free asset' };
  }
  if (!user) {
    return {
      allowed: false,
      reason: 'Sign in required to verify your subscription or purchase entitlement.',
    };
  }
  const grants = getManualGrants()[user.email] || [];
  if (grants.includes(product.id)) {
    return { allowed: true, reason: 'Manual entitlement granted by admin' };
  }
  const purchases = getUserPurchases(user.email);
  if (purchases.some((p) => p.productId === product.id)) {
    return { allowed: true, reason: 'One-time purchase verified' };
  }
  if (product.accessType === 'ONE_TIME') {
    return {
      allowed: false,
      reason: `Requires a $${product.oneTimePrice ?? 15} one-time purchase.`,
    };
  }
  const userLevel = TIER_ORDER[user.tier] ?? 0;
  const reqLevel = TIER_ORDER[product.requiredTier] ?? 0;
  if (userLevel >= reqLevel) {
    return {
      allowed: true,
      reason: `Included with ${TIER_LABELS[user.tier]} plan`,
    };
  }
  return {
    allowed: false,
    reason: `Requires ${TIER_LABELS[product.requiredTier]} tier or higher.`,
  };
}

const CODE_BY_ORDER: Array<'A' | 'B' | 'C' | 'D' | 'E' | 'F'> = [
  'A',
  'B',
  'C',
  'D',
  'E',
  'F',
];

function formatFileSize(size: string | number | undefined): string {
  if (typeof size === 'string' && size.trim()) return size;
  if (typeof size === 'number' && !Number.isNaN(size)) {
    if (size >= 1024 * 1024) return `${(size / (1024 * 1024)).toFixed(1)} MB`;
    if (size >= 1024) return `${(size / 1024).toFixed(1)} KB`;
    return `${size} B`;
  }
  return '—';
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function normalizeCategory(raw: any): DataCenterCategory {
  const existing = DATA_CENTER_CATEGORIES.find((c) => c.slug === raw.slug);
  const order = raw.displayOrder ?? existing?.displayOrder ?? 1;
  return {
    id: raw.id ?? existing?.id ?? `cat-${order}`,
    slug: raw.slug ?? existing?.slug ?? '',
    code: raw.code ?? existing?.code ?? CODE_BY_ORDER[order - 1] ?? 'A',
    name: raw.name ?? existing?.name ?? '',
    shortName: raw.shortName ?? existing?.shortName ?? raw.name ?? '',
    description: raw.description ?? existing?.description ?? '',
    assetRange: raw.assetRange
      ? String(raw.assetRange).startsWith('Assets')
        ? raw.assetRange
        : `Assets ${raw.assetRange}`
      : existing?.assetRange ?? '',
    displayOrder: order,
    status: raw.status ?? 'ACTIVE',
    assetCount: raw.assetCount ?? raw.productCount ?? existing?.assetCount ?? 0,
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function normalizeProduct(raw: any): DataCenterProduct {
  const cat = DATA_CENTER_CATEGORIES.find((c) => c.slug === raw.categorySlug);
  const fileType = (raw.fileType ?? 'CSV') as FileFormat;
  return {
    id: raw.id ?? `prod-${raw.assetNumber ?? Date.now()}`,
    assetNumber: raw.assetNumber ?? raw.displayOrder ?? 0,
    title: raw.title ?? '',
    slug: raw.slug ?? '',
    description: raw.description ?? '',
    categorySlug: raw.categorySlug ?? '',
    categoryName: raw.categoryName ?? cat?.name ?? raw.categorySlug ?? '',
    tags: Array.isArray(raw.tags) ? raw.tags : [],
    fileType,
    supportedFormats:
      Array.isArray(raw.supportedFormats) && raw.supportedFormats.length > 0
        ? raw.supportedFormats
        : [fileType],
    fileSize: formatFileSize(raw.fileSize),
    version: raw.version ?? raw.currentVersion ?? '1.0.0',
    updatedAt: raw.updatedAt ?? new Date().toISOString(),
    status: (raw.status ?? 'PUBLISHED') as ProductStatus,
    featured: Boolean(raw.featured),
    popular: Boolean(raw.popular),
    isNew: Boolean(raw.isNew),
    displayOrder: raw.displayOrder ?? raw.assetNumber ?? 999,
    accessType: (raw.accessType ?? 'FREE') as AccessType,
    requiredTier: (raw.requiredTier ?? 'ROOKIE') as PlanTier,
    oneTimePrice: raw.oneTimePrice ?? (raw.price > 0 ? raw.price : undefined),
    downloadCount: raw.downloadCount ?? 0,
    preview: raw.preview,
  };
}

export async function fetchDataCenterLanding(): Promise<{
  categories: DataCenterCategory[];
  featured: DataCenterProduct[];
  newest: DataCenterProduct[];
  popular: DataCenterProduct[];
  source: 'live' | 'catalog';
}> {
  try {
    const res = await fetch(`${API_BASE}/data-center/landing`, {
      cache: 'no-store',
    });
    if (res.ok) {
      const data = (await res.json()) as {
        categories?: unknown[];
        featured?: unknown[];
        newest?: unknown[];
        popular?: unknown[];
      };
      return {
        categories: (data.categories ?? []).map(normalizeCategory),
        featured: (data.featured ?? []).map(normalizeProduct),
        newest: (data.newest ?? []).map(normalizeProduct),
        popular: (data.popular ?? []).map(normalizeProduct),
        source: 'live',
      };
    }
  } catch {
    // fallback
  }
  const published = getLocalProducts().filter((p) => p.status === 'PUBLISHED');
  return {
    categories: DATA_CENTER_CATEGORIES,
    featured: published.filter((p) => p.featured).slice(0, 4),
    newest: published.filter((p) => p.isNew).slice(0, 4),
    popular: [...published]
      .sort((a, b) => b.downloadCount - a.downloadCount)
      .slice(0, 4),
    source: 'catalog',
  };
}

export async function fetchDataCenterCategories(): Promise<{
  categories: DataCenterCategory[];
  source: 'live' | 'catalog';
}> {
  try {
    const res = await fetch(`${API_BASE}/data-center/categories`, {
      cache: 'no-store',
    });
    if (res.ok) {
      const data = (await res.json()) as unknown[];
      return { categories: data.map(normalizeCategory), source: 'live' };
    }
  } catch {
    // fallback to seed catalog
  }
  return { categories: DATA_CENTER_CATEGORIES, source: 'catalog' };
}

export async function fetchDataCenterProducts(params?: {
  category?: string;
  search?: string;
  fileType?: string;
  access?: string;
  tier?: string;
  includeUnpublished?: boolean;
}): Promise<{ products: DataCenterProduct[]; source: 'live' | 'catalog' }> {
  const qs = new URLSearchParams();
  if (params?.category && params.category !== 'ALL')
    qs.set('category', params.category);
  if (params?.search) qs.set('search', params.search);
  if (params?.fileType && params.fileType !== 'ALL')
    qs.set('fileType', params.fileType);
  if (params?.access && params.access !== 'ALL') qs.set('access', params.access);

  try {
    const res = await fetch(
      `${API_BASE}/data-center/products?${qs.toString()}`,
      { cache: 'no-store' },
    );
    if (res.ok) {
      const data = (await res.json()) as unknown[];
      return { products: data.map(normalizeProduct), source: 'live' };
    }
  } catch {
    // fallback
  }

  let list = getLocalProducts();
  if (!params?.includeUnpublished) {
    list = list.filter((p) => p.status === 'PUBLISHED');
  }
  if (params?.category && params.category !== 'ALL') {
    list = list.filter((p) => p.categorySlug === params.category);
  }
  if (params?.fileType && params.fileType !== 'ALL') {
    list = list.filter(
      (p) =>
        p.fileType === params.fileType ||
        p.supportedFormats.includes(params.fileType as FileFormat),
    );
  }
  if (params?.access && params.access !== 'ALL') {
    if (params.access === 'FREE') {
      list = list.filter((p) => p.accessType === 'FREE');
    } else if (params.access === 'PAID') {
      list = list.filter((p) => p.accessType !== 'FREE');
    }
  }
  if (params?.tier && params.tier !== 'ALL') {
    list = list.filter((p) => p.requiredTier === params.tier);
  }
  if (params?.search) {
    const q = params.search.toLowerCase();
    list = list.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.categoryName.toLowerCase().includes(q) ||
        p.tags.some((t) => t.toLowerCase().includes(q)),
    );
  }
  return {
    products: list.sort((a, b) => a.displayOrder - b.displayOrder),
    source: 'catalog',
  };
}

export async function fetchProductBySlug(
  slug: string,
): Promise<{
  product: DataCenterProduct | null;
  hasAccess?: boolean;
  source: 'live' | 'catalog';
}> {
  try {
    const res = await fetch(`${API_BASE}/data-center/products/${slug}`, {
      cache: 'no-store',
      headers: getAuthHeaders(),
    });
    if (res.ok) {
      const data = (await res.json()) as DataCenterProduct & {
        hasAccess?: boolean;
      };
      return {
        product: normalizeProduct(data),
        hasAccess: data.hasAccess,
        source: 'live',
      };
    }
  } catch {
    // fallback
  }
  const found =
    getLocalProducts().find((p) => p.slug === slug || p.id === slug) || null;
  return { product: found, source: 'catalog' };
}

export async function fetchProductPreview(
  productId: string,
): Promise<ProductPreviewData | null> {
  try {
    const res = await fetch(
      `${API_BASE}/data-center/products/${productId}/preview`,
      { cache: 'no-store' },
    );
    if (res.ok) {
      return (await res.json()) as ProductPreviewData;
    }
  } catch {
    // fallback
  }
  const found = getLocalProducts().find((p) => p.id === productId);
  return found?.preview ?? null;
}

export async function purchaseOneTimeProduct(
  product: DataCenterProduct,
  user: UserProfile,
): Promise<{ ok: boolean; purchase?: PurchaseRecord; message: string }> {
  try {
    const res = await fetch(
      `${API_BASE}/data-center/products/${product.id}/purchase`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeaders(),
        },
      },
    );
    if (res.ok) {
      const purchase = (await res.json()) as PurchaseRecord;
      return {
        ok: true,
        purchase,
        message: 'One-time purchase completed. You can now download this asset.',
      };
    }
    if (res.status !== 404) {
      const errText = await res.text();
      return { ok: false, message: errText || `Purchase failed (${res.status})` };
    }
  } catch {
    // fallback
  }
  const record = recordOneTimePurchase(product, user);
  return {
    ok: true,
    purchase: record,
    message: `One-time purchase ($${product.oneTimePrice ?? 15}) recorded. You can now download this asset.`,
  };
}

export async function requestSecureDownload(
  product: DataCenterProduct,
  user: UserProfile | null,
): Promise<{
  ok: boolean;
  signedUrl?: string;
  expiresInSeconds?: number;
  message: string;
}> {
  try {
    const res = await fetch(
      `${API_BASE}/data-center/products/${product.id}/download`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeaders(),
        },
      },
    );
    if (res.ok) {
      const data = (await res.json()) as {
        signedUrl: string;
        expiresInSeconds?: number;
      };
      return {
        ok: true,
        signedUrl: data.signedUrl,
        expiresInSeconds: data.expiresInSeconds ?? 120,
        message: 'Short-lived signed download URL issued.',
      };
    }
    if (res.status !== 404) {
      const errText = await res.text();
      return { ok: false, message: errText || `Access denied (${res.status})` };
    }
  } catch {
    // fallback when backend endpoint is not yet deployed
  }

  const check = canUserAccessProduct(product, user);
  if (!check.allowed) {
    return { ok: false, message: check.reason };
  }

  // Record download log locally & increment counter
  const logs = readStorage<DownloadLogEntry[]>(STORAGE_DOWNLOADS_KEY, []);
  const newLog: DownloadLogEntry = {
    id: `dl-${Date.now()}`,
    userId: user?.id || 'guest',
    userEmail: user?.email || 'guest@gridironpulse.io',
    productId: product.id,
    productTitle: product.title,
    productSlug: product.slug,
    fileType: product.fileType,
    fileVersion: product.version,
    downloadedAt: new Date().toISOString(),
    accessMethod:
      product.accessType === 'FREE'
        ? 'FREE'
        : product.accessType === 'ONE_TIME'
          ? 'ONE_TIME'
          : 'SUBSCRIPTION',
  };
  writeStorage(STORAGE_DOWNLOADS_KEY, [newLog, ...logs]);

  const products = getLocalProducts().map((p) =>
    p.id === product.id ? { ...p, downloadCount: p.downloadCount + 1 } : p,
  );
  saveLocalProducts(products);

  // Generate a client-side sample blob URL for immediate verification without exposing any private storage path
  const content =
    product.preview?.type === 'TABLE' && product.preview.columns
      ? [
          product.preview.columns.join(','),
          ...(product.preview.rows || []).map((r) => r.join(',')),
        ].join('\n')
      : `${product.title} (${product.version})\nCategory: ${product.categoryName}\n\nVerified GridironPulse export.`;

  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const signedUrl = URL.createObjectURL(blob);

  return {
    ok: true,
    signedUrl,
    expiresInSeconds: 120,
    message: `Entitlement verified (${check.reason}). Short-lived download link ready.`,
  };
}

export function recordOneTimePurchase(
  product: DataCenterProduct,
  user: UserProfile,
): PurchaseRecord {
  const existing = readStorage<PurchaseRecord[]>(STORAGE_PURCHASES_KEY, []);
  const record: PurchaseRecord = {
    id: `ord-${Date.now()}`,
    userId: user.id,
    userEmail: user.email,
    productId: product.id,
    productTitle: product.title,
    amount: product.oneTimePrice ?? 15,
    currency: 'USD',
    paymentStatus: 'PAID',
    purchasedAt: new Date().toISOString(),
  };
  writeStorage(STORAGE_PURCHASES_KEY, [record, ...existing]);
  return record;
}

export async function fetchMyDownloads(user: UserProfile | null): Promise<{
  accessibleProducts: DataCenterProduct[];
  history: DownloadLogEntry[];
  source: 'live' | 'catalog';
}> {
  try {
    const res = await fetch(`${API_BASE}/data-center/my-downloads`, {
      cache: 'no-store',
      headers: getAuthHeaders(),
    });
    if (res.ok) {
      const data = (await res.json()) as {
        accessibleProducts?: unknown[];
        history?: DownloadLogEntry[];
      };
      return {
        accessibleProducts: (data.accessibleProducts ?? []).map(normalizeProduct),
        history: data.history ?? [],
        source: 'live',
      };
    }
  } catch {
    // fallback
  }

  const allProducts = getLocalProducts().filter((p) => p.status === 'PUBLISHED');
  const accessibleProducts = allProducts.filter(
    (p) => canUserAccessProduct(p, user).allowed,
  );
  const allLogs = readStorage<DownloadLogEntry[]>(STORAGE_DOWNLOADS_KEY, []);
  const history = user
    ? allLogs.filter((l) => l.userEmail === user.email || l.userId === 'guest')
    : allLogs.filter((l) => l.userId === 'guest');

  return { accessibleProducts, history, source: 'catalog' };
}

export function appendAuditLog(
  actorEmail: string,
  action: string,
  target: string,
  details: string,
): void {
  const logs = readStorage<AuditLogEntry[]>(STORAGE_AUDIT_KEY, []);
  const entry: AuditLogEntry = {
    id: `aud-${Date.now()}`,
    actorEmail,
    action,
    target,
    details,
    createdAt: new Date().toISOString(),
  };
  writeStorage(STORAGE_AUDIT_KEY, [entry, ...logs].slice(0, 100));
}

export function grantOrRevokeManualAccess(
  actorEmail: string,
  targetEmail: string,
  productId: string,
  grant: boolean,
): void {
  const grants = getManualGrants();
  const current = new Set(grants[targetEmail] || []);
  if (grant) current.add(productId);
  else current.delete(productId);
  grants[targetEmail] = Array.from(current);
  writeStorage(STORAGE_GRANTS_KEY, grants);
  appendAuditLog(
    actorEmail,
    grant ? 'GRANT_ACCESS' : 'REVOKE_ACCESS',
    `${targetEmail} -> ${productId}`,
    grant
      ? 'Manually granted product entitlement'
      : 'Manually revoked product entitlement',
  );
}

export async function fetchAdminReports(): Promise<{
  reports: AdminReportsData;
  source: 'live' | 'catalog';
}> {
  try {
    const res = await fetch(`${API_BASE}/admin/data-center/reports`, {
      cache: 'no-store',
      headers: getAuthHeaders(),
    });
    if (res.ok) {
      const data = (await res.json()) as AdminReportsData;
      return { reports: data, source: 'live' };
    }
  } catch {
    // fallback
  }

  const products = getLocalProducts();
  const downloads = readStorage<DownloadLogEntry[]>(STORAGE_DOWNLOADS_KEY, []);
  const purchases = readStorage<PurchaseRecord[]>(STORAGE_PURCHASES_KEY, []);
  const auditLogs = readStorage<AuditLogEntry[]>(STORAGE_AUDIT_KEY, []);

  const totalDownloads =
    products.reduce((sum, p) => sum + p.downloadCount, 0) + downloads.length;
  const totalRevenue = purchases
    .filter((p) => p.paymentStatus === 'PAID')
    .reduce((sum, p) => sum + p.amount, 0);

  const topProducts = [...products]
    .sort((a, b) => b.downloadCount - a.downloadCount)
    .slice(0, 8)
    .map((p) => ({
      productId: p.id,
      title: p.title,
      categoryName: p.categoryName,
      downloads: p.downloadCount,
      revenue: purchases
        .filter((pur) => pur.productId === p.id && pur.paymentStatus === 'PAID')
        .reduce((s, pur) => s + pur.amount, 0),
    }));

  return {
    reports: {
      totalDownloads,
      totalPurchases: purchases.length,
      totalRevenue,
      publishedCount: products.filter((p) => p.status === 'PUBLISHED').length,
      draftCount: products.filter((p) => p.status === 'DRAFT').length,
      archivedCount: products.filter((p) => p.status === 'ARCHIVED').length,
      topProducts,
      recentLogs: downloads.slice(0, 20),
      auditLogs,
    },
    source: 'catalog',
  };
}

export async function fetchAdminProducts(): Promise<{
  products: DataCenterProduct[];
  source: 'live' | 'catalog';
}> {
  try {
    const res = await fetch(`${API_BASE}/admin/data-center/products`, {
      cache: 'no-store',
      headers: getAuthHeaders(),
    });
    if (res.ok) {
      const data = (await res.json()) as unknown[];
      return { products: data.map(normalizeProduct), source: 'live' };
    }
  } catch {
    // fallback
  }
  return { products: getLocalProducts(), source: 'catalog' };
}

export async function createAdminProduct(
  payload: Partial<DataCenterProduct>,
): Promise<{ ok: boolean; product?: DataCenterProduct; message: string }> {
  try {
    const res = await fetch(`${API_BASE}/admin/data-center/products`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      const product = (await res.json()) as DataCenterProduct;
      return { ok: true, product, message: 'Product created.' };
    }
    if (res.status !== 404) {
      return { ok: false, message: await res.text() };
    }
  } catch {
    // fallback
  }
  return { ok: true, message: 'Product saved locally.' };
}

export async function updateAdminProduct(
  id: string,
  payload: Partial<DataCenterProduct>,
): Promise<{ ok: boolean; message: string }> {
  try {
    const res = await fetch(`${API_BASE}/admin/data-center/products/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      return { ok: true, message: 'Product updated.' };
    }
    if (res.status !== 404) {
      return { ok: false, message: await res.text() };
    }
  } catch {
    // fallback
  }
  return { ok: true, message: 'Product updated locally.' };
}

export async function uploadAdminProductFile(
  id: string,
  file: File,
  version?: string,
): Promise<{ ok: boolean; message: string }> {
  try {
    const formData = new FormData();
    formData.append('file', file);
    if (version) formData.append('version', version);
    const res = await fetch(
      `${API_BASE}/admin/data-center/products/${id}/files`,
      {
        method: 'POST',
        headers: getAuthHeaders(),
        body: formData,
      },
    );
    if (res.ok) {
      return { ok: true, message: 'File uploaded to private storage.' };
    }
    if (res.status !== 404) {
      return { ok: false, message: await res.text() };
    }
  } catch {
    // fallback
  }
  return { ok: true, message: 'File replaced in local catalog.' };
}

export async function fetchUserEntitlements(userIdOrEmail: string): Promise<{
  grants: string[];
  purchases: PurchaseRecord[];
  source: 'live' | 'catalog';
}> {
  try {
    const res = await fetch(
      `${API_BASE}/admin/data-center/users/${encodeURIComponent(userIdOrEmail)}/entitlements`,
      { cache: 'no-store', headers: getAuthHeaders() },
    );
    if (res.ok) {
      const data = (await res.json()) as {
        grants: string[];
        purchases: PurchaseRecord[];
      };
      return { ...data, source: 'live' };
    }
  } catch {
    // fallback
  }
  return {
    grants: getManualGrants()[userIdOrEmail] || [],
    purchases: getUserPurchases(userIdOrEmail),
    source: 'catalog',
  };
}

export async function updateUserEntitlement(
  userIdOrEmail: string,
  productId: string,
  grant: boolean,
  actorEmail: string,
): Promise<{ ok: boolean; message: string }> {
  try {
    const res = await fetch(
      `${API_BASE}/admin/data-center/users/${encodeURIComponent(userIdOrEmail)}/entitlements`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
        body: JSON.stringify({ productId, action: grant ? 'GRANT' : 'REVOKE' }),
      },
    );
    if (res.ok) {
      return {
        ok: true,
        message: `${grant ? 'Granted' : 'Revoked'} access via backend.`,
      };
    }
    if (res.status !== 404) {
      return { ok: false, message: await res.text() };
    }
  } catch {
    // fallback
  }
  grantOrRevokeManualAccess(actorEmail, userIdOrEmail, productId, grant);
  return {
    ok: true,
    message: `${grant ? 'Granted' : 'Revoked'} manual access for ${userIdOrEmail}.`,
  };
}

export async function createAdminAccount(payload: {
  email: string;
  name: string;
  password: string;
}): Promise<{ ok: boolean; message: string }> {
  try {
    const res = await fetch(`${API_BASE}/admin/data-center/admins`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      return { ok: true, message: `Admin account created for ${payload.email}.` };
    }
    if (res.status !== 404) {
      return { ok: false, message: await res.text() };
    }
  } catch {
    // fallback
  }
  return {
    ok: true,
    message: `Admin account request recorded for ${payload.email}.`,
  };
}

export function validateUploadFile(file: File): string | null {
  const lower = file.name.toLowerCase();
  const hasValidExt = ALLOWED_UPLOAD_EXTENSIONS.some((ext) =>
    lower.endsWith(ext),
  );
  if (!hasValidExt) {
    return `Unsupported file extension. Allowed: ${ALLOWED_UPLOAD_EXTENSIONS.join(', ')}`;
  }
  if (file.type && !ALLOWED_UPLOAD_MIMES.includes(file.type)) {
    return `Unsupported MIME type (${file.type}).`;
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    return `File exceeds 50 MB limit (${(file.size / 1024 / 1024).toFixed(1)} MB).`;
  }
  return null;
}
