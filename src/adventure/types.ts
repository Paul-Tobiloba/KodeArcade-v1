// Adventure mode: shared types for levels, programs and run results.
// World units are "steps": the stage is 60 x 60 steps, y grows downward,
// heading is in degrees with 0 = right, 90 = down, -90 = up.

export type Point = { x: number; y: number };
export type Rect = { x: number; y: number; w: number; h: number };

export type ThingKind = 'bolt' | 'dock' | 'crate' | 'cone' | 'tree' | 'pond' | 'bridge';
export type Thing = { name: string; kind: ThingKind; x: number; y: number };

export type StopKind = 'level' | 'skill' | 'project';
export type Command = 'step' | 'turn' | 'turnTo' | 'distanceTo' | 'for' | JungleAction | 'if' | 'elif' | 'else' | 'add' | 'serve' | 'def' | 'return' | 'place' | 'paint' | 'pack' | 'dig' | 'say' | 'set' | 'append' | 'assert' | 'feed' | 'while' | 'lay' | 'carry';
/** Gigi's commands in the side-view Looping Jungle. `walk` takes a number; the rest take none. */
export type JungleAction = 'walk' | 'jump' | 'climb' | 'pick' | 'drop' | 'plank';

export type Level = {
  id: string;
  world: string;
  stop: number;
  kind: StopKind;
  title: string;
  goal: string;
  /** Short teaching note shown before the first run. */
  intro: string;
  /** Power-Up hint: a nudge, never the full answer. */
  hint: string;
  start: Point & { heading: number };
  things: Thing[];
  /** Canal or other water: blocked unless inside a bridge rectangle. */
  water: Rect[];
  bridges: Rect[];
  /** Statement count that earns 5 stars. */
  target: number;
  /** Projects only: how many bolts must be collected (default: all). */
  boltsNeeded?: number;
  commands: Command[];
  objectives: string[];
  starter: string;
  /** Reference solution, checked by tests; never shown to learners. */
  solution: string;
};

/* ---------- Side-view worlds (Looping Jungle) ----------
 * The scene is a row of columns seen from the front. Each column has a ground height
 * (0 = river, no ground), and may hold a log to jump over or a vine to climb.
 * Gigi always faces right; `walk -2` walks backwards. */
export type SideColumn = { h: number; log?: boolean; vine?: boolean };
export type SideLevel = Omit<Level, 'start' | 'things' | 'water' | 'bridges' | 'boltsNeeded'> & {
  view: 'side';
  cols: SideColumn[];
  start: number;
  /** Columns with a leaf floating above them: Gigi must collect every leaf. */
  leaves: number[];
  /** Column of the golden leaf: the finish. */
  finish: number;
  /** Workshop levels: a fruit tree and a basket that needs filling. */
  tree?: { x: number; fruit: number };
  basket?: { x: number; need: number };
  /** How many fruit Gigi's backpack holds (no limit when missing). */
  bag?: number;
};
export type SideSpot = { x: number; h: number };
export type SideEvent =
  | { type: 'walk' | 'jump' | 'climb'; line: number; from: SideSpot; to: SideSpot; leaves: number[]; end: 'ok' | 'bump' | 'fall' | 'edge' }
  | { type: 'pick' | 'drop' | 'plank'; line: number; at: number; count: number };
export type SideResult = Omit<RunResult, 'events'> & { events: SideEvent[] };

export type Collect = { name: string; at: number };
export type RunEvent =
  | { type: 'move'; line: number; from: Point; to: Point; collects: Collect[]; end: 'ok' | 'bump' | 'splash' | 'edge'; hit?: string }
  | { type: 'turn'; line: number; from: number; to: number };

export type RunResult = {
  events: RunEvent[];
  status: 'win' | 'fail' | 'error';
  message: string;
  /** 1-based line the message refers to, when there is one. */
  line?: number;
  collected: string[];
  statements: number;
  stars: number;
};

/* ---------- Front-view stand worlds (Decision Jungle) ----------
 * Milo runs a smoothie stand. Customers come one at a time; the learner's code runs once
 * for each customer, can check facts like `customer` and `size`, and must `serve` once. */
