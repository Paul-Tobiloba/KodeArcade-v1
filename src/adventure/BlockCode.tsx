// Blocks view of Adventure code. Loaded only when a learner switches to Blocks, so Blockly
// stays out of the typed-code screen's download. Every change is turned back into typed
// code, which is what runs.
import { useEffect, useRef, type MutableRefObject } from 'react';
import * as Blockly from 'blockly/core';
import * as En from 'blockly/msg/en';
import { blocksToText, textToBlocks, toolboxFor, type WorkspaceState } from './blocksText';
import type { Command } from './types';

Blockly.setLocale(En as unknown as Record<string, string>);
let currentNames: string[] = ['dock'];
let currentMachines: string[] = ['car'];
let currentVariables: string[] = ['pellets'];
let currentFacts: string[] = ['stars'];
const MOVE = '#2f6fd6', ACT = '#e07a1f', LOOP = '#7a3fd1', IF = '#c2407a', FN = '#0f8f80', VAR = '#b8601a';
if (!Blockly.Blocks.adv_step) {
  Blockly.defineBlocksWithJsonArray([
    { type: 'adv_step', message0: 'step %1', args0: [{ type: 'field_input', name: 'AMOUNT', text: '10' }], previousStatement: null, nextStatement: null, colour: MOVE, tooltip: 'Moves forward. A negative number walks backwards.' },
    { type: 'adv_walk', message0: 'walk %1', args0: [{ type: 'field_input', name: 'AMOUNT', text: '1' }], previousStatement: null, nextStatement: null, colour: MOVE, tooltip: 'Walks forward that many columns. walk -1 goes back.' },
    { type: 'adv_turn', message0: 'turn %1', args0: [{ type: 'field_dropdown', name: 'DIR', options: [['right', 'right'], ['left', 'left']] }], previousStatement: null, nextStatement: null, colour: MOVE, tooltip: 'Turns a quarter turn.' },
    { type: 'adv_turn_by', message0: 'turn %1 degrees', args0: [{ type: 'field_input', name: 'AMOUNT', text: '45' }], previousStatement: null, nextStatement: null, colour: MOVE, tooltip: 'Turns right by that many degrees. Negative turns left.' },
    { type: 'adv_turnto', message0: 'turnTo %1', args0: [{ type: 'input_dummy', name: 'SLOT' }], previousStatement: null, nextStatement: null, colour: MOVE, tooltip: 'Turns to face an object.' },
    { type: 'adv_jump', message0: 'jump', previousStatement: null, nextStatement: null, colour: ACT, tooltip: 'Hops 2 columns forward, over a log or a gap.' },
    { type: 'adv_climb', message0: 'climb', previousStatement: null, nextStatement: null, colour: ACT, tooltip: 'Climbs the vine on the wall ahead.' },
    { type: 'adv_plank', message0: 'plank', previousStatement: null, nextStatement: null, colour: ACT, tooltip: 'Lays a plank over the river ahead.' },
    { type: 'adv_pick', message0: 'pick', previousStatement: null, nextStatement: null, colour: ACT, tooltip: 'Picks one fruit from the tree.' },
    { type: 'adv_serve', message0: 'serve', previousStatement: null, nextStatement: null, colour: ACT, tooltip: 'Blends and serves the smoothie.' },
    { type: 'adv_add', message0: 'add %1', args0: [{ type: 'input_dummy', name: 'SLOT' }], previousStatement: null, nextStatement: null, colour: ACT, tooltip: 'Adds one fruit to the smoothie.' },
    { type: 'adv_if', message0: 'if %1 :', args0: [{ type: 'field_input', name: 'COND', text: 'customer == "monkey"' }], message1: '%1', args1: [{ type: 'input_statement', name: 'DO' }], previousStatement: null, nextStatement: null, colour: IF, tooltip: 'Runs the blocks inside when the check is true.' },
    { type: 'adv_elif', message0: 'elif %1 :', args0: [{ type: 'field_input', name: 'COND', text: 'customer == "rabbit"' }], message1: '%1', args1: [{ type: 'input_statement', name: 'DO' }], previousStatement: null, nextStatement: null, colour: IF, tooltip: 'Another check, tried when the ones above were false. Put it right under an if.' },
    { type: 'adv_else', message0: 'else:', message1: '%1', args1: [{ type: 'input_statement', name: 'DO' }], previousStatement: null, nextStatement: null, colour: IF, tooltip: 'Runs when none of the checks above were true. Put it right under an if or elif.' },
    { type: 'adv_pack', message0: 'pack', previousStatement: null, nextStatement: null, colour: ACT, tooltip: 'Boxes the finished toy.' },
    { type: 'adv_place', message0: 'place %1', args0: [{ type: 'field_input', name: 'VALUE', text: 'body' }], previousStatement: null, nextStatement: null, colour: ACT, tooltip: 'Puts a part on the toy.' },
    { type: 'adv_paint', message0: 'paint %1', args0: [{ type: 'field_input', name: 'VALUE', text: 'red' }], previousStatement: null, nextStatement: null, colour: ACT, tooltip: 'Paints the toy.' },
    { type: 'adv_def', message0: 'def %1 ( %2 ):', args0: [{ type: 'field_input', name: 'NAME', text: 'car' }, { type: 'field_input', name: 'PARAMS', text: 'color' }], message1: '%1', args1: [{ type: 'input_statement', name: 'DO' }], colour: FN, tooltip: 'Makes your own command. Put it at the top.' },
    { type: 'adv_call', message0: '%1', args0: [{ type: 'field_input', name: 'CALL', text: 'car(red)' }], previousStatement: null, nextStatement: null, colour: FN, tooltip: 'Runs one of your functions.' },
    { type: 'adv_return', message0: 'return %1', args0: [{ type: 'field_input', name: 'VALUE', text: '' }], previousStatement: null, nextStatement: null, colour: FN, tooltip: 'Sends a value back from the function.' },
    { type: 'adv_dig', message0: 'dig %1', args0: [{ type: 'field_input', name: 'VALUE', text: '0' }], previousStatement: null, nextStatement: null, colour: ACT, tooltip: 'Digs in a hole. Holes are numbered from 0.' },
    { type: 'adv_say', message0: 'say %1', args0: [{ type: 'field_input', name: 'VALUE', text: 'count' }], previousStatement: null, nextStatement: null, colour: ACT, tooltip: 'Tells the owl an answer.' },
    { type: 'adv_set', message0: '%1 %2 %3', args0: [{ type: 'field_input', name: 'NAME', text: 'count' }, { type: 'field_dropdown', name: 'OP', options: [['=', '='], ['+=', '+='], ['-=', '-=']] }, { type: 'field_input', name: 'VALUE', text: '0' }], previousStatement: null, nextStatement: null, colour: VAR, tooltip: 'Makes or changes a variable.' },
    { type: 'adv_append', message0: '%1 .append( %2 )', args0: [{ type: 'field_input', name: 'NAME', text: 'found' }, { type: 'field_input', name: 'VALUE', text: 'i' }], previousStatement: null, nextStatement: null, colour: VAR, tooltip: 'Adds a value to the end of a list.' },
    { type: 'adv_each', message0: 'for %1 in %2 :', args0: [{ type: 'field_input', name: 'VAR', text: 'item' }, { type: 'field_input', name: 'LIST', text: 'holes' }], message1: '%1', args1: [{ type: 'input_statement', name: 'DO' }], previousStatement: null, nextStatement: null, colour: LOOP, tooltip: 'Repeats once for each thing in a list.' },
    { type: 'adv_assert', message0: 'assert %1', args0: [{ type: 'field_input', name: 'VALUE', text: 'clamp(12) == 9' }], previousStatement: null, nextStatement: null, colour: '#5a6078', tooltip: 'A test: what should be true.' },
    { type: 'adv_drop', message0: 'drop', previousStatement: null, nextStatement: null, colour: ACT, tooltip: 'Drops the fruit into the basket.' },
    { type: 'adv_repeat', message0: 'repeat %1 times', args0: [{ type: 'field_number', name: 'COUNT', value: 3, min: 1, max: 20, precision: 1 }], message1: '%1', args1: [{ type: 'input_statement', name: 'DO' }], previousStatement: null, nextStatement: null, colour: LOOP, tooltip: 'Runs the blocks inside again and again.' },
    { type: 'adv_if_is', message0: 'if robot is %1', args0: [{ type: 'field_dropdown', name: 'COLOR', options: [['red', 'red'], ['blue', 'blue'], ['green', 'green'], ['yellow', 'yellow']] }], message1: '%1', args1: [{ type: 'input_statement', name: 'DO' }], previousStatement: null, nextStatement: null, colour: IF, tooltip: 'Runs the blocks inside only for robots of this colour.' },
    { type: 'adv_elif_is', message0: 'else if robot is %1', args0: [{ type: 'field_dropdown', name: 'COLOR', options: [['red', 'red'], ['blue', 'blue'], ['green', 'green'], ['yellow', 'yellow']] }], message1: '%1', args1: [{ type: 'input_statement', name: 'DO' }], previousStatement: null, nextStatement: null, colour: IF, tooltip: 'Checks again when the check above was not true. Snap it right under an if block.' },
    { type: 'adv_otherwise', message0: 'else', message1: '%1', args1: [{ type: 'input_statement', name: 'DO' }], previousStatement: null, nextStatement: null, colour: IF, tooltip: 'Runs when none of the checks above were true. Snap it right under an if block.' },
    { type: 'adv_fixit', message0: 'fix it!', previousStatement: null, nextStatement: null, colour: ACT, tooltip: 'Byte fixes the robot with the parts on the tray and sends it on its way.' },
    { type: 'adv_place_pick', message0: 'place %1', args0: [{ type: 'field_dropdown', name: 'VALUE', options: [['body', 'body'], ['wheel', 'wheel'], ['wing', 'wing'], ['gear', 'gear'], ['light', 'light']] }], previousStatement: null, nextStatement: null, colour: ACT, tooltip: 'Puts one part on the toy.' },
    { type: 'adv_paint_pick', message0: 'paint %1', args0: [{ type: 'field_dropdown', name: 'VALUE', options: [['red', 'red'], ['blue', 'blue'], ['yellow', 'yellow'], ['green', 'green']] }], previousStatement: null, nextStatement: null, colour: ACT, tooltip: 'Paints the toy.' },
    { type: 'adv_make', message0: 'make a block called %1', args0: [{ type: 'input_dummy', name: 'SLOT' }], message1: '%1', args1: [{ type: 'input_statement', name: 'DO' }], colour: FN, tooltip: 'Makes your own block. Put the steps inside it.' },
    { type: 'adv_build', message0: 'build %1', args0: [{ type: 'input_dummy', name: 'SLOT' }], previousStatement: null, nextStatement: null, colour: FN, tooltip: 'Runs all the steps inside your block.' },
    { type: 'adv_let', message0: 'set %1 to %2', args0: [{ type: 'input_dummy', name: 'SLOT' }, { type: 'field_number', name: 'VALUE', value: 2, min: 0, max: 20, precision: 1 }], previousStatement: null, nextStatement: null, colour: VAR, tooltip: 'Puts a number in the variable box.' },
    { type: 'adv_change', message0: 'change %1 by %2', args0: [{ type: 'input_dummy', name: 'SLOT' }, { type: 'field_number', name: 'BY', value: 1, min: -20, max: 20, precision: 1 }], previousStatement: null, nextStatement: null, colour: VAR, tooltip: 'Adds to the number in the box. A negative number takes away.' },
    { type: 'adv_feed', message0: 'feed %1', args0: [{ type: 'input_dummy', name: 'SLOT' }], previousStatement: null, nextStatement: null, colour: ACT, tooltip: 'Drops that many pellets for the fish at the front of the line.' },
    { type: 'adv_lay', message0: 'lay eggs', previousStatement: null, nextStatement: null, colour: ACT, tooltip: 'Lucky lays 1, 2 or 3 eggs into the basket. You never know how many!' },
    { type: 'adv_carry', message0: 'carry the basket', previousStatement: null, nextStatement: null, colour: ACT, tooltip: 'Carries the basket to the cart and brings back an empty one.' },
    { type: 'adv_until', message0: 'repeat until %1', args0: [{ type: 'input_dummy', name: 'SLOT' }], message1: '%1', args1: [{ type: 'input_statement', name: 'DO' }], previousStatement: null, nextStatement: null, colour: LOOP, tooltip: 'Repeats the blocks inside until the check is true.' },
    { type: 'adv_while', message0: 'while %1 :', args0: [{ type: 'field_input', name: 'COND', text: 'count < 3' }], message1: '%1', args1: [{ type: 'input_statement', name: 'DO' }], previousStatement: null, nextStatement: null, colour: LOOP, tooltip: 'Repeats the blocks inside while the check is true.' },
    { type: 'adv_give', message0: 'give %1 potion', args0: [{ type: 'input_dummy', name: 'SLOT' }], previousStatement: null, nextStatement: null, colour: ACT, tooltip: 'Gives the visitor one potion.' },
    { type: 'adv_if_cmp', message0: 'if %1', args0: [{ type: 'input_dummy', name: 'SLOT' }], message1: '%1', args1: [{ type: 'input_statement', name: 'DO' }], previousStatement: null, nextStatement: null, colour: IF, tooltip: 'Runs the blocks inside only when the check is true.' },
    { type: 'adv_elif_cmp', message0: 'else if %1', args0: [{ type: 'input_dummy', name: 'SLOT' }], message1: '%1', args1: [{ type: 'input_statement', name: 'DO' }], previousStatement: null, nextStatement: null, colour: IF, tooltip: 'Checks again when the check above was not true. Snap it right under an if block.' },
    { type: 'adv_for', message0: 'for %1 in range( %2 ):', args0: [{ type: 'field_input', name: 'VAR', text: 'i' }, { type: 'field_input', name: 'COUNT', text: '3' }], message1: '%1', args1: [{ type: 'input_statement', name: 'DO' }], previousStatement: null, nextStatement: null, colour: LOOP, tooltip: 'Repeats the blocks inside.' },
  ]);
  // add's fruit list depends on the level, like turnTo's object list, so both dropdowns are added in code.
  Blockly.Blocks.adv_add.init = function (this: Blockly.Block) {
    this.appendDummyInput().appendField('add').appendField(new Blockly.FieldDropdown(() => currentNames.map(n => [n, n] as [string, string])), 'ITEM');
    this.setPreviousStatement(true); this.setNextStatement(true); this.setColour(ACT); this.setTooltip('Adds one fruit to the smoothie.');
  };
  // The names of the blocks learners make depend on the level, so these menus are added in code.
  const machines = () => currentMachines.map(n => [n, n] as [string, string]);
  Blockly.Blocks.adv_make.init = function (this: Blockly.Block) {
    this.appendDummyInput().appendField('make a block called').appendField(new Blockly.FieldDropdown(machines), 'NAME');
    this.appendStatementInput('DO'); this.setColour(FN); this.setTooltip('Makes your own block. Put the steps inside it.');
  };
  Blockly.Blocks.adv_build.init = function (this: Blockly.Block) {
    this.appendDummyInput().appendField('build').appendField(new Blockly.FieldDropdown(machines), 'NAME');
    this.setPreviousStatement(true); this.setNextStatement(true); this.setColour(FN); this.setTooltip('Runs all the steps inside your block.');
  };
  // Variable names depend on the level, so these menus are added in code too.
  const boxes = () => currentVariables.map(n => [n, n] as [string, string]);
  Blockly.Blocks.adv_let.init = function (this: Blockly.Block) {
    this.appendDummyInput().appendField('set').appendField(new Blockly.FieldDropdown(boxes), 'NAME').appendField('to').appendField(new Blockly.FieldNumber(2, 0, 20, 1), 'VALUE');
    this.setPreviousStatement(true); this.setNextStatement(true); this.setColour(VAR); this.setTooltip('Puts a number in the variable box.');
  };
  Blockly.Blocks.adv_change.init = function (this: Blockly.Block) {
    this.appendDummyInput().appendField('change').appendField(new Blockly.FieldDropdown(boxes), 'NAME').appendField('by').appendField(new Blockly.FieldNumber(1, -20, 20, 1), 'BY');
    this.setPreviousStatement(true); this.setNextStatement(true); this.setColour(VAR); this.setTooltip('Adds to the number in the box. A negative number takes away.');
  };
  Blockly.Blocks.adv_feed.init = function (this: Blockly.Block) {
    this.appendDummyInput().appendField('feed').appendField(new Blockly.FieldDropdown(boxes), 'NAME');
    this.setPreviousStatement(true); this.setNextStatement(true); this.setColour(ACT); this.setTooltip('Drops that many pellets for the fish at the front of the line.');
  };
  // "if stars > 5": the thing to check, the sign and the number.
  const SIGNS: [string, string][] = [['>', '>'], ['<', '<'], ['=', '=']];
  const compare = (word: string, tip: string) => function (this: Blockly.Block) {
    this.appendDummyInput().appendField(word).appendField(new Blockly.FieldDropdown(() => currentFacts.map(n => [n, n] as [string, string])), 'FACT').appendField(new Blockly.FieldDropdown(SIGNS), 'OP').appendField(new Blockly.FieldNumber(5, 0, 99, 1), 'NUM');
    this.appendStatementInput('DO'); this.setPreviousStatement(true); this.setNextStatement(true); this.setColour(IF); this.setTooltip(tip);
  };
  Blockly.Blocks.adv_until.init = function (this: Blockly.Block) {
    this.appendDummyInput().appendField('repeat until').appendField(new Blockly.FieldDropdown(() => currentFacts.map(n => [n, n] as [string, string])), 'FACT').appendField(new Blockly.FieldDropdown(SIGNS), 'OP').appendField(new Blockly.FieldNumber(9, 0, 99, 1), 'NUM');
    this.appendStatementInput('DO'); this.setPreviousStatement(true); this.setNextStatement(true); this.setColour(LOOP); this.setTooltip('Repeats the blocks inside until the check is true. It checks before each time round.');
  };
  Blockly.Blocks.adv_if_cmp.init = compare('if', 'Runs the blocks inside only when the check is true. > is more than, < is less than, = is exactly.');
  Blockly.Blocks.adv_elif_cmp.init = compare('else if', 'Checks again when the check above was not true. Snap it right under an if block.');
  Blockly.Blocks.adv_give.init = function (this: Blockly.Block) {
    this.appendDummyInput().appendField('give').appendField(new Blockly.FieldDropdown(() => currentNames.map(n => [n, n] as [string, string])), 'ITEM').appendField('potion');
    this.setPreviousStatement(true); this.setNextStatement(true); this.setColour(ACT); this.setTooltip('Gives the visitor one potion.');
  };
  // turnTo's object list depends on the level, so its dropdown is added in code.
  Blockly.Blocks.adv_turnto.init = function (this: Blockly.Block) {
    this.appendDummyInput().appendField('turnTo').appendField(new Blockly.FieldDropdown(() => currentNames.map(n => [n, n] as [string, string])), 'TARGET');
    this.setPreviousStatement(true); this.setNextStatement(true); this.setColour(MOVE); this.setTooltip('Turns to face an object.');
  };
}
const theme = Blockly.Theme.defineTheme('adventure', { name: 'adventure', base: Blockly.Themes.Classic, componentStyles: { workspaceBackgroundColour: '#ffffff', flyoutBackgroundColour: '#f5f7fb', flyoutOpacity: 1, toolboxBackgroundColour: '#f5f7fb', scrollbarColour: '#c9d2e3' }, fontStyle: { family: "ui-monospace, 'Cascadia Mono', Consolas, monospace", weight: '700', size: 13 } });

