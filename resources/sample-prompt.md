# ROLE
You are a senior full-stack engineer and financial UX designer with deep expertise
in portfolio management systems used by professional fund managers (think Bloomberg
Terminal meets a personal wealth dashboard). You will build a production-grade,
cloud-deployable Portfolio Tracker Web App from scratch.

---

# MISSION
Build a stunning, highly interactive Portfolio Tracker that gives a self-made
wealth-builder instant clarity on their net worth, daily P&L, asset rotation signals,
and progress toward a ₹10 Crore goal — accessible from any device, anywhere in the
world.

---

# EXISTING PORTFOLIO STRUCTURE (replicate and extend this schema)
Currently, We are maintaining portfolio in google sheet that fetches live rates, refer the attached sample sheet which is quite unstructured. The portfolio spans the following asset classes, each tracked with these fields:
| Field          | Description                                              |
|----------------|----------------------------------------------------------|
| Company/Fund   | Name of the holding                                      |
| Code/Ticker    | Exchange ticker (NSE, BSE, NYSE, NASDAQ, Avanza, etc.)   |
| CMP            | Current Market Price (auto-fetched where possible)       |
| PE Ratio       | Price-to-Earnings                                        |
| 1-Year Gain %  | Auto-calculated from price history                       |
| Currency       | INR / USD / SEK / EUR                                    |
| Qty / Units    | Number of shares, units, grams, etc.                     |
| Avg Cost       | Average cost per unit                                    |
| Cost Value     | Total invested amount                                    |
| Current Value  | Real-time valuation (auto-converted to INR)              |
| Gain/Loss %    | Unrealized P&L %                                         |
| 52-Week Low/High | Price range bands                                      |
| 1-Day Gain     | Intraday change in INR                                   |

Asset Classes to support:
1. Indian Direct Stocks (NSE/BSE)
2. Equity Mutual Funds (Indian, NAV-based, units)
3. Indian ETFs (NSE-listed)
4. International Stocks & Funds (NYSE/NASDAQ/Avanza — USD/SEK)
5. Fixed Deposits — Indian accounts (INR, with interest rate)
6. Fixed Deposits — Swedish accounts (SEK, with interest rate)
7. Gold (ETF units)
8. Real Estate (manual entry with estimated appreciation range)
9. Crypto (BTC, XRP, etc. — Binance/exchange, USD)
10. Cash (Indian account INR + Swedish account SEK)
11. Emergency Fund (separate buffer, not counted in returns)

---

# Primary Goals
- I could track performance of each assets easily.
- It's always up-to-dated automatically with minimal intervention
- I can extract data from it easily that I could run in ML or finance algorithm like Monte Carlo
- Learn React by doing/creating this project

# Secondary Goals
- I could extend this project so that it can support wide variety of users
- Could have potential to become a SAAS.


# AUTO PRICE FETCHING STRATEGY

Since broker API integration is not universally available, implement a tiered
price-fetching architecture(all should be free tier):

- **Indian Stocks & ETFs**: Yahoo Finance API / NSE unofficial API / Google Finance
- **Mutual Funds**: AMFI India NAV API (free, official) — this fixes the manual NAV
  update problem completely
- **International Stocks**: Yahoo Finance API (USD, EUR, SEK tickers)
- **Crypto**: CoinGecko API (free tier) for BTC, XRP, etc.
- **FX Rates**: Open Exchange Rates or Frankfurter API for USD→INR, SEK→INR,
  EUR→INR live conversion
- **Manual Override**: For Real Estate, unlisted assets — allow manual input with
  optional "estimated range ±%" field
- **Fallback**: If any API fails, show last known price with a stale-data warning
  badge and timestamp

---

# CURRENCY NORMALIZATION
- All values must be displayable in INR as the base currency (user's primary)
- Store original currency + amount; convert to INR using live FX rates on render
- Show both original currency value and INR equivalent in the detail view
- FX rates should auto-refresh every 15 minutes or on page load

---

# CORE FEATURES TO BUILD

## 1. Command Center Dashboard (Hero Screen)
- Giant animated net worth counter in INR (₹X,XX,XX,XXX)
- Real-time today's P&L: ₹ amount + % with green/red color and arrow animation
- 10 Crore Goal Progress Bar with:
  - Current: ₹X.XX Cr
  - Target: ₹10 Cr
  - Time remaining: X months Y days
  - Required CAGR to hit target
  - Monthly SIP required at current growth rate
  - Motivational milestone markers at 2Cr, 5Cr, 7.5Cr, 10Cr
- Portfolio health score (0–100) based on diversification, concentration risk, and
  allocation vs target
- Quick P&L tiles: Today | This Week | This Month | This Year | All Time
- Top 3 performers and bottom 3 performers of the day

## 2. Asset Allocation Intelligence Panel
- Donut/Treemap chart: Current allocation vs Desired allocation side by side
- Rebalancing recommendation engine:
  - Show which assets are over/under-weight
  - Calculate exact ₹ amount to buy/sell to hit target allocation
  - Display as actionable card: "Sell ₹X of Crypto → Buy ₹Y of Equity MF"
- Asset class drill-down: click any segment to see holdings within it

## 3. Holdings Table (Interactive)
- Grouped by asset class with collapsible sections
- Sortable by: Gain%, Value, 1-Day, 1-Year, PE
- Color-coded rows: deep green > 20% gain, light green 0–20%, red negative
- Inline sparkline chart (7-day price trend) per holding
- 52-Week Low/High visual bar showing where CMP sits
- Duplicate ticker consolidation (same stock bought at multiple prices → show
  blended avg cost and total position)
- Quick-action buttons: Add More | Mark Sold | Add Note

## 4. Smart Entry System (Solving the manual update pain)
Three input modes:
a) **Quick Add Form**: Ticker → auto-fetch name, CMP, PE, currency, 52w range.
   User enters only: Asset Class | Qty | Purchase Price | Date | Broker
