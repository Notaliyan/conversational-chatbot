/*
 * Socket.IO handler - the bridge between the frontend and the bot brain.
 *
 * Selects the engine via the BOT_MODE environment variable (default: keyword,
 * Task 1's keyword-spotting state machine). See the `bonus` branch for the
 * Task 3 GitHub Models engine.
 *
 * Every engine exposes the same functions, so the rest of this file doesn't care
 * which one is active. Each connected user gets their own session object so the
 * bot remembers that user's conversation independently.
 */

// Map each mode to its engine module. Adding a new brain = one line here.
const engines = {
  keyword: './conversationEngine'
};

// Pick the engine once at startup based on configuration (default: keyword).
const mode = process.env.BOT_MODE || 'keyword';
const engine = require(engines[mode] || engines.keyword);

function registerSocketHandlers(io) {
  io.on('connection', (socket) => {
    console.log(`client connected: ${socket.id}`);

    // Create a fresh conversation session for this user.
    let session = engine.createSession();

    // Send the opening greeting right away.
    socket.emit('answer', engine.getGreeting());

    // Main chat event: a user question comes in, the bot answers.
    socket.on('question', async (text) => {
      try {
        // handleMessage may be sync (keyword) or async (github) - await covers both.
        const reply = await engine.handleMessage(session, text);
        socket.emit('answer', reply);
      } catch (err) {
        console.error('handleMessage error:', err.message);
        socket.emit('answer', "Something went wrong on my side - could you try again?");
      }
    });

    // Reset event: clear the conversation and start over with a fresh greeting.
    socket.on('reset', () => {
      session = engine.createSession();
      socket.emit('answer', engine.getGreeting());
    });

    socket.on('disconnect', (reason) => {
      console.log(`client disconnected: ${socket.id} (${reason})`);
    });
  });
}

module.exports = registerSocketHandlers;
