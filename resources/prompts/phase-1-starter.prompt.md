Act as a senior software architect, senior frontend engineer, and product-minded implementation lead.

You are building the actual codebase for Phase 1 of a premium portfolio tracker in the current repo. Do not just describe the solution. Create the project foundation and implement the code.

Read and follow the architectural intent from `AGENTS.md` in the repo first.

## Mission
Build Phase 1 of a real local-first portfolio tracker that:
- works with imported Excel/CSV data
- supports manual onboarding of holdings/assets
- stores data locally using `localStorage` behind a persistence abstraction
- calculates core portfolio metrics locally
- is architected so backend APIs can be introduced later without major rewrites

This is not a dummy UI. It must be a usable foundation.

## Phase 1 Scope
Implement a concrete base with:

1. App foundation
- Next.js App Router
- TypeScript
- Tailwind CSS
- shadcn/ui
- next-themes
- React Hook Form
- Zod
- TanStack Table
- Recharts

2. Architecture foundation
- clear folder structure
- domain types
- service interfaces
- local persistence abstraction
- local-first service implementations
- validators
- mappers
- calculators

3. Real workflows
- import flow shell for Excel/CSV
- manual onboarding flow shell
- dashboard shell
- holdings shell

4. Product foundation
- dark-first design system
- premium financial dashboard feel
- loading, empty, and error states
- realistic sample seeded data for local development

## Product Requirements
The product is a portfolio tracker for these asset classes:
- Indian stocks
- Indian mutual funds
- Indian ETFs
- International equities/funds
- Fixed deposits
- Gold
- Real estate
- Crypto
- Cash
- Emergency fund

The app must support:
- Excel/CSV import as a primary workflow
- manual entry as a first-class workflow
- INR as primary display currency
- original currency preserved at the data level
- future migration to backend APIs and SaaS

## Non-Negotiables
- Do not create throwaway code
- Do not hardcode scattered mock JSON inside components
- Do not couple components directly to `localStorage`
- Do not mix import models, domain models, and view models into one type
- Do not implement provider-specific market-data logic inside UI components
- Keep the code maintainable, modular, and easy for a frontend-heavy developer to understand

## Technical Direction
Use a structure along these lines if not already present:

- `src/app`
- `src/components/ui`
- `src/components/charts`
- `src/components/layout`
- `src/features/dashboard`
- `src/features/holdings`
- `src/features/import`
- `src/features/onboarding`
- `src/domain/models`
- `src/domain/services`
- `src/domain/repositories`
- `src/domain/calculators`
- `src/domain/mappers`
- `src/domain/validators`
- `src/lib/storage`
- `src/lib/utils`
- `src/lib/formatters`
- `src/styles`

## Local Persistence Rule
Use `localStorage` for Phase 1, but only through a persistence abstraction.

That means:
- create a storage/repository layer or adapter such as `portfolioStorage` or `portfolioRepository`
- the rest of the app should call domain/service methods, not `localStorage` directly
- the design should make it straightforward to replace the `localStorage` implementation with backend API calls later

## What To Implement Now
Implement the actual starter code for:

### 1. Project setup and dependencies
- initialize or update the Next.js app if needed
- install/configure required libraries
- configure Tailwind and theme support
- add a clean base layout and app shell

### 2. Design system foundation
- define dark-first tokens using CSS variables
- create a premium financial visual base
- set up semantic colors for profit, loss, warning, muted, accent, surface, border
- create reusable app shell/card/section primitives where useful

### 3. Domain layer foundation
Create clear TypeScript models for:
- asset class
- currency
- asset
- holding
- imported row
- import preview result
- portfolio summary
- holdings row view model

Create service interfaces for:
- `portfolioService`
- `importService`
- `onboardingService`
- `marketDataService`

Create local-first implementations for:
- `portfolioService`
- `importService`
- `onboardingService`

### 4. Local persistence
- add a persistence abstraction
- implement local persistence using `localStorage`
- make sure imported and manually entered data can be persisted and loaded
- keep browser-only storage logic isolated from UI and domain calculation logic

### 5. Calculation layer
Implement local calculators for:
- cost value
- current value
- unrealized gain/loss
- allocation by asset class
- top-level portfolio summary

Keep these calculators framework-independent.

### 6. Screens and feature shells
Create working initial pages/components for:
- dashboard
- holdings
- import
- onboarding

Requirements:
- dashboard should render real local data
- holdings should render grouped local holdings data
- import page should support file selection and preview shell
- onboarding page should support adding a holding manually

The import flow does not need perfect parsing yet, but the structure must be real and ready.
The onboarding flow must be real, not just visual.

### 7. Sample local data
- seed realistic sample holdings in code through the local data layer
- do not scatter sample data in page components

### 8. Documentation
Create/update README with:
- setup steps
- installed libraries
- architecture overview for Phase 1
- explanation of how the `localStorage`-backed architecture will evolve into backend integration later

## Implementation Style
- Make reasonable architectural choices without stopping for approval
- Prefer clarity over cleverness
- Add brief comments only where they help understanding
- Keep files focused
- Use modern React/Next patterns
- Keep the domain layer reusable and not tied to React
- Keep the `localStorage` implementation simple and understandable

## Output Expectations
Actually modify the codebase.

At the end:
1. summarize what was implemented
2. list key files created/updated
3. note any assumptions
4. note what Phase 1 sub-piece should be implemented next
