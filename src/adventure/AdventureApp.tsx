import { useEffect, useRef, useState, type ReactNode } from 'react';
import LevelScreen from './LevelScreen';
import JungleLevelScreen from './JungleLevelScreen';
import StandLevelScreen, { MiloFace } from './StandLevelScreen';
import FactoryLevelScreen, { FixFace } from './FactoryLevelScreen';
import GroveLevelScreen, { NovaFace } from './GroveLevelScreen';
import ArcadeLevelScreen, { PipFace } from './ArcadeLevelScreen';
import { gameLab } from './levels/gameLab';
import KidLevelScreen from './KidLevelScreen';
import { gridEngine, groveEngine, gardenTileEngine, jungleTileEngine, tileEngine, workshopEngine } from './kidEngines';
import { compassCanyon } from './levels/compassCanyon';
import { loopingJungleJr } from './levels/loopingJungleJr';
import { bugWorkshop } from './levels/bugWorkshop';
import { bananaGrove } from './levels/bananaGrove';
import { robotCityBlocks } from './levels/robotCityBlocks';
import { loopingJungleBlocks } from './levels/loopingJungleBlocks';
import { fixitShop } from './levels/fixitShop';
import { functionFactoryBlocks } from './levels/functionFactoryBlocks';
import { coralReef } from './levels/coralReef';
import { potionTower } from './levels/potionTower';
import { luckyCoop } from './levels/luckyCoop';
import { numberGarden } from './levels/numberGarden';
import { sobosMeadow } from './levels/sobosMeadow';
import MeadowLevelScreen from './MeadowLevelScreen';
import CoopLevelScreen from './CoopLevelScreen';
import TowerLevelScreen from './TowerLevelScreen';
import ReefLevelScreen from './ReefLevelScreen';
import { littleRobotCity } from './levels/littleRobotCity';
import { treasureGrove } from './levels/treasureGrove';
import { functionFactory } from './levels/functionFactory';
import { decisionJungle } from './levels/decisionJungle';
import { GigiFace, TRAY } from './CodePanel';
import RiveHero from './RiveHero';
import LoadingScreen from '../LoadingScreen';
import { useAdventureSave, type SaveStatus } from './useAdventureSave';
import { ByteFace } from './ByteArt';
import { Sprite } from './Stage';
import { robotCity } from './levels/robotCity';
import { loopingJungle } from './levels/loopingJungle';
import { JungleMapArt } from './JungleArt';
import TrackPicker, { TRACKS, type TrackId } from './TrackPicker';
import { levelRecord, nextStop, noteHint, recordRun, saveDraft, unlocked, worldStars, type AdventureSave } from './save';
import type { ArcadeLevel, FactoryLevel, GridLevel, CoopLevel, GroveLevel, Level, MeadowLevel, ReefLevel, ShopLevel, TowerLevel, SideLevel, StandLevel, TileLevel } from './types';
type AnyLevel = Level | SideLevel | StandLevel | ShopLevel | FactoryLevel | GroveLevel | ArcadeLevel | TileLevel | GridLevel | ReefLevel | TowerLevel | CoopLevel | MeadowLevel;
import './adventure.css';

