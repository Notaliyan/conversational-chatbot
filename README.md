# 💪 GymMate — Personal Workout Planner

GymMate is a chatbot that builds a personalized weekly workout plan through a
short conversation. It asks about your goal, experience, equipment, and how many
days you can train, then generates a plan and walks you through it exercise by
exercise — swapping moves if something hurts and suggesting recovery tips.

This is the **Internet Technologies** group project (group *OnlyFriends*).

> **This is the `bonus` branch** — Task 3: the GitHub Models API replaces
> keyword spotting for intent detection. See the `main` branch for the Task 1
> baseline.

---

## Features

- Q&A conversation that easily exceeds 20 turns
- **Soft fallback** ("could you rephrase?") and **hard fallback** (starts over after repeated failures)
- Steers the conversation by always asking a question, and never repeats itself (except fallbacks)
- Remembers the conversation to build and walk through a plan
- Timestamp on every message
- **Export** the conversation as a `.json` file
- **Reset** button to clear the chat and start over
- Responsive, modern UI (mobile / tablet / desktop) built with Bootstrap 5
- Two interchangeable bot engines, selected by one config value

## Tech stack

| Layer    | Technology |
|----------|------------|
| Frontend | React (Vite) + Bootstrap 5 |
| Transport| Socket.IO (WebSocket) |
| Backend  | Node.js + Express + Socket.IO |
| Bot brain| Keyword spotting (default) **or** GitHub Models LLM |

## Two bot engines

Set `BOT_MODE` in `backend/.env`:

- `keyword` — a keyword-spotting state machine. No AI, fully offline, deterministic. *(Task 1)*
- `github` — an LLM via the [GitHub Models API](https://github.com/marketplace/models) (`gpt-4o-mini`). *(Task 3 bonus)*

Both engines share the same interface, so switching is a one-line change.

## Extensibility

The bot's entire content lives in JSON config — **no code changes needed** to add topics:

- `backend/src/config/conversation.json` — questions, keywords/intents, fallback text
- `backend/src/config/exercises.json` — exercises, weekly splits, rep schemes, recovery tips

## Project structure

```
gymmate/
├── backend/
│   ├── server.js                  # Express + Socket.IO boot
│   └── src/
│       ├── socketHandler.js       # wires socket events to the chosen engine
│       ├── conversationEngine.js  # keyword brain (state machine + fallbacks)
│       ├── keywordSpotter.js      # text -> intent via config keywords
│       ├── workoutPlanner.js      # builds the weekly plan
│       ├── githubModelsEngine.js  # GitHub Models LLM brain (bonus)
│       └── config/                # conversation.json, exercises.json
└── frontend/
    └── src/
        ├── App.jsx                # state + socket wiring
        ├── components/            # ChatHeader, MessageList, Message, MessageInput
        ├── services/socket.js     # Socket.IO client
        └── styles.css
```

## Quick start

> Full offline instructions are in [SETUP.md](SETUP.md).

```bash
# 1. Backend
cd backend
npm install
cp .env.example .env        # BOT_MODE=github by default on this branch
npm start                   # http://localhost:5000

# 2. Frontend (separate terminal)
cd frontend
npm install
npm run dev                 # http://localhost:3000
```

Open http://localhost:3000 and start chatting.

## Team (group OnlyFriends)

| Role | Member | Owns |
|------|--------|------|
| NLP / Intent | Syed Aliyan Faisal | Keyword Spotting, Extensibility |
| Conversation Logic | Syed Ammar Faisal | Conversation Engine, Fallback |
| Frontend Core | Hannan Asim Khan | React Components, Design & Layout |
| Features / Integration | Muhammad Shoaib | Export, Reset, Socket.IO Integration |
