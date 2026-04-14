# CLAUDE.md

This file provides guidance to Claude Code when working with the `portfolio-tracker` repository.

## Project Overview

A premium, local-first portfolio tracker for a self-directed investor, built to evolve into a full-stack multi-user SaaS application. The execution strategy is: **UI-first → frontend domain layer → backend → SaaS hardening**.

**This is not a prototype.** Phase 1 must work with real imported and manually entered data.

---

## Product Strategy & Target Market

### Who This Is Built For

The primary user is a **Non-Resident Indian (NRI)** — a high-income, financially sophisticated individual who holds assets simultaneously across multiple countries (e.g. Indian Demat account + US brokerage + UAE property + crypto). They are deeply underserved: existing tools are either India-only or generic Western trackers with zero NRI context.

**Priority target geographies:** United States, UAE, United Kingdom, Canada, Australia, Malaysia, Saudi Arabia, Kuwait, South Africa, and the European Union.

**The core NRI problem no tool solves today:**

- No unified view of Indian + foreign assets in one place
- No tool that understands NRE/NRO account separation, FEMA rules, or repatriation limits
- No multi-currency P&L that shows both INR and residency-country currency simultaneously
- No DTAA-aware tax estimation across two countries
- AI insights from generic tools don't understand NRI-specific scenarios ("should I repatriate now?", "is my India allocation too concentrated?")

### Competitive Landscape (Know Your Enemies)

| Tool                       | What they do              | Why we win                                                                |
| -------------------------- | ------------------------- | ------------------------------------------------------------------------- |
| INDmoney                   | Indian assets + US stocks | India-resident UX, no cross-border NRI intelligence, no DTAA/FEMA context |
| Kuvera                     | Indian MFs only           | No foreign assets at all                                                  |
| Empower (Personal Capital) | US net worth tracking     | Zero Indian asset support, USD-only                                       |
| Sharesight                 | Multi-market portfolio    | No Indian market depth, no NRI context, no AI insights                    |
| Vested / Moneybee          | NRI US stock investing    | Brokerage-first (conflict of interest), weak tracking                     |

**Our white space:** The only tool that treats NRI cross-border complexity as a first-class product concern — not an afterthought.

### Supported Asset Classes

Indian direct stocks, Indian mutual funds, Indian ETFs, international equities and funds, fixed deposits (in Priority target geographies), gold, real estate, crypto, cash, emergency fund, bonds, commodities, NPS, EPF, and NRE/NRO-tagged assets.

**Liabilities are also tracked** (home loans, personal loans, credit card debt) to produce a true net worth figure, not just gross portfolio value.

### Key Product Requirements

- Excel/CSV import as a first-class workflow — flexible enough to handle exported formats from 40+ brokers across India, US, UK, UAE, and Australia without requiring user to reformat data
- Easy manual onboarding per asset/entity for illiquid or unsupported assets (real estate, FDs, gold, EPF)
- Multi-asset and multi-currency support with **INR as the base display currency**, plus secondary display in residency currency (USD, AED, GBP, CAD, AUD, etc.)
- Dashboard clarity around net worth, allocation, P&L, and progress toward a financial goal
- NRI-specific intelligence layer: FX impact decomposition, NRE/NRO tagging, repatriation context
- AI-generated plain-English insights and portfolio narratives — not just raw numbers
- Legal disclaimer visible at all times — this tool provides information, never investment advice

---

## Financial Domain Knowledge

### Algorithms & Calculations to Implement

Every calculator in `src/domain/calculators/` must be framework-independent and fully unit-tested. These are the core financial engines:

**XIRR (Extended Internal Rate of Return)**
The standard for SIP-style and irregular cashflow investing. Use Newton-Raphson iteration. Do not use simple CAGR — it misleads for any portfolio with multiple investment dates. Display XIRR per asset, per category, and for the total portfolio. This is what Indian investors understand and expect.

