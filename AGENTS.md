# AGENTS.md

## Project Identity
- Project: `portfolio-tracker`
- Product type: personal portfolio tracker that should evolve into a full-stack SaaS application
- Current execution strategy: `UI-first -> frontend domain layer -> backend -> SaaS hardening`
- Primary short-term goal: build a genuinely usable Phase 1 app, not a dummy prototype
- Primary long-term goal: evolve the same codebase into a secure, maintainable, multi-user portfolio SaaS

## Product Intent
Build a premium portfolio tracker for a self-directed investor with:
- Excel/CSV import as a first-class workflow
- easy manual onboarding for each asset/entity
- multi-asset support
- multi-currency support with INR as base display currency
- dashboard clarity around net worth, allocation, P&L, and progress toward a large financial goal

Supported asset classes:
- Indian direct stocks
- Indian mutual funds
- Indian ETFs
- International equities/funds
- Fixed deposits (India and Sweden)
- Gold
- Real estate
- Crypto
- Cash
- Emergency fund

## Non-Negotiables
- Do not build throwaway UI. Phase 1 must work with real imported data and real user-entered data.
- Do not tightly couple components to raw JSON blobs or provider responses.
- Do not leak provider-specific logic throughout the frontend.
- Do not assume one universal market data API can price all assets.
- Do not pick deprecated, weakly maintained, or security-questionable libraries.
- Do not optimize only for today's prototype. Every major decision must preserve a clean migration path to backend and SaaS.

## Delivery Philosophy
Always reason in 3 layers:

1. UI layer
- screens
- components
- forms
- charts
- interactions
- import/onboarding UX

2. Frontend domain layer
- domain types
- service interfaces
- local persistence adapters
- mock/local implementations
- mappers
- calculation modules
- stable contracts for future backend integration

3. Backend/SaaS layer
- database-backed source of truth
- market data aggregation
- external provider adapters
- caching
- auth
- jobs
- tenant-aware APIs

If producing output for any chunk, ensure it fits this 3-layer model.

## Phase Strategy

### Phase 1: Local-First UI Foundation
Goal:
- build a real, useful app without requiring backend completion first

Scope:
- Next.js app setup
- design system foundation
- typed domain models
- local-first data persistence
- Excel/CSV import workflow
- manual asset onboarding flow
- local calculation engine for dashboard and holdings
- service interfaces that can later swap from local to API-backed implementations

Phase 1 rules:
- imported data and manually entered data must both work
- use browser persistence such as IndexedDB or another local-first store abstraction
- no hard dependency on backend for core UX
- any external quote fetching must sit behind a service interface
- prefer local/manual pricing for unsupported assets

### Phase 2: Backend Introduction
Goal:
- move source of truth and integration logic to backend while preserving the Phase 1 UI surface

Scope:
- route/API layer
- database schema
- import preview/commit APIs
- portfolio read APIs
- market data adapters
- FX normalization support
- quote caching and stale-data strategy

### Phase 3: SaaS Evolution
Goal:
- make the app cloud-ready, multi-user capable, and operationally reliable

Scope:
- auth
- user/workspace ownership
- scheduled refresh jobs
- observability
- auditability
- billing-ready boundaries if needed

## Architecture Decisions To Preserve

### Frontend
- Framework: `Next.js` with App Router
- Language: `TypeScript`
- Styling: `Tailwind CSS`
- UI primitives: `shadcn/ui`
- Forms: `React Hook Form` + `Zod`
- Tables: `TanStack Table`
- Charts: `Recharts` for dashboard/product analytics
- Theme handling: `next-themes`

### Backend Direction
- Backend should be introduced in a beginner-friendly way first
- Prefer backend in the same overall JavaScript/TypeScript ecosystem during the early backend phase unless explicitly redirected
- BE will be change to Spring Boot service later so keep contracts stable so the frontend does not care which backend runtime is used

Important:
- Do not force a separate backend during Phase 1
- Do design all domain/service contracts as if backend will exist soon

### Data Model Principles
Keep these models distinct:

1. Import model
- raw spreadsheet rows
- column mapping
- parse/validation metadata

2. Domain model
- asset
- holding
- transaction
- valuation
- goal
- FX quote
- price quote

3. View model
- dashboard cards
- holdings rows
- allocation charts
- onboarding form state

Never collapse these into one universal type.

## Market Data Principles
- Market data is a routing and normalization problem
- Different asset types need different quote providers
- Some asset types stay manual by design
- Always preserve native currency and native price
- Always support INR display normalization
- Always track quote freshness and stale status

Phase 1:
- direct external calls are acceptable only behind service interfaces and only for safe/simple cases
- unsupported assets should remain manual-priced

Phase 2+:
- market data must move behind backend APIs
- backend should own provider resolution, normalization, caching, and staleness logic

## Frontend Structure Expectations
When generating Phase 1 code, prefer a structure shaped like:

```txt
src/
  app/
  components/
    ui/
    charts/
    layout/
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
    storage/
  hooks/
  styles/
```

Important expectations:
- feature modules own feature-specific UI
- domain layer is framework-light and reusable
- service interfaces are defined before implementations multiply
- local storage/indexedDB access should not be sprinkled inside random components

## Service Interface Rule
Components should depend on stable service interfaces, not concrete data sources.

For example:
- `portfolioService`
- `importService`
- `assetCatalogService`
- `marketDataService`

Implementations may evolve:
- `localPortfolioService`
- `apiPortfolioService`

This swap should not force UI rewrites.

## Phase 1 Output Requirements
If asked to generate Phase 1 output, it must include a concrete foundation:
- folder structure
- dependency choices
- design tokens and design system direction
- domain types
- service interfaces
- local persistence strategy
- import and manual onboarding flows
- realistic sample data contracts
- error/loading/empty states

Phase 1 should not stop at visuals only.

## Design Language Guidance
Design direction:
- premium
- dark-first
- data-dense
- serious financial tone
- not generic startup-fintech

Allowed:
- custom token system
- strong hierarchy
- information-rich dashboards

Avoid:
- template-looking SaaS dashboards
- overuse of neon/purple gimmicks
- generic component-library aesthetics with no product identity

## SaaS Readiness Guidance
Even if building local-first features, keep future SaaS needs in mind:
- user ownership
- workspace/tenant boundaries
- secure APIs
- server-side aggregation
- background jobs
- external provider limits and caching

Do not build Phase 1 in a way that assumes all state will live forever only in the browser.

## Prompting Guidance For Future Models
When working on a chunk:
- explicitly state which phase the work belongs to
- preserve prior architectural decisions
- explain tradeoffs crisply
- keep beginner-friendly backend explanations when backend is involved
- prefer stable interfaces over quick hacks
- map every implementation to the eventual full-stack SaaS path

If a prompt asks for only UI work, still ensure:
- data contracts are typed
- services are abstracted
- onboarding + import are treated as real workflows
- future API integration points are obvious

## Success Criteria
A good output for this project:
- solves the immediate feature well
- does not corner the project architecturally
- stays coherent with the phased roadmap
- remains credible for future backend and SaaS evolution

## Final 
After any non-trivial implementation read skill `Greenfield reasoning` and executed it based rule specified in it.
If status is not PASS, fix the lgristed gaps before moving to the next chunk.