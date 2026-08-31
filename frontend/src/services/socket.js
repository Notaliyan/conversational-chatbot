/*
 * Socket.IO client.
 * Creates a single shared connection to the backend that the whole app uses.
 *
 * Where the backend lives depends on how the app is deployed:
 *   - VITE_SOCKET_URL set  -> use it (frontend and backend on separate hosts)
 *   - dev (`vite`)         -> backend runs on its own port locally
 *   - otherwise            -> same origin (backend also serves this build)
 */
import { io } from 'socket.io-client';

const URL =
  import.meta.env.VITE_SOCKET_URL ||
  (import.meta.env.DEV ? 'http://localhost:5000' : '/');

const socket = io(URL, { autoConnect: true });

export default socket;