**FX Impact Decomposition**
Split every return into two components: (a) the underlying asset return in its native currency, and (b) the FX impact from INR movement. Example output: "Your US portfolio returned +12% in USD but only +8% in INR due to rupee appreciation." Use daily FX rates from ECB/RBI/Open Exchange Rates. This is the killer NRI-specific insight no competitor shows.

**Sharpe Ratio & Sortino Ratio**
Risk-adjusted return metrics. Sharpe = (portfolio return − risk-free rate) / std deviation. Sortino uses downside deviation only (does not penalise upside volatility). Surface per asset and for the total portfolio. Compare against relevant benchmarks (Nifty 50, S&P 500, a blended custom benchmark).

**Benchmark Comparison**
Allow users to set a benchmark (Nifty 50, S&P 500, 60/40, or custom). Show portfolio alpha vs benchmark over all time periods.

**Allocation Drift Detection**
User defines target allocation (e.g. 50% Indian equity, 30% US equity, 10% gold, 10% debt). Track actual vs target. Trigger rebalancing alerts when drift exceeds a configurable threshold. Estimate tax impact of rebalancing before suggesting it.

**Capital Gains Classification (India)**
Classify each disposal as STCG or LTCG per Indian tax rules:

- Equity (listed): LTCG if held > 1 year; STCG if ≤ 1 year
- Debt MF / FD: tax at slab rate regardless of holding period (post-April 2023 rules)
- Real estate: LTCG if held > 2 years (with indexation benefit pre-July 2024 rules)
  Track cost basis accurately including corporate actions (splits, bonuses, rights).

**STCG/LTCG Tax Estimation**
Compute estimated Indian tax liability on unrealised gains before the user sells. Show the "tax cost" of rebalancing. This is a direct, tangible reason to upgrade to a paid tier.

### Phase 2+ Algorithms (Design Domain Layer to Accommodate These)

Do not implement these in Phase 1, but do not make architectural decisions that would make them hard to add. The domain model must be able to support:

- **Monte Carlo Simulation** — thousands of random return scenarios to project portfolio value over 1–30 years, producing 10th/50th/90th percentile outcome distributions
- **Value at Risk (VaR) & CVaR** — "Your portfolio has a 5% chance of losing more than X in a month" — requires return history per asset
- **Modern Portfolio Theory / Efficient Frontier** — Markowitz optimization to suggest the optimal allocation given the user's risk tolerance
- **PEAD Score** — Post-Earnings Announcement Drift signal for equity holdings
- **Beta & Correlation heatmap** — portfolio beta vs Nifty50 and S&P500, correlation matrix across holdings to flag hidden concentration risk
- **Goal-based projection engine** — forward projection using XIRR history + Monte Carlo to show probability of achieving a user's financial goal

### Market Data Routing (Provider per Asset Class)

| Asset class            | Phase 1 provider                        | Phase 2+                          |
| ---------------------- | --------------------------------------- | --------------------------------- |
| Indian equities / ETFs | Yahoo Finance (`NSE:TCS`, `BSE:500325`) | NSE/BSE direct APIs               |
| Indian mutual funds    | MFAPI.in (free, reliable)               | Same                              |
| US equities / ETFs     | Yahoo Finance                           | Polygon.io or Alpha Vantage       |
| Crypto                 | CoinGecko API (free tier)               | Same                              |
| FX rates               | Open Exchange Rates / ECB               | RBI reference rates for INR pairs |
| Gold                   | Yahoo Finance (`GC=F` futures)          | Manual or commodity API           |
| Real estate            | Manual price entry only                 | Manual always                     |
| FDs / bonds            | Manual entry + known coupon rate        | Manual always                     |

### NRI-Specific Domain Rules

These rules must be encoded in the domain layer, not scattered in UI logic:

