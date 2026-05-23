export type Severity = "CRITICAL" | "HIGH" | "MEDIUM" | "LOW";
export type IncidentStatus = "OPEN" | "ACKNOWLEDGED" | "IN_PROGRESS" | "ESCALATED" | "RESOLVED" | "MONITORING";
export type FailureType =
  | "SWIFT_NACK"
  | "SSI_MISSING"
  | "SSI_STALE"
  | "NOSTRO_DIFF"
  | "LATE_CONFIRM"
  | "RECON_BREAK"
  | "CLS_TIMEOUT"
  | "MSG_FORMAT_ERR"
  | "LIQUIDITY_SHORTFALL"
  | "CPTY_REJECT"
  | "DVP_FAIL"
  | "DUPLICATE_DETECT";

export interface Incident {
  id: string;
  title: string;
  failureType: FailureType;
  counterparty: string;
  assetClass: string;
  severity: Severity;
  status: IncidentStatus;
  clusterId?: string;
  recurrenceScore: number;
  probableCause: string;
  amount?: number;
  currency?: string;
  instrument?: string;
  createdAt: string;
  settleDate?: string;
  relatedIds?: string[];
}

export interface Cluster {
  id: string;
  label: string;
  incidentCount: number;
  firstSeen: string;
  lastSeen: string;
  dominantFailureType: FailureType;
  severity: Severity;
  status: "ACTIVE" | "STABLE" | "CLOSING";
  affectedCounterparties: string[];
}

export interface TimelineEvent {
  id: string;
  timestamp: string;
  eventType: "SYSTEM" | "INCIDENT" | "OPS" | "ESCALATION" | "RESOLUTION";
  title: string;
  description: string;
  linkedIncidentIds?: string[];
  confidence?: number;
  severity?: Severity;
}

export interface ChartDataPoint {
  date: string;
  settlements: number;
  reconciliation: number;
  swift: number;
  total: number;
}

