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
after a quiet spell takes ~50 s to wake. On Render's free tier the instance
also drops offline in short bursts even under traffic (`x-render-routing:
no-server`), which can make a static asset 404 mid-page-load and the page
render unstyled. The split setup below avoids that.

Put the live URL in `url.txt`.

---

## Recommended: split frontend + backend (fixes the unstyled-page problem)

Deploy the frontend as a **Render Static Site** (always on, on a CDN, never
flaps) and keep the Web Service above as the Socket.IO backend only.

**Backend:** the Web Service from the section above. Nothing to change — its
Socket.IO server already sends `cors: { origin: '*' }`, so a different frontend
origin can connect. Note its URL, e.g. `https://gymmate-0k0r.onrender.com`.

**Frontend static site:**

1. **Add new → Static Site →** same repo, same branch.
2. **Build Command:** `npm install --prefix frontend && npm run build --prefix frontend`
3. **Publish Directory:** `frontend/build`
4. **Environment variable:** `VITE_SOCKET_URL` = the backend URL from above
   (baked into the build by `src/services/socket.js`).
5. After the first deploy, add a rewrite so client routes resolve:
   **Redirects/Rewrites → Add** → Source `/*`, Destination `/index.html`,
   Action **Rewrite**.

The static site URL (e.g. `https://gymmate.onrender.com`) is the one you share.
The backend can still be slow to wake on its first hit, but Socket.IO
reconnects on its own once it's up, and the page itself always loads.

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
