// GRANDMA SARI'S PANTRY — the recipe book, the kitchen drawer, the clue
// chain and the three breakfast endings. One sunlit pantry, three locks,
// four courses: you are locked in before dawn supper, and Grandma's rules
// are written on every jar. Every code is deduced, never brute-forced:
// jam cupboard 314 (her recipe card: 3 eggs, 1 lemon, 4 spoons), recipe
// tin dial 620 (EST. 1962, then the empty shelf), back-door keypad 3140
// (the house number she cooks for, then the empty shelf).

export const GUESTS = [
  { loop: 1, name: 'Bima',   room: '314', note: 'eats the jam first' },
  { loop: 2, name: 'Rara',   room: '314', note: 'counts the jars' },
  { loop: 3, name: 'Dimas',  room: '314', note: 'asks for shelf 0' },
  { loop: 4, name: '———',    room: '314', note: 'never misses supper' },
  { loop: 0, name: 'You',    room: '0',   note: 'locked in the pantry' },
  { loop: 0, name: 'Grandma Sari', room: '—', note: 'EST. 1962, 13 jars, 12 shelves' },
];

export const TOOLS = [
  { id: 'screwdriver', name: 'Screwdriver', use: 'Opens the fuse box cleanly, no sparks.' },
  { id: 'coin',        name: 'Old coin',    use: 'Grandma\'s coin. Turns screws, buys luck.' },
  { id: 'matches',     name: 'Matches',     use: 'Light the stove, read in the dark corner.' },
  { id: 'spare-fuse',  name: 'Spare fuse',  use: 'Skip hunting for power. If it fits.' },
  { id: 'stethoscope', name: 'Stethoscope', use: 'Hear a dial tumbler click home.' },
  { id: 'ribbon',      name: 'Red ribbon',  use: 'Mark what changed between courses.' },
];

export const FOUND = {
  polaroid:  { name: 'Recipe card',  use: '"3 eggs, 1 lemon, 4 spoons of sugar."' },
  'uv-torch':{ name: 'Flour torch',  use: 'Dusts writing the eye cannot see.' },
  'torn-page':{ name: 'Torn recipe',  use: '"the year, then the empty shelf."' },
  'brass-key':{ name: 'Brass key 0',  use: 'Cut for the back door, shelf 0.' },
  fuse:      { name: 'Fuse',         use: 'Powers the back-door keypad.' },
};

export const CLUES = [
  'The pantry door locks from outside. Grandma calls it "thinking time".',
  'Thirteen jars, twelve shelves. One jar has nowhere to sit.',
  'Three kitchen clocks, three suppers — all stopped at serving time.',
  'Her recipe card: 3 eggs, 1 lemon, 4 spoons of sugar.',
  'Jam cupboard padlock: the recipe itself — 314.',
  'Flour dust on the recipe book: "the year, then the empty shelf."',
  'Painted sign: SARI\'S PANTRY, EST. 1962.',
  'Recipe tin dial: 62, then shelf 0 — 620.',
  'The tin held the brass back-door key, and a fuse.',
  'A dead keypad is just a door. Feed it the fuse.',
  'Final code: the house she cooks for, then the empty shelf — 3140.',
  'Breakfast is ready. Someone must sign the recipe book.',
];

export const OBJECTIVES = [
  'Search the pantry. The jam cupboard padlock is Lock 1 — its code is written in plain sight.',
  'Lock 2 is the recipe tin dial. Something in the cupboard dusts writing eyes cannot see.',
  'Lock 3 is the back-door keypad — dead until the fuse box beside it has power.',
  'Breakfast. Key in the door, code in the keypad: her house, then the empty shelf.',
];

export const HINTS = [
  'Take the recipe card from the table. Grandma measures everything, including locks.',
  'Dust the recipe book with the flour torch, then read the painted sign over the door.',
  'The fuse box is right of the back door. A screwdriver or an old coin turns its screws.',
  '314 is the house she cooks for. Shelf 0 is yours. Put them together: 3140.',
];

export const ENDINGS = [
  { id: 'sign',  name: 'Sign your name',     text: 'You sign the recipe book and step into morning. Behind you, a thirteenth shelf appears. Grandma nods, as if it was always there.' },
  { id: 'room0', name: 'Sign "Shelf 0"',     text: 'You sign for the empty shelf. The pantry exhales flour and cinnamon. Tomorrow, a new grandchild will find your name in the book.' },
  { id: 'blank', name: 'Leave it blank',     text: 'You leave the page unsigned and take the brass key — and one jar of jam. From the street, one pantry window glows that should not exist.' },
];

export const CODES = { suitcase: '314', safe: '620', door: '3140' };