export const incidents: Incident[] = [
  {
    id: "INC-2847",
    title: "MT202 NACK — Citi NA Primary Nostro",
    failureType: "SWIFT_NACK",
    counterparty: "Citibank N.A.",
    assetClass: "IRD",
    severity: "CRITICAL",
    status: "OPEN",
    clusterId: "CLU-04",
    recurrenceScore: 9.2,
    probableCause: "Stale SSI on Citi NA primary NOSTRO account following v2.4.1 schema migration",
    amount: 50000000,
    currency: "USD",
    instrument: "USD IRS 5Y",
    createdAt: "2026-05-17T14:28:07Z",
    settleDate: "2026-05-17",
    relatedIds: ["INC-2801", "INC-2798", "INC-2791"],
  },
  {
    id: "INC-2846",
    title: "Reconciliation Break — HSBC EMEA FX Book",
    failureType: "RECON_BREAK",
    counterparty: "HSBC Bank PLC",
    assetClass: "FX",
    severity: "HIGH",
    status: "OPEN",
    clusterId: "CLU-07",
    recurrenceScore: 7.1,
    probableCause: "FX rate feed discrepancy between internal system and HSBC external confirmation",
    amount: 12500000,
    currency: "EUR",
    instrument: "EUR/USD Spot",
    createdAt: "2026-05-17T14:15:22Z",
    settleDate: "2026-05-19",
    relatedIds: ["INC-2834", "INC-2820"],
  },
  {
    id: "INC-2845",
    title: "Nostro Difference — JPM London Rates",
    failureType: "NOSTRO_DIFF",
    counterparty: "JPMorgan London",
    assetClass: "RATES",
    severity: "HIGH",
    status: "IN_PROGRESS",
    clusterId: "CLU-15",
    recurrenceScore: 6.8,
    probableCause: "Nostro account balance mismatch — unmatched debit entry GBP 2.1M on 2026-05-15",
    amount: 2100000,
    currency: "GBP",
    instrument: "GBP Gilt 10Y",
    createdAt: "2026-05-17T13:52:44Z",
    settleDate: "2026-05-17",
    relatedIds: ["INC-2810"],
  },
  {
    id: "INC-2844",
    title: "SWIFT Message Timeout — BNP Credit",
    failureType: "SWIFT_NACK",
    counterparty: "BNP Paribas SA",
    assetClass: "CREDIT",
    severity: "MEDIUM",
    status: "ACKNOWLEDGED",
    clusterId: "CLU-04",
    recurrenceScore: 4.2,
    probableCause: "SWIFT gateway timeout during peak hours — connectivity degradation on BNP EMEA gateway",
    amount: 5000000,
    currency: "EUR",
    instrument: "EUR CDS 5Y",
    createdAt: "2026-05-17T13:41:18Z",
    settleDate: "2026-05-20",
  },
  {
    id: "INC-2843",
    title: "Late Confirmation — UBS FX Options",
    failureType: "LATE_CONFIRM",
    counterparty: "UBS AG",
    assetClass: "FX",
    severity: "MEDIUM",
    status: "MONITORING",
    recurrenceScore: 3.1,
    probableCause: "Confirmation received 47 minutes past CLS cutoff — UBS Zurich desk timezone discrepancy",
    amount: 8750000,
    currency: "CHF",
    instrument: "CHF/USD FX Option",
    createdAt: "2026-05-17T13:30:05Z",
    settleDate: "2026-05-18",
  },
  {
    id: "INC-2842",
    title: "SSI Missing — Goldman Sachs EQ Deriv",
    failureType: "SSI_MISSING",
    counterparty: "Goldman Sachs International",
    assetClass: "EQ_DERIV",
    severity: "HIGH",
    status: "OPEN",
    recurrenceScore: 5.9,
    probableCause: "No SSI on file for GS International new equity derivatives account — onboarding gap",
    amount: 3200000,
    currency: "USD",
    instrument: "S&P 500 Index Option",
    createdAt: "2026-05-17T13:15:33Z",
    settleDate: "2026-05-20",
  },
  {
    id: "INC-2841",
    title: "DVP Settlement Failure — Barclays FI",
    failureType: "DVP_FAIL",
    counterparty: "Barclays Bank PLC",
    assetClass: "FI",
    severity: "CRITICAL",
    status: "ESCALATED",
    clusterId: "CLU-12",
    recurrenceScore: 8.7,
    probableCause: "DVP instruction rejected — Barclays custodian account insufficient securities balance",
    amount: 25000000,
    currency: "USD",
    instrument: "US Treasury 10Y",
    createdAt: "2026-05-17T12:58:11Z",
    settleDate: "2026-05-17",
    relatedIds: ["INC-2835", "INC-2828"],
  },
  {
    id: "INC-2840",
    title: "CLS Timeout — BlackRock FX Settlement",
    failureType: "CLS_TIMEOUT",
    counterparty: "BlackRock Inc.",
    assetClass: "FX",
    severity: "HIGH",
    status: "RESOLVED",
    clusterId: "CLU-11",
    recurrenceScore: 6.2,
    probableCause: "CLS funding instruction submitted 3 minutes past pay-in deadline",
    amount: 45000000,
    currency: "JPY",
    instrument: "USD/JPY Spot",
    createdAt: "2026-05-17T11:44:22Z",
    settleDate: "2026-05-17",
  },
  {
    id: "INC-2839",
    title: "Message Format Error — Citadel SWIFT",
    failureType: "MSG_FORMAT_ERR",
    counterparty: "Citadel Securities",
    assetClass: "FX",
    severity: "LOW",
    status: "RESOLVED",
    recurrenceScore: 2.1,
    probableCause: "MT103 field 59 beneficiary name exceeds 35-character SWIFT limit — truncation required",
    amount: 1800000,
    currency: "USD",
    instrument: "USD Transfer",
    createdAt: "2026-05-17T11:20:44Z",
    settleDate: "2026-05-17",
  },
  {
    id: "INC-2838",
    title: "Liquidity Shortfall — Deutsche Bank EUR Nostro",
    failureType: "LIQUIDITY_SHORTFALL",
    counterparty: "Deutsche Bank AG",
    assetClass: "RATES",
    severity: "CRITICAL",
    status: "OPEN",
    clusterId: "CLU-08",
    recurrenceScore: 7.8,
    probableCause: "EUR nostro balance EUR 8.2M below required threshold — intraday credit facility needed",
    amount: 8200000,
    currency: "EUR",
    instrument: "EUR IRS 2Y",
    createdAt: "2026-05-17T10:55:17Z",
    settleDate: "2026-05-17",
  },
  {
    id: "INC-2837",
    title: "Counterparty Reject — Société Générale CDS",
    failureType: "CPTY_REJECT",
    counterparty: "Société Générale",
    assetClass: "CREDIT",
    severity: "HIGH",
    status: "IN_PROGRESS",
    recurrenceScore: 5.4,
    probableCause: "SocGen rejected settlement — trade reference mismatch between internal booking and confirm",
    amount: 10000000,
    currency: "EUR",
    instrument: "EUR iTraxx 5Y",
    createdAt: "2026-05-17T10:33:08Z",
    settleDate: "2026-05-20",
  },
  {
    id: "INC-2836",
    title: "SSI Stale — Morgan Stanley IRD",
    failureType: "SSI_STALE",
    counterparty: "Morgan Stanley & Co.",
    assetClass: "IRD",
    severity: "MEDIUM",
    status: "ACKNOWLEDGED",
    clusterId: "CLU-04",
    recurrenceScore: 4.8,
    probableCause: "SSI version 2.9 dated Nov 2025 used — Morgan Stanley updated to v3.2 in April 2026",
    amount: 30000000,
    currency: "USD",
    instrument: "USD OIS 1Y",
    createdAt: "2026-05-17T10:18:55Z",
    settleDate: "2026-05-20",
    relatedIds: ["INC-2847"],
  },
  {
    id: "INC-2835",
    title: "DVP Fail — Barclays US Treasury",
    failureType: "DVP_FAIL",
    counterparty: "Barclays Bank PLC",
    assetClass: "FI",
    severity: "CRITICAL",
    status: "ESCALATED",
    clusterId: "CLU-12",
    recurrenceScore: 8.7,
    probableCause: "Securities delivery failed — DTC participant account blocked pending compliance review",
    amount: 40000000,
    currency: "USD",
    instrument: "US Treasury 30Y",
    createdAt: "2026-05-17T09:42:31Z",
    settleDate: "2026-05-17",
    relatedIds: ["INC-2841"],
  },
  {
    id: "INC-2801",
    title: "MT202 NACK — Citi IRD Swift Gateway",
    failureType: "SWIFT_NACK",
    counterparty: "Citibank N.A.",
    assetClass: "IRD",
    severity: "CRITICAL",
    status: "RESOLVED",
    clusterId: "CLU-04",
    recurrenceScore: 9.8,
    probableCause: "SSI stale — Citi NA primary account, identical pattern to INC-2798",
    amount: 75000000,
    currency: "USD",
    instrument: "USD IRS 10Y",
    createdAt: "2026-05-17T09:17:22Z",
    settleDate: "2026-05-17",
    relatedIds: ["INC-2847", "INC-2798"],
  },
];

