# GymMate — Free Hosting (Render)

Deploys as **one container**: the Node backend serves the built React frontend
from `backend/public` and runs Socket.IO on the same origin. HTTPS is provided
by the host. The root `Dockerfile` does the whole build — you don't run
`build-prod.ps1` for this.

Default `BOT_MODE=keyword`: no API keys, no external services, fully functional.

---

## Deploy to Render

1. Push this branch to GitHub (merge to `main`, or deploy the branch directly).
2. Sign in at <https://render.com> with GitHub.
3. **Add new → Web Service →** connect the repo, authorize Render for it.
4. Settings:
   - **Name:** `gymmate` → served at `https://gymmate.onrender.com`
   - **Language:** **Docker** (not Node — there is no root `package.json`;
     the Dockerfile builds both halves)
   - **Branch:** `main` (or `deploy/koyeb`)
   - **Root Directory:** blank
   - **Instance Type:** **Free**
   - **Environment variables:** none
5. **Deploy web service.** Build takes ~3–5 min; the log should end with
   `GymMate backend running on port ...`.

Open the URL — you should see the chat and get a greeting. Render injects its
own `PORT`; `server.js` already reads `process.env.PORT`, so no port config is
needed.

**Free tier caveat:** the service sleeps after ~15 min idle, so the first hit
after a quiet spell takes ~50 s to wake, then it's fast. Fine for a demo.

Put the live URL in `url.txt`.

---

## Same Dockerfile on other hosts

| Host | Notes |
|------|-------|
| **Fly.io** | `fly launch --dockerfile Dockerfile` then `fly deploy`. Keeps a machine warm (no cold start); requires a card on file. Set `internal_port = 8000` in `fly.toml`. |
| **Railway** | New Project → Deploy from repo → uses the `Dockerfile`. ~$5 trial credit, then paid. |
| **Azure App Service** | See [`DEPLOY.md`](DEPLOY.md) — different flow (zip deploy, no Docker). |

All read `process.env.PORT` if they inject one; `server.js` handles that.

> Koyeb used to be the pick here, but it was acquired by Mistral and closed its
> free self-serve tier.

---

## Local check (optional, needs Docker)

```bash
docker build -t gymmate .
docker run --rm -p 8000:8000 gymmate
# open http://localhost:8000
```
