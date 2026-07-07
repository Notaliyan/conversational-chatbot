# GymMate — Frontend

The React (Vite) chat interface for **GymMate**, a personal workout-planner chatbot.
It connects to the backend over Socket.IO and exchanges two messages: the user's
`question` and the bot's `answer`.

## Tech stack

- **React 18** + **Vite 5**
- **socket.io-client** for real-time chat
- **Bootstrap 5** for styling

## Prerequisites

- **Node.js 18+** and npm
- The **GymMate backend** running (defaults to `http://localhost:5000`)

## Setup

From the `frontend/` folder:

```bash
npm install
```

## Run in development

```bash
npm run dev
```

This starts the Vite dev server on **http://localhost:3000**.
In development the app connects to the backend at **http://localhost:5000**
(configured in `src/services/socket.js`). Make sure the backend is started first:

```bash
# in a separate terminal, from backend/
npm start
```

Then open **http://localhost:3000** in your browser and start chatting.

## Production build

```bash
npm run build     # outputs static files to frontend/build/
npm run preview   # preview the production build locally
```

On deployment the contents of `build/` are served by the backend from the same
origin, so the app talks to the backend at `/` instead of `localhost:5000`.

## Project structure

```
frontend/
├── index.html            # HTML shell
├── vite.config.js        # Vite config (dev port 3000, build → build/)
└── src/
    ├── main.jsx          # React entry point
    ├── App.jsx           # root component, chat state
    ├── styles.css        # chat UI styling
    ├── services/
    │   └── socket.js     # shared Socket.IO connection
    └── components/
        ├── ChatHeader.jsx
        ├── MessageList.jsx
        ├── Message.jsx
        └── MessageInput.jsx
```

## Available scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start the Vite dev server (port 3000) |
| `npm run build` | Build for production into `build/` |
| `npm run preview` | Preview the production build locally |
