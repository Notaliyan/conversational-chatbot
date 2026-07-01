/*
 * Workout planner.
 * Turns the collected user profile (goal, experience, equipment, days) into a
 * concrete weekly plan by reading the split, rep scheme, and exercise pools
 * from exercises.json. Pure data-in / data-out, so it is easy to test.
 */

const exerciseData = require('./config/exercises.json');

// How many exercises to pick per muscle group, based on experience level.
const EXERCISES_PER_FOCUS = {
  beginner: 2,
  intermediate: 3,
  advanced: 4
};

/**
 * Build a weekly plan from the user's profile.
 * @param {object} profile { goal, experience, equipment, days }
 * @returns {object} plan   { days: [ { name, exercises: [ { name, sets, reps } ] } ] }
 */
function buildPlan(profile) {
  const { goal, experience, equipment, days } = profile;

  // Look up the day split for the requested number of training days.
  const split = exerciseData.splits[days] || exerciseData.splits['3'];

  // Sets/reps come from the goal (e.g. muscle gain = heavier, fewer reps).
  const scheme = exerciseData.repScheme[goal] || exerciseData.repScheme['stay_fit'];

  // How many exercises per muscle group for this experience level.
  const perFocus = EXERCISES_PER_FOCUS[experience] || 2;

  // The pool of exercises available for the user's equipment.
  const pool = exerciseData.exercises[equipment] || exerciseData.exercises['bodyweight'];

  // Build each training day.
  const planDays = split.map((day) => {
    const exercises = [];

    // For each muscle group this day focuses on, take a few exercises.
    day.focus.forEach((muscle) => {
      const options = pool[muscle] || [];
      options.slice(0, perFocus).forEach((name) => {
        // Keep `muscle` so follow-up can swap to an alternative in the same group.
        exercises.push({ name, muscle, sets: scheme.sets, reps: scheme.reps });
      });
    });

    return { name: day.name, exercises };
  });

  return { days: planDays };
}

/**
 * Suggest an alternative exercise from the same muscle group (used when the
 * user reports pain). Skips any names already tried, so we never repeat one.
 * @param {string} equipment the user's equipment
 * @param {string} muscle the muscle group to pick from
 * @param {string[]} exclude names already shown/tried for this slot
 * @returns {string|null} a new exercise name, or null if none are left
 */
function findAlternative(equipment, muscle, exclude) {
  const pool = exerciseData.exercises[equipment] || exerciseData.exercises['bodyweight'];
  const options = pool[muscle] || [];
  return options.find((name) => !exclude.includes(name)) || null;
}

// Expose the recovery tips so the engine can suggest them at the end.
function getRecoveryTips() {
  return exerciseData.recovery;
}

module.exports = { buildPlan, findAlternative, getRecoveryTips };
