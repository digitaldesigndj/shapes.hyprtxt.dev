export type ShapeId =
  | 'circle'
  | 'square'
  | 'triangle'
  | 'star'
  | 'heart'
  | 'diamond'
  | 'oval'
  | 'rectangle';

export type ColorId =
  | 'red'
  | 'blue'
  | 'yellow'
  | 'green'
  | 'orange'
  | 'purple'
  | 'pink';

export interface ShapeItem {
  id: ShapeId;
  name: string;
  fact: string;
  example: string;
  parentTip: string;
  starterPack: boolean;
}

export interface ColorItem {
  id: ColorId;
  name: string;
  fill: string;
  stroke: string;
  highlight: string;
  textOnFill: string;
  example: string;
  parentTip: string;
  starterPack: boolean;
}

export type QuizFocus = 'both' | 'color' | 'shape';
export type ChoiceCount = 2 | 3 | 4;
export type RoundLength = 5 | 8 | 'endless';

export interface QuizSettings {
  focus: QuizFocus;
  choiceCount: ChoiceCount;
  roundLength: RoundLength;
  includeAllShapes: boolean;
  friendlyFaces: boolean;
  voiceEnabled: boolean;
  soundEffectsEnabled: boolean;
  autoAdvance: boolean;
}

export interface ProgressStats {
  totalPlayed: number;
  firstTryWins: number;
  roundsCompleted: number;
  practicedShapes: Record<string, number>;
  practicedColors: Record<string, number>;
}

export const SHAPES: ShapeItem[] = [
  {
    id: 'circle',
    name: 'Circle',
    fact: 'Round and smooth with no corners at all.',
    example: 'Like a bouncy ball or a yummy pancake.',
    parentTip: 'Trace a big circle in the air together with your fingers.',
    starterPack: true,
  },
  {
    id: 'square',
    name: 'Square',
    fact: 'Four equal straight sides and four corners.',
    example: 'Like a cozy pillow or a wooden block.',
    parentTip: 'Count all four corners out loud: one, two, three, four!',
    starterPack: true,
  },
  {
    id: 'triangle',
    name: 'Triangle',
    fact: 'Three straight sides and three pointy corners.',
    example: 'Like a slice of pizza or a sailboat sail.',
    parentTip: 'Point to the three corners and make a triangle roof with your hands.',
    starterPack: true,
  },
  {
    id: 'star',
    name: 'Star',
    fact: 'Five bright points shining in the sky.',
    example: 'Like a twinkling star at bedtime.',
    parentTip: 'Wiggle your fingers like twinkling stars together!',
    starterPack: true,
  },
  {
    id: 'heart',
    name: 'Heart',
    fact: 'Two round curves meeting at a cozy point.',
    example: 'Like a big hug and love for each other.',
    parentTip: 'Try making a heart shape by touching your thumbs and fingertips together.',
    starterPack: true,
  },
  {
    id: 'diamond',
    name: 'Diamond',
    fact: 'Four tilted sides meeting at four sharp points.',
    example: 'Like a kite flying high in the breeze.',
    parentTip: 'Pretend to fly a diamond kite up high in the room.',
    starterPack: false,
  },
  {
    id: 'oval',
    name: 'Oval',
    fact: 'A stretched-out circle with smooth curved sides.',
    example: 'Like a speckled bird egg or a watermelon.',
    parentTip: 'Compare how an oval looks like a tall, stretched circle.',
    starterPack: false,
  },
  {
    id: 'rectangle',
    name: 'Rectangle',
    fact: 'Two long sides and two short sides.',
    example: 'Like a picture book or a bedroom door.',
    parentTip: 'Spot a door or book nearby — it is shaped like a rectangle!',
    starterPack: false,
  },
];

export const COLORS: ColorItem[] = [
  {
    id: 'red',
    name: 'Red',
    fill: '#EF4444',
    stroke: '#B91C1C',
    highlight: '#FCA5A5',
    textOnFill: '#FFFFFF',
    example: 'Like a sweet strawberry or a fire truck.',
    parentTip: 'Look around the room — can you point to something red?',
    starterPack: true,
  },
  {
    id: 'blue',
    name: 'Blue',
    fill: '#2563EB',
    stroke: '#1D4ED8',
    highlight: '#93C5FD',
    textOnFill: '#FFFFFF',
    example: 'Like the daytime sky or blueberries.',
    parentTip: 'Ask: what is your favorite blue thing to wear or play with?',
    starterPack: true,
  },
  {
    id: 'yellow',
    name: 'Yellow',
    fill: '#FACC15',
    stroke: '#CA8A04',
    highlight: '#FEF08A',
    textOnFill: '#1E293B',
    example: 'Like a bright sunshine or a ripe banana.',
    parentTip: 'Name a yummy yellow food you like to eat together.',
    starterPack: true,
  },
  {
    id: 'green',
    name: 'Green',
    fill: '#16A34A',
    stroke: '#15803D',
    highlight: '#86EFAC',
    textOnFill: '#FFFFFF',
    example: 'Like crunchy broccoli or leafy trees.',
    parentTip: 'Hop like a little green frog after finding this one!',
    starterPack: true,
  },
  {
    id: 'orange',
    name: 'Orange',
    fill: '#F97316',
    stroke: '#C2410C',
    highlight: '#FDBA74',
    textOnFill: '#FFFFFF',
    example: 'Like a big pumpkin or a juicy tangerine.',
    parentTip: 'Pretend to peel a juicy orange together.',
    starterPack: false,
  },
  {
    id: 'purple',
    name: 'Purple',
    fill: '#9333EA',
    stroke: '#7E22CE',
    highlight: '#D8B4FE',
    textOnFill: '#FFFFFF',
    example: 'Like plump grapes or an eggplant.',
    parentTip: 'Ask: did you know red and blue mix together to make purple?',
    starterPack: false,
  },
  {
    id: 'pink',
    name: 'Pink',
    fill: '#EC4899',
    stroke: '#BE185D',
    highlight: '#F9A8D4',
    textOnFill: '#FFFFFF',
    example: 'Like a flamingo feather or cotton candy.',
    parentTip: 'Stand on one foot like a pink flamingo for two seconds!',
    starterPack: false,
  },
];

export const DEFAULT_SETTINGS: QuizSettings = {
  focus: 'both',
  choiceCount: 3,
  roundLength: 5,
  includeAllShapes: true,
  friendlyFaces: true,
  voiceEnabled: true,
  soundEffectsEnabled: true,
  autoAdvance: false,
};

export const INITIAL_PROGRESS: ProgressStats = {
  totalPlayed: 0,
  firstTryWins: 0,
  roundsCompleted: 0,
  practicedShapes: {},
  practicedColors: {},
};

export function getShapeById(id: ShapeId): ShapeItem {
  return SHAPES.find((s) => s.id === id) ?? SHAPES[0];
}

export function getColorById(id: ColorId): ColorItem {
  return COLORS.find((c) => c.id === id) ?? COLORS[0];
}
