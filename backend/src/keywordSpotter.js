/*
 * Keyword spotter.
 * Given the user's raw text and an "intents" object (intent -> list of keywords),
 * it returns the first intent whose keyword appears in the text, or null if none match.
 * This is the core of the required keyword-spotting approach for Task 1.
 */

/**
 * @param {string} text    the user's message
 * @param {object} intents { intentName: ["keyword1", "keyword2", ...], ... }
 * @returns {string|null}  the matched intent name, or null when nothing matches
 */
function spotIntent(text, intents) {
  // Normalize to lowercase so matching is case-insensitive.
  const lower = (text || '').toLowerCase();

  // Check each intent's keywords; return as soon as one is found in the text.
  for (const intent of Object.keys(intents)) {
    const keywords = intents[intent];
    for (const keyword of keywords) {
      if (lower.includes(keyword.toLowerCase())) {
        return intent;
      }
    }
  }

  // No keyword matched -> caller will trigger a soft fallback.
  return null;
}

module.exports = { spotIntent };
