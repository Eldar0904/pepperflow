# Pepperflow — Full Architecture Handoff

## Overview

Pepperflow is a multi-agent personal assistant ecosystem with 3 components:

1. **Desktop App** (Electron) — primary authoring surface
2. **PWA** (React) — mobile companion for iPhone
3. **Sync Server** (Node.js) — bridges desktop ↔ PWA

**Goal:** Personal use → 6-person department → cross-org rollout.

---

## Repos / Project Locations

| Project | Local Path | GitHub |
|---------|-----------|--------|
| Desktop | `C:\Users\Pine\Documents\PINE\pepperflow-v2` | github.com/Eldar0904/pepperflow |
| PWA | `C:\Users\Pine\Documents\PINE\pepperflow-pwa` | (push needed) |
| Sync Server | `C:\Users\Pine\Documents\PINE\pepperflow-sync` | (push needed) |

Workspace copies: `artifacts/pepperflow-v2`, `artifacts/pepperflow-pwa`, `artifacts/pepperflow-sync`

---

## Tech Stack

| Layer | Desktop | PWA | Sync Server |
|-------|---------|-----|-------------|
| Runtime | Electron 31 | Vite + vite-plugin-pwa | Node.js |
| UI | React 18 + TypeScript | React 18 + TypeScript | — |
| State | Zustand | Zustand + Dexie (IndexedDB) | — |
| Styling | Tailwind 3.4 (same tokens) | Tailwind 3.4 (same tokens) | — |
| Validation | Zod (shared schemas) | Zod | Zod |
| Build | electron-vite | Vite | tsx (dev), tsc (prod) |
| Framework | — | React Router | Hono |
| Database | Local JSON files | IndexedDB (Dexie.js) | SQLite (better-sqlite3) |
| Auth | — | JWT (stored in localStorage) | JWT + bcrypt |
| Real-time | WebSocket client | WebSocket client | WebSocket server (ws) |

---

## Desktop App Architecture (`pepperflow-v2/`)

```
electron/
  main.ts              — app lifecycle, window, tray, initSync()
  preload.ts           — type-safe bridge (window.pepperflow.*)
  ipc/
    index.ts           — handler registry
    tasks.ipc.ts       — CRUD + auto-queues to sync
    chat.ipc.ts        — Hermes streaming integration
    agents.ipc.ts      — agent registry + auto-seeds defaults
    briefing.ipc.ts    — triggers briefing-composer
    sync.ipc.ts        — login/logout/pull/push for renderer
  services/
    agent-runner.ts    — executes agent personas against task snapshot
    briefing-composer.ts — runs all agents in parallel, merges outputs
    sync-client.ts     — push/pull, WebSocket, offline queue, lifecycle

src/ (React renderer)
  components/layout/   — Shell, Sidebar(64px icons), Header, StatusBar
  components/ui/       — Button, Card, Badge, Input, Toast
  components/common/   — EmptyState, ErrorBoundary, LoadingSpinner
  features/tasks/      — TaskView, TaskList, TaskCard, TaskForm, TaskFilters, TaskDetailPanel
  features/chat/       — ChatView, MessageList, MessageBubble, ChatInput, VoiceRecorder, StreamingIndicator
  features/agents/     — AgentManager, AgentCard, AgentEditor, AgentSkillPicker, AvatarPicker, WeightSlider
  features/briefing/   — BriefingView, BriefingSummary, AgentSection, BriefingSkeleton, BriefingHistory
  features/settings/   — SettingsView, Appearance, Connection, BriefingSettings, Reminders, Data, Shortcuts, About
  hooks/               — use-theme, use-navigation
  lib/cn.ts            — Tailwind class merge
  styles/globals.css   — CSS variables (light + dark)

shared/schemas/        — Zod: task.schema.ts, agent.schema.ts, briefing.schema.ts
resources/default-agents/ — 4 JSON personas (Prioritizer, Risk Analyst, Wellness Coach, Strategist)
```

**94 files, 198 KB total.**

### Key Patterns:
- IPC is type-safe via Zod schemas shared between main & renderer
- Every task/agent write auto-queues to sync (2s debounce)
- Agents run via Hermes API (`/v1/chat/completions`) with per-agent systemPrompt
- Briefing sections load in parallel (`Promise.allSettled`)
- Desktop stays fully functional offline — sync is additive

---

## PWA Architecture (`pepperflow-pwa/`)

```
src/
  App.tsx              — Routes + auto-sync init
  components/layout/   — Shell, TabBar(bottom), Header(with offline badge)
  components/ui/       — Button (touch-optimized)
  components/common/   — EmptyState
  features/tasks/      — TasksPage, TaskItem, TaskSheet(bottom sheet)
  features/briefing/   — BriefingPage (read-only, from IndexedDB)
  features/settings/   — SettingsPage (theme, sync status, about)
  hooks/               — use-online, use-sync(auto-sync on resume)
  lib/
    db.ts              — Dexie.js schema (tasks, briefings, syncMeta)
    api.ts             — REST client (login, pullChanges, pushChanges, connectRealtime)
    cn.ts              — Tailwind merge
  styles/globals.css   — Same CSS vars + safe-area-inset + iOS fixes
```

