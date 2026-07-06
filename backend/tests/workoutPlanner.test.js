/*
 * Unit tests for the workout plan builder.
 * Run with:  node --test
 */
const { test } = require('node:test');
const assert = require('node:assert');
const { buildPlan, findAlternative, getRecoveryTips } = require('../src/workoutPlanner');

test('buildPlan creates the requested number of training days', () => {
  const plan = buildPlan({ goal: 'muscle_gain', experience: 'intermediate', equipment: 'gym', days: '3' });
  assert.strictEqual(plan.days.length, 3);
});

test('every exercise has a name, sets, reps and muscle group', () => {
  const plan = buildPlan({ goal: 'stay_fit', experience: 'beginner', equipment: 'bodyweight', days: '2' });
  for (const day of plan.days) {
    for (const ex of day.exercises) {
      assert.ok(ex.name, 'exercise has a name');
      assert.ok(ex.sets > 0, 'exercise has sets');
      assert.ok(ex.reps, 'exercise has reps');
      assert.ok(ex.muscle, 'exercise records its muscle group');
    }
  }
});

test('findAlternative never returns an excluded exercise', () => {
  const plan = buildPlan({ goal: 'muscle_gain', experience: 'advanced', equipment: 'gym', days: '3' });
  const first = plan.days[0].exercises[0];
  const alt = findAlternative('gym', first.muscle, [first.name]);
  assert.notStrictEqual(alt, first.name);
});

test('getRecoveryTips returns a non-empty list', () => {
  assert.ok(getRecoveryTips().length > 0);
});
