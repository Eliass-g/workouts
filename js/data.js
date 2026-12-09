// Built-in exercises, workout templates and the logs entered before the app existed.

const GROUPS = [
  { id: 'legs', name: 'Legs' },
  { id: 'chest', name: 'Chest' },
  { id: 'back', name: 'Back' },
  { id: 'arms', name: 'Arms & Shoulders' },
];

const BUILTIN_EXERCISES = [
  {
    id: 'chair-stand', name: 'Stand from chair', group: 'legs',
    muscles: 'Thighs, hips and bottom',
    tips: [
      'Sit near the front edge of a sturdy chair with your feet flat and hip-width apart.',
      'Lean forward slightly, then push through your heels to stand up tall.',
      'Sit back down slowly and with control. Try not to drop into the chair.',
      'If holding a weight, hug it close to your chest.',
    ],
  },
  {
    id: 'step-up', name: 'Step ups onto stair', group: 'legs',
    muscles: 'Thighs and bottom',
    tips: [
      'Stand facing the bottom stair. Hold the railing if you need to.',
      'Place your whole foot on the step and push through that heel to step up.',
      'Bring the other foot up, then step back down one foot at a time.',
      'Switch which foot leads halfway through, or every other set.',
    ],
  },
  {
    id: 'glute-bridge', name: 'Glute bridges', group: 'legs',
    muscles: 'Bottom, back of the thighs and lower back',
    tips: [
      'Lie on your back with knees bent and feet flat on the floor.',
      'Squeeze your bottom and lift your hips until your body is a straight line from knees to shoulders.',
      'Hold for a moment at the top, then lower slowly.',
      'If using a weight, rest it on your hips and hold it with both hands.',
    ],
  },
  {
    id: 'side-leg-lift', name: 'Side leg lifts', group: 'legs',
    muscles: 'Outer hips (good for balance)',
    tips: [
      'Stand tall and hold the back of a chair or counter for balance.',
      'Keep your toes pointing forward and lift one leg straight out to the side.',
      'Lift only as high as you can without leaning your body over.',
      'Lower slowly. Do all reps on one side, then switch.',
    ],
  },
  {
    id: 'hip-hinge', name: 'Hip hinges', group: 'legs',
    muscles: 'Back of the thighs, bottom and lower back',
    tips: [
      'Stand with feet hip-width apart and a soft bend in your knees.',
      'Push your hips backward as if closing a car door with your bottom.',
      'Keep your back flat and chest proud. Lower your upper body only as far as is comfortable.',
      'Squeeze your bottom to stand back up tall.',
    ],
  },
  {
    id: 'leg-extension', name: 'Leg extension', group: 'legs',
    muscles: 'Front of the thighs',
    tips: [
      'Sit with your back against the pad and the roller resting on the front of your ankles.',
      'Hold the side handles and straighten your legs to lift the weight.',
      'Pause at the top, then lower slowly.',
      'Don\'t lock your knees hard at the top.',
    ],
  },
  {
    id: 'chest-press', name: 'Chest press', group: 'chest',
    muscles: 'Chest, front of shoulders and back of arms',
    tips: [
      'Adjust the seat so the handles are level with the middle of your chest.',
      'Keep your back against the pad and push the handles straight forward.',
      'Breathe out as you push. Stop just before your elbows lock.',
      'Let the handles come back slowly.',
    ],
  },
  {
    id: 'chest-fly', name: 'Chest fly', group: 'chest',
    muscles: 'Chest and front of shoulders',
    tips: [
      'Sit tall with your back against the pad.',
      'With a slight bend in your elbows, bring the handles together in front of your chest.',
      'Squeeze your chest for a moment, then open your arms slowly.',
      'Only open as far as feels comfortable in your shoulders.',
    ],
  },
  {
    id: 'lat-pulldown', name: 'Lat pull down', group: 'back',
    muscles: 'Upper back and arms',
    tips: [
      'Sit with your thighs snug under the pad and hold the bar a little wider than your shoulders.',
      'Lean back very slightly and pull the bar down toward your upper chest.',
      'Think about pulling your elbows down toward your back pockets.',
      'Let the bar rise slowly until your arms are straight.',
    ],
  },
  {
    id: 'seated-row', name: 'Seated row', group: 'back',
    muscles: 'Middle back and arms',
    tips: [
      'Sit tall with your feet on the foot plate and a slight bend in your knees.',
      'Pull the handle toward your belly button, keeping your elbows close to your sides.',
      'Squeeze your shoulder blades together at the end.',
      'Straighten your arms slowly without rounding your back.',
    ],
  },
  {
    id: 'reverse-fly', name: 'Reverse fly', group: 'back',
    muscles: 'Upper back and back of the shoulders',
    tips: [
      'Hold light weights and lean forward from the hips with a flat back. You can also sit and lean forward.',
      'Let your arms hang down with a slight bend in your elbows.',
      'Raise your arms out to the sides until they are level with your shoulders.',
      'Squeeze your shoulder blades together, then lower slowly.',
    ],
  },
  {
    id: 'shoulder-press', name: 'Machine shoulder press', group: 'arms',
    muscles: 'Shoulders and back of the arms',
    tips: [
      'Adjust the seat so the handles start at about shoulder height.',
      'Keep your back against the pad and press the handles up overhead.',
      'Breathe out as you push. Don\'t lock your elbows at the top.',
      'Lower the handles slowly back to shoulder height.',
    ],
  },
  {
    id: 'lateral-raise', name: 'Lateral raise', group: 'arms',
    muscles: 'Sides of the shoulders',
    tips: [
      'Stand tall holding light weights at your sides, palms facing in.',
      'With a slight bend in your elbows, raise your arms out to the sides.',
      'Stop when your arms are level with your shoulders.',
      'Lower slowly. Don\'t swing or shrug your shoulders.',
    ],
  },
  {
    id: 'bicep-curl', name: 'Bicep curls', group: 'arms',
    muscles: 'Front of the upper arms',
    tips: [
      'Stand or sit tall holding weights at your sides, palms facing forward.',
      'Keep your elbows tucked in at your sides and curl the weights up toward your shoulders.',
      'Squeeze at the top, then lower slowly all the way down.',
      'Avoid swinging your body to lift the weight.',
    ],
  },
  {
    id: 'tricep-pulldown', name: 'Tricep pull down', group: 'arms',
    muscles: 'Back of the upper arms',
    tips: [
      'Stand facing the cable machine holding the bar or rope at chest height.',
      'Keep your elbows pinned to your sides and push the handle down until your arms are straight.',
      'Squeeze the back of your arms at the bottom.',
      'Let the handle rise slowly back to chest height. Only your forearms should move.',
    ],
  },
];