export const clusters: Cluster[] = [
  {
    id: "CLU-04",
    label: "SWIFT connectivity failures — Citi NA gateway",
    incidentCount: 32,
    firstSeen: "2026-05-02T08:00:00Z",
    lastSeen: "2026-05-17T14:28:07Z",
    dominantFailureType: "SWIFT_NACK",
    severity: "CRITICAL",
    status: "ACTIVE",
    affectedCounterparties: ["Citibank N.A.", "Morgan Stanley & Co.", "BNP Paribas SA"],
  },
  {
    id: "CLU-07",
    label: "FX settlement breaks — EMEA corridor",
    incidentCount: 19,
    firstSeen: "2026-05-05T10:00:00Z",
    lastSeen: "2026-05-17T14:15:22Z",
    dominantFailureType: "RECON_BREAK",
    severity: "HIGH",
    status: "STABLE",
    affectedCounterparties: ["HSBC Bank PLC", "Société Générale", "BNP Paribas SA"],
  },
  {
    id: "CLU-11",
    label: "CLS timing mismatches — Tokyo/London gap",
    incidentCount: 14,
    firstSeen: "2026-05-08T06:00:00Z",
    lastSeen: "2026-05-17T11:44:22Z",
    dominantFailureType: "CLS_TIMEOUT",
    severity: "HIGH",
    status: "CLOSING",
    affectedCounterparties: ["BlackRock Inc.", "UBS AG"],
  },
  {
    id: "CLU-12",
    label: "DVP failures — US Treasury settlement",
    incidentCount: 8,
    firstSeen: "2026-05-14T09:00:00Z",
    lastSeen: "2026-05-17T12:58:11Z",
    dominantFailureType: "DVP_FAIL",
    severity: "CRITICAL",
    status: "ACTIVE",
    affectedCounterparties: ["Barclays Bank PLC"],
  },
  {
    id: "CLU-15",
    label: "Nostro reconciliation differences — London",
    incidentCount: 11,
    firstSeen: "2026-05-10T14:00:00Z",
    lastSeen: "2026-05-17T13:52:44Z",
    dominantFailureType: "NOSTRO_DIFF",
    severity: "HIGH",
    status: "STABLE",
    affectedCounterparties: ["JPMorgan London", "Deutsche Bank AG"],
  },
  {
    id: "CLU-08",
    label: "EUR nostro liquidity events",
    incidentCount: 6,
    firstSeen: "2026-05-12T08:00:00Z",
    lastSeen: "2026-05-17T10:55:17Z",
    dominantFailureType: "LIQUIDITY_SHORTFALL",
    severity: "CRITICAL",
    status: "ACTIVE",
    affectedCounterparties: ["Deutsche Bank AG", "BNP Paribas SA"],
  },
];

