# Pathy Roadmap AI — Frontend UI

A production-quality, UI-only frontend for **Pathy Roadmap AI** — an AI Learning Pathway Generator built with React, TypeScript, Tailwind CSS, and shadcn/ui.

## Tech Stack

- **Framework**: React 19 + TypeScript + Vite + React Router DOM
- **Styling**: Tailwind CSS v4 + Dark-first CLI-inspired visual language (Cyan `#00f0ff` & Magenta `#ff007f` accents)
- **UI Primitives**: shadcn/ui (Card, Button, Badge, Input, Select, Slider, Tabs, Table, Dialog, Sheet, DropdownMenu)
- **Forms & Validation**: `react-hook-form` + `zod`
- **Notifications**: `sonner` toasts
- **Icons**: `lucide-react`

---

## Routes & Pages

| Route | Page | Access | Description |
|---|---|---|---|
| `/` | Landing | Public | Marketing landing page with hero, 5-step flow, feature grid, and sample topic preview |
| `/signin` | Sign In | Public | Mock authentication sign-in form |
| `/signup` | Sign Up | Public | Mock authentication sign-up form |
| `/app` or `/app/generate` | Tool Input | Protected | Step 1: Define learning goal, level, target outcome, hours, and language |
| `/app/run/:id` | Research Pipeline Console | Protected | Live 6-step agent console with real-time progress, stepper, and context panels |
| `/app/roadmap/:id` | Final Roadmap Detail | Protected | Full topic-by-topic roadmap view, course rankings, markdown preview, and exports |
| `/app/roadmaps` | My Roadmaps | Protected | Library of saved roadmaps with search, level filters, and demo seed data |
| `/app/settings` | Settings & Credentials | Protected | User profile details, default preferences, and fake LLM credentials validation |

---

## What Is Mocked?

1. **Mock Authentication (`src/lib/mock/auth.ts`)**:
   - Stores session in `localStorage` key `pathy_session`.
   - Sign in & Sign up accept any valid email/password.
   - Guard `/app/*` automatically redirects unauthenticated users to `/signin`.

2. **Mock Pipeline Simulation (`src/lib/mock/pipeline.ts`)**:
   - Simulates a multi-step AI research engine with realistic async step delays (~1.2s – 2s per step):
     1. YouTube Creator Discovery
     2. Course & Cohort Extraction
     3. Reddit Community Review Aggregation
     4. Weighted Rubric Course Ranking (Top 3 with 🥇🥈🥉 medals & scores)
     5. Syllabus Module Structuring
     6. YouTube Video Resource Selection per Topic
   - Live updates subscribed via custom event listeners.
   - If topic equals `"fail"`, simulates an intentional pipeline failure path at step 2.

3. **Mock Storage & Exports (`src/lib/mock/roadmaps.ts`)**:
   - Saves completed roadmaps into `localStorage` key `pathy_roadmaps`.
   - Generates formatted Markdown matching exact prompt layout.
   - Client-side export downloads for `.md` and `.json` files.
   - Pre-loaded with demo roadmaps ("FastAPI Production Agents", "System Design for High Scale Services").

4. **Mock LLM Credentials (`src/lib/mock/settings.ts`)**:
   - Simulates API key validation with a delay. Validates keys with length ≥ 8.

---

## Running Locally

```bash
# Install dependencies
npm install

# Start local dev server
npm run dev

# Production build
npm run build
```
