# Backend tests

Unit tests for the conversation engine and workout planner, written with
Node's built-in test runner (no extra dependencies).

## Running the tests

From the `backend` folder:

```bash
node --test
```

## What is covered

| File | Covers |
|------|--------|
| `conversationEngine.test.js` | greeting, full Q&A flow, empty-input handling, help command, "start over" reset |
| `fallbacks.test.js` | soft fallback (rephrase) and hard fallback (reset after repeated failures) |
| `workoutPlanner.test.js` | plan day count, exercise fields, alternative-exercise selection, recovery tips |