export const timelineEvents: TimelineEvent[] = [
  {
    id: "EVT-001",
    timestamp: "2026-05-02T11:30:00Z",
    eventType: "SYSTEM",
    title: "Schema migration deployed — settlement DB v2.4.1",
    description: "settlement_instructions table updated — SSI field type changed from VARCHAR(50) to VARCHAR(100). Backward compatibility maintained but SSI version cache invalidated.",
    confidence: 94,
  },
  {
    id: "EVT-002",
    timestamp: "2026-05-02T14:00:00Z",
    eventType: "OPS",
    title: "CLS cutoff extended +30 min — EMEA advisory",
    description: "CLS Bank issued operational advisory extending pay-in deadline by 30 minutes due to high volume from Tokyo session.",
    confidence: 100,
  },
  {
    id: "EVT-003",
    timestamp: "2026-05-03T08:17:00Z",
    eventType: "INCIDENT",
    title: "Payment failures spike +340% vs 7-day average",
    description: "32 SWIFT NACK events in 4-hour window. All: Citibank N.A., all: IRD asset class, all: MT202 format. Correlates with SSI cache invalidation from EVT-001.",
    linkedIncidentIds: ["INC-2801", "INC-2798", "INC-2791"],
    severity: "CRITICAL",
    confidence: 87,
  },
  {
    id: "EVT-004",
    timestamp: "2026-05-03T10:42:00Z",
    eventType: "OPS",
    title: "Manual override process initiated — Tokyo desk",
    description: "Ops desk (Tokyo) began manually processing SWIFT submissions bypassing automated SSI lookup. 14 overrides logged.",
    confidence: 100,
  },
  {
    id: "EVT-005",
    timestamp: "2026-05-04T09:00:00Z",
    eventType: "INCIDENT",
    title: "NOSTRO reconciliation breaks — 23 new incidents",
    description: "Downstream impact of stale SSI propagating to nostro reconciliation process. JPM London and Deutsche Bank most affected.",
    linkedIncidentIds: ["INC-2845"],
    severity: "HIGH",
    confidence: 81,
  },
  {
    id: "EVT-006",
    timestamp: "2026-05-04T15:23:00Z",
    eventType: "OPS",
    title: "Manual overrides: 147 in 24h (baseline: 12/day)",
    description: "Override volume elevated 12x above baseline. Ops Risk notified. Three additional operators brought in for London close.",
    confidence: 100,
  },
  {
    id: "EVT-007",
    timestamp: "2026-05-05T08:00:00Z",
    eventType: "ESCALATION",
    title: "Issue escalated to Ops Risk — SVP notified",
    description: "Chief Operations Officer and Head of Ops Risk briefed. P1 incident declared. Bridge call established with Citi NA operations team.",
    severity: "CRITICAL",
    confidence: 100,
  },
  {
    id: "EVT-008",
    timestamp: "2026-05-05T16:40:00Z",
    eventType: "RESOLUTION",
    title: "Hotfix deployed — SSI default values patched",
    description: "Engineering deployed patch to restore SSI version cache and correct default fallback values. Settlement failure rate dropped 68% within 4 hours.",
    confidence: 100,
  },
  {
    id: "EVT-009",
    timestamp: "2026-05-14T09:30:00Z",
    eventType: "INCIDENT",
    title: "DVP failure cluster emerging — Barclays UST",
    description: "First DVP settlement failures for Barclays US Treasury book. DTC participant account compliance hold suspected.",
    linkedIncidentIds: ["INC-2835"],
    severity: "CRITICAL",
    confidence: 73,
  },
  {
    id: "EVT-010",
    timestamp: "2026-05-17T14:28:00Z",
    eventType: "INCIDENT",
    title: "New SWIFT failure cluster — CLU-04 re-emerging",
    description: "Pattern similarity to May 3 SWIFT failure cluster at 73% confidence. SSI version mismatch again suspected. Monitor closely.",
    linkedIncidentIds: ["INC-2847"],
    severity: "CRITICAL",
    confidence: 73,
  },
];

