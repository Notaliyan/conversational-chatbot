/*
 * Conversation engine (GITHUB MODELS mode) - the deployable "brain" for Task 3.
 *
 * It replaces keyword spotting with an LLM hosted on the GitHub Models API
 * (one of the engines explicitly allowed for Task 3). The API is OpenAI-
 * compatible, so we POST the chat history and read back the reply.
 *
 * It keeps the SAME interface as the other engines (createSession /
 * getGreeting / handleMessage) so socketHandler.js can swap it in by config.
 *
 * Config (via environment variables, never hard-coded):
 *   GITHUB_TOKEN        - a GitHub token with "models" access (set on Azure, not committed)
 *   GITHUB_MODELS_URL   - API base URL (default below)
 *   GITHUB_MODEL        - which model to use (default: gpt-4o-mini)
 */

const API_URL = process.env.GITHUB_MODELS_URL || 'https://models.inference.ai.azure.com';
const MODEL = process.env.GITHUB_MODEL || 'gpt-4o-mini';
const TOKEN = process.env.GITHUB_TOKEN;

// Same persona prompt as the local LLM, so behaviour is consistent across brains.
const SYSTEM_PROMPT = `You are GymMate, a friendly personal workout planner.
Your job is to build a personalized weekly workout plan through conversation.
Ask the user one short question at a time about: their goal (lose weight, build
muscle, or stay fit), experience level, available equipment, and how many days
per week they can train. Once you know enough, give a clear weekly plan with
exercises, sets, and reps. Keep replies short and always end with a question to
keep the conversation moving. If the user mentions pain, suggest a safer
alternative exercise. Stay strictly on the topic of fitness and workouts.`;

/**
 * Create a fresh session - just the running chat history.
 */
function createSession() {
  return {
    history: [{ role: 'system', content: SYSTEM_PROMPT }]
  };
}

/**
 * Opening greeting (kept identical to the other engines for a consistent UX).
 */
function getGreeting() {
  return "Hi! I'm GymMate, your personal workout planner. What's your main goal - lose weight, build muscle, or stay fit?";
}

/**
 * Send the user's message (with history) to GitHub Models and return the reply.
 */
async function handleMessage(session, text) {
  // Add the new user message to the history.
  session.history.push({ role: 'user', content: text });

  // Fail clearly if the token wasn't configured (e.g. forgot the Azure setting).
  if (!TOKEN) {
    return "My AI brain isn't configured yet (missing GITHUB_TOKEN). Please set it and try again.";
  }

  try {
    const response = await fetch(`${API_URL}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${TOKEN}`
      },
      body: JSON.stringify({
        model: MODEL,
        messages: session.history,
        temperature: 0.7
      })
    });

    if (!response.ok) {
      throw new Error(`GitHub Models request failed: ${response.status}`);
    }

    const data = await response.json();
    const reply = data.choices[0].message.content.trim();

    // Remember the reply so the next turn has full context.
    session.history.push({ role: 'assistant', content: reply });
    return reply;
  } catch (err) {
    // Don't crash the chat if the API is unreachable.
    console.error('GitHub Models error:', err.message);
    return "Sorry, my workout brain is unavailable right now. Please try again in a moment.";
  }
}

module.exports = { createSession, getGreeting, handleMessage };