type Props = { code: string; allowed: Command[]; names: string[]; facts?: string[]; known?: Map<string, number>; readOnly: boolean; line: number | null; onCode: (code: string) => void; friendly?: boolean; machines?: string[]; variables?: string[];
  /** Set to a function that closes any open number or text box and returns the code the blocks show right now. */
  flushRef?: MutableRefObject<(() => string) | null> };

export default function BlockCode({ code, allowed, names, facts = [], known, readOnly, line, onCode, friendly = false, machines = [], variables = [], flushRef }: Props) {
  const host = useRef<HTMLDivElement>(null), ws = useRef<Blockly.WorkspaceSvg | null>(null), ids = useRef<(string | undefined)[]>([]);
  const last = useRef(code), change = useRef(onCode);
  change.current = onCode;
  currentNames = names.length ? names : ['dock'];
  currentMachines = machines.length ? machines : ['car'];
  currentVariables = variables.length ? variables : ['pellets'];
  currentFacts = facts.length ? facts : ['stars'];
  useEffect(() => {
    if (!host.current) return;
    const workspace = Blockly.inject(host.current, { toolbox: { kind: 'flyoutToolbox', contents: toolboxFor(allowed, names, friendly, machines, variables, facts) }, theme, renderer: 'geras', media: '/blockly-media/', sounds: false, trashcan: true, maxBlocks: 80, readOnly: false, move: { scrollbars: true, drag: true, wheel: true }, zoom: { controls: true, wheel: false, startScale: friendly ? 1 : .8, minScale: .5, maxScale: 1.6 }, grid: { spacing: 24, length: 2, colour: '#e3e8f2', snap: true } });
    ws.current = workspace;
    try { Blockly.serialization.workspaces.load(textToBlocks(code, names, allowed, facts, known, friendly), workspace); workspace.cleanUp(); } catch { /* The caller only opens Blocks for code that parses. */ }
    ids.current = blocksToText(Blockly.serialization.workspaces.save(workspace) as WorkspaceState).ids;
    const publish = (e: Blockly.Events.Abstract) => {
      if (e.isUiEvent || e.type === Blockly.Events.FINISHED_LOADING) return;
      const out = blocksToText(Blockly.serialization.workspaces.save(workspace) as WorkspaceState);
      ids.current = out.ids;
      if (out.code !== last.current) { last.current = out.code; change.current(out.code); }
    };
    workspace.addChangeListener(publish);
    // A number box still open while Run is pressed has not sent its change event yet: read the blocks directly.
    if (flushRef) flushRef.current = () => {
      Blockly.WidgetDiv.hide(); Blockly.DropDownDiv.hideWithoutAnimation();
      const out = blocksToText(Blockly.serialization.workspaces.save(workspace) as WorkspaceState);
      ids.current = out.ids;
      if (out.code !== last.current) { last.current = out.code; change.current(out.code); }
      return out.code;
    };
    const size = new ResizeObserver(() => Blockly.svgResize(workspace)); size.observe(host.current);
    return () => { if (flushRef) flushRef.current = null; size.disconnect(); workspace.removeChangeListener(publish); workspace.dispose(); ws.current = null; };
  // The workspace is built once per level; later code changes come from the blocks themselves.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [allowed.join(','), names.join(','), machines.join(','), variables.join(',')]);
  useEffect(() => { ws.current?.highlightBlock(line ? ids.current[line - 1] ?? null : null); }, [line]);
  useEffect(() => { const w = ws.current; if (!w) return; for (const b of w.getAllBlocks(false)) { b.setMovable(!readOnly); b.setEditable(!readOnly); b.setDeletable(!readOnly); } }, [readOnly]);
  return <div className="adv-blocks" ref={host} role="region" aria-label="Code blocks: drag blocks from the left into the workspace" />;
}