- **NRE account assets** are fully repatriable and taxable only in country of residency (not India). Tag assets accordingly.
- **NRO account assets** have repatriation limits ($1M per financial year). Tag and track cumulative repatriation.
- **FEMA compliance**: NRIs cannot hold resident Indian savings accounts after acquiring NRI status. The app should flag non-compliant account types if a user adds them.
- **DTAA relevance**: India has tax treaties with US, UK, UAE, Canada, Australia, and others. Tax features must note applicable DTAA benefits. Never compute definitive tax — always show as an estimate with "consult your CA" disclaimer.

---

## Legal & Compliance Requirements

### Mandatory Legal Disclaimer

This disclaimer must appear on every screen that displays portfolio data, insights, or any forward-looking metric. It is non-negotiable and must never be hidden behind a toggle or reduced to fine print:

> _"[Product name] is a portfolio tracking and informational tool only. It does not provide investment advice, financial advice, tax advice, or legal advice. All information, analysis, projections, and insights are for informational and educational purposes only and should not be construed as a recommendation to buy, sell, or hold any security. Past performance is not indicative of future results. All investments involve risk, including possible loss of principal. Consult a SEBI-registered investment advisor, qualified financial planner, or licensed tax professional before making any investment decision. [Product name] is not responsible for any decisions made based on information in this application."_

### Positioning Constraints (Avoid Licensing Liability)

- The product is a **tracking and analytics tool**, not an advisory service
- AI-generated insights must be framed as **observations and information**, never as buy/sell recommendations
- Tax computation outputs are **estimates for reference only** — always accompanied by a per-country disclaimer and a prompt to consult a CA/CPA
- Never facilitate money movement — this is a read-only tracking tool
- FATCA/FBAR flagging (Phase 2+) must carry strong disclaimers: failure to file these is a criminal matter — strongly direct users to a qualified professional

### Data Security Requirements

- Encrypt all user financial data at rest (AES-256) and in transit (TLS 1.3)
- Never store broker credentials — only OAuth tokens or user-uploaded CSV data
- GDPR compliance required for EU/UK users (data deletion, portability, consent)
- India DPDP Act 2023 compliance for Indian user data
- SOC 2 Type II audit is a Phase 3 requirement before enterprise/B2B sales

---

## SaaS Monetisation Model (Inform Architecture Decisions)

Understanding the monetisation model matters for architecture because billing boundaries, feature gates, and data isolation must be designed in from Phase 1 — retrofitting them is expensive.

### Tier Structure

**Free tier** — 3 asset classes, up to 20 holdings, basic P&L view, 1 CSV import/month, weekly email digest.

**Pro (~$9–12/month)** — all asset classes, unlimited holdings, unlimited imports, AI insights, push notifications, FX decomposition, goal tracking, benchmark comparison, XIRR and risk metrics.

**Premium / NRI Complete (~$19–25/month)** — everything in Pro, plus: STCG/LTCG tax estimation, DTAA context, FEMA compliance flags, NRE/NRO repatriation tracking, CA-ready tax export documents (India ITR Schedule CG, US Schedule D/Form 8949, UK CGT report, Canada T5008, Australia CGT log).

### Feature Gate Rules for the Domain Layer

- Feature gates must be checked at the **service layer**, never in UI components directly
- A `SubscriptionContext` or equivalent must be injectable into services so gates can be enforced server-side in Phase 2 without UI changes
- Never hard-code tier logic in a component — always delegate to a service method: `featureService.canAccess('monte-carlo-projections')`

### Additional Revenue Streams (Phase 2+)

- Annual plan discount (2 months free) — improves cashflow and reduces churn
- Family/household plan (2–5 members)
- B2B: white-label to CA firms and NRI wealth management companies
- SEBI RIA / advisor referral marketplace (carefully isolated from the tool to avoid licensing issues)

---

---

## Development Commands

- **Start dev server**: `npm run dev` — runs Next.js on http://localhost:3000
- **Production build**: `npm run build`
- **Serve production**: `npm run start`
- **Lint**: `npm run lint` — ESLint on `.ts`/`.tsx` files in `src/`
- **Run all tests**: `npm run test` — Vitest
- **Run single test**: `npx vitest run path/to/test-file.test.ts`