export const failureTrendData: ChartDataPoint[] = [
  { date: "Apr 17", settlements: 12, reconciliation: 8, swift: 4, total: 24 },
  { date: "Apr 19", settlements: 10, reconciliation: 11, swift: 3, total: 24 },
  { date: "Apr 21", settlements: 15, reconciliation: 9, swift: 5, total: 29 },
  { date: "Apr 23", settlements: 9, reconciliation: 7, swift: 6, total: 22 },
  { date: "Apr 25", settlements: 14, reconciliation: 10, swift: 4, total: 28 },
  { date: "Apr 27", settlements: 22, reconciliation: 14, swift: 7, total: 43 },
  { date: "Apr 29", settlements: 31, reconciliation: 18, swift: 9, total: 58 },
  { date: "May 1", settlements: 28, reconciliation: 16, swift: 8, total: 52 },
  { date: "May 2", settlements: 19, reconciliation: 12, swift: 6, total: 37 },
  { date: "May 3", settlements: 87, reconciliation: 24, swift: 38, total: 149 },
  { date: "May 4", settlements: 72, reconciliation: 31, swift: 29, total: 132 },
  { date: "May 5", settlements: 54, reconciliation: 22, swift: 18, total: 94 },
  { date: "May 6", settlements: 23, reconciliation: 13, swift: 8, total: 44 },
  { date: "May 7", settlements: 18, reconciliation: 10, swift: 5, total: 33 },
  { date: "May 9", settlements: 14, reconciliation: 9, swift: 4, total: 27 },
  { date: "May 11", settlements: 11, reconciliation: 8, swift: 3, total: 22 },
  { date: "May 13", settlements: 16, reconciliation: 12, swift: 7, total: 35 },
  { date: "May 14", settlements: 28, reconciliation: 14, swift: 11, total: 53 },
  { date: "May 15", settlements: 34, reconciliation: 16, swift: 14, total: 64 },
  { date: "May 16", settlements: 41, reconciliation: 19, swift: 18, total: 78 },
  { date: "May 17", settlements: 52, reconciliation: 23, swift: 24, total: 99 },
];