// Stop positions in the 1440 x 780 island drawing, start bottom-left to the charging tower top-right.
const P: [number, number][] = [[150, 660], [320, 640], [470, 580], [430, 465], [570, 395], [760, 430], [900, 520], [1060, 500], [1130, 380], [990, 290], [1050, 190], [1230, 150]];
const at = ([x, y]: [number, number]) => ({ left: `${x / 14.4}%`, top: `${y / 7.8}%` });
/** A smooth road through the points (Catmull-Rom as cubic Béziers). */
const road = (pts: [number, number][]) => pts.length < 2 ? '' : pts.slice(0, -1).reduce((d, p1, i) => {
  const p0 = pts[i - 1] ?? p1, p2 = pts[i + 1], p3 = pts[i + 2] ?? p2;
  return `${d} C${p1[0] + (p2[0] - p0[0]) / 6} ${p1[1] + (p2[1] - p0[1]) / 6} ${p2[0] - (p3[0] - p1[0]) / 6} ${p2[1] - (p3[1] - p1[1]) / 6} ${p2[0]} ${p2[1]}`;
}, `M${pts[0][0]} ${pts[0][1]}`);
const SIGNS: [string, [number, number]][] = [['Neon Downtown', [235, 402]], ['Bolt Pond', [228, 598]], ['Circuit Park', [760, 735]], ['Charging Hill', [1345, 232]]];
const PJ: [number, number][] = [[140, 640], [300, 690], [470, 650], [560, 540], [420, 450], [300, 360], [420, 260], [600, 250], [780, 320], [900, 430], [1080, 380], [1230, 180]];
const PD: [number, number][] = [[150, 650], [330, 700], [520, 660], [640, 560], [520, 470], [360, 420], [260, 300], [420, 200], [620, 230], [800, 330], [980, 300], [1230, 180]];
const PF: [number, number][] = [[140, 600], [300, 680], [480, 690], [620, 600], [560, 470], [400, 420], [300, 300], [440, 190], [640, 180], [800, 280], [1000, 330], [1230, 180]];
const PT: [number, number][] = [[150, 640], [320, 700], [500, 650], [600, 540], [480, 440], [320, 400], [250, 290], [380, 190], [580, 210], [760, 300], [960, 360], [1230, 180]];
const PG: [number, number][] = [[140, 620], [300, 690], [470, 660], [600, 570], [500, 460], [330, 420], [240, 300], [400, 200], [600, 200], [780, 290], [980, 340], [1230, 180]];
/** Little Coders' Robot City Hops: 8 stops along the same island road. */
const PL: [number, number][] = [[150, 660], [380, 630], [470, 500], [600, 395], [800, 450], [980, 510], [1110, 380], [1230, 150]];
const PC: [number, number][] = [[150, 650], [380, 690], [600, 620], [540, 470], [360, 380], [460, 230], [820, 260], [1230, 180]];
const PJJ: [number, number][] = [[150, 650], [380, 690], [600, 620], [540, 470], [360, 380], [460, 230], [820, 260], [1230, 180]];
const PBW: [number, number][] = [[140, 620], [360, 690], [580, 640], [560, 500], [380, 410], [420, 240], [780, 250], [1230, 180]];
const PBG: [number, number][] = [[150, 640], [360, 700], [570, 650], [620, 520], [430, 430], [330, 290], [560, 210], [1230, 180]];
const BSIGNS: [string, [number, number]][] = [['Banana Gate', [300, 580]], ['Monkey Falls', [232, 262]], ['Lily Lagoon', [800, 722]], ['Banana Hut', [1345, 272]]];
const CSIGNS: [string, [number, number]][] = [['Dusty Trail', [300, 590]], ['Echo Rocks', [232, 262]], ['Cactus Pool', [800, 722]], ['Carrot Ranch', [1345, 272]]];
const GSIGNS: [string, [number, number]][] = [['Pixel Park', [300, 590]], ['Bug Bay', [232, 262]], ['Neon Pool', [800, 722]], ['Pip\'s Arcade', [1345, 272]]];
const TSIGNS: [string, [number, number]][] = [['Acorn Hollow', [300, 580]], ['Owl Rock', [232, 262]], ['Leaf Pond', [800, 722]], ['Great Oak', [1345, 272]]];
const FSIGNS: [string, [number, number]][] = [['Parts Yard', [230, 540]], ['Gear Gardens', [232, 262]], ['Paint Pond', [800, 722]], ['Toy Factory', [1345, 272]]];
const DSIGNS: [string, [number, number]][] = [['Fork Road', [300, 590]], ['Choice Falls', [232, 262]], ['Lily Lagoon', [800, 722]], ['Smoothie Hut', [1345, 272]]];
/** Code Explorers' Fix-it Shop: 8 stops across the island to the shop by the charging tower. */
const PCR: [number, number][] = [[140, 640], [380, 700], [600, 630], [520, 490], [330, 400], [440, 240], [800, 270], [1230, 170]];
const RSIGNS: [string, [number, number]][] = [['Pellet Point', [235, 560]], ['Kelp Corner', [228, 300]], ['Bubble Bay', [800, 722]], ['Coral Arch', [1345, 262]]];
const PPT: [number, number][] = [[150, 650], [400, 700], [610, 640], [540, 500], [350, 410], [450, 250], [810, 270], [1230, 180]];
const TWSIGNS: [string, [number, number]][] = [['Star Gate', [240, 570]], ['Owl Hill', [236, 300]], ['Moon Pond', [800, 722]], ['Potion Tower', [1345, 272]]];
const PLC: [number, number][] = [[140, 650], [390, 700], [600, 640], [530, 500], [340, 410], [440, 250], [800, 270], [1230, 180]];
const LSIGNS: [string, [number, number]][] = [['Nest Lane', [235, 570]], ['Haystack Hill', [236, 300]], ['Duck Pond', [800, 722]], ['Lucky Coop', [1345, 272]]];
const PNG: [number, number][] = [[150, 650], [380, 700], [600, 640], [540, 500], [340, 420], [440, 250], [800, 270], [1230, 180]];
const NSIGNS: [string, [number, number]][] = [['Stone Steps', [245, 570]], ['Clover Patch', [236, 300]], ['Frog Pond', [800, 722]], ['Bunny Burrow', [1345, 272]]];
const PSM: [number, number][] = [[150, 640], [390, 700], [610, 640], [530, 500], [340, 410], [450, 250], [810, 270], [1230, 180]];
const MSIGNS: [string, [number, number]][] = [['Clover Field', [245, 560]], ['Hay Hill', [230, 300]], ['Sheep Dip', [800, 722]], ['Big Barn', [1345, 272]]];
const PFS: [number, number][] = [[150, 660], [400, 690], [620, 640], [560, 500], [380, 420], [470, 250], [820, 280], [1230, 150]];
const SSIGNS: [string, [number, number]][] = [['Gear Street', [235, 402]], ['Oil Pond', [228, 598]], ['Spring Park', [760, 735]], ['Fix-it Shop', [1345, 232]]];
const JSIGNS: [string, [number, number]][] = [['Vine Gate', [262, 575]], ['Echo Falls', [232, 262]], ['Lily Lagoon', [800, 722]], ['Sun Temple', [1345, 272]]];
/** The worlds that can be played now, in order. Each opens when the one before it is finished. */
type PlayWorld = { id: string; track: TrackId; n: number; name: string; blurb: string; hero: 'byte' | 'gigi' | 'milo' | 'fix' | 'nova' | 'pip' | 'dash' | 'finn' | 'luna' | 'lucky' | 'bunny' | 'sobo'; levels: AnyLevel[]; P: [number, number][]; signs: [string, [number, number]][]; art: (next: number) => ReactNode };
const PLAY: PlayWorld[] = [
  { id: 'little-robot-city', track: 'little', n: 1, name: 'Robot City Hops', blurb: 'Tap arrows to help Byte hop across Robot City to the charging tower.', hero: 'byte', levels: littleRobotCity, P: PL, signs: SIGNS, art: next => <IslandArt next={next} pts={PL} /> },
  { id: 'compass-canyon', track: 'little', n: 2, name: 'Compass Canyon', blurb: 'Steer Dash the Rabbit up, down, left and right to the carrot basket.', hero: 'dash', levels: compassCanyon, P: PC, signs: CSIGNS, art: next => <JungleMapArt canyon full={road(PC)} done={road(PC.slice(0, next + 1))} /> },
  { id: 'looping-jungle-jr', track: 'little', n: 3, name: 'Looping Jungle Jr', blurb: 'Help Gigi the Gecko hop through the jungle with the Repeat box.', hero: 'gigi', levels: loopingJungleJr, P: PJJ, signs: JSIGNS, art: next => <JungleMapArt full={road(PJJ)} done={road(PJJ.slice(0, next + 1))} /> },
  { id: 'bug-workshop', track: 'little', n: 4, name: 'Bug Workshop', blurb: 'Help Fix the Fox find and fix the mistakes in each plan.', hero: 'fix', levels: bugWorkshop, P: PBW, signs: FSIGNS, art: next => <JungleMapArt factory full={road(PBW)} done={road(PBW.slice(0, next + 1))} /> },
  { id: 'banana-grove', track: 'little', n: 5, name: 'Banana Grove', blurb: 'Help Milo the Monkey choose: grab the yellow bananas, leave the green ones.', hero: 'milo', levels: bananaGrove, P: PBG, signs: BSIGNS, art: next => <JungleMapArt sunset full={road(PBG)} done={road(PBG.slice(0, next + 1))} /> },
  { id: 'number-garden', track: 'little', n: 6, name: 'Number Garden', blurb: 'Hop Bunny along the number stones: more, fewer, and counting by 2s and 3s.', hero: 'bunny', levels: numberGarden, P: PNG, signs: NSIGNS, art: next => <JungleMapArt meadow full={road(PNG)} done={road(PNG.slice(0, next + 1))} /> },
  { id: 'robot-city-blocks', track: 'explorers', n: 1, name: 'Robot City Blocks', blurb: 'Snap blocks together to steer Byte to the bolts and the charging tower.', hero: 'byte', levels: robotCityBlocks, P: PL, signs: SIGNS, art: next => <IslandArt next={next} pts={PL} /> },
  { id: 'looping-jungle-blocks', track: 'explorers', n: 2, name: 'Looping Jungle', blurb: 'Snap repeat blocks together to help Gigi the Gecko through the jungle.', hero: 'gigi', levels: loopingJungleBlocks, P: PJJ, signs: JSIGNS, art: next => <JungleMapArt full={road(PJJ)} done={road(PJJ.slice(0, next + 1))} /> },
  { id: 'fixit-shop', track: 'explorers', n: 3, name: 'Byte\'s Fix-it Shop', blurb: 'Use if and else blocks to give each robot the parts it needs.', hero: 'byte', levels: fixitShop, P: PFS, signs: SSIGNS, art: next => <IslandArt next={next} pts={PFS} /> },
  { id: 'function-factory-blocks', track: 'explorers', n: 4, name: 'Function Factory', blurb: 'Make your own blocks to help Fix the Fox build toys, then use them again and again.', hero: 'fix', levels: functionFactoryBlocks, P: PBW, signs: FSIGNS, art: next => <JungleMapArt factory full={road(PBW)} done={road(PBW.slice(0, next + 1))} /> },
  { id: 'coral-reef', track: 'explorers', n: 5, name: 'Coral Reef', blurb: 'Fill a variable box with pellets to feed Finn the Fish and friends, then change it as the line goes on.', hero: 'finn', levels: coralReef, P: PCR, signs: RSIGNS, art: next => <JungleMapArt reef full={road(PCR)} done={road(PCR.slice(0, next + 1))} /> },
  { id: 'potion-tower', track: 'explorers', n: 6, name: 'Potion Tower', blurb: 'Help Luna the Cat brew the right potion for each visitor by comparing the stars on their cards.', hero: 'luna', levels: potionTower, P: PPT, signs: TWSIGNS, art: next => <JungleMapArt moon full={road(PPT)} done={road(PPT.slice(0, next + 1))} /> },
  { id: 'lucky-coop', track: 'explorers', n: 7, name: 'Lucky Coop', blurb: 'Lucky the Hen never lays the same number of eggs twice. Use repeat until to fill the basket every day.', hero: 'lucky', levels: luckyCoop, P: PLC, signs: LSIGNS, art: next => <JungleMapArt farm full={road(PLC)} done={road(PLC.slice(0, next + 1))} /> },
  { id: 'robot-city', track: 'creators', n: 1, name: 'Robot City', blurb: 'Guide Byte across the island to the charging tower.', hero: 'byte', levels: robotCity, P, signs: SIGNS, art: next => <IslandArt next={next} /> },
  { id: 'looping-jungle', track: 'creators', n: 2, name: 'Looping Jungle', blurb: 'Help Gigi the Gecko loop through the jungle to the golden leaf at the Sun Temple.', hero: 'gigi', levels: loopingJungle, P: PJ, signs: JSIGNS, art: next => <JungleMapArt full={road(PJ)} done={road(PJ.slice(0, next + 1))} /> },
  { id: 'decision-jungle', track: 'creators', n: 3, name: 'Decision Jungle', blurb: 'Help Milo the Monkey run his smoothie stand: decide what each customer gets.', hero: 'milo', levels: decisionJungle, P: PD, signs: DSIGNS, art: next => <JungleMapArt sunset full={road(PD)} done={road(PD.slice(0, next + 1))} /> },
  { id: 'function-factory', track: 'creators', n: 4, name: 'Function Factory', blurb: 'Help Fix the Fox build toys with functions: one def, many toys.', hero: 'fix', levels: functionFactory, P: PF, signs: FSIGNS, art: next => <JungleMapArt factory full={road(PF)} done={road(PF.slice(0, next + 1))} /> },
  { id: 'treasure-grove', track: 'creators', n: 5, name: 'Treasure Grove', blurb: 'Hunt for treasure with Nova the Squirrel, using lists and words.', hero: 'nova', levels: treasureGrove, P: PT, signs: TSIGNS, art: next => <JungleMapArt autumn full={road(PT)} done={road(PT.slice(0, next + 1))} /> },
  { id: 'game-lab', track: 'creators', n: 6, name: 'Game Lab', blurb: 'Build arcade games with Pip the Parrot, then write tests that catch the bugs.', hero: 'pip', levels: gameLab, P: PG, signs: GSIGNS, art: next => <JungleMapArt neon full={road(PG)} done={road(PG.slice(0, next + 1))} /> },
  { id: 'sobos-meadow', track: 'creators', n: 7, name: "Sobo's Meadow", blurb: 'Answer the farmer with maths: add, take away, multiply, share and find what is left over.', hero: 'sobo', levels: sobosMeadow, P: PSM, signs: MSIGNS, art: next => <JungleMapArt pasture full={road(PSM)} done={road(PSM.slice(0, next + 1))} /> },
];
const ALL = PLAY.flatMap(w => w.levels);
/** On a local preview, every built world is open so it can be tried without finishing the one before. */
const PREVIEW = typeof location !== 'undefined' && ['localhost', '127.0.0.1'].includes(location.hostname);
/** A world opens when it is the first of its track, or the world before it in the same track is finished. */
const worldOpen = (save: AdventureSave, wi: number) => {
  const same = PLAY.filter(w => w.track === PLAY[wi].track), k = same.indexOf(PLAY[wi]);
  return k === 0 || PREVIEW || levelRecord(save, same[k - 1].levels[same[k - 1].levels.length - 1].id).complete;
};
const TRACK_KEY = 'kodearcade-adventure-track';
const lastTrack = (): TrackId | null => { try { const t = localStorage.getItem(TRACK_KEY); return TRACKS.some(x => x.id === t) ? t as TrackId : null; } catch { return null; } };
const rememberTrack = (t: TrackId) => { try { localStorage.setItem(TRACK_KEY, t); } catch { /* remembered for this visit only */ } };
const worldDone = (save: AdventureSave, w: PlayWorld) => w.levels.every(l => levelRecord(save, l.id).complete);
/** World cards shown under each track's map, including worlds still to come. */
const WORLDS: { track: TrackId; name: string; idea: string; open: boolean; sky: string; ground: string; front: string; sun: string }[] = [
  { track: 'little', name: 'Robot City Hops', idea: 'arrows in order', open: true, sky: '#bfe6ff', ground: '#9de3cc', front: '#4cc79f', sun: '#f6c445' },
  { track: 'little', name: 'Compass Canyon', idea: 'up · down · left · right', open: true, sky: '#ffd9a8', ground: '#e8a65a', front: '#b8702c', sun: '#fff3c4' },
  { track: 'little', name: 'Looping Jungle Jr', idea: 'repeat', open: true, sky: '#bfe8a6', ground: '#4f9e4a', front: '#2d6e34', sun: '#ffe28c' },
  { track: 'little', name: 'Bug Workshop', idea: 'find and fix', open: true, sky: '#c9d3f2', ground: '#7b86b8', front: '#4f5a8e', sun: '#f26b5e' },
  { track: 'little', name: 'Banana Grove', idea: 'simple choices', open: true, sky: '#fff0b0', ground: '#d9c441', front: '#9b8a1c', sun: '#fff' },
  { track: 'little', name: 'Number Garden', idea: 'more · fewer · count by 2s', open: true, sky: '#c6ecff', ground: '#c8ec8a', front: '#7cc35e', sun: '#ffe28c' },
  { track: 'explorers', name: 'Robot City Blocks', idea: 'move · turn blocks', open: true, sky: '#2a1f78', ground: '#9de3cc', front: '#4cc79f', sun: '#f6c445' },
  { track: 'explorers', name: 'Looping Jungle', idea: 'repeat blocks', open: true, sky: '#bfe8a6', ground: '#4f9e4a', front: '#2d6e34', sun: '#ffe28c' },
  { track: 'explorers', name: 'Byte\'s Fix-it Shop', idea: 'if · else blocks', open: true, sky: '#f9b68a', ground: '#e57a4f', front: '#b8502c', sun: '#fff3c4' },
  { track: 'explorers', name: 'Function Factory', idea: 'make a block', open: true, sky: '#c9d3f2', ground: '#7b86b8', front: '#4f5a8e', sun: '#f26b5e' },
  { track: 'explorers', name: 'Coral Reef', idea: 'variable blocks', open: true, sky: '#7fd0f0', ground: '#ecd59c', front: '#2f8fc0', sun: '#ff7f6e' },
  { track: 'explorers', name: 'Potion Tower', idea: 'compare: > < =', open: true, sky: '#3b2b7a', ground: '#6f8fb8', front: '#2f2170', sun: '#fff6c4' },
  { track: 'explorers', name: 'Lucky Coop', idea: 'repeat until', open: true, sky: '#9fd8f5', ground: '#b8dd7a', front: '#6fb84e', sun: '#ffe28c' },
  { track: 'creators', name: 'Robot City', idea: 'step · turn · turnTo · distanceTo', open: true, sky: '#2a1f78', ground: '#9de3cc', front: '#4cc79f', sun: '#f6c445' },
  { track: 'creators', name: 'Looping Jungle', idea: 'for loops', open: true, sky: '#bfe8a6', ground: '#4f9e4a', front: '#2d6e34', sun: '#ffe28c' },
  { track: 'creators', name: 'Decision Jungle', idea: 'if · elif · else', open: true, sky: '#f9b68a', ground: '#e57a4f', front: '#b8502c', sun: '#fff3c4' },
  { track: 'creators', name: 'Function Factory', idea: 'def · parameters · return', open: true, sky: '#c9d3f2', ground: '#7b86b8', front: '#4f5a8e', sun: '#f26b5e' },
  { track: 'creators', name: 'Treasure Grove', idea: 'lists · strings', open: true, sky: '#ffe6a8', ground: '#d9a441', front: '#9b6a1c', sun: '#fff' },
  { track: 'creators', name: 'Game Lab', idea: 'state · objects · testing', open: true, sky: '#1d2a5e', ground: '#5b6fd6', front: '#3a47a0', sun: '#5fe3d0' },
  { track: 'creators', name: "Sobo's Meadow", idea: '+ − * / %', open: true, sky: '#bfe6ff', ground: '#9fd36a', front: '#5fae4a', sun: '#ffe28c' },
];
const LOCK = <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V7a4 4 0 018 0v4" /></svg>;
const plain = (text: string) => text.replace(/`/g, '');
const stopName = (l: Pick<Level, 'kind' | 'stop'>) => l.kind === 'skill' ? 'Skill challenge' : l.kind === 'project' ? 'Build Project' : `Level ${l.stop}`;

const B1 = ({ x, y }: { x: number; y: number }) => <g transform={`translate(${x} ${y})`}><rect x="8" y="10" width="64" height="84" rx="8" fill="#140c33" opacity=".3" /><rect width="64" height="84" rx="8" fill="#4b36a8" /><rect width="64" height="18" rx="8" fill="#8a74f0" /><g fill="#ffe28c"><rect x="10" y="28" width="12" height="10" rx="2" /><rect x="26" y="28" width="12" height="10" rx="2" fill="#6d5bc4" /><rect x="42" y="28" width="12" height="10" rx="2" /><rect x="10" y="46" width="12" height="10" rx="2" fill="#6d5bc4" /><rect x="26" y="46" width="12" height="10" rx="2" /><rect x="42" y="46" width="12" height="10" rx="2" className="adv-window" /><rect x="10" y="64" width="12" height="10" rx="2" /><rect x="42" y="64" width="12" height="10" rx="2" fill="#6d5bc4" /></g><rect x="26" y="64" width="12" height="20" rx="2" fill="#241259" /></g>;
const B2 = ({ x, y }: { x: number; y: number }) => <g transform={`translate(${x} ${y})`}><rect x="8" y="10" width="56" height="58" rx="8" fill="#140c33" opacity=".3" /><rect width="56" height="58" rx="8" fill="#0f8f80" /><rect width="56" height="16" rx="8" fill="#5fd6c4" /><g fill="#e8fff9"><rect x="9" y="26" width="10" height="9" rx="2" /><rect x="23" y="26" width="10" height="9" rx="2" /><rect x="37" y="26" width="10" height="9" rx="2" /></g><rect x="21" y="42" width="14" height="16" rx="2" fill="#0a5f56" /><circle cx="28" cy="8" r="4" fill="#f26b5e" /></g>;
const B3 = ({ x, y }: { x: number; y: number }) => <g transform={`translate(${x} ${y})`}><rect x="8" y="10" width="72" height="50" rx="8" fill="#140c33" opacity=".3" /><rect width="72" height="50" rx="8" fill="#e57a4f" /><rect width="72" height="14" rx="8" fill="#f6a77f" /><g fill="#fff3c4"><rect x="10" y="22" width="14" height="10" rx="2" /><rect x="48" y="22" width="14" height="10" rx="2" /></g><rect x="29" y="28" width="14" height="22" rx="2" fill="#7b2f17" /></g>;
const ISLAND = 'M80 660 C40 540 70 310 160 200 C250 90 460 70 640 80 C820 90 1000 50 1180 80 C1330 105 1400 210 1390 340 C1380 480 1410 610 1320 700 C1220 770 1000 750 800 755 C600 760 380 770 240 745 C150 730 100 720 80 660Z';

function IslandArt({ next, pts = P }: { next: number; pts?: [number, number][] }) {
  const full = road(pts), done = road(pts.slice(0, next + 1));
  return <svg className="adv-map-art" viewBox="0 0 1440 780" aria-hidden="true">
    <defs>
      <linearGradient id="adv-sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2a1f78" /><stop offset="1" stopColor="#1b3f8f" /></linearGradient>
      <radialGradient id="adv-tower-glow"><stop offset="0" stopColor="#f6c445" stopOpacity=".7" /><stop offset="1" stopColor="#f6c445" stopOpacity="0" /></radialGradient>
      <clipPath id="adv-map-bush"><circle r="20" /></clipPath>
      <pattern id="adv-map-grass" width="60" height="60" patternUnits="userSpaceOnUse"><circle cx="12" cy="14" r="2" fill="#7fd1b6" /><circle cx="42" cy="40" r="2.5" fill="#7fd1b6" /><path d="M30 20l3-6 3 6" stroke="#6cc4a8" strokeWidth="2" fill="none" /></pattern>
    </defs>
    <rect width="1440" height="780" fill="url(#adv-sea)" />
    <g fill="#fff" opacity=".5"><circle cx="40" cy="60" r="2" /><circle cx="120" cy="30" r="1.5" /><circle cx="1380" cy="40" r="2" /><circle cx="1300" cy="740" r="1.5" /><circle cx="30" cy="740" r="2" /><circle cx="700" cy="20" r="1.5" /></g>
    <g className="adv-waves" stroke="#5a7fd6" strokeWidth="3" fill="none" strokeLinecap="round" opacity=".6"><path d="M30 300q15 -10 30 0t30 0" /><path d="M1370 520q15 -10 30 0t30 0" /><path d="M560 772q15 -10 30 0t30 0" /><path d="M1330 80q15 -10 30 0t30 0" /><path d="M20 480q15 -10 30 0t30 0" /></g>
    <path d={ISLAND} fill="#2b7f72" transform="translate(0 22)" />
    <path d={ISLAND} fill="#9de3cc" /><path d={ISLAND} fill="url(#adv-map-grass)" />
    <ellipse cx="1080" cy="150" rx="210" ry="90" fill="#b5ecd9" /><ellipse cx="760" cy="660" rx="260" ry="70" fill="#86d8bd" />
    <ellipse cx="235" cy="540" rx="82" ry="46" fill="#4f8fe0" /><ellipse cx="235" cy="534" rx="70" ry="36" fill="#6fb0f2" />
    <path className="adv-ripple" d="M200 530q10 -6 20 0t20 0M240 548q10 -6 20 0t20 0" stroke="#d7ecff" strokeWidth="2.5" fill="none" strokeLinecap="round" />
    <g opacity=".95"><B1 x={150} y={230} /><B2 x={230} y={270} /><B3 x={300} y={330} /><B1 x={310} y={200} /><B2 x={560} y={130} /><B1 x={640} y={110} /><B3 x={730} y={180} /><B2 x={830} y={130} /></g>
    {[[400, 330], [520, 300], [700, 330], [960, 420], [1180, 440]].map(([x, y]) => <g key={`l${x}`} transform={`translate(${x} ${y})`}><circle className="adv-glow" cy="-22" r="16" fill="#f6c445" /><rect x="-2" y="-20" width="4" height="22" rx="2" fill="#241259" /><circle cy="-22" r="5" fill="#ffe28c" /></g>)}
    {[[120, 460], [560, 560], [610, 640], [760, 690], [920, 690], [1000, 610], [250, 690], [1220, 300], [460, 140]].map(([x, y]) => <g key={`t${x}-${y}`} transform={`translate(${x} ${y})`}><ellipse cx="4" cy="18" rx="22" ry="7" fill="#0b5e52" opacity=".3" /><g clipPath="url(#adv-map-bush)"><Sprite cell="hedge" x={-26} y={-26} size={52} /></g><circle r="20" fill="none" stroke="#2d6e34" strokeWidth="2.5" /></g>)}
    {[[680, 600], [840, 640], [420, 700], [880, 260], [1300, 380]].map(([x, y]) => <g key={`p${x}-${y}`} transform={`translate(${x} ${y})`}><ellipse cx="3" cy="20" rx="14" ry="5" fill="#0b5e52" opacity=".3" /><path d="M0 -26L16 14H-16z" fill="#1f8a73" /><path d="M0 -26L8 -6H-4z" fill="#46c09a" /></g>)}
    {[[620, 440], [640, 470], [1180, 520]].map(([x, y]) => <g key={`c${x}-${y}`} transform={`translate(${x} ${y})`}><rect x="5" y="6" width="30" height="30" rx="4" fill="#140c33" opacity=".25" /><rect width="30" height="30" rx="4" fill="#c98a3a" /><path d="M0 15h30M15 0v30" stroke="#8a5a18" strokeWidth="3" /></g>)}
    <path d={full} fill="none" stroke="#5c4a9c" strokeWidth="52" strokeLinecap="round" strokeLinejoin="round" opacity=".35" transform="translate(0 8)" />
    <path d={full} fill="none" stroke="#fff6e0" strokeWidth="46" strokeLinecap="round" strokeLinejoin="round" />
    <path d={full} fill="none" stroke="#e8d9b5" strokeWidth="3" strokeDasharray="10 14" strokeLinecap="round" />
    {done && <path d={done} fill="none" stroke="#0f9f8f" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />}
    {[[390, 610], [500, 420], [830, 470], [1100, 440], [1010, 240]].map(([x, y]) => <g key={`b${x}`} transform={`translate(${x} ${y})`}><g className="adv-bob"><circle r="13" fill="#fff8e1" opacity=".9" /><path d="M2 -9L-6 2h6l-2 8 8-11H0z" fill="#f6c445" stroke="#a16908" strokeWidth="1.5" strokeLinejoin="round" /></g></g>)}
    <g transform="translate(1230 150)">
      <circle className="adv-glow" r="90" fill="url(#adv-tower-glow)" />
      <ellipse cx="6" cy="60" rx="56" ry="14" fill="#140c33" opacity=".25" />
      <path d="M-34 60L-18 -60h36L34 60z" fill="#241259" /><path d="M-26 40h52M-22 10h44M-19 -20h38" stroke="#6d4aff" strokeWidth="5" />
      <rect x="-26" y="-92" width="52" height="40" rx="12" fill="#6d4aff" stroke="#fff" strokeWidth="4" /><path d="M4 -86L-8 -70h9l-3 12 12 -17h-9z" fill="#f6c445" />
    </g>
  </svg>;
}

/** The world's hero waiting on the map at the next stop. */
function MapHero({ hero }: { hero: 'byte' | 'gigi' | 'milo' | 'fix' | 'nova' | 'pip' | 'dash' | 'finn' | 'luna' | 'lucky' | 'bunny' | 'sobo' }) {
  return <RiveHero hero={hero} cue={{ name: 'greet', key: 1 }} className="adv-map-byte adv-map-gigi" />;
}

const route = () => location.hash.split('/').slice(2).join('/');

/** Where this child's progress is being kept, in a few words. */
function SaveNote({ status }: { status: SaveStatus }) {
  const [text, title] = status === 'account' ? ['Saved to your account', 'Your stars and code are saved to your account.']
    : status === 'saving' ? ['Saving…', 'Saving to your account.']
    : status === 'offline' ? ['Saved here for now', 'Your account could not be reached. Progress is kept on this device and sent when it can be.']
    : ['Saved in this browser', 'Not logged in: progress stays in this browser. Log in with your class card to save it to your account.'];
  return <span className={`adv-pill adv-save adv-save-${status}`} title={title} role="status">{text}</span>;
}

export default function AdventureApp() {
  const { save, setSave, status } = useAdventureSave(ALL);
  const [levelId, setLevelId] = useState(route());
  const [soundOn] = useState(true);
  useEffect(() => { const change = () => setLevelId(route()); addEventListener('hashchange', change); return () => removeEventListener('hashchange', change); }, []);
  useEffect(() => { window.scrollTo(0, 0); }, [levelId]);
  const mapScroll = useRef<HTMLDivElement>(null);
  const go = (id?: string) => { location.hash = id ? `#/adventure/${id}` : '#/adventure'; };
  const goWorld = (w: PlayWorld) => { rememberTrack(w.track); location.hash = `#/adventure/world/${w.id}`; };

  if (status === 'checking' || status === 'loading') return <LoadingScreen label={status === 'loading' ? 'Opening your saved adventures…' : undefined} />;
  const wi = PLAY.findIndex(w => w.levels.some(l => l.id === levelId));
  if (wi >= 0 && worldOpen(save, wi)) {
    const world = PLAY[wi], levels = world.levels, index = levels.findIndex(l => l.id === levelId);
    if (unlocked(levels, save, index)) {
      const level = levels[index];
      const record = levelRecord(save, level.id);
      const shared = {
        levels, worldName: world.name, code: record.code || (record.attempts ? '' : level.starter), soundOn,
        onCode: (code: string) => setSave(s => saveDraft(s, level.id, code)),
        onResult: (code: string, result: { status: 'win' | 'fail' | 'error'; stars: number }) => setSave(s => recordRun(s, level, code, result)),
        onHint: () => setSave(s => noteHint(s, level.id)),
        onExit: () => goWorld(world), onNext: () => levels[index + 1] ? go(levels[index + 1].id) : goWorld(world),
      };
      if (!('view' in level)) return <LevelScreen key={level.id} level={level} explorer={world.track === 'explorers'} {...shared} />;
      if (level.view === 'side') return <JungleLevelScreen key={level.id} level={level} explorer={world.track === 'explorers'} {...shared} />;
      if (level.view === 'meadow') return <MeadowLevelScreen key={level.id} level={level} {...shared} />;
      if (level.view === 'coop') return <CoopLevelScreen key={level.id} level={level} {...shared} />;
      if (level.view === 'tower') return <TowerLevelScreen key={level.id} level={level} {...shared} />;
      if (level.view === 'reef') return <ReefLevelScreen key={level.id} level={level} {...shared} />;
      if (level.view === 'grove') return <GroveLevelScreen key={level.id} level={level} {...shared} />;
      if (level.view === 'arcade') return <ArcadeLevelScreen key={level.id} level={level} {...shared} />;
      if (level.view === 'tiles') return <KidLevelScreen key={level.id} engine={level.theme === 'garden' ? gardenTileEngine : level.theme === 'jungle' ? jungleTileEngine : tileEngine} level={level} {...shared} />;
      if (level.view === 'grid') return <KidLevelScreen key={level.id} engine={level.look === 'workshop' ? workshopEngine : level.look === 'grove' ? groveEngine : gridEngine} level={level} {...shared} />;
      return level.view === 'stand' || level.view === 'shop' ? <StandLevelScreen key={level.id} level={level} explorer={world.track === 'explorers'} {...shared} /> : <FactoryLevelScreen key={level.id} level={level} explorer={world.track === 'explorers'} {...shared} />;
    }
  }

  // The front door: choose a track. A track's map opens at the world asked for, else its first open world still in progress.
  const askedTrack = TRACKS.find(t => levelId === `track/${t.id}`)?.id;
  const asked = PLAY.findIndex((w, i) => levelId === `world/${w.id}` && worldOpen(save, i));
  if (asked < 0 && !askedTrack) {
    const progress = Object.fromEntries(TRACKS.map(t => { const ws = PLAY.filter(w => w.track === t.id), ls = ws.flatMap(w => w.levels); return [t.id, { done: ls.filter(l => levelRecord(save, l.id).complete).length, total: ls.length, worlds: ws.length }]; })) as Record<TrackId, { done: number; total: number; worlds: number }>;
    return <TrackPicker progress={progress} last={lastTrack()} faces={{ little: <ByteFace mood="happy" className="adv-track-face" />, explorers: <FixFace className="adv-track-face adv-track-sprite" />, creators: <PipFace className="adv-track-face adv-track-sprite" /> }}
      onPick={t => { rememberTrack(t); location.hash = `#/adventure/track/${t}`; }} />;
  }
  const trackId: TrackId = asked >= 0 ? PLAY[asked].track : askedTrack!;
  const track = TRACKS.find(t => t.id === trackId)!;
  const inTrack = PLAY.map((w, i) => [w, i] as const).filter(([w]) => w.track === trackId);
  if (!inTrack.length) { location.hash = '#/adventure'; return null; }
  const current = asked >= 0 ? asked : (inTrack.find(([w, i]) => worldOpen(save, i) && !worldDone(save, w)) ?? inTrack[0])[1];
  const world = PLAY[current], levels = world.levels, P_ = world.P;

  const stars = worldStars(levels, save);
  const next = nextStop(levels, save);
  const nextLevel = levels[next];
  const seen = new Set([...PLAY.slice(0, current).filter(w => w.track === trackId).flatMap(w => w.levels), ...levels.slice(0, next)].flatMap(l => l.commands));
  const newWord = nextLevel.commands.find(c => !seen.has(c));
  // On narrow screens the island scrolls sideways: open it centred on Byte's next stop.
  const centreOnNext = (el: HTMLDivElement | null) => {
    mapScroll.current = el;
    if (el && el.scrollWidth > el.clientWidth) el.scrollLeft = P_[next][0] / 1440 * el.scrollWidth - el.clientWidth / 2;
  };
  return <div className="adv-map-page">
    <header className="adv-bar">
      <a className="adv-bar-button" href="#/adventure"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6" /></svg>Adventures</a>
      <div className="adv-bar-title"><span className="adv-eyebrow">Adventure · {track.name}</span><h1>Journey map</h1></div>
      <span className="adv-pill adv-pill-first" aria-label={`${stars.done} of ${levels.length} stops finished`}><svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M13 2L4 14h7l-1 8 9-12h-7z" fill="#f6c445" /></svg>{stars.done} / {levels.length}</span>
      <SaveNote status={status} />
      <span className="adv-pill" aria-label={`${stars.earned} stars earned`}><svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l3 6.5 7 .8-5.2 4.8 1.5 7L12 17.6 5.7 21l1.5-7L2 9.3l7-.8z" fill="#f6c445" /></svg>{stars.earned}</span>
    </header>
    <section className={`adv-map-wrap adv-map-${world.id}`} aria-label={`${world.name} levels`}>
      <div className="adv-map-scroll" ref={centreOnNext}>
        <div className="adv-map" key={world.id}>
          {world.art(next)}
          {world.signs.map(([name, p]) => <span key={name} className="adv-sign" style={at(p)}>{name}</span>)}
          {levels.map((l, i) => {
            const r = levelRecord(save, l.id), open = unlocked(levels, save, i);
            const name = `${stopName(l)}: ${l.title}`;
            const face = l.kind === 'level' ? l.stop : l.kind === 'skill' ? '★' : '⚒';
            if (!open) return <span key={l.id} className="adv-pin adv-pin-locked" style={at(P_[i])} role="img" aria-label={`${name}, locked`}>{face}<span className="adv-pin-lock" aria-hidden="true">{LOCK}</span></span>;
            const isNext = i === next && !r.complete;
            return <button key={l.id} className={`adv-pin${r.complete ? ' adv-pin-done' : ''}${isNext ? ' adv-pin-next' : ''}${l.kind !== 'level' ? ' adv-pin-special' : ''}`} style={at(P_[i])} onClick={() => go(l.id)} aria-label={`${name}${r.complete ? `, ${r.stars} of 5 stars` : isNext ? ', play next' : ''}`}>
              {isNext && <MapHero hero={world.hero} />}
              {face}
              {r.complete && <span className="adv-pin-stars" aria-hidden="true">{'★'.repeat(r.stars)}</span>}
            </button>;
          })}
        </div>
      </div>
      <div className="adv-map-card">
        <span className="adv-eyebrow">World {world.n}</span>
        <h2>{world.name}</h2>
        <p>{world.blurb}</p>
        <div className="adv-progress"><div style={{ width: `${stars.done / levels.length * 100}%` }} /></div>
        <p className="adv-progress-text"><span>{stars.done} of {levels.length} stops</span><span className="adv-gold">{stars.earned} of {stars.total} ★</span></p>
      </div>
      <div className="adv-next-card">
        <div className="adv-next-top">
          <code>{nextLevel.commands.length ? TRAY[newWord ?? nextLevel.commands[nextLevel.commands.length - 1]].label : 'view' in nextLevel && (nextLevel.view === 'tiles' || nextLevel.view === 'grid') ? nextLevel.arrows.map(a => ({ R: '→', L: '←', UR: '↗', UL: '↖', U: '↑', D: '↓', G: '✋', Y: 'if 🍌' })[a]).join(' ') : '▶'}</code>
          <div><span className="adv-eyebrow adv-eyebrow-dark">{newWord ? 'Next move · new code' : 'Next move'}</span><h2>{stopName(nextLevel)} · {nextLevel.title}</h2></div>
        </div>
        <p>{plain(nextLevel.intro || nextLevel.goal)}</p>
        <button className="adv-play" onClick={() => go(nextLevel.id)}><svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4l13 8-13 8z" fill="#fff" /></svg>{stars.done ? 'Play' : 'Start'} {stopName(nextLevel).toLowerCase()}</button>
      </div>
    </section>
    <section className="adv-worlds" aria-label="Worlds">
      <div className="adv-worlds-head"><h2>Your worlds</h2><span>Each world teaches one new idea.</span></div>
      <ul>{WORLDS.filter(w => w.track === trackId).map(w => {
        const pi = PLAY.findIndex(x => x.name === w.name && x.track === w.track), open = pi >= 0 && worldOpen(save, pi), here = pi === current;
        const art = <svg viewBox="0 0 300 110" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="300" height="110" fill={w.sky} /><path d="M0 80 Q75 50 150 72 T300 64 V110 H0z" fill={w.ground} /><path d="M0 96 Q90 78 170 92 T300 88 V110 H0z" fill={w.front} /><circle cx="248" cy="30" r="14" fill={w.sun} /></svg>;
        const body = <div className="adv-world-body"><div className="adv-world-name"><strong>{w.name}</strong><em>{here ? 'Playing' : open ? (worldDone(save, PLAY[pi]) ? 'Finished' : 'Open') : pi >= 0 ? 'Locked' : 'Coming soon'}</em></div><span>{w.idea}</span></div>;
        return <li key={w.name} className={`${open ? 'open' : ''}${here ? ' here' : ''}`}>{open && !here ? <button className="adv-world-go" onClick={() => goWorld(PLAY[pi])} aria-label={`Open ${w.name}`}>{art}{body}</button> : <>{art}{body}</>}</li>;
      })}</ul>
    </section>
  </div>;
}
