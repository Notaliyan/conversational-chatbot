# GymMate - Setup Manual

How to get GymMate running on your own machine, including fully offline once
the one-time downloads below are done. The GitHub Models engine (Task 3) is
the one exception, that one obviously needs internet since it calls an API.

## What you need

- Node.js (18 or newer) and npm, which comes bundled with it.
- A GitHub token, but only if you want to try the LLM engine (`BOT_MODE=github`).
  The keyword engine works with neither internet nor a token.

Check you've got Node:

```bash
node --version
npm --version
```

## Installing

This part needs internet, it's downloading packages into a local
`node_modules` folder in each of `backend` and `frontend`.

```bash
cd backend
npm install

cd ../frontend
npm install
```

After this you don't need internet anymore (unless you switch to the GitHub
Models engine). We didn't commit `node_modules` to the repo, that's one of
the submission rules, so run this once on any fresh checkout.

## Setting up the backend

```bash
cd backend
cp .env.example .env      # Windows: copy .env.example .env
```

Open `.env`, you'll see:

```
BOT_MODE=keyword           # keyword (offline) or github (GitHub Models)
PORT=5000
GITHUB_TOKEN=              # only needed for BOT_MODE=github
GITHUB_MODEL=gpt-4o-mini
```

## Running it

Open two terminals.

**Terminal 1, backend:**

```bash
cd backend
npm start
```

You should see something like `GymMate backend running on port 5000
(BOT_MODE=keyword)`.

**Terminal 2, frontend:**

```bash
cd frontend
npm run dev
```

Go to http://localhost:3000.

### Running it as one app instead of two

```bash
cd frontend
npm run build
```

Then copy the `build` folder into `backend/public`:

- Windows: `xcopy /E /I build ..\backend\public`
- macOS/Linux: `cp -r build/* ../backend/public/`

Now just run `npm start` from `backend`, everything's on port 5000.

## Turning on the GitHub Models engine (Task 3 bonus)

1. Get a GitHub token with "Models" access at https://github.com/settings/tokens
   (free, and works with the GitHub Student Developer Pack).
2. In `backend/.env`, set `BOT_MODE=github` and paste the token into
   `GITHUB_TOKEN`.
3. Restart the backend.

If you forget the token, the bot just replies that it's not configured
instead of crashing. Deployment steps for this engine are in `DEPLOY.md`.

## Actually using the bot

1. It opens by asking about your goal.
2. Answer normally, e.g. "I want to build some muscle" - you don't need to
   hit an exact keyword.
3. After the 4th question it builds you a plan and starts walking through it.
   Say "yes" to move to the next exercise, tell it if something "hurts" and
   it swaps the move, or ask for a "progress" tip.
4. Hit **Export** in the header any time to save the conversation as a
   `.json` file.
5. Hit **Reset** to clear it and start over.

## If something's not working

| Problem | Fix |
|---|---|
| Bot doesn't reply to anything | Make sure the backend terminal is actually running on port 5000 |
| "not configured" reply from the bot | Set `GITHUB_TOKEN` in `.env`, or switch back to `BOT_MODE=keyword` |
| Port 5000 already taken | Change `PORT` in `.env` |
