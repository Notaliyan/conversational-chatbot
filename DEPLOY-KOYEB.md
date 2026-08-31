# GymMate — Free Hosting (Koyeb)

Deploys as **one container**: the Node backend serves the built React frontend
from `backend/public` and runs Socket.IO on the same origin. HTTPS is provided
by the host. The `Dockerfile` at the repo root does the whole build — you don't
run `build-prod.ps1` for this.

Default `BOT_MODE=keyword`: no API keys, no external services, fully functional.

---

## Deploy to Koyeb

1. Push this branch to GitHub and merge it to `main` (Koyeb deploys a branch you pick).
2. Sign up at <https://www.koyeb.com> (GitHub login is fine).
3. **Create Web Service → GitHub →** pick this repo and the branch to deploy.
4. **Builder:** Dockerfile (Koyeb auto-detects the root `Dockerfile`).
5. **Instance:** the smallest / free option. **Region:** closest to your users.
6. **Port:** `8000`, protocol HTTP. Health check: HTTP path `/`.
7. **Environment variables:** none required. (`BOT_MODE` defaults to `keyword`;
   the LLM engine lives on the `bonus` branch and deploys separately.)
8. **Deploy.** First build takes a few minutes. You get a URL like
   `https://<name>-<org>.koyeb.app`.

Open the URL — you should see the chat and get a greeting immediately. If the
greeting never appears, confirm the service port is `8000` and that WebSocket
upgrades aren't blocked (Socket.IO falls back to HTTP long-polling either way).

Put the live URL in `url.txt`.

---

## Same Dockerfile on other free hosts

If Koyeb's free tier isn't available to you:

| Host | Notes |
|------|-------|
| **Render** | New → Web Service → this repo → Runtime **Docker**. Free tier sleeps after 15 min idle (~30–50 s cold start). Port is auto-detected from `EXPOSE`. |
| **Fly.io** | `fly launch --dockerfile Dockerfile` then `fly deploy`. Keeps a machine warm; requires a card on file. Set `internal_port = 8000` in `fly.toml`. |
| **Railway** | New Project → Deploy from repo → it uses the `Dockerfile`. Trial credit only, then paid. |

All of them read `process.env.PORT` if they inject one; `server.js` already handles that.

---

## Local check (optional, needs Docker)

```bash
docker build -t gymmate .
docker run --rm -p 8000:8000 gymmate
# open http://localhost:8000
```
