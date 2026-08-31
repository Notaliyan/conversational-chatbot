# GymMate — Free Hosting (Render)

GymMate is deployed as **two Render services**:

| Service | Type | URL | Notes |
|---------|------|-----|-------|
| `gymmatrew-frontend` | Static Site | https://gymmatrew-frontend.onrender.com | The link to share. Always on, on a CDN. |
| `Gymmate-Backend` | Web Service (Docker) | https://gymmate-backend-n9xu.onrender.com | Socket.IO server. Free tier: sleeps after ~15 min idle. |

Why split: a single free Web Service on Render drops offline in short bursts
even under traffic (`x-render-routing: no-server`), which makes assets 404
mid-load and the page render unstyled. A Static Site never does that, so the
frontend is always up; only the first chat message after the backend has been
idle waits ~50 s while it wakes. Socket.IO reconnects on its own.

`BOT_MODE=keyword` (the default) needs no API keys or external services.

---

## Backend — Web Service

1. **New → Web Service →** connect this repo, authorize Render.
2. Settings:
   - **Name:** `gymmate-backend`
   - **Language:** **Docker** (there is no root `package.json`; the root
     `Dockerfile` builds the frontend and runs the backend)
   - **Branch:** `main` (or `deploy/koyeb` until it's merged)
   - **Root Directory:** blank
   - **Instance Type:** **Free**
   - **Environment variables:** none
3. **Create Web Service.** Docker build ~30 s–4 min; the log ends with
   `GymMate backend running on port ...`. Render injects `PORT`; `server.js`
   already reads `process.env.PORT`.
4. Copy the service URL — the frontend needs it below.

The Socket.IO server sends `cors: { origin: '*' }`, so a frontend on a
different origin can connect.

---

## Frontend — Static Site

1. **New → Static Site →** same repo.
2. Settings:
   - **Name:** anything free, e.g. `gymmate-frontend`
   - **Branch:** `main` (or `deploy/koyeb`)
   - **Build Command:** `npm install --prefix frontend && npm run build --prefix frontend`
   - **Publish Directory:** `frontend/build`
3. **Environment variable:**
   - `VITE_SOCKET_URL` = the backend URL from above
     (e.g. `https://gymmate-backend-n9xu.onrender.com`)
   - `src/services/socket.js` bakes this into the build; with no value it
     falls back to same-origin `/`.
4. **Create Static Site.**
5. **Redirects/Rewrites → Add:** Source `/*`, Destination `/index.html`,
   Action **Rewrite** — so a reload on any path serves the SPA.

**Changing `VITE_SOCKET_URL` later:** edit it, then **Manual Deploy → Clear
build cache & deploy** — env vars are only read at build time.

Put the Static Site URL in `url.txt`.

---

## Alternative: one container (no split)

The root `Dockerfile` also runs the whole app as a single service — the backend
serves the built frontend from `backend/public` on the same origin. Deploy it as
one **Web Service** (Docker, Free, no env vars) and skip the Static Site. Simpler,
but subject to the free-tier flapping described above.

```bash
# local check, needs Docker
docker build -t gymmate .
docker run --rm -p 8000:8000 gymmate   # http://localhost:8000
```

---

## Other hosts (same Dockerfile)

| Host | Notes |
|------|-------|
| **Fly.io** | `fly launch --dockerfile Dockerfile` then `fly deploy`. Keeps the machine warm — no cold start — but needs a card on file. Set `internal_port = 8000` in `fly.toml`. |
| **Railway** | New Project → Deploy from repo → uses the `Dockerfile`. ~$5 trial credit, then paid. |
| **Azure App Service** | See [`DEPLOY.md`](DEPLOY.md) — zip deploy, no Docker. |

> Koyeb used to be the pick here; it was acquired by Mistral and closed its
> free self-serve tier.
