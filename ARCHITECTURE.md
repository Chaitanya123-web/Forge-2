# Architecture — Forge 2 Qualifier

## Two-Agent System

### Hermes — The Brain (Orchestrator)

- **Role:** Planning, memory, skill execution, autonomous runs
- **Model:** `gemini-2.5-flash` (Google Gemini free tier)
- **Listens on:** `#sprint-main`
- **Posts to:** `#sprint-main` (plans, status reports), `#agent-coder` (task assignments), `#agent-log` (autonomous run output)
- **Capabilities used:**
  - Persistent cross-session memory (stores project facts, repo name, branch)
  - Skill: `status-report` — fires when asked for a status update
  - Cron: posts a one-line progress update to `#sprint-main` every 10 minutes during the build window

### OpenClaw — The Hands (Coding Agent)

- **Role:** Writing code, running commands, reporting results
- **Model:** `openai/gpt-oss-120b` via Groq (free tier); fallback → `qwen2.5-coder` on Ollama (local)
- **Listens on:** `#agent-coder`
- **Posts to:** `#agent-coder` (results), `#agent-log` (raw output)
- **Report format:** Every task reply follows: **What I Did / What's Left / What Needs Your Call**

---

## Slack Channel Scheme

| Channel | Purpose |
|---------|---------|
| `#sprint-main` | Human ↔ Hermes. Goals, plans, approvals, status updates land here. |
| `#agent-coder` | Hermes assigns tasks; OpenClaw writes code and reports back here. |
| `#agent-log` | Raw agent activity, cron output, autonomous-run audit trail. Nothing hidden. |

**The loop:**

```
[You] post goal in #sprint-main
  ↓
[Hermes] posts decomposed plan in #sprint-main
  ↓
[Hermes] assigns Task 1 to OpenClaw in #agent-coder
  ↓
[OpenClaw] writes code, runs it, posts "What I Did / What's Left / What Needs Your Call" in #agent-coder
  ↓
[You] review & approve (or correct) in #agent-coder
  ↓
[Hermes] assigns next task …
```

No agent works in DMs or off-channel. All activity is visible.

---

## Model Routing

```
Hermes (planning / orchestration)
  Primary:  gemini-2.5-flash  (Google Gemini free — 1M context, great for holding full project plan)
  Fallback: openai/gpt-oss-120b (Groq free)

OpenClaw (coding / execution)
  Primary:  openai/gpt-oss-120b (Groq free — fastest inference, best for rapid code generation)
  Fallback: qwen2.5-coder via Ollama (local, unlimited, offline)
```

**Why this split:** Hermes needs large-context reasoning to hold the full project design in mind while tracking completed vs remaining tasks. Gemini 2.5 Flash's 1M-token window handles this perfectly. OpenClaw does focused, bounded coding tasks where Groq's throughput (thousands of tokens/second) minimises wait time during iteration. Ollama is the backstop when free-tier rate limits are exhausted — unlimited, offline, no API dependency.

---

## Repository Structure

```
forge2-qualifier/
├── README.md              # What the app does, models used, run instructions, live URL
├── ARCHITECTURE.md        # This file — agent roles, Slack scheme, model routing
├── agent-log.md           # Unedited chat loop: human → plan → code → report
├── openclaw.json          # OpenClaw config (secrets removed)
├── hermes-config.json     # Hermes config snapshot (secrets removed)
├── .env.example           # All env vars with placeholder values
├── slack-export/          # Screenshots: Slack round-trip test, chat loop, autonomous run
├── skills/
│   └── status-report/
│       └── SKILL.md       # Hermes reusable skill
├── backend/               # Laravel API (PHP 8.2+, SQLite)
└── frontend/              # React + Vite UI
```

---

## Free Stack Confirmation

- ✅ OpenClaw — open source, free
- ✅ Hermes Agent — open source, free
- ✅ Google Gemini (gemini-2.5-flash) — free tier, no billing required
- ✅ Groq (openai/gpt-oss-120b) — free tier, no card required
- ✅ Ollama (qwen2.5-coder) — local, unlimited, offline
- ✅ Slack — free workspace
- ✅ GitHub — public repo, free
- ✅ Vercel — frontend hosting, free tier
- ✅ Render — API hosting, free tier
- ❌ No paid models used
