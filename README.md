# Forge 2 · Edition 1 Qualifier — Tiny Kanban Board

A Trello-style Kanban board built by a two-agent system (OpenClaw + Hermes) wired through Slack, using 100% free models.

## Live URL

> **Frontend:** https://forge2-kanban.vercel.app
> **API:** https://forge2-kanban-api.onrender.com

## What the App Does

A full-featured Kanban board with:

- **Boards → Lists → Cards** — Create boards, add lists (To-Do / Doing / Done), add cards, move cards between lists
- **Card Details** — Each card has a title + description (editable)
- **Tags / Labels** — Coloured tags on cards (bug, design, feature, etc.)
- **Member Assignment** — Add members to a board and assign cards to them
- **Due Dates** — Set due dates on cards; overdue cards are visually flagged in red
- **Comments** — Add comments/activity to a card *(bonus)*
- **Email Alerts** — Notified when a card is assigned or due soon *(bonus, via log-driver)*

## Models Used & Why

| Agent | Model | Provider | Reason |
|-------|-------|----------|--------|
| Hermes (brain/planning) | `gemini-2.5-flash` | Google Gemini (free) | Large context window for holding the full project plan; generous free tier; great at decomposing tasks |
| OpenClaw (hands/coding) | `openai/gpt-oss-120b` via Groq | Groq (free) | Very fast inference, excellent at code generation; used for execution where speed matters |
| Fallback | `qwen2.5-coder` | Ollama (local) | Unlimited, offline fallback when Groq/Gemini rate-limits hit |

**Routing rationale:** Hermes needs deep reasoning to plan across the full codebase — Gemini 2.5 Flash handles that best with its 1M token context. OpenClaw executes individual coding tasks, where Groq's speed (tokens/sec) maximises iteration velocity. Ollama is the backstop when free tiers are exhausted.

## Run Locally

### Prerequisites

- PHP 8.2+ and Composer
- Node.js 18+
- Git

### Backend (Laravel API)

```bash
cd backend
cp .env.example .env
composer install
php artisan key:generate
php artisan migrate --seed
php artisan serve --port=8000
```

The API runs at `http://localhost:8000`

### Frontend (React + Vite)

```bash
cd frontend
npm install
# copy and set VITE_API_URL if running against local backend
cp .env.example .env
npm run dev
```

The UI runs at `http://localhost:5173`

### Environment Variables

See `backend/.env.example` and `frontend/.env.example` for all required variables (no real secrets committed).

## Agent Setup

See [ARCHITECTURE.md](./ARCHITECTURE.md) for the full two-agent setup, Slack channel scheme, and model routing.

## Agent Log

See [agent-log.md](./agent-log.md) for the unedited chat loop: human task → Hermes plan → OpenClaw code → status report.

## Video Walkthrough

📹 [60-second demo — Loom](https://loom.com/share/YOUR_VIDEO_ID)

---

*Built for Forge 2 · Edition 1 Qualifier — nmg.labs*