export type Fruit = 'banana' | 'carrot' | 'mango' | 'berry' | 'coconut';
/** A smoothie customer: one of the colour mascots, and how hungry it is (1 to 3). */
export type Customer = { color: MascotColor; size: number };
export type StandLevel = Omit<Level, 'start' | 'things' | 'water' | 'bridges' | 'boltsNeeded'> & {
  view: 'stand';
  customers: Customer[];
  /** What each customer should get, in any order. */
  order: (c: Customer) => Fruit[];
  /** The chalkboard: who, and what they get. */
  menu: { who: string; color?: MascotColor; gets: Fruit[]; note?: string }[];
  /** Facts the code can check. `size` appears once sizes matter. */
  facts: ('customer' | 'size')[];
};
export type StandEvent<I extends string = Fruit> =
  | { type: 'arrive'; i: number }
  | { type: 'check'; line: number; i: number; result: boolean }
  | { type: 'add'; line: number; i: number; item: I }
  | { type: 'serve'; line: number; i: number; ok: boolean; got: I[] };
export type StandResult<I extends string = Fruit> = Omit<RunResult, 'events'> & { events: StandEvent<I>[] };

/* ---------- Byte's Fix-it Shop (Code Explorers) ----------
 * Robots line up at Byte's workbench. The code runs once for each robot, with `robot` (its
 * colour) to check: add the parts the repair list says, then `serve` (the "fix it!" block). */
export type RobotColor = 'red' | 'blue' | 'green' | 'yellow';
export type Tool = 'oil' | 'bolt' | 'gear' | 'battery' | 'spring';
export type ShopLevel = Omit<Level, 'start' | 'things' | 'water' | 'bridges' | 'boltsNeeded'> & {
  view: 'shop';
  robots: RobotColor[];
  /** What each robot needs, in any order. */
  order: (r: RobotColor) => Tool[];
  /** The repair list: which robots, and what they get. `note` like '× 3'. */
  menu: { who: RobotColor | 'others'; gets: Tool[]; note?: string }[];
};

/* ---------- Workshop worlds (Function Factory) ----------
 * Fix the Fox builds toys on a conveyor belt. Each `pack` sends the toy on the bench to the
 * next order on the board; it must have exactly the right parts and colour. */
export type Part = 'body' | 'wheel' | 'wing' | 'gear' | 'light';
export type Paint = 'red' | 'blue' | 'yellow' | 'green';
export type ToyOrder = { name: string; parts: Part[]; color: Paint };
export type FactoryLevel = Omit<Level, 'start' | 'things' | 'water' | 'bridges' | 'boltsNeeded'> & {
  view: 'factory';
  orders: ToyOrder[];
  /** Commands the solution must use, e.g. a level about return needs a return. */
  requires?: Command[];
  /** Extra words that stand for themselves in code, like big and small. */
  words?: string[];
  /** Code Explorers: the names of the blocks learners make, picked from a menu instead of typed. */
  machines?: string[];
};
export type Toy = { parts: Part[]; color: Paint | null };
export type FactoryEvent =
  | { type: 'call'; line: number; name: string }
  | { type: 'place'; line: number; part: Part }
  | { type: 'paint'; line: number; color: Paint }
  | { type: 'pack'; line: number; i: number; ok: boolean; toy: Toy };
export type FactoryResult = Omit<RunResult, 'events'> & { events: FactoryEvent[] };

/* ---------- Grove worlds (Treasure Grove) ----------
 * Nova the Squirrel digs in a row of tree hollows numbered from 0: the list `holes`. The code
 * runs once for each grove in `rounds`, so it has to work for any grove, not just the first. */
export type GroveValue = number | string | boolean | GroveValue[];
export type GroveGoal = { basket?: string[]; ordered?: boolean; say?: GroveValue };
export type GroveLevel = Omit<Level, 'start' | 'things' | 'water' | 'bridges' | 'boltsNeeded'> & {
  view: 'grove';
  /** Each round is one grove: what is in each hole, plus any extra lists the code can read. */
  rounds: { holes: string[]; wanted?: string[] }[];
  goal_: (round: { holes: string[]; wanted?: string[] }) => GroveGoal;
  /** What the owl asks, for levels where Nova must say an answer. */
  question?: string;
  requires?: Command[];
};
export type GroveEvent =
  | { type: 'round'; r: number }
  | { type: 'dig'; line: number; at: number; item: string }
  | { type: 'say'; line: number; value: GroveValue; ok: boolean };
