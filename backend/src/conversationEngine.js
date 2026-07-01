/*
 * Conversation engine (KEYWORD mode) - the bot's "brain" for Task 1.
 *
 * It is a small state machine that:
 *   1. walks through the questions defined in conversation.json (COLLECTING),
 *   2. builds a weekly plan once all answers are gathered (PLAN),
 *   3. walks the user through each exercise one by one (WALKTHROUGH).
 *
 * It keeps a per-user `session` object (created in socketHandler.js) so it can
 * remember the whole conversation history and the answers given so far.
 */

const conversation = require('./config/conversation.json');
const { spotIntent } = require('./keywordSpotter');
const { buildPlan, findAlternative, getRecoveryTips } = require('./workoutPlanner');

// The phases the conversation can be in.
const PHASE = { COLLECTING: 'collecting', WALKTHROUGH: 'walkthrough', DONE: 'done' };

/**
 * Create a fresh session. Called on connect and on reset.
 */
function createSession() {
  return {
    phase: PHASE.COLLECTING,
    stepIndex: 0,        // which question (in conversation.steps) we're on
    profile: {},         // collected answers: goal, experience, equipment, days
    plan: null,          // the built plan
    dayIndex: 0,         // walkthrough position: current day
    exIndex: 0,          // walkthrough position: current exercise
    retries: 0           // consecutive failures, for the hard fallback
  };
}

/**
 * The opening message shown when a user connects.
 */
function getGreeting() {
  return conversation.greeting;
}

/**
 * Pick a soft-fallback line (cycles through the list so the bot doesn't repeat).
 */
function softFallback(session) {
  const lines = conversation.fallbacks.soft;
  const line = lines[session.retries % lines.length];
  return line;
}

/**
 * Main entry point: given the user's text, mutate the session and return the
 * bot's reply string. socketHandler.js calls this for every user message.
 */
function handleMessage(session, text) {
  // Ignore empty or whitespace-only input: ask the user to type something,
  // without counting it as a failed attempt (so it won't trigger a fallback).
  if (!text || text.trim() === '') {
    return "I didn't catch anything - please type a message so I can help.";
  }

  // Let the user restart the whole conversation at any time by saying so.
  if (spotIntent(text, { restart: ['start over', 'start again', 'restart', 'reset', 'begin again'] })) {
    Object.assign(session, createSession());
    return "No problem - let's start fresh!\n\n" + conversation.greeting;
  }

  // Let the user ask for help at any time to learn what the bot can do.
  if (spotIntent(text, { help: ['help', 'what can you do', 'how does this work', 'commands'] })) {
    return "I'm GymMate - I build you a weekly workout plan. Just answer my questions " +
           "about your goal, experience, equipment, and training days. Anytime you can say " +
           "'start over' to restart, 'skip' to skip an exercise, or tell me if something hurts " +
           "and I'll swap it. Let's keep going!";
  }

  if (session.phase === PHASE.COLLECTING) return handleCollecting(session, text);
  if (session.phase === PHASE.WALKTHROUGH) return handleWalkthrough(session, text);
  return handleDone(session, text);
}

/* ---------- Phase 1: collecting answers to the questions ---------- */

/**
 * Handle a message while we are still collecting the user's answers
 * (goal, experience, equipment, days). Uses keyword spotting on the current
 * question and advances to the next one, or triggers a fallback.
 * @param {object} session the user's conversation state
 * @param {string} text the user's message
 * @returns {string} the bot's reply
 */