**32 files, 40 KB total.**

### Mobile-specific:
- Bottom tab bar (Tasks, Briefing, Settings)
- Bottom sheets for task create/edit (iOS native feel)
- `100dvh` + safe area insets
- Touch `active:` states (no hover)
- Auto-sync on `visibilitychange` (app resume) + every 30s
- IndexedDB for offline persistence
- Service worker (via vite-plugin-pwa) for asset caching

---

## Sync Server Architecture (`pepperflow-sync/`)

```
src/
  index.ts             — Hono app, CORS, logger, routes, WS init
  db/database.ts       — SQLite schema (users, devices, tasks, briefings, agents)
  db/migrate.ts        — Run migrations
  db/seed.ts           — Create test user
  routes/auth.ts       — POST /register, POST /login, GET /me
  routes/sync.ts       — GET /pull?since=, POST /push (last-write-wins merge)
  middleware/auth.ts   — JWT verification middleware
  services/websocket.ts — WS server on /sync/live, broadcasts to user's devices
```

**13 files, 26 KB total.**

### Conflict Resolution:
- **Strategy:** Last-write-wins by `updatedAt` timestamp
- **Implementation:** SQL `ON CONFLICT DO UPDATE ... CASE WHEN excluded.updated_at > table.updated_at`
- **Broadcast:** After push, server notifies all other connected devices via WebSocket
- **Devices pull** on receiving WS `sync_update` message

### API Contract:
```
POST /auth/register  { email, password, displayName? } → { token, user }
POST /auth/login     { email, password }               → { token, user }
GET  /auth/me        Authorization: Bearer <token>     → { user }
GET  /sync/pull?since=ISO                              → { tasks[], briefings[], agents[], serverTime }
POST /sync/push      { tasks[], briefings[], agents[] } → { merged, conflicts, serverTime }
WS   /sync/live?token=<jwt>                            → { type: 'sync_update', ... }
```

---

## Sync Flow (Full Picture)

```
Desktop writes task → local JSON → queueTaskChange() → 2s debounce → POST /sync/push
  → Server merges (LWW) → broadcasts WS to PWA
  → PWA receives WS → pulls → IndexedDB updated → UI re-renders (Dexie live query)

PWA writes task → IndexedDB → POST /sync/push → Server merges → broadcasts WS to Desktop
  → Desktop receives 'sync:updated' IPC → auto-pulls → local JSON updated
  → Renderer can refresh via listener
```

---

## Agent System

### Default Personas (seeded on first launch):
1. 🎯 **Prioritizer** — identifies 2-3 highest leverage tasks
2. ⚠️ **Risk Analyst** — flags overdue/at-risk items + mitigations
3. 🧘 **Wellness Coach** — assesses workload sustainability
4. 🎪 **Strategist** — maps tasks to goals/milestones

### Execution:
- Each agent gets: its `systemPrompt` + a structured task snapshot (priority, due dates, overdue flags)
- Sent to Hermes API (`/v1/chat/completions`, non-streaming, 500 max tokens)
- All agents run in parallel
- Briefing composer merges by weight, extracts highlights + related task IDs

### Schema:
```typescript
AgentPersona { id, name, role, avatar, systemPrompt, skills[], briefingWeight(0-1), active, schedule }
```

---

## What's Left to Build

| Item | Priority | Notes |
|------|----------|-------|
| Deploy sync server (Railway/Fly.io) | High | SQLite needs persistent volume |
| Deploy PWA (Vercel) | High | Set VITE_API_URL to deployed server |
| Desktop → login UI in Settings | Medium | Connect to sync:login IPC |
| Agent sync (desktop ↔ PWA) | Medium | Structure is there, needs queueAgentChange() calls |
| PWA Chat feature | Low | Needs server-side Hermes proxy or direct connection |
| Push notifications (PWA) | Low | Not supported on iOS PWA — use in-app polling |
| Monorepo restructure | Optional | Move shared types to packages/shared |
| PostgreSQL migration | Future | When deploying multi-instance or team >6 |

---

## Commands

```bash
# Desktop
cd pepperflow-v2 && npm install && npm run dev

# PWA (test on LAN for iPhone)
cd pepperflow-pwa && npm install && npm run dev
# Open http://<your-pc-ip>:5173 on iPhone

# Sync Server
cd pepperflow-sync && npm install && cp .env.example .env && npm run db:migrate && npm run dev
# Runs on http://localhost:4000
```

---

## Design Tokens (shared across desktop + PWA)

- **Primary accent:** Pepper Orange `#ee7d21`
- **Font:** Inter (desktop) / SF Pro (PWA) / system-ui fallback
- **Radius:** 0.5rem (desktop), 0.75rem (PWA — more rounded for touch)
- **Dark mode:** class-based toggle, system preference default
- **Elevation:** 4 levels (0–3), box-shadow based

---

*Generated from conversation on 2026-07-20. Total ecosystem: 139 files, ~265 KB.*
