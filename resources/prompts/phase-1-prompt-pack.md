# Phase 1 Prompt Pack

## Current Repo Status

### Done In Codebase
- Master Prompt: completed as an initial Phase 1 foundation
- Breakdown Prompt 1: App Foundation And Folder Structure
- Breakdown Prompt 2: Frontend Domain Layer
- Breakdown Prompt 3: Import Workflow
  - status: partially done
  - implemented: CSV/XLSX upload, auto-detected mapping, validation preview, local commit
  - still needed: editable mapping, row correction, merge/dedupe controls, import history
- Breakdown Prompt 4: Manual Onboarding Workflow
  - status: mostly done for Phase 1 starter scope
  - implemented: real form, validation, persistence, multi-asset support through shared domain entities
  - still needed: richer asset-specific conditional fields and edit flows
- Breakdown Prompt 5: Design System
- Breakdown Prompt 6: Dashboard Foundation
- Breakdown Prompt 7: Holdings Foundation
- Breakdown Prompt 8: Local Persistence And Backend Migration Plan

### Still To Do In Phase 1
- Import workflow hardening and correction UX
- Holdings edit/update/delete flows
- Asset-specific onboarding field expansion
- Preferences/settings flow for owner label, base assumptions, and import defaults
- Stronger test coverage for services and critical user workflows

## Phase 1 Goal
Build a real local-first portfolio tracker foundation that:
- works with imported Excel/CSV data
- supports easy manual onboarding of assets/entities
- stores and calculates portfolio data locally
- establishes a backend-ready architecture
- uses modern, well-maintained libraries
- creates a strong design system and folder structure from the beginning

Phase 1 is not a dummy UI. It is a functioning product slice.

## Phase 1 Architectural Contract
Every Phase 1 prompt must preserve these constraints:
- use `Next.js` App Router + `TypeScript`
- use `Tailwind CSS`
- use `shadcn/ui`
- use `React Hook Form + Zod`
- use `TanStack Table`
- use `Recharts`
- define stable domain types and service interfaces
- separate import model, domain model, and view model
- support both Excel/CSV import and manual onboarding
- use local-first persistence through an abstraction, preferably IndexedDB-backed
- avoid direct component coupling to storage or provider APIs
- preserve a clean path to future backend APIs and SaaS evolution

## Phase 1 Deliverables
- app scaffolding and folder structure
- design tokens and theme system
- local-first domain/service architecture
- import workflow
- manual onboarding workflow
- dashboard foundation
- holdings foundation
- realistic seed/sample data
- clear future API integration seams

---

## Master Prompt: Phase 1
```md
Act as a Senior Software Architect and Senior Product Engineer.

Build Phase 1 of a premium portfolio tracker web app as a real, local-first product foundation.

Project intent:
- This app starts UI-first but must not become throwaway work
- It must support both Excel/CSV import and easy manual onboarding of assets/entities
- It must be architected so a real backend and SaaS capabilities can be added later without major frontend rewrites
- The product supports multi-asset, multi-currency portfolios with INR as the primary display currency

Supported asset classes:
- Indian stocks
- Indian mutual funds
- Indian ETFs
- International equities/funds
- Fixed deposits (India and Sweden)
- Gold
- Real estate
- Crypto
- Cash
- Emergency fund

Phase 1 scope:
1. Create a strong application foundation using:
   - Next.js App Router
   - TypeScript
   - Tailwind CSS
   - shadcn/ui
   - React Hook Form + Zod
   - TanStack Table
   - Recharts
   - next-themes
2. Create a concrete folder structure for:
   - app routes
   - components
   - feature modules
   - domain models
   - service interfaces
   - local persistence
   - calculators
   - validators
3. Implement a backend-ready frontend domain layer:
   - domain types
   - import models
   - view models
   - service interfaces
   - local implementations
4. Implement a real local-first data workflow:
   - Excel/CSV import
   - parse + validate + preview
   - local commit/save
   - easy manual onboarding flow for adding holdings/entities
   - local edit/update support
5. Build a premium design system foundation:
   - dark-first theme
   - product tokens
   - typography choices
   - semantic color system for gains/losses/warnings
6. Build the first usable screens:
   - command center/dashboard shell
   - holdings shell
   - import flow
   - onboarding flow
7. Ensure the architecture is shaped for future backend and SaaS evolution:
   - components should depend on service interfaces, not raw data sources
   - storage should be abstracted
   - future API service implementations should be easy to add

Important constraints:
- Do not build a fake-only UI
- Do not scatter mock JSON across components
- Do not let provider-specific logic leak into UI components
- Keep import model, domain model, and view model separate
- Manual onboarding must be treated as a first-class workflow beside import
- Keep the implementation practical and enterprise-minded, but beginner-friendly in backend-related structure

Output requirements:
1. Proposed folder structure
2. Dependency list with reasoning
3. Domain architecture
4. Service interfaces
5. Local persistence approach
6. Design system/tokens
7. Screen/component breakdown
8. Concrete implementation steps for Phase 1
9. Any starter code or scaffolding needed to establish a strong base
```

---

