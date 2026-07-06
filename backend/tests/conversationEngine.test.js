/*
 * Unit tests for the conversation engine (the keyword state machine).
 * Run with:  node --test
 */
const { test } = require('node:test');
const assert = require('node:assert');
const { createSession, getGreeting, handleMessage } = require('../src/conversationEngine');

test('greeting is a non-empty string', () => {
  assert.ok(getGreeting().length > 0);
});

test('a full conversation builds a plan and reaches the walkthrough', () => {
  const s = createSession();
  handleMessage(s, 'build muscle');
  handleMessage(s, 'intermediate');
  handleMessage(s, 'full gym');
  const reply = handleMessage(s, '3 days');
  assert.match(reply, /weekly plan/i);
  assert.strictEqual(s.phase, 'walkthrough');
});

test('empty input is handled without advancing the conversation', () => {
  const s = createSession();
  const reply = handleMessage(s, '   ');
  assert.match(reply, /type a message/i);
  assert.strictEqual(s.stepIndex, 0);
});

test('the help command works at any time', () => {
  const s = createSession();
  assert.match(handleMessage(s, 'help'), /GymMate/);
});

test('"start over" resets the conversation', () => {
  const s = createSession();
  handleMessage(s, 'build muscle');   // advances to the next question
  handleMessage(s, 'start over');
  assert.strictEqual(s.stepIndex, 0);
});
