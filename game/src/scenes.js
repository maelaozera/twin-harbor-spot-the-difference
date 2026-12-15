// scenes.js - the three hunt scenes and every planted difference.
// Coordinates live in one panel's space: 596 wide, 520 tall.
// Each difference names the painted element that changes on the twin side,
// so draw.js can branch on the same id and the marker always lands true.

export const PANEL_W = 596;
export const PANEL_H = 520;

function diff(id, x, y, r, kind, label) {
  return { id, x, y, r, kind, label };
}

export const LEVELS = [
  {
    id: 'harbor',
    title: 'Twin Harbor at Dusk',
    subtitle: 'Scene 1 of 3 - the fishing harbor',
    seconds: 180,
    accent: '#ffb454',
    differences: [
      diff('sun', 462, 92, 40, 'color', 'the low sun turned rose'),
      diff('gull', 176, 74, 30, 'missing', 'a gull flew away'),
      diff('lamp', 526, 138, 34, 'missing', 'the lighthouse lamp went dark'),
      diff('sail', 292, 322, 44, 'color', 'the big sail changed color'),
      diff('flag', 398, 206, 30, 'turned', 'the harbor flag flipped'),
      diff('window', 96, 252, 30, 'missing', 'a lit window went dark'),
      diff('crate', 128, 438, 36, 'added', 'an extra crate appeared'),
      diff('fish', 216, 472, 34, 'missing', 'the leaping fish stayed under'),
    ],
  },
  {
    id: 'bakery',
    title: 'The Morning Bakery',
    subtitle: 'Scene 2 of 3 - bread, jam and a shop cat',
    seconds: 170,
    accent: '#ff8f6b',
    differences: [
      diff('clock', 498, 92, 36, 'turned', 'the wall clock shows another hour'),
      diff('pendant', 300, 66, 32, 'missing', 'a pendant lamp went out'),
      diff('sign', 104, 110, 40, 'color', 'the hanging sign changed its word'),
      diff('loaves', 196, 196, 38, 'missing', 'a loaf left the top shelf'),
      diff('jar', 428, 208, 30, 'color', 'a jam jar changed flavor'),
      diff('cherry', 318, 330, 30, 'missing', 'the cake lost its cherry'),
      diff('cup', 452, 386, 30, 'color', 'the striped cup lost a stripe'),
      diff('cat', 118, 452, 40, 'added', 'the cat gained a bow'),
      diff('flower', 536, 414, 32, 'color', 'the pot flower changed color'),
    ],
  },
  {
    id: 'garden',
    title: 'Lantern Garden',
    subtitle: 'Scene 3 of 3 - moonlight and paper lanterns',
    seconds: 160,
    accent: '#7fe3c3',
    differences: [
      diff('moon', 92, 78, 36, 'color', 'the moon turned amber'),
      diff('star', 330, 62, 26, 'missing', 'a bright star vanished'),
      diff('lantern', 452, 168, 30, 'missing', 'a paper lantern went dark'),
      diff('banner', 268, 150, 30, 'turned', 'the gate banner flipped'),
      diff('blossom', 140, 196, 34, 'color', 'a blossom cluster changed shade'),
      diff('koi', 356, 452, 34, 'color', 'a koi changed its spots'),
      diff('frog', 168, 470, 28, 'added', 'a frog hopped onto the stone'),
      diff('lily', 486, 478, 30, 'missing', 'a lily pad drifted away'),
      diff('firefly', 520, 300, 26, 'added', 'an extra firefly joined'),
      diff('shrine', 78, 356, 30, 'color', 'the stone shrine ribbon changed'),
    ],
  },
];

export function levelByIndex(index) {
  return LEVELS[Math.max(0, Math.min(LEVELS.length - 1, index))];
}

export function remainingCount(level, foundIds) {
  return level.differences.filter((d) => !foundIds.has(d.id)).length;
}