## Breakdown Prompt 1: App Foundation And Folder Structure
Status: Done in repo

```md
Act as a Senior Frontend Architect.

Design the Phase 1 application foundation for a local-first portfolio tracker.

Requirements:
- Next.js App Router
- TypeScript
- Tailwind CSS
- shadcn/ui
- next-themes
- scalable folder structure
- future backend integration must be easy
- support both import and manual onboarding workflows

Your task:
1. Propose the folder structure for:
   - routes
   - reusable UI
   - charts
   - feature modules
   - domain layer
   - storage adapters
   - services
   - validators
   - calculators
2. Recommend the exact library setup for Phase 1
3. Explain why each library is appropriate and well maintained
4. Define setup order so the project starts on a strong base
5. Keep the answer concrete and implementation-ready
```

## Breakdown Prompt 2: Frontend Domain Layer
Status: Done in repo

```md
Act as a Senior Software Architect.

Design the frontend domain layer for a local-first portfolio tracker that will later integrate with a backend.

Requirements:
- imported Excel/CSV data must become real working app data
- manual onboarding must create the same internal domain entities as import
- future backend APIs should be swappable with minimal UI changes

Your task:
1. Define separate models for:
   - import rows
   - domain entities
   - UI view models
2. Define service interfaces for:
   - portfolio data
   - import
   - onboarding
   - market data
   - settings/preferences
3. Recommend a clean mapper/validator/calculator structure
4. Explain where local persistence should sit
5. Show how local implementations can later be replaced by API-backed implementations
6. Keep explanations crisp and beginner-friendly
```

## Breakdown Prompt 3: Import Workflow
Status: Partially done in repo
Implemented now:
- CSV/XLSX intake
- auto-detected mapping
- validation preview
- local commit into the repository

Still needed:
- user-editable mapping
- per-row corrections before commit
- duplicate detection / merge controls
- import session history and replacement rules

```md
Act as a Senior Product Engineer.

Design Phase 1 import workflow for a portfolio tracker where Excel/CSV import is one of the primary ways to onboard holdings.

Requirements:
- support an existing, somewhat unstructured spreadsheet format
- validate and preview before commit
- imported data should become usable portfolio data in the app
- import must coexist with manual onboarding

Your task:
1. Design the UX flow:
   - file upload
   - parse
   - column mapping
   - validation
   - preview
   - commit
2. Define the import models and validation errors
3. Explain how imported rows become normalized domain entities
4. Recommend libraries for CSV/XLSX parsing
5. Explain how to persist imported data locally in Phase 1
6. Show how this same workflow will later map to backend APIs
```

## Breakdown Prompt 4: Manual Onboarding Workflow
Status: Mostly done in repo
Implemented now:
- real RHF + Zod form
- same domain entities as import
- local persistence via service/repository
- broad asset-class support through shared fields

Still needed:
- deeper asset-specific field sets
- onboarding edit flow
- stronger field guidance by asset type

```md
Act as a Senior Product Designer and Frontend Architect.

Design the manual onboarding workflow for a portfolio tracker.

Context:
- Excel/CSV import is important, but users must also be able to easily add a new asset/entity by hand
- the workflow should support different asset classes with different fields
- the workflow must fit the same domain model used by import

Your task:
1. Design a simple but scalable onboarding flow for:
   - stocks/ETFs
   - mutual funds
   - crypto
   - cash
   - fixed deposits
   - real estate
   - emergency fund
2. Recommend form architecture using React Hook Form + Zod
3. Explain how to handle shared vs asset-specific fields
4. Show how manual entries should normalize into the same internal entities used by import
5. Keep the UX smooth and future-proof for backend integration
```

## Breakdown Prompt 5: Design System
Status: Done in repo

```md
Act as a Senior Product Designer.

Design the Phase 1 design system foundation for a premium portfolio tracker.

Requirements:
- dark-first, premium, data-dense
- not generic SaaS
- should support financial semantics like profit, loss, warning, stale data, milestone highlights
- must work with Tailwind and shadcn/ui

Your task:
1. Define color tokens, surface tokens, border tokens, chart tokens, and semantic status colors
2. Define typography scale and font choices
3. Define spacing, radius, shadows, and card styles
4. Recommend component styling rules for tables, metric cards, forms, and charts
5. Explain how to structure tokens so light mode can be added later without redesigning everything
6. Keep the output implementation-ready
```

## Breakdown Prompt 6: Dashboard Foundation
Status: Done in repo

```md
Act as a Senior Frontend Architect and Financial UX Designer.

Design the Phase 1 dashboard foundation for a portfolio tracker.

Requirements:
- local-first, real working data
- should use imported and manually entered holdings
- should establish the command-center visual direction

Your task:
1. Define the MVP dashboard information hierarchy
2. Recommend the component breakdown for:
   - net worth hero
   - allocation summary
   - gain/loss summary
   - top movers placeholder/foundation
   - goal progress card
3. Explain which metrics can be calculated locally in Phase 1
4. Define what data contracts the dashboard expects from the domain/service layer
5. Keep it premium, clear, and extensible
```