export type GroveResult = Omit<RunResult, 'events'> & { events: GroveEvent[] };

/* ---------- Coral Reef (Code Explorers, variables) ----------
 * Hungry fish line up at the feeding spot. `feed pellets` gives the fish at the front as many
 * pellets as the variable holds; it must be exactly what that fish wants. Then the next one
 * swims up. The variable carries over from fish to fish. */
export type ReefLevel = Omit<Level, 'start' | 'things' | 'water' | 'bridges' | 'boltsNeeded'> & {
  view: 'reef';
  /** How many pellets each fish in the line wants, front of the line first. */
  fish: number[];
  /** Variable names the blocks offer in their menus, like ['pellets']. */
  variables: string[];
  requires?: Command[];
};
export type ReefEvent =
  | { type: 'set'; line: number; name: string; value: number }
  | { type: 'feed'; line: number; i: number; amount: number; ok: boolean };
export type ReefResult = Omit<RunResult, 'events'> & { events: ReefEvent[] };

/* ---------- Luna's Potion Tower (Code Explorers, comparing numbers) ----------
 * Visitors queue at Luna the Cat's tower, each holding a card with a number of stars. The code
 * runs once per visitor, with `stars` to check; it must `add` (give) exactly one potion, and
 * it must be the one the rules on the spell board say. */
export type Potion = 'gold' | 'silver' | 'ruby';
/** The customer mascots' colours (see Mascot.tsx). */
export type MascotColor = 'violet' | 'teal' | 'coral' | 'gold' | 'blue';
export type Visitor = MascotColor;
export type TowerLevel = Omit<Level, 'start' | 'things' | 'water' | 'bridges' | 'boltsNeeded'> & {
  view: 'tower';
  visitors: { color: Visitor; stars: number }[];
  /** Which potion a visitor with this many stars needs. */
  rule: (stars: number) => Potion;
  /** The spell board, in words: like [['more than 5', 'gold'], ['otherwise', 'silver']]. */
  board: [string, Potion][];
  requires?: Command[];
};
export type TowerEvent =
  | { type: 'arrive'; i: number }
  | { type: 'check'; line: number; i: number; result: boolean }
  | { type: 'give'; line: number; i: number; potion: Potion; ok: boolean };
export type TowerResult = Omit<RunResult, 'events'> & { events: TowerEvent[] };

/* ---------- Lucky Coop (Code Explorers, repeat until) ----------
 * Lucky the Hen lays 1, 2 or 3 eggs each time: nobody knows how many. The code runs once per
 * day, and every day has different luck, so only a loop that checks `eggs` works every day.
 * Laying into a basket that already has enough is a mistake; so is carrying one that doesn't. */
export type CoopLevel = Omit<Level, 'start' | 'things' | 'water' | 'bridges' | 'boltsNeeded'> & {
  view: 'coop';
  /** Each day: eggs already in the basket, and how many eggs each lay brings, in order. */
  days: { start?: number; lays: number[] }[];
  /** A basket is full once it has at least this many eggs. */
  need: number;
  /** Baskets to carry to the cart each day; 0 means just fill the basket. */
  baskets: number;
  requires?: Command[];
};
export type CoopEvent =
  | { type: 'day'; d: number; eggs: number }
  | { type: 'check'; line: number; eggs: number; done: boolean }
  | { type: 'lay'; line: number; n: number; eggs: number; ok: boolean }
  | { type: 'carry'; line: number; eggs: number; ok: boolean };
export type CoopResult = Omit<RunResult, 'events'> & { events: CoopEvent[] };

/* ---------- Sobo's Meadow (Code Creators, maths operators) ----------
 * The farmer asks a question about the meadow; SOBO answers with `say`. Each round has new
 * numbers for the same names, so the answer must be worked out from the names. */
export type MeadowLevel = Omit<Level, 'start' | 'things' | 'water' | 'bridges' | 'boltsNeeded'> & {
  view: 'meadow';
  /** The farmer's numbers the code can read, like ['white', 'black']. */
  facts: string[];
  /** Each round: a value for every fact. */
  rounds: Record<string, number>[];
  /** The right answer for a round. */
  answer: (round: Record<string, number>) => number | string;
  /** The farmer's question, shown on the sign. */
  question: string;
  requires?: Command[];
};
export type MeadowEvent =
  | { type: 'round'; r: number }
  | { type: 'say'; line: number; value: string; ok: boolean };