---

## Phase Strategy

### Phase 1 — Local-First UI Foundation (current)

Build a genuinely usable app without any backend. Core rules:

- Both imported and manually entered data must work end-to-end
- Use browser persistence (IndexedDB or localStorage) through abstracted interfaces only — **never call `window.localStorage` directly in components**
- Any external quote fetching must sit behind a service interface
- Unsupported assets stay manual-priced
- No hard backend dependency for core UX

### Phase 2 — Backend Introduction

Move source of truth and integration logic to a backend while preserving the Phase 1 UI surface:

- Route/API layer, database schema
- Import preview/commit APIs, portfolio read APIs
- Market data adapters, FX normalization, quote caching and stale-data strategy
- Backend will start in the JS/TS ecosystem, then migrate to Spring Boot — **keep service contracts stable so the frontend does not care which runtime is behind it**

### Phase 3 — SaaS Evolution

Make the app cloud-ready and multi-user capable:

- Auth, user/workspace ownership, tenant-aware APIs
- Scheduled refresh jobs, observability, auditability
- Billing-ready boundaries

---

## Architecture: Three Layers

Every feature must map cleanly to all three layers. Never collapse them.

### 1. UI Layer (`src/app`, `src/components`, `src/features`)

Screens, forms, tables, charts, and interaction patterns. Organized by feature:

- `features/dashboard` — net worth, allocation, P&L, goal progress
- `features/holdings` — holdings table and detail
- `features/import` — Excel/CSV import workflow
- `features/onboarding` — manual asset entry flow
- `features/portfolio` — portfolio-level views
- `features/settings` — preferences, currency, display options

### 2. Frontend Domain Layer (`src/domain`)

Stable product contracts, independent of UI framework. Framework-light and reusable.

| Sub-directory   | Responsibility                                                                                           |
| --------------- | -------------------------------------------------------------------------------------------------------- |
| `models/`       | Core entities: `Asset`, `Holding`, `PortfolioSnapshot`, `FxQuote`, `Transaction`, `Valuation`, `Goal`    |
| `services/`     | Business logic interfaces: `portfolioService`, `importService`, `onboardingService`, `marketDataService` |
| `repositories/` | Data access abstraction: `PortfolioRepository` interface + `LocalPortfolioRepository`                    |
| `calculators/`  | Valuation, cost basis, P&L, allocation — framework-independent                                           |
| `mappers/`      | Transformations between layers: `import-to-domain`, `portfolio-view-mappers`                             |
| `validators/`   | Input validation for import and onboarding                                                               |
| `constants/`    | Asset classes, supported currencies                                                                      |

### 3. Local Persistence Layer (`src/lib/storage`)

- `StorageAdapter` abstraction isolating browser APIs
- `LocalStorageAdapter` implementing the interface
- `LocalPortfolioRepository` consuming the adapter
- Designed for seamless swap to backend-backed repository in Phase 2

---

## Key Data Model Separation

Never collapse these three model types into a single universal type:

**Import model** — raw spreadsheet rows, column mapping, parse/validation metadata

- `RawImportRow`, `ImportedRow`, `ImportPreviewResult`

**Domain model** — stable business entities

- `Asset`, `Holding`, `PortfolioSnapshot`, `FxQuote`, `Transaction`, `Valuation`, `Goal`

**View model** — UI-specific shapes derived from domain models

- `HoldingsRowViewModel`, `PortfolioSummary`, `AllocationSlice`

---

## Service Interface Rule

**Components must depend on stable service interfaces, not concrete data sources.**

```ts
// Depend on this interface
portfolioService.getSnapshot(): Promise<PortfolioSnapshot>

// Not on the implementation — which may be:
localPortfolioService   // Phase 1
apiPortfolioService     // Phase 2+
```

Swapping implementations must not force any UI rewrites. Define the interface first; implementations evolve behind it.