function handleCollecting(session, text) {
  const step = conversation.steps[session.stepIndex];
  const intent = spotIntent(text, step.intents);

  // No keyword matched -> soft fallback, or hard reset after too many tries.
  if (intent === null) {
    session.retries += 1;
    if (session.retries >= conversation.fallbacks.maxRetries) {
      Object.assign(session, createSession());           // hard fallback: start over
      return conversation.fallbacks.hard + '\n\n' + conversation.greeting;
    }
    return softFallback(session) + ' ' + step.question;  // re-ask the same question
  }

  // Good answer: store it, reset the retry counter, advance.
  session.retries = 0;
  session.profile[step.id] = intent;
  session.stepIndex += 1;

  // More questions left -> ask the next one.
  if (session.stepIndex < conversation.steps.length) {
    return conversation.steps[session.stepIndex].question;
  }

  // All questions answered -> recap, build the plan, and move into the walkthrough.
  session.plan = buildPlan(session.profile);
  session.phase = PHASE.WALKTHROUGH;
  session.dayIndex = 0;
  session.exIndex = 0;
  return recapProfile(session.profile) + '\n\n' +
         summarizePlan(session.plan) + '\n\n' + presentExercise(session);
}

/**
 * Recap the answers the user gave, so they can see what the plan is based on.
 * @param {object} profile the collected answers
 * @returns {string} a one-line summary of the profile
 */
function recapProfile(profile) {
  const goal = profile.goal.replace('_', ' ');
  return `Got it! Building a plan for - goal: ${goal}, experience: ${profile.experience}, ` +
         `equipment: ${profile.equipment}, days/week: ${profile.days}.`;
}

/* ---------- Phase 2: walking through the plan exercise by exercise ---------- */

/**
 * Handle a message while walking the user through their plan. Understands
 * pain (swap exercise), progress (give a tip), affirm (next), and deny (stop).
 * @param {object} session the user's conversation state
 * @param {string} text the user's message
 * @returns {string} the bot's reply
 */
function handleWalkthrough(session, text) {
  const followup = conversation.followup.intents;

  // If the user reports pain, swap the current exercise for an alternative.
  if (spotIntent(text, { pain: followup.pain })) {
    return swapCurrentExercise(session);
  }

  // If the user wants to progress, give a quick progression tip.
  if (spotIntent(text, { progress: followup.progress })) {
    return "Nice - to progress, add a little weight or 1-2 reps next time while keeping good form. Ready for the next exercise?";
  }

  // "skip" moves past the current exercise without ending the whole session.
  if (spotIntent(text, { skip: ['skip', 'pass', 'move on', 'next one'] })) {
    return "No problem, skipping that one. " + advanceExercise(session);
  }

  // "yes / next / done" advances to the next exercise.
  if (spotIntent(text, { affirm: followup.affirm })) {
    return advanceExercise(session);
  }

  // "no / stop" ends the walkthrough early.
  if (spotIntent(text, { deny: followup.deny })) {
    session.phase = PHASE.DONE;
    return "No problem - your plan is saved above. " + recoveryLine() + " Just ask if you want to go through it again!";
  }

  // Unrecognized -> soft fallback (re-show the current exercise).
  session.retries += 1;
  if (session.retries >= conversation.fallbacks.maxRetries) {
    session.retries = 0;
    return "Let's keep it simple - reply 'yes' when you're ready, or tell me if something hurts. " + presentExercise(session);
  }
  return softFallback(session) + ' ' + presentExercise(session);
}

/* ---------- Phase 3: plan finished ---------- */

/**
 * Handle a message after the plan is finished. Offers to run through the
 * plan again if the user agrees.
 * @param {object} session the user's conversation state
 * @param {string} text the user's message
 * @returns {string} the bot's reply
 */
function handleDone(session, text) {
  const followup = conversation.followup.intents;
  // Offer to restart the walkthrough if they say yes.
  if (spotIntent(text, { affirm: followup.affirm })) {
    session.phase = PHASE.WALKTHROUGH;
    session.dayIndex = 0;
    session.exIndex = 0;
    return "Great, let's run through it again!\n\n" + presentExercise(session);
  }
  return "Your plan is ready above. Want me to walk you through it again? (yes / no)";
}

/* ---------- Helpers ---------- */

// One-line overview of the whole week, with an estimated time per day.
function summarizePlan(plan) {
  const lines = plan.days.map((d, i) =>
    `Day ${i + 1} - ${d.name}: ${d.exercises.length} exercises (~${estimateDuration(d)} min)`);
  return "Here's your weekly plan:\n" + lines.join('\n');
}