export type MeadowResult = Omit<RunResult, 'events'> & { events: MeadowEvent[] };

/* ---------- Arcade worlds (Game Lab) ----------
 * Pip the Parrot's arcade. In game levels the learner writes on_key(key) and on_tick();
 * the arcade plays fixed key presses and compares every frame with the reference game.
 * In test levels the learner writes assert lines that must pass on Pip's real function
 * and catch each buggy version. */
export type GameObj = Record<string, number | string | boolean>;
export type ArcadeObjects = Record<string, GameObj | GameObj[]>;
export type ArcadeLevel = Omit<Level, 'start' | 'things' | 'water' | 'bridges' | 'boltsNeeded'> & {
  view: 'arcade';
  mode: 'game' | 'tests';
  objects: ArcadeObjects;
  /** Game levels: one or more key scripts; each entry is the key pressed on that tick, or null. */
  scripts?: (string | null)[][];
  /** Game levels: the values compared with the reference game on every frame, like "player.x". */
  watch?: string[];
  handlers?: ('on_key' | 'on_tick')[];
  /** Test levels: Pip's real function, and buggy versions the tests must catch. */
  prelude?: string;
  mutants?: { name: string; code: string }[];
  requires?: Command[];
};
export type ArcadeEvent =
  | { type: 'frame'; script: number; tick: number; key: string | null; objects: ArcadeObjects; line?: number }
  | { type: 'variant'; name: string; real: boolean; passed: number; failed: number[]; ok: boolean };
export type ArcadeResult = Omit<RunResult, 'events'> & { events: ArcadeEvent[] };

/* ---------- Tile worlds (Little Coders, Grades 1–2) ----------
 * A row of tiles seen from the side; each tile has a height. The child builds a program from
 * arrow tiles: step right or left (down any height, never up), or jump up-right / up-left
 * (one level up, or along, or down). Collect every bolt and finish on the charger. */
/** Arrows move the hero. In Banana Grove, G grabs a banana and Y is the choice tile: grab it only if it is yellow. */
export type Arrow = 'R' | 'L' | 'UR' | 'UL' | 'U' | 'D' | 'G' | 'Y';
/** A Little Coders plan tile: an arrow, or a Repeat box holding up to 4 arrows. */
export type Step = Arrow | { loop: number; body: Arrow[] };
export type TileLevel = Omit<Level, 'start' | 'things' | 'water' | 'bridges' | 'boltsNeeded' | 'solution' | 'starter'> & {
  view: 'tiles';
  heights: number[];
  start: number;
  bolts: number[];
  dock: number;
  arrows: Arrow[];
  solution: Step[];
  /** Offer the Repeat box. */
  loops?: boolean;
  /** city: Byte and bolts. jungle: Gigi and leaves. garden: Bunny on numbered stones, carrots, the burrow. */
  theme?: 'city' | 'jungle' | 'garden';
  /** Debugging levels: the plan starts filled in with a mistake; tap a tile, then an arrow, to swap it. */
  fix?: boolean;
  /** A plan to start from, saved as text like "R U R" (empty for most levels; buggy in Bug Workshop). */
  starter: string;
};
export type TileEvent = { i: number; arrow: Arrow; from: number; to: number; ok: boolean; got: number[]; why?: 'high' | 'edge' | 'rock' | 'green' | 'empty'; board?: number };
/** Little Coders grid worlds (Compass Canyon): move one square up, down, left or right. */
export type GridLevel = Omit<TileLevel, 'view' | 'heights' | 'start' | 'bolts' | 'dock'> & {
  view: 'grid';
  /** canyon: Dash, carrots, rocks, basket. workshop: Fix, gears, crates, toolbox. grove: Milo, bananas, rocks, basket. */
  look?: 'canyon' | 'workshop' | 'grove';
  /** Banana Grove: the plan is tried on each board in turn; each lists which bananas are yellow (the rest are green). */
  ripe?: number[][];
  w: number; h: number;
  /** Cells are numbered y * w + x, from the top-left. */
  start: number; rocks: number[]; carrots: number[]; basket: number;
};
/** Everything a Little Coders arrow screen needs from a level, whatever its board. */
export type KidLevel = TileLevel | GridLevel;
export type TileResult = Omit<RunResult, 'events'> & { events: TileEvent[] };