---

## CSV Import Engine Requirements

The import system is a primary user acquisition lever and a core moat. A user who successfully imports their Zerodha statement in under 2 minutes will convert. A user who hits an error will churn permanently.

### Broker Formats to Support (Priority Order)

**Indian brokers (Phase 1 must-have):**

- Zerodha — tradebook CSV, P&L report
- Groww — portfolio export, transaction history
- Angel One — trade book export
- HDFC Securities — contract notes / portfolio statement
- ICICI Direct — transaction history export
- Kotak Securities — trade report
- 5paisa — transaction export
- Paytm Money — MF transaction statement (for MF holdings)
- CAMS / KFintech — Consolidated Account Statement (CAS) for all MF holdings — **this is the single most important import format for Indian MF investors**

**International brokers (Phase 1, at minimum):**

- Interactive Brokers (IBKR) — Activity Statement CSV
- Charles Schwab — transaction export
- Fidelity — transaction history CSV
- TD Ameritrade / Schwab (post-merger format)

**Crypto exchanges:**

- CoinDCX, WazirX (Indian)
- Coinbase, Binance (international)

### Import Engine Design Rules

- **Auto-detect broker format** from file headers — never make the user identify their own broker
- **Smart column mapping with manual override** — if detection fails, show a column-mapping UI, not an error
- **Corporate action handling** during import: stock splits, bonus shares, rights issues, dividends must be reconstructed correctly to preserve accurate cost basis
- **Duplicate detection** — re-importing the same file must not double-count transactions; use a deterministic transaction hash
- **Error reporting** — line-by-line error report, never a silent failure or a total rejection of a file with one bad row
- **Import preview before commit** — user must see a reconciled preview (holdings count, total value, date range) before data is persisted

---

## Market Data Principles

Market data is a **routing and normalization problem**, not a single-provider problem.

- Different asset types need different quote providers
- Some asset types (real estate, gold, FDs) stay manual-priced by design
- Always preserve native currency and native price
- Always support INR display normalization
- Always track quote freshness and stale status

**Phase 1**: Direct external calls are acceptable only behind service interfaces and only for simple, safe cases.
**Phase 2+**: Market data must move entirely behind backend APIs. The backend owns provider resolution, normalization, caching, and staleness.

---

## Folder Structure

```txt
src/
  app/                        # Next.js App Router routes
  components/
    ui/                       # shadcn/ui primitives + overrides
    charts/                   # Recharts wrappers
    layout/                   # Shell, nav, sidebar
  features/
    dashboard/
    holdings/
    import/
    onboarding/
    portfolio/
    settings/
  domain/
    models/
    services/
    repositories/
    calculators/
    mappers/
    validators/
    constants/
  lib/
    utils/
    formatters/
    storage/                  # StorageAdapter + LocalStorageAdapter
  hooks/
  styles/
```

---

## Technology Decisions (Do Not Change Without Explicit Direction)

| Concern           | Choice                   |
| ----------------- | ------------------------ |
| Framework         | Next.js with App Router  |
| Language          | TypeScript (strict)      |
| Styling           | Tailwind CSS             |
| UI primitives     | shadcn/ui                |
| Forms             | React Hook Form + Zod    |
| Tables            | TanStack Table           |
| Charts            | Recharts                 |
| Theme             | next-themes              |
| Testing           | Vitest, Node environment |
| Test import alias | `@` → `src/`             |

---

## Design Language

**Premium, dark-first, data-dense, serious financial tone.**

- Custom design token system with strong visual hierarchy
- Information-rich dashboards — not decorative
- Avoid: template-looking SaaS layouts, neon/purple gimmicks, generic component library aesthetics with no product identity

### NRI-Specific UX Principles