## Breakdown Prompt 7: Holdings Foundation
Status: Done in repo as starter scope
Still needed:
- row editing
- delete/archive actions
- advanced filters
- transaction drill-down placeholders

```md
Act as a Senior Frontend Architect.

Design the Phase 1 holdings workspace for a portfolio tracker.

Requirements:
- grouped by asset class
- sortable/filterable
- must render data from both imported and manually entered holdings
- should be easy to connect to future backend APIs later

Your task:
1. Define the holdings page structure
2. Propose the holdings row view model
3. Recommend how to use TanStack Table for grouped financial data
4. Explain where grouping, sorting, and formatting should live
5. Include empty states, loading states, and error states
6. Keep the design scalable for future sparkline, transaction drill-down, and server-side data integration
```

## Breakdown Prompt 8: Local Persistence And Backend Migration Plan
Status: Done in repo

```md
Act as a Senior Software Architect.

Design the local persistence strategy for Phase 1 and the migration path to a real backend in Phase 2.

Requirements:
- Phase 1 must work without a backend
- imported and manually entered portfolio data must persist locally
- later the same UI should integrate with backend APIs with minimal rewrite

Your task:
1. Recommend local persistence approach and abstractions
2. Explain how repositories/services should be structured
3. Define what data should be stored locally in Phase 1
4. Explain how the future backend can take over source-of-truth responsibilities
5. Define the API seams that should already be anticipated in Phase 1
6. Keep it practical and beginner-friendly
```

---

## Suggested Phase 1 Execution Order
1. App foundation and folder structure
2. Design system foundation
3. Frontend domain layer
4. Local persistence strategy
5. Import workflow
6. Manual onboarding workflow
7. Dashboard foundation
8. Holdings foundation

## Next Recommended Prompt: Import Hardening And Reconciliation
Status: Not previously in the starter pack. Added now because it is the strongest next Phase 1 sub-piece.

```md
Act as a Senior Product Engineer, Senior Frontend Architect, and Portfolio Data Workflow Designer.

You are continuing Phase 1 of the premium portfolio tracker in the current repo.

Read and follow `AGENTS.md` first.
Do not just describe the solution. Implement the code.

## Context
The current Phase 1 foundation already exists:
- Next.js App Router app
- dark-first design system
- typed domain models
- localStorage-backed repository abstraction
- dashboard, holdings, import, and onboarding screens
- CSV/XLSX import preview with auto-detected mapping
- manual onboarding flow

The next Phase 1 sub-piece is to harden import into a real user workflow rather than a simple preview shell.

## Mission
Upgrade the import workflow so a real user can take a messy spreadsheet, correct issues safely, avoid accidental duplication, and commit clean holdings into the local portfolio.

## What To Implement

### 1. Editable column mapping
- let the user review and change detected column mappings
- support remapping of:
  - asset name
  - symbol
  - asset class
  - account
  - currency
  - quantity
  - unit cost
  - current price
  - FX to INR
  - notes
- after remapping, regenerate preview rows using the updated mapping

### 2. Row-level correction workflow
- allow fixing invalid rows before commit
- support correcting:
  - asset class
  - currency
  - quantity
  - unit cost
  - current price
  - FX to INR
  - account name
- keep validation feedback visible while editing
- preserve import model vs domain model separation

### 3. Duplicate detection and merge strategy
- detect potential duplicates against existing local assets/holdings
- surface matches clearly in the preview
- support at least these commit choices:
  - create new asset + holding
  - attach new holding to existing asset
  - skip row
- avoid silent duplication

### 4. Import session summary
- show totals for:
  - rows parsed
  - valid rows
  - corrected rows
  - duplicate candidates
  - rows to skip
  - rows to import
- show what will happen before commit

### 5. Import history foundation
- persist a lightweight import session history locally
- store:
  - file name
  - imported timestamp
  - imported row count
  - skipped row count
  - warnings count
- keep this behind the same persistence/repository architecture
- make it easy to migrate to backend APIs later

### 6. UX expectations
- keep the import flow serious and high-trust
- make destructive or risky choices explicit
- add loading, empty, and error states
- keep the UI maintainable and modular

## Non-Negotiables
- do not couple import UI directly to localStorage
- do not collapse import rows, domain entities, and view models into one type
- do not silently create duplicates
- do not hide validation assumptions from the user
- do not rewrite the existing architecture unnecessarily

## Technical Expectations
- preserve current service/repository boundaries
- extend import models where needed
- create view models for import reconciliation UI if useful
- keep calculators and normalization logic framework-independent
- add tests for duplicate detection / import mapping / row correction logic

## Output Expectations
Actually modify the codebase.

At the end:
1. summarize what changed
2. list key files created/updated
3. note assumptions
4. note what should come after this sub-piece in Phase 1
```

## Phase 1 Acceptance Criteria
- project boots with modern library setup
- folder structure clearly separates feature UI from domain logic
- design system is defined, not improvised
- import flow works with real files and preview/commit semantics
- manual onboarding flow exists and writes to the same underlying domain model
- dashboard and holdings screens render real locally persisted data
- service abstractions make backend integration straightforward
