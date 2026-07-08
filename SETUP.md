# GymMate — Offline Setup Manual

This manual explains how to install and run GymMate **without an internet
connection** (after the one-time downloads described below), and how to use the
application.

---

## 1. Prerequisites (download these once, while online)

| Software | Version | Purpose |
|----------|---------|---------|
| [Node.js](https://nodejs.org) | 18 or newer | runs both the backend and the frontend build |
| npm | bundled with Node | installs dependencies |
| GitHub Models token | — | **only** needed for the optional LLM engine (Task 3 bonus) |

Verify Node is installed:

```bash
node --version
npm --version
```

## 2. Install dependencies (needs internet once)

`npm install` downloads packages into a local `node_modules` folder. Run it once
per folder while online; afterwards the app runs fully offline.

```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

> The downloaded `node_modules` folders make the app self-contained. They are
> intentionally **excluded** from the git submission (see the rules) — re-run
> `npm install` on a fresh checkout.

## 3. Configure the backend

```bash
cd backend
cp .env.example .env       # Windows: copy .env.example .env
```

`.env` controls how the bot behaves:

```
BOT_MODE=keyword           # keyword (offline, default) or github (GitHub Models)
PORT=5000
GITHUB_TOKEN=              # only for BOT_MODE=github (Task 3 bonus)
GITHUB_MODEL=gpt-4o-mini
```

## 4. Run the application

Open **two terminals**.

**Terminal 1 — backend:**
```bash
cd backend
npm start
# -> "GymMate backend running on port 5000 (BOT_MODE=keyword)"
```

**Terminal 2 — frontend (development):**
```bash
cd frontend
npm run dev
# -> open http://localhost:3000
```

### Production / single-server mode (optional)

To serve everything from the backend on one port:

```bash
cd frontend
npm run build                 # creates frontend/build
# copy the build into the backend's public folder:
#   Windows:  xcopy /E /I build ..\backend\public
#   macOS/Linux: cp -r build/* ../backend/public/
cd ../backend
npm start                     # full app now at http://localhost:5000
```

## 5. Optional: enable the AI engine (GitHub Models, Task 3 bonus)

1. Get a GitHub token with "models" access at https://github.com/settings/tokens
   (free with the GitHub Student Developer Pack).
2. In `backend/.env` set `BOT_MODE=github` and `GITHUB_TOKEN=your_token`.
3. Restart the backend.

If the token is missing, the bot replies with a friendly "not configured"
message instead of crashing. See `DEPLOY-BONUS.md` for deploying this engine.

## 6. How to use GymMate

1. The bot greets you and asks for your **goal**.
2. Answer its questions (goal → experience → equipment → days). You can type
   naturally — e.g. *"I want to lose some weight"* — keyword spotting figures out
   your intent.
3. It builds a weekly plan and walks you through each exercise.
   - Reply **"yes"** / **"next"** to move on.
   - Say something **hurts** (e.g. *"my knee hurts"*) and it swaps in a safer move.
   - Ask to **progress** for a tip on adding weight/reps.
4. **Export** — click *Export* in the header to download the chat as
   `gymmate-conversation.json` (sender, text, and timestamp for each message).
5. **Reset** — click *Reset* to clear the chat and start a fresh conversation.

## 7. Troubleshooting

| Problem | Fix |
|---------|-----|
| Frontend shows greeting but no replies | Make sure the backend is running on port 5000. |
| "not configured" message | Set `GITHUB_TOKEN` in `.env`, or switch `BOT_MODE=keyword`. |
| Port already in use | Change `PORT` in `.env` (and the dev URL if needed). |