- **Dual-currency display everywhere**: show values in both INR and the user's residency currency (configurable in settings). Never show a number in isolation without its currency symbol and context.
- **Flag origin of every asset**: Indian assets and foreign assets must be visually distinguishable at a glance — a user scanning their holdings table must instantly know which jurisdiction each asset lives in.
- **Stale data is dishonest**: always show quote freshness ("last updated 3 hours ago"). A stale price shown without caveat is a trust-destroying UX failure for a financial tool.
- **Tax season urgency**: the UI must make STCG/LTCG status and holding period obvious on every equity holding — this is information NRIs act on before financial year end.
- **Legal disclaimer placement**: always present, never obtrusive. A persistent but quiet footer note on every data screen. Not a modal that users dismiss and forget.

---

## Non-Negotiables

- Do not build throwaway UI — Phase 1 must work with real data
- Do not tightly couple components to raw JSON blobs or provider responses
- Do not leak provider-specific logic through the frontend
- Do not assume one market data API can price all asset classes
- Do not call `window.localStorage` directly in components — always use the storage adapter
- Do not pick deprecated, weakly maintained, or security-questionable libraries
- Do not optimize only for today — every major decision must preserve a clean migration path to backend and SaaS

---

## Testing

- Test files: `*.test.ts` naming convention
- Run all: `npm run test`
- Run one: `npx vitest run path/to/test-file.test.ts`
- Import alias `@` maps to `src/` for clean imports
- Calculators and validators are the highest-priority units to test — they are framework-independent

---

## Backend Evolution Path (Reference)

When Phase 2 begins:

1. Keep current UI contracts and components intact
2. Replace `LocalPortfolioRepository` with an API-backed repository
3. Move import parsing, validation, quote routing, and FX normalization to the backend
4. Preserve all domain-facing service interfaces to minimize UI changes
5. Add auth, tenant ownership, background jobs, and caching in later phases
6. Backend begins in JS/TS; contracts must remain stable for eventual Spring Boot migration

---

## Growth & Go-To-Market Context (Why This Matters for Engineering)

Understanding the growth model prevents building features in the wrong order.

### Acquisition Channels (Prioritised)

1. **SEO** — "NRI portfolio tracker", "XIRR calculator India", "Zerodha CSV import tool", "NRE NRO investment tracker". High intent, low competition. Every feature should have a corresponding landing page in mind.
2. **NRI communities** — r/IndiaInvestments, r/NRI, NRI Facebook groups (100K+ members), LinkedIn NRI finance communities. These are free and tightly targeted.
3. **Tax season spikes** — Jan–Mar (US tax season) and Jul–Sep (India ITR season) are massive conversion windows. Features must be ready before these windows, not during.
4. **Referral program** — NRIs refer other NRIs. The social graph is tight. Build referral tracking into the user model from Phase 1.

### Metric Targets (Inform What to Build First)

- Target: 4,000–5,000 paying users = ~$1M ARR at $20 blended ARPU
- Freemium → paid conversion target: ~2%
- Churn is the enemy — features that create daily/weekly return habits (portfolio digest, price alerts, weekly AI summary) are higher priority than one-off features (tax export)

### Features That Drive Paid Conversion (Build These Before Anything Else)

1. **Unlimited asset classes** (freemium gate) — users hit the 3-class limit and upgrade
2. **AI weekly portfolio narrative** — the "wow" moment that justifies the subscription
3. **STCG/LTCG tax estimation** — tangible, quantified value; especially powerful at year-end
4. **FX impact decomposition** — unique, NRI-specific, instantly valuable to the target user
5. **Rebalancing alerts** — recurring utility that keeps users engaged month after month

---

## Output Quality Check

After any non-trivial implementation, read the `Greenfield reasoning` skill and execute its checklist. If the result is not PASS, fix all listed gaps before moving to the next chunk.

A good output for this project:

- Solves the immediate feature completely and correctly
- Does not corner the project architecturally
- Stays coherent with the phased roadmap
- Remains credible for future backend and SaaS evolution
- Has typed data contracts, abstracted services, and obvious future API integration points — even if the prompt asked only for UI work
