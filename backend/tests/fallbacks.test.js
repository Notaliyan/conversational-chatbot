/*
 * Unit tests for the soft and hard fallbacks.
 * Run with:  node --test
 */
const { test } = require('node:test');
const assert = require('node:assert');
const { createSession, handleMessage } = require('../src/conversationEngine');

test('an unrecognized answer triggers a soft fallback (asks to rephrase)', () => {
  const s = createSession();
  const reply = handleMessage(s, 'asdfghjkl');
  assert.strictEqual(s.retries, 1);      // counted as one failed attempt
  assert.strictEqual(s.stepIndex, 0);    // did not advance
  assert.ok(reply.length > 0);
});

test('repeated failures trigger the hard fallback and reset the chat', () => {
  const s = createSession();
  handleMessage(s, 'asdf');
  handleMessage(s, 'qwer');
  const reply = handleMessage(s, 'zxcv');   // 3rd failure -> hard reset
  assert.strictEqual(s.retries, 0);         // counter cleared by the reset
  assert.strictEqual(s.stepIndex, 0);       // back to the first question
  assert.match(reply, /start/i);            // "let's start fresh"
});
