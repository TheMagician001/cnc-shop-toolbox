// Symptom to fix: the list behind fixes.html. Not linked from the app yet.
//
// To add a problem, copy everything from one { to its matching }, paste it below, and change the words between the quotes.
// Put the checks in the order you would do them on the floor. The first one is what you look at first.
// Delete the example once there is a real one.
//
//   problem  what you see on the part or hear at the machine
//   machine  'Mill', 'Lathe' or 'Any'
//   checks   look: what to check    why: how it causes the problem    fix: what to do about it
//   from     where this came from: your own experience, or the name of the book
const FIXES = [
  {
    problem: 'Example: what you see on the part',
    machine: 'Any',
    checks: [
      { look: 'The first thing you check', why: 'How it causes the problem', fix: 'What you do about it' },
      { look: 'The second thing you check', why: 'How it causes the problem', fix: 'What you do about it' }
    ],
    from: 'Placeholder. This is not real advice.'
  }
];
if (typeof module === 'object') module.exports = FIXES;