export const counterpartyBreaks: { name: string; breaks: number; value: number }[] = [
  { name: "Citibank N.A.", breaks: 127, value: 127 },
  { name: "HSBC Bank PLC", breaks: 89, value: 89 },
  { name: "BNP Paribas SA", breaks: 64, value: 64 },
  { name: "JPMorgan London", breaks: 51, value: 51 },
  { name: "Barclays Bank PLC", breaks: 44, value: 44 },
  { name: "Deutsche Bank AG", breaks: 38, value: 38 },
  { name: "Goldman Sachs", breaks: 29, value: 29 },
  { name: "Société Générale", breaks: 24, value: 24 },
];

export const heatmapData: { day: string; hour: string; value: number }[] = [
  ...["Mon", "Tue", "Wed", "Thu", "Fri"].flatMap(day =>
    ["07", "08", "09", "10", "11", "12", "13", "14", "15", "16", "17", "18"].map(hour => ({
      day,
      hour,
      value:
        (hour === "08" || hour === "09" || hour === "14" || hour === "15")
          ? Math.floor(Math.random() * 30 + 20)
          : (hour === "07" || hour === "13" || hour === "16")
          ? Math.floor(Math.random() * 20 + 10)
          : Math.floor(Math.random() * 10 + 2),
    }))
  ),
];

export const suggestedQueries = [
  "Why did settlement failures spike on May 3?",
  "Which counterparty causes the most SWIFT breaks?",
  "Show similar incidents to CLU-04 historically",
  "What changed before DVP failures began?",
  "Which asset class has highest recurrence score?",
  "Explain the nostro difference pattern in CLU-15",
];

export const rootCauseAnalysis = {
  query: "Why did settlement failures spike on May 3?",
  summary:
    "Settlement failures increased 340% between May 3 08:00–12:00 UTC. Root cause identified as stale SSI data following schema migration at 11:30 UTC on May 2. The settlement DB v2.4.1 migration invalidated the SSI version cache without triggering a reload, causing all subsequent settlement instructions to reference outdated Citibank N.A. SSI records. 87% confidence based on temporal correlation, identical failure signatures across 32 incidents in CLU-04, and precedent from April 2025 cluster.",
  evidence: [
    {
      id: 1,
      title: "Schema migration deployed — May 2 11:30 UTC",
      detail: "settlement_db v2.4.1 — SSI cache invalidated without reload trigger",
      confidence: "HIGH",
      timestamp: "2026-05-02T11:30:00Z",
    },
    {
      id: 2,
      title: "32 incidents with identical SWIFT NACK pattern",
      detail: "All: Citibank N.A. · All: MT202 · All: SSI version stale flag set",
      confidence: "HIGH",
      timestamp: "2026-05-03T08:17:00Z",
    },
    {
      id: 3,
      title: "Historical precedent — April 2025",
      detail: "28 incidents, same root cause, resolution: SSI cache flush",
      confidence: "MEDIUM",
      timestamp: "2025-04-14T09:00:00Z",
    },
    {
      id: 4,
      title: "Failure rate dropped 68% after hotfix",
      detail: "May 5 patch confirmed causal link — SSI defaults restored",
      confidence: "HIGH",
      timestamp: "2026-05-05T16:40:00Z",
    },
  ],
  similarIncidents: [
    { period: "Apr 2025", count: 28, similarity: 94, resolution: "SSI cache flush" },
    { period: "Jan 2025", count: 14, similarity: 71, resolution: "Schema rollback partial" },
    { period: "Nov 2024", count: 9, similarity: 58, resolution: "Manual SSI override" },
  ],
  recommendation:
    "Flush SSI cache on Citi NA gateway immediately. Validate v3.2 SSI records before re-submission of pending INC-2847 queue. Add migration guard: SSI cache reload must be atomic with schema deploy. Monitor CLU-04 for 48h post-resolution.",
};