const DEFAULT_TEMPLATES = [
  { id: 'tpl-legs', name: 'Legs', exIds: ['chair-stand', 'step-up', 'glute-bridge', 'side-leg-lift', 'hip-hinge', 'leg-extension'] },
  { id: 'tpl-chest', name: 'Chest', exIds: ['chest-press', 'chest-fly'] },
  { id: 'tpl-back', name: 'Back', exIds: ['lat-pulldown', 'seated-row', 'reverse-fly'] },
  { id: 'tpl-arms', name: 'Arms & Shoulders', exIds: ['shoulder-press', 'lateral-raise', 'bicep-curl', 'tricep-pulldown'] },
];

// Logs from before the app. Day 6 was 8 December 2026; earlier days count back one per day.
// Each set is [weight in lbs, reps].
const SEED_LOGS = [
  { day: 3, name: 'Legs', tpl: 'tpl-legs', ex: {
    'chair-stand': [[0, 15], [10, 15]],
    'step-up': [[0, 15], [10, 15]],
    'glute-bridge': [[0, 15], [0, 15]],
    'side-leg-lift': [[0, 15], [0, 15]],
    'hip-hinge': [[0, 10], [0, 5]],
    'leg-extension': [[10, 15], [10, 15]],
  } },
  { day: 4, name: 'Chest', tpl: 'tpl-chest', ex: {
    'chest-press': [[10, 15], [15, 15]],
    'chest-fly': [[10, 15], [10, 15]],
  } },
  { day: 5, name: 'Back', tpl: 'tpl-back', ex: {
    'lat-pulldown': [[30, 15], [35, 15]],
    'seated-row': [[35, 15], [35, 15]],
    'reverse-fly': [[2.5, 11], [2.5, 15]],
  } },
  { day: 6, name: 'Arms & Shoulders', tpl: 'tpl-arms', ex: {
    'shoulder-press': [[10, 15], [15, 8]],
    'lateral-raise': [[2.5, 15], [5, 10]],
    'bicep-curl': [[10, 10], [5, 15]],
    'tricep-pulldown': [[15, 15], [20, 12]],
  } },
  { day: 7, name: 'Legs', tpl: 'tpl-legs', ex: {
    'chair-stand': [[15, 20], [15, 15]],
    'step-up': [[15, 10], [15, 10]],
    'glute-bridge': [[5, 15], [10, 15]],
    'side-leg-lift': [[5, 10], [2.5, 15]],
    'hip-hinge': [[0, 10], [0, 10]],
    'leg-extension': [[15, 10], [15, 10]],
  } },
  { day: 8, name: 'Chest', tpl: 'tpl-chest', ex: {
    'chest-press': [[15, 10], [15, 10]],
    'chest-fly': [[10, 15], [10, 15]],
  } },
];

function buildSeedWorkouts() {
  return SEED_LOGS.map((log, i) => {
    const start = new Date(2026, 11, log.day, 10, 0, 0).getTime();
    return {
      id: 'seed-' + (i + 1),
      name: log.name,
      templateId: log.tpl,
      start,
      end: start + 45 * 60 * 1000,
      exercises: Object.entries(log.ex).map(([exId, sets]) => ({
        exId,
        sets: sets.map(([w, r]) => ({ w, r })),
      })),
    };
  });
}