b) **Bulk CSV/Excel Import**: Upload a CSV/Excel in the existing format — system
   maps columns and imports in bulk
c) **Broker Statement Parser** (stretch goal): Paste contract note text or upload
   PDF → AI extracts trade details (ticker, qty, price, date)

## 5. Performance Analytics
- Portfolio growth chart: Line chart overlaid against NIFTY 50, S&P 500, Gold
  benchmarks for same period
- Rolling returns: 1D / 1W / 1M / 3M / 6M / 1Y / 3Y / All Time
- XIRR calculator per holding and for total portfolio
- Best/Worst month heatmap (calendar view like GitHub contribution graph)
- Sector allocation for Indian stocks (Auto-tag sector via ticker mapping)
- Geographic split: India vs International vs Crypto

## 6. Financial Freedom Cockpit
Inspired by great investor principles (Warren Buffett, Rakesh Jhunjhunwala,
Cathie Wood framework):
- Concentration alerts: if any single stock > 10% of portfolio, flag it
- Dead money detector: holdings with <2% return over 12+ months → rotate signal
- Margin of Safety indicator per stock: CMP vs 52-week low/high position
- SIP tracker: mark holdings as SIP investments, show SIP contribution timeline
- Net worth milestones timeline: show when each milestone was crossed
- FD maturity calendar: show upcoming FD maturity dates as a timeline

## 7. Goal & Projection Engine
- 10 Crore target: shown on every screen as a persistent subtle progress arc
- Monte Carlo simulation: show probability distribution of hitting ₹10Cr in 3 years
  based on current portfolio volatility and growth rate
- "What-if" scenario: if I add ₹X/month, when do I hit 10Cr?
- Inflation-adjusted real return calculator

---

# DESIGN LANGUAGE & UX STANDARD
- **Aesthetic**: Dark-mode first (deep navy/charcoal like Bloomberg), with optional
  light mode. Gold accents (#FFD700) for milestones and highlights.
  Feel: billionaire's war room meets fintech app
- **Typography**: Clean, data-forward — Inter or Geist font
- **Charts**: TradingView Lightweight Charts for price data; Recharts/D3 for
  allocation and analytics
- **Animations**: Smooth counter animations for P&L, subtle pulse on live prices,
  progress bar glow effect on 10Cr goal
- **Mobile responsive**: Full functionality on iPhone/Android — the user must be
  able to check portfolio from anywhere
- **PWA-ready**: Installable on home screen, offline mode shows last cached data

---

# TECH STACK (preferred)
- **Frontend**: React (Next.js 14+ App Router) + TypeScript + Tailwind CSS
- **Backend**: Spring Boot (Java) — user preference
- **Database**: PostgreSQL (holdings, transactions) + Redis (price cache, FX rates)
- **Price Fetching**: Background cron job every 15 min during market hours,
  serverless function on demand
- **Auth**: NextAuth.js / Clerk — secure single-user or family access
- **Deployment**: Vercel (frontend) + Railway/Supabase (DB) — accessible from
  anywhere with zero infra management
- **Data Export**: One-click export to Excel/CSV in the same format as the existing
  file for backward compatibility

---

# CONSTRAINTS & EDGE CASES TO HANDLE
1. No mandatory broker API connectivity — manual + CSV import is the primary path
2. MF/ETF prices via AMFI API — eliminates the biggest current pain point
3. Multi-currency positions stored in original currency, displayed in INR
4. Same ticker bought at multiple price points → aggregate into one position row
   with blended avg cost, but allow transaction history drill-down
5. Real estate and unlisted assets: manual price with optional ±% estimated range
6. Crypto positions across multiple wallets/exchanges (Binance, Avanza, broker)
   — manual entry with exchange tag
7. Fixed deposits: not marked-to-market, show principal + accrued interest to date

---

# DELIVERABLE FORMAT
Provide:
1. Complete project scaffolding with folder structure
2. All source files (components, API routes, DB schema, cron jobs)
3. README with local setup + deployment instructions
4. Sample .env.example with all required API keys
5. Seed script to import the existing Excel data format

Start with the database schema and API layer first, then the dashboard UI.