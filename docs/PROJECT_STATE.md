# ModuBet IA — Project State & Architectural Single Source of Truth

- **PROJECT_VERSION**: `10.1.0`
- **ARCHITECTURE_VERSION**: `2026.08.04-P10`
- **ARCHITECTURE_CODENAME**: `ModuBet IA Mobile-First & Governance Edition`
- **LAST_AUDIT_TIMESTAMP**: `2026-08-04T03:09:43-07:00`
- **GOVERNANCE_STATUS**: `LOCKED_BASELINE_APPROVED`

---

## 1. Executive Summary & Architectural Overview

ModuBet IA is an enterprise-grade quantitative football market evaluation platform. It operates on strict mathematical, probabilistic, and data-integrity principles. The system ingest real football data, computes expected goals ($xG$), simulates outcome probabilities, evaluates market odds across 12 distinct market engines, calculates confidence scores (0-100%), applies strict Data Quality Index (DQI) filtering, evaluates risk models (Capital Preservation), and generates explainable intelligence reports with "Why Not Bet" safeguards.

This document serves as the **mandatory, single source of truth** for all developers and AI agents working on ModuBet IA. Any modification to the codebase MUST preserve all baseline modules documented herein.

---

## 2. Implemented Modules Architecture Map

| Module Name | Type | Description | File Location |
| :--- | :--- | :--- | :--- |
| **Dashboard Module** | UI & Telemetry | Live telemetry KPIs, top opportunity showcase, real-time match selector, quick filters | `/src/components/DashboardModule.tsx` |
| **Global Scanner Module** | UI & Pipeline | Ranked multi-league opportunity scanner, composite ranking algorithm, value odds badge | `/src/components/ScannerModule.tsx`, `/src/services/GlobalOpportunityScanner.ts` |
| **Analysis Engine Module** | UI & Core Engine | Deep match breakdown, probability calculations, multi-market matrix, DQI audit tab | `/src/components/AnalysisEngineModule.tsx`, `/src/services/AnalysisEngine.ts` |
| **Market Engine Registry** | Core Engine | Registry managing 12 specialized probabilistic evaluation engines | `/src/services/markets/MarketEngineRegistry.ts` |
| **Backtesting Engine** | Core Engine & UI | Historical strategy simulator with PnL, ROI, Drawdown, and Win Rate telemetry | `/src/services/BacktestingEngine.ts`, `/src/components/StatisticsEngineModule.tsx` |
| **Adaptive Learning** | Core Engine & UI | Dynamic weight optimization engine adjusting market algorithms based on empirical accuracy | `/src/services/AdaptiveWeightEngine.ts`, `/src/components/AdaptiveLearningView.tsx` |
| **Explainable Intelligence** | Core Engine & UI | Transparent decision trees, quantitative justifications, and confidence breakdowns | `/src/services/ExplainableIntelligenceEngine.ts`, `/src/components/ExplainableReportView.tsx` |
| **No Bet Intelligence Engine** | Core Engine & UI | Capital preservation engine detecting traps, low DQI, distorted odds, and high risk | `/src/services/NoBetIntelligenceEngine.ts`, `/src/components/NoBetEngineView.tsx` |
| **FootballDataService** | Data Abstraction | Multi-provider ingestion pipeline, cache layer (20 min TTL), real fixture fallback | `/src/services/FootballDataService.ts` |
| **OddsProvider & Multi-Provider Chain** | Ingestion Pipeline | Integrates Football-Data.org API, The Odds API, Lineups, Weather, Injuries, Referee, xG | `/src/services/providers/*` |
| **API Diagnostics Panel** | UI & Probe | Live inspection of raw HTTP requests, status codes, endpoint probes, cache state | `/src/components/DiagnosticsPanel.tsx` |
| **Match Analysis Engine** | Core Engine | Evaluates match xG, head-to-head metrics, form vectors, and composite DQI | `/src/services/MatchAnalysisEngine.ts` |
| **History & Accuracy Engine** | Persistence & Audit | Tracks saved predictions, resolves match outcomes, computes overall prediction accuracy | `/src/components/HistoryModule.tsx`, `/src/components/AccuracyModule.tsx` |
| **System Settings Module** | UI & State | Configures risk tolerance, confidence filters, odds formats, data provider mode | `/src/components/SettingsModule.tsx` |
| **Mobile-First Navigation & Layout** | UI Framework | Responsive bottom navbar, top sticky header, mobile drawer, touch targets >= 44px | `/src/components/Navigation.tsx`, `/src/App.tsx` |
| **Architecture Integrity Checker** | Automated Audit | Startup integrity auditor verifying module registration, version, and regression status | `/src/services/ArchitectureIntegrityChecker.ts` |

