/*
 * Socket.IO client.
 * Creates a single shared connection to the backend that the whole app uses.
 * In development the React app and backend run on different ports, so we point
 * at the backend directly; in production they are served from the same origin.
 */
import { io } from 'socket.io-client';

// import.meta.env.DEV is true when running `vite` (development).
const URL = import.meta.env.DEV ? 'http://localhost:5000' : '/';

const socket = io(URL, { autoConnect: true });

export default socket;
