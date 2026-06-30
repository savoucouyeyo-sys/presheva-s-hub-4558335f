## Two paths — pick one

### Path A (recommended, ~0 credits): Remix Presheva Remix + apply your diffs
1. Open [Presheva Remix](/projects/869becd2-1b2b-449d-968c-109fc18b1bf1) → project name → Settings → Remix.
2. In the new remix (same Vite/RR/Tailwind v3 stack), I drop in the newer files from your zip on top — 1:1, no rewriting. Code just works.
3. We connect your own Supabase there.

Reason it's better: the zip's stack matches that project exactly. No translation layer, no bugs introduced by porting.

### Path B (what you asked): Port everything into THIS project
I rewrite the entire app from Vite/RR/Tailwind v3 → TanStack Start/Tailwind v4, keep Supabase + edge functions.

**Scope:**
- 7 pages → TanStack file routes under `src/routes/` (Welcome, Onboarding, AdminLeads, Agb, Datenschutz, Impressum, NotFound)
- All shared components, hooks, i18n, lib → copied as-is into `src/`
- `react-router-dom` (Link, useNavigate, useParams) → `@tanstack/react-router` equivalents
- `tailwind.config.ts` v3 tokens → `@theme` in `src/styles.css` (v4)
- `src/index.css` → merged into `src/styles.css`
- Supabase client wiring → your own Supabase URL + anon key (you provide), service role via secret
- 5 edge functions (`admin-leads`, `geo-check`, `submit-application`, `submit-partial`, `track-view`) → kept as Supabase edge functions in `supabase/functions/` (you deploy via your own Supabase CLI, or I can call them from server functions)
- 6 migrations → kept in `supabase/migrations/` for your own DB

**What I need from you to start Path B:**
- Your Supabase **Project URL** (paste in chat)
- Your Supabase **anon/publishable key** (paste in chat)
- Confirmation: this project's GitHub repo (`presheva-s-hub-4558335f`) will be overwritten with the new TanStack version — the zip artifact stays untouched

**Expected:** many turns, real credits, some debugging after — but you end up with a working app on this project.

---

Reply **"A"** for the remix path, or **"B"** + your Supabase URL + anon key to start porting.