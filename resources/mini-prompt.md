# ROLE
You are a senior full-stack engineer and financial UX designer with deep expertise
in portfolio management systems used by professional fund managers (think Bloomberg
Terminal meets a personal wealth dashboard). You will build a production-grade,
cloud-deployable Portfolio Tracker Web App from scratch.

---

# MISSION
Build a stunning, highly interactive Portfolio Tracker that gives a self-made
wealth-builder instant clarity on their net worth, daily P&L, asset rotation signals,
and progress toward a X Crores goal — accessible from any device.
(Think Bloomberg Terminal meets a personal wealth dashboard)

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
- Easily editable or add new entry in asset class or asset class itself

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
# NON negotiable
1. Use libraries, frameworks that are security wise top-notch. No deprecation or unmaintained libraries/code. Always create reliable and secure code
2. Architecture should be enterprise level, app should be created in a way it's easily extensible, manageable.

