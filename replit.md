# TrustFeed

An AI-powered social media fact-checker that analyzes Instagram posts for misinformation, returning Turkish-language verdicts with trust scores and manipulation signal detection.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080)
- `pnpm --filter @workspace/trustfeed run dev` — run the frontend (port 22998)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- API: Express 5
- AI: Anthropic Claude (claude-sonnet-4-6) via Replit AI Integrations (no user API key needed)
- Frontend: React + Vite + Tailwind CSS
- Storage: localStorage (no database — analysis history is stored client-side)
- Validation: Zod (`zod/v4`), Orval codegen
- Build: esbuild (CJS bundle)

## Where things live

- `lib/api-spec/openapi.yaml` — source-of-truth for API contracts
- `lib/api-client-react/src/generated/` — generated React Query hooks (do not edit)
- `lib/api-zod/src/generated/` — generated Zod schemas for server validation (do not edit)
- `lib/integrations-anthropic-ai/` — Anthropic SDK client wrapper
- `artifacts/api-server/src/routes/analyze.ts` — the core AI fact-check route
- `artifacts/trustfeed/src/` — frontend source (App.tsx, views, components)

## Architecture decisions

- No database: user analysis history is persisted to localStorage under `trustfeed_items`
- AI responses are validated with Zod before being sent to the client (strict schema enforcement)
- The analyze endpoint parses JSON from Claude's raw text response using regex extraction for robustness
- Replit AI Integrations proxies all Claude API calls — no user API key required, charged to Replit credits
- State-based navigation (useState) instead of a router — only 3 views

## Product

Users paste Instagram post text (or a URL), click "Analiz Et", and receive an instant AI verdict:
- **DOĞRU** (true) / **YANLIŞ** (false) / **ŞÜPHELİ** (suspicious)
- 0-100 trust score with circular progress indicator
- Turkish explanation, detected manipulation signals, category, sources, and recommendation
- "Engelle" / "Güvenli" buttons save the result to a local block list
- "Engel Listesi" view shows all saved analyses with stats and delete controls
- "Paylaşılabilir Kart Oluştur" generates a shareable screenshot-ready card

## User preferences

- Turkish language throughout the UI
- Dark theme: #0a0a0a background, #111111 cards, #222222 borders
- Accent: purple #8b5cf6, green #22c55e, red #ef4444, yellow #eab308

## Gotchas

- AI_INTEGRATIONS_ANTHROPIC_BASE_URL and AI_INTEGRATIONS_ANTHROPIC_API_KEY are auto-set by Replit; never modify them manually
- After any OpenAPI spec change, run codegen before using updated types
- The db package (Drizzle) is a dependency but not used — DATABASE_URL is not required for this app

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