/**
 * Roughly estimate how long a training day takes: about 6 minutes per exercise
 * (sets plus rest) plus a 5-minute warm-up.
 * @param {object} day a day from the plan
 * @returns {number} estimated minutes
 */
function estimateDuration(day) {
  return day.exercises.length * 6 + 5;
}

/**
 * Show the current exercise (name, sets, reps) and ask the user to continue.
 * @param {object} session the user's conversation state
 * @returns {string} the formatted exercise prompt
 */
function presentExercise(session) {
  const day = session.plan.days[session.dayIndex];
  const ex = day.exercises[session.exIndex];
  // At the start of each day, remind the user to warm up first.
  const warmup = session.exIndex === 0
    ? "Warm up first: 5 minutes of light cardio and some dynamic stretches, then:\n"
    : "";
  return warmup +
         `${day.name} - exercise ${session.exIndex + 1}/${day.exercises.length} ` +
         `(overall ${overallProgress(session)}): ` +
         `${ex.name}, ${ex.sets} sets x ${ex.reps} reps. ` +
         `Reply 'yes' when done, or tell me if something hurts.`;
}

/**
 * Overall progress across the whole week as a "done/total" string,
 * so the user can see how far through the plan they are.
 * @param {object} session the user's conversation state
 * @returns {string} e.g. "5/24"
 */
function overallProgress(session) {
  let total = 0;
  let done = 0;
  session.plan.days.forEach((day, di) => {
    day.exercises.forEach((ex, ei) => {
      total += 1;
      // Count exercises in earlier days, or earlier in the current day, as done.
      if (di < session.dayIndex || (di === session.dayIndex && ei < session.exIndex)) {
        done += 1;
      }
    });
  });
  return `${done}/${total}`;
}

/**
 * Move to the next exercise, the next day, or finish the whole plan.
 * @param {object} session the user's conversation state
 * @returns {string} the bot's reply for the new position
 */
function advanceExercise(session) {
  session.retries = 0;
  const day = session.plan.days[session.dayIndex];
  session.exIndex += 1;

  // Still more exercises in this day.
  if (session.exIndex < day.exercises.length) {
    return encouragement() + " " + presentExercise(session);
  }

  // Finished this day -> move to the next day.
  session.dayIndex += 1;
  session.exIndex = 0;
  if (session.dayIndex < session.plan.days.length) {
    return `That's ${day.name} done - great job! On to the next day. ` + presentExercise(session);
  }

  // Finished the whole plan.
  session.phase = PHASE.DONE;
  return "That's your whole week complete - awesome work! " + recoveryLine() +
         " Want to run through the plan again? (yes / no)";
}

// Replace the current exercise with an alternative for the same muscle group.
function swapCurrentExercise(session) {
  const day = session.plan.days[session.dayIndex];
  const ex = day.exercises[session.exIndex];

  // Remember every exercise shown for this slot so we never suggest it again.
  ex.tried = ex.tried || [ex.name];
  const alt = findAlternative(session.profile.equipment, ex.muscle, ex.tried);

  if (!alt) {
    return "We've been through the alternatives for that muscle - let's skip it to stay safe. " +
           advanceExercise(session);
  }

  // Swap in the alternative, record it, and re-present it.
  ex.tried.push(alt);
  ex.name = alt;
  return `Got it - let's swap that for ${alt}, which should be easier on you. ` +
         `${alt}, ${ex.sets} sets x ${ex.reps} reps. Reply 'yes' when done.`;
}

// Pick one recovery tip to share at the end.
function recoveryLine() {
  const tips = getRecoveryTips();
  return tips[Math.floor(Math.random() * tips.length)];
}

// A few encouragement lines so the bot varies its praise instead of repeating.
const ENCOURAGEMENTS = ['Good work!', 'Nice one!', 'Well done!', 'Keep it up!', 'Great effort!'];
function encouragement() {
  return ENCOURAGEMENTS[Math.floor(Math.random() * ENCOURAGEMENTS.length)];
}

module.exports = { createSession, getGreeting, handleMessage };
