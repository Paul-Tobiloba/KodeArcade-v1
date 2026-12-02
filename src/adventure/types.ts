// Adventure mode: shared types for levels, programs and run results.
// World units are "steps": the stage is 60 x 60 steps, y grows downward,
// heading is in degrees with 0 = right, 90 = down, -90 = up.

export type Point = { x: number; y: number };
export type Rect = { x: number; y: number; w: number; h: number };

export type ThingKind = 'bolt' | 'dock' | 'crate' | 'cone' | 'tree' | 'pond' | 'bridge';
export type Thing = { name: string; kind: ThingKind; x: number; y: number };

export type StopKind = 'level' | 'skill' | 'project';
export type Command = 'step' | 'turn' | 'turnTo' | 'distanceTo' | 'for';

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