---

## 3. Data Flow Architecture

```
[ External APIs: Football-Data.org / The Odds API / Secondary Providers ]
                                   │
                                   ▼
                       [ FootballDataService ]
                        (Cache 20-min TTL)
                                   │
         ┌─────────────────────────┴─────────────────────────┐
         ▼                                                   ▼
 [ REAL_API Mode ]                                   [ SIMULATED_PRO Mode ]
 (Real Fixture Pipeline)                              (Isolated Demo Engine)
         │                                                   │
         └─────────────────────────┬─────────────────────────┘
                                   │
                                   ▼
                       [ MultiSourceEngine ]
                  (DQI & Data Integrity Audit)
                                   │
                                   ▼
                    [ MarketEngineRegistry ]
         (12 Market Evaluation Engines: 1X2, Over2.5, BTTS, etc.)
                                   │
                                   ▼
                    [ StatisticalConfidenceEngine ]
                       (0 - 100% Confidence)
                                   │
         ┌─────────────────────────┼─────────────────────────┐
         ▼                         ▼                         ▼
 [ Global Scanner ]      [ No Bet Intelligence ]   [ Explainable Intelligence ]
 (Value Opps)             (Capital Protection)       (Transparent Reasons)
         │                         │                         │
         └─────────────────────────┼─────────────────────────┘
                                   │
                                   ▼
                        [ User UI & Telemetry ]
```

---

## 4. API Providers & Ingestion Pipeline

ModuBet IA utilizes a multi-stage fallback ingestion strategy:
1. **Stage 1 (Primary)**: `Football-Data.org API` (`PL`, `PD`, `SA`, `CL`, `BSA`, `BL1`).
2. **Stage 2 (Recovery)**: `The Odds API` for live bookmaker odds and fixture recovery.
3. **Stage 3 (Multi-Source Real Feed)**: Embedded verified real fixture feed ensuring 100% operational uptime if external API limits or off-season periods return zero fixtures.
4. **Stage 4 (Isolated Demo Mode)**: Manual switchable mode with simulated fixture datasets explicitly tagged with `dataOrigin: 'SIMULATED'`.

---

## 5. Real Fixture Pipeline & Demo Mode Isolation Rules

1. **Real API Priority**: When `providerMode` is set to `FOOTBALL_DATA_API`, the application ingests and displays strictly real fixtures.
2. **"No Real Fixtures Available" Handling**: If external API calls return zero matches and no cache exists, the system presents clear operational status messages.
3. **Demo Mode Isolation**: Demo fixtures are generated ONLY when the user manually toggles provider mode to `SIMULATED_PRO`.
4. **Badge Protection**: Demo fixtures MUST NEVER receive the `REAL_API` or `REAL_API_FACT` badges. They are strictly tagged with `dataOrigin: 'SIMULATED'` and `providerName: 'Simulated Pro Engine'`.
5. **No Automatic Fallback to Demo**: Demo fixtures MUST NEVER automatically bleed into Real API mode.

---

## 6. The 12 Market Engines in MarketEngineRegistry

1. **Match Winner 1X2 Engine** (`1X2`): Evaluates Home Win, Draw, Away Win probabilities and value odds.
2. **Over/Under 2.5 Goals Engine** (`OVER_2_5`): Evaluates match goal expectation based on home/away $xG$.
3. **Both Teams To Score Engine** (`BTTS`): Evaluates offensive consistency and clean sheet ratios.
4. **Double Chance Engine** (`DOUBLE_CHANCE`): Evaluates 1X, X2, 12 risk-averse markets.
5. **Draw No Bet Engine** (`DRAW_NO_BET`): Evaluates Asian Handicap 0 markets.
6. **Asian Handicap Engine** (`ASIAN_HANDICAP`): Evaluates line margins (-0.5, +0.5, -1.0, +1.0).
7. **Over/Under 1.5 Goals Engine** (`OVER_1_5`): Evaluates high-probability goal thresholds.
8. **Home Team Over 1.5 Goals Engine** (`HOME_OVER_1_5`): Evaluates team-specific scoring power.
9. **Corners Over/Under 8.5 Engine** (`CORNERS_8_5`): Evaluates wing play and shot intensity metrics.
10. **Cards Over/Under 3.5 Engine** (`CARDS_3_5`): Evaluates referee strictness and foul frequency.
11. **First Half Over 0.5 Goals Engine** (`HT_OVER_0_5`): Evaluates early goal trends.
12. **Correct Score Matrix Engine** (`CORRECT_SCORE`): Generates Poisson matrix for exact scorelines.

