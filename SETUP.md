# GymMate - Setup Manual

How to get GymMate running on your own machine, including fully offline once
the one-time downloads below are done.

## What you need

Just Node.js (18 or newer) and npm, which comes bundled with it. Grab it from
nodejs.org if you don't already have it.

Check you've got it:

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

After this you don't need internet anymore. We didn't commit `node_modules`
to the repo (that's one of the submission rules), so run this once on any
fresh checkout.

## Setting up the backend

```bash
cd backend
cp .env.example .env      # Windows: copy .env.example .env
```

Open `.env`, you'll see:

```
BOT_MODE=keyword
PORT=5000
```

Leave it as is, `keyword` is the only engine on this branch.

## Running it

Open two terminals.

**Terminal 1, backend:**

```bash
cd backend
npm start
```

You should see `GymMate backend running on port 5000 (BOT_MODE=keyword)`.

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

## About the bonus task

The GitHub Models version (Task 3) isn't on this branch at all. Switch to
`bonus` (`git checkout bonus`) for that one, it has its own setup notes.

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
| Port 5000 already taken | Change `PORT` in `.env` |
