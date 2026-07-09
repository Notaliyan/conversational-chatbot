# GymMate - Personal Workout Planner

GymMate is our chatbot project for Internet Technologies (group OnlyFriends).
It asks a few questions about your fitness goal, experience, equipment and how
many days a week you can train, then puts together a weekly workout plan and
walks you through it one exercise at a time.

This is the main branch, group *OnlyFriends*.

## What it does

- Has a proper back-and-forth conversation, well past the 20 turns required
- If it doesn't understand you it asks you to rephrase (soft fallback), and if
  that keeps failing it just starts the conversation over (hard fallback)
- Keeps steering the conversation forward and doesn't repeat itself, other
  than the fallback lines
- Remembers what you've told it so far, that's how it can actually build a plan
- Every message has a timestamp
- You can export the whole conversation as a `.json` file
- A reset button clears everything and starts fresh
- Works fine on a phone, tablet or full desktop screen (Bootstrap 5)
- Which "brain" answers you is just one config value away from swapping

## Stack

- Frontend: React (Vite) + Bootstrap 5
- Backend: Node.js + Express
- Frontend and backend talk over Socket.IO (WebSocket)
- Intent detection on this branch: keyword spotting (that's Task 1)

## Which engine is running

`backend/.env` has a `BOT_MODE` setting. On this branch there's only one option:

- `keyword` - a keyword-spotting state machine, no external calls, fully offline.

The `bonus` branch swaps this for an LLM through the GitHub Models API instead,
behind the exact same interface.

## Adding content without touching code

Everything the bot can say lives in two JSON files, not in the code:

- `backend/src/config/conversation.json` - the questions, which keywords count
  as which answer, and the fallback lines
- `backend/src/config/exercises.json` - exercise pools, weekly splits, rep
  schemes, recovery tips

Want a new goal option or a new exercise? Edit the JSON. No code changes needed.

## Where things live

```
gymmate/
├── backend/
│   ├── server.js               # starts Express + Socket.IO
│   └── src/
│       ├── socketHandler.js    # hooks socket events up to whichever engine is active
│       ├── conversationEngine.js   # the keyword-based brain: state machine + fallbacks
│       ├── keywordSpotter.js       # matches text to an intent
│       ├── workoutPlanner.js       # builds the actual weekly plan
│       └── config/                 # the two JSON files above
└── frontend/
    └── src/
        ├── App.jsx              # holds the chat state, wires up the socket
        ├── components/          # ChatHeader, MessageList, Message, MessageInput
        ├── services/socket.js   # the Socket.IO client
        └── styles.css
```

## Running it locally

Full steps are in [SETUP.md](SETUP.md). Short version:

```bash
# backend
cd backend
npm install
cp .env.example .env
npm start            # localhost:5000

# frontend, second terminal
cd frontend
npm install
npm run dev           # localhost:3000
```

Then open localhost:3000 and start chatting.

## Who worked on what

| Member | Mainly worked on |
|---|---|
| Syed Ammar Faisal | Conversation engine, fallback logic, backend/Socket.IO wiring |
| Syed Aliyan Faisal | Keyword spotting, the JSON configs, the whole React frontend |
