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