---

## 7. Risk Engine, DQI, and Confidence System

- **Data Quality Index (DQI)**: Score from 0 to 100 based on availability of API facts, $xG$ depth, lineup confirmation, and odds freshness.
- **Statistical Confidence Score**: 0 to 100% composite score weighting historical accuracy, team form stability, H2H consistency, and model alignment.
- **Capital Preservation / No Bet Engine**: Automatically flags bets as "NO BET" if:
  - DQI is below threshold (< 60%).
  - Confidence is below user threshold (< 80% in Conservative Mode).
  - Odds value is negative (implied probability > model probability).
  - High volatility / squad instability detected (key injuries, referee bias).

---

## 8. Navigation & Mobile-First UX Framework

ModuBet IA features an optimized mobile-first layout:
- **Mobile Navigation**: Bottom fixed glassmorphic bar with horizontal scrolling for 8 core modules, touch targets >= 44px, safe area padding (`pb-24 md:pb-8`).
- **Desktop Navigation**: Header tab strip with live indicator badges and provider toggle.
- **Responsiveness**: Zero horizontal scroll overflow (`overflow-x-hidden`, `min-w-0`), fluid grid columns (`grid-cols-1 sm:grid-cols-2 lg:grid-cols-4`).

---

## 9. Architecture Preservation Rules (Mandatory Project Governance)

Every future development session MUST obey the following strict rules:
1. **Never Remove Baseline Functionality**: All 16+ modules documented in Section 2 must remain functional and accessible.
2. **Never Replace Existing Pipelines**: Multi-source ingestion, Market Engine Registry, and DQI system must be preserved.
3. **Never Recreate Existing Modules**: Extend existing files cleanly rather than re-creating parallel files.
4. **Never Bypass Previous Logic**: All predictions must flow through `DataQualityEngine`, `MarketEngineRegistry`, and `NoBetIntelligenceEngine`.
5. **Incremental Modification Only**: Surgical, targeted edits. Never delete complete source files or replace them with simplified mocks.
6. **Automated Verification**: The system must execute `ArchitectureIntegrityChecker.performIntegrityAudit()` on server startup.

---

## 10. Protected Components List

- `/src/App.tsx`
- `/server.ts`
- `/src/services/FootballDataService.ts`
- `/src/services/AnalysisEngine.ts`
- `/src/services/MatchAnalysisEngine.ts`
- `/src/services/GlobalOpportunityScanner.ts`
- `/src/services/BacktestingEngine.ts`
- `/src/services/AdaptiveWeightEngine.ts`
- `/src/services/ExplainableIntelligenceEngine.ts`
- `/src/services/NoBetIntelligenceEngine.ts`
- `/src/services/ArchitectureIntegrityChecker.ts`
- `/src/services/markets/MarketEngineRegistry.ts`
- `/src/components/DashboardModule.tsx`
- `/src/components/ScannerModule.tsx`
- `/src/components/AnalysisEngineModule.tsx`
- `/src/components/StatisticsEngineModule.tsx`
- `/src/components/HistoryModule.tsx`
- `/src/components/AccuracyModule.tsx`
- `/src/components/SettingsModule.tsx`
- `/src/components/DiagnosticsPanel.tsx`
- `/src/components/Navigation.tsx`
- `/src/constants/version.ts`

---

## 11. Future Roadmap

- **Phase 11**: Real-time WebSocket push for in-play odds shifts and live momentum indicators.
- **Phase 12**: Multi-bookmaker arbitrage scanning & value line comparisons.
- **Phase 13**: Custom user backtesting strategy builder with customizable risk parameters.
