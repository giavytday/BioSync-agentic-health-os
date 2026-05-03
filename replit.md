# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Project: BioSync OS

Premium dark-mode health OS with Liquid Glass UI. Artifacts:
- `artifacts/bio-platform` — React + Vite frontend (port via `$PORT`)
- `artifacts/api-server`   — Express 5 backend (port via `$PORT`, base path `/api`)

### Database Schema (`lib/db/src/schema/`)
- `userProfilesTable` — demo user profile with full N=1 baseline fields:
  - `age`, `sex`, `weightLbs`, `heightInches`, `activityBaseline`
  - `dietaryPreference`, `dietaryRestrictions[]`, `culinaryFlexibility`
  - `primaryGoal` enum: `PERFORMANCE | RECOVERY | LONGEVITY | HYPERTROPHY | FAT_LOSS | CNS_RECOVERY`
- `biometricLogsTable`, `emotionalLogsTable`, `dailyActionPlansTable`, `subjectiveLogsTable`

### Key Features
- **N=1 Onboarding Modal** — 3-step wizard (Biometrics → Goals → Nutrition), boot animation, saves to DB
- **AI Health Supervisor** — OpenAI `gpt-5.4`, injects N=1 profile into every plan generation
- **Gatekeeper Morning Sync** — subjective check-in before unlocking dashboard
- **PRO / FLOW mode** — clinical vs plain-language AI output toggle
- **Training tab** — Active session timer + debrief modal
- **Diet tab** — Banner image meal cards, meal log toggle
- **Historical trend chart** — 7-day HRV/Recovery/Stress sparklines

### Ignored Pre-existing TypeCheck Errors (13 total)
In `lib/api-zod`, `lib/integrations-openai-ai-server`, `lib/integrations-openai-ai-react` — always ignore these.

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.
