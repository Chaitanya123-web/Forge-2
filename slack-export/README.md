# Slack Export — Evidence

This folder contains screenshots of the Slack chat loop and setup verification.

## Files to add here (replace with your actual screenshots)

1. **slack-roundtrip-test.png** — Output of the 3-step curl round-trip test:
   - `curl .../auth.test` → `{"ok":true,...}`
   - `curl chat.postMessage` → `{"ok":true,"ts":"..."}`
   - `curl conversations.history` → JSON with "round-trip test ✅"

2. **sprint-main-plan.png** — Screenshot of #sprint-main showing:
   - Your goal message to Hermes
   - Hermes's decomposed plan reply

3. **agent-coder-loop.png** — Screenshot of #agent-coder showing:
   - Hermes assigning Task 1 to OpenClaw
   - OpenClaw's "What I Did / What's Left / What Needs Your Call" reply

4. **agent-log-cron.png** — Screenshot of #agent-log showing:
   - Hermes's autonomous cron run (fired without human prompt)
   - Timestamp proof it ran on its own

5. **hermes-memory-recall.png** — Screenshot showing:
   - Session 1: you tell Hermes the repo name
   - Session 2 (new session): you ask it to recall, it does ✅

## How to take these screenshots

1. Open your Slack workspace in browser or app
2. Navigate to each channel
3. Screenshot the relevant messages (Cmd/Win + Shift + 4)
4. Save to this folder with the filenames above

> These screenshots are required evidence for the "Working chat loop",
> "Memory + a skill", and "Human-in-the-loop visibility" scoring criteria.
