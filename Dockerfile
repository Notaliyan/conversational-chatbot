# GymMate — single-image build.
# Stage 1 builds the React frontend; stage 2 runs the Node backend, which
# serves that build from backend/public and handles Socket.IO on the same origin.
# Works on Koyeb, Render, Fly.io, Railway — any host that builds a Dockerfile.

# ---- Stage 1: build the React (Vite) frontend ----
FROM node:20-alpine AS frontend
WORKDIR /app/frontend

# Install deps first (better layer caching). Dev deps are needed for `vite build`.
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci

COPY frontend/ ./
RUN npm run build          # -> /app/frontend/build (see frontend/vite.config.js)

# ---- Stage 2: backend runtime ----
FROM node:20-alpine AS runtime
WORKDIR /app

ENV NODE_ENV=production
# Default bot brain: keyword spotter — no API keys, fully self-contained.
# Override in the host dashboard to "github" (needs GITHUB_TOKEN) if you want LLM replies.
ENV BOT_MODE=keyword
# server.js reads process.env.PORT; most hosts inject their own, this is the fallback.
ENV PORT=8000

COPY backend/package.json backend/package-lock.json ./
RUN npm ci --omit=dev

COPY backend/ ./
# Drop the compiled frontend where server.js expects it (backend/public).
COPY --from=frontend /app/frontend/build ./public

EXPOSE 8000
CMD ["node", "server.js"]
