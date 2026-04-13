# Portfolio Tracker

About

This repository is a learning project. Its primary purpose is personal competence development focused on AI-driven features, modern React (Next.js + App Router), and strong TypeScript-driven domain modeling. It is not a production-ready SaaS—it's an evolving playground to practice and validate design decisions, service boundaries, and local-first workflows.

Learning goals:

- Develop practical skills in React + Next.js app architecture and App Router patterns
- Exercise TypeScript-first domain modeling, mappers, and service interfaces
- Explore applying AI techniques to import, validation, and user assistance workflows
- Practice building a local-first UI that can later migrate to a backend service

## Stack

- `Next.js` App Router
- `TypeScript`
- `Tailwind CSS`
- `next-themes`
- `React Hook Form` + `Zod`
- `TanStack Table`
- `Recharts`
- `Papa Parse` for CSV intake
- `read-excel-file` for Excel intake
- `localStorage` behind a repository abstraction

## Setup

1. Install dependencies:

```bash
npm install
```

2. Start the app:

```bash
npm run dev
```

3. Open [http://localhost:3000](http://localhost:3000)

## What Phase 1 Includes

- Dark-first product shell with a premium financial tone
- Seeded realistic holdings for local development
- Dashboard powered by local portfolio calculations
- Holdings workspace with grouped sections and sorting
- Import flow for `.csv` and `.xlsx` files with preview and validation shell
- Manual onboarding flow that writes to the same domain model as import
- Domain calculators for cost, current value, unrealized P&L, and allocation
- Local persistence through a repository and storage adapter instead of direct component access

## Architecture Overview

The codebase is intentionally shaped in three layers.

### 1. UI Layer

- `src/app`
- `src/components`
- `src/features`

This layer owns routes, visual composition, form controls, tables, charts, and interaction patterns.

### 2. Frontend Domain Layer

- `src/domain/models`
- `src/domain/services`
- `src/domain/repositories`
- `src/domain/calculators`
- `src/domain/mappers`
- `src/domain/validators`

This layer owns stable product contracts:

- import models
- domain entities
- view models
- service interfaces
- normalization logic
- valuation logic

The UI talks to services, not directly to `localStorage`.

### 3. Local Persistence Layer

- `src/lib/storage`
- `src/domain/repositories/local-portfolio-repository.ts`

Phase 1 persists a versioned `PortfolioSnapshot` in `localStorage`. Browser APIs are isolated in the storage adapter, and repository methods provide a seam for swapping persistence later.

## Phase 1 Service Contracts

- `portfolioService`
  - reads seeded or persisted snapshot
  - builds dashboard summary, holdings rows, and allocation
- `importService`
  - parses CSV/XLSX files
  - auto-detects useful columns
  - produces preview rows with errors and warnings
  - commits valid rows to the repository
- `onboardingService`
  - converts manual form input into domain assets and holdings
  - persists via the same repository
- `marketDataService`
  - defined as an interface seam for later quote and FX expansion

## Data Model Separation

The app keeps these concerns distinct:

- Import model
  - `RawImportRow`
  - `ImportedRow`
  - `ImportPreviewResult`
- Domain model
  - `Asset`
  - `Holding`
  - `PortfolioSnapshot`
  - `FxQuote`
- View model
  - `HoldingsRowViewModel`
  - `PortfolioSummary`
  - `AllocationSlice`

This separation is important because Phase 2 will move persistence and provider orchestration to backend APIs without forcing a UI rewrite.

## Local-First Persistence Strategy

Phase 1 uses `localStorage`, but only through these boundaries:

- `StorageAdapter`
- `LocalStorageAdapter`
- `PortfolioRepository`
- `LocalPortfolioRepository`

That means:

- components do not call `window.localStorage`
- import and onboarding workflows use services
- services persist through the repository
- calculators stay framework-independent

## Backend Evolution Path

This Phase 1 foundation is designed to migrate cleanly:

1. Keep the current UI contracts and form/table/chart components.
2. Replace `LocalPortfolioRepository` with API-backed repositories.
3. Move import parsing, validation, quote routing, FX normalization, and persistence to backend APIs.
4. Preserve the same domain-facing service interfaces so route-level UI changes stay small.
5. Introduce auth, tenant/workspace ownership, jobs, and caching in later phases without reshaping the frontend domain contracts.

## Key Folders

```txt
src/
  app/
  components/
    charts/
    layout/
    ui/
  domain/
    calculators/
    constants/
    mappers/
    models/
    repositories/
    services/
    validators/
  features/
    dashboard/
    holdings/
    import/
    onboarding/
    taxes/
  hooks/
  lib/
    formatters/
    storage/
    utils/
```

## Notes

- The initial dataset is seeded from `src/domain/repositories/sample-portfolio.ts`.
- Imported and manually added holdings are persisted to the same local snapshot.
- INR is the base display currency, while native currency and FX-to-INR values are preserved on each holding.
