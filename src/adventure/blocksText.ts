// Converts Adventure code between typed text and Blockly's saved-workspace JSON, so learners
// can switch between Typed and Blocks at any time. Pure functions: no Blockly runtime needed,
// so both directions are unit-tested. Text is always the source of truth for running.
import { parse, type Stmt } from './language';
import type { Command } from './types';

export type BlockState = { type: string; id?: string; x?: number; y?: number; fields?: Record<string, string>; inputs?: { DO?: { block: BlockState } }; next?: { block: BlockState } };
export type WorkspaceState = { blocks: { languageVersion: 0; blocks: BlockState[] } };

const ACT_BLOCK = { jump: 'adv_jump', climb: 'adv_climb', pick: 'adv_pick', drop: 'adv_drop', plank: 'adv_plank', serve: 'adv_serve', pack: 'adv_pack', lay: 'adv_lay', carry: 'adv_carry' } as const;
const BLOCK_ACT: Record<string, string> = Object.fromEntries(Object.entries(ACT_BLOCK).map(([a, b]) => [b, a]));
const PICK_PARTS = ['body', 'wheel', 'wing', 'gear', 'light'], PICK_PAINTS = ['red', 'blue', 'yellow', 'green'];

/** Typed code → blocks. Throws the parser's CodeError when the code can't be read, so the caller can say which line to fix. */
/** `friendly` (Code Explorers) shows `for i in range(n):` as a "repeat n times" block. */
export function textToBlocks(code: string, names: string[], allowed: Command[], facts: string[] = [], known: Map<string, number> = new Map(), friendly = false): WorkspaceState {
  const program = parse(code, names, allowed, facts, known);
  const src = code.replace(/\r/g, '').split('\n');
  const after = (s: Stmt, word: string) => src[s.line - 1].split('#')[0].trim().slice(word.length).trim();
  const condAt = (line: number, word: string) => src[line - 1].split('#')[0].trim().slice(word.length).replace(/:\s*$/, '').trim();
  const one = (s: Stmt): BlockState[] => [single(s)].flat();
  const single = (s: Stmt): BlockState | BlockState[] => {
    switch (s.k) {
      case 'step': return { type: 'adv_step', fields: { AMOUNT: after(s, 'step') } };
      case 'walk': return { type: 'adv_walk', fields: { AMOUNT: after(s, 'walk') } };
      case 'turn': return { type: 'adv_turn', fields: { DIR: s.dir } };
      case 'turnBy': return { type: 'adv_turn_by', fields: { AMOUNT: after(s, 'turn') } };
      case 'turnTo': return { type: 'adv_turnto', fields: { TARGET: s.target } };
      case 'act': return { type: friendly && s.act === 'serve' ? 'adv_fixit' : ACT_BLOCK[s.act] };
      case 'add': return { type: friendly ? 'adv_give' : 'adv_add', fields: { ITEM: s.item } };
      case 'put': {
        const value = after(s, s.verb);
        if (friendly && s.verb === 'feed' && /^[A-Za-z_]\w*$/.test(value)) return { type: 'adv_feed', fields: { NAME: value } };
        if (friendly && (s.verb === 'place' ? PICK_PARTS : s.verb === 'paint' ? PICK_PAINTS : []).includes(value)) return { type: `adv_${s.verb}_pick`, fields: { VALUE: value } };
        return { type: `adv_${s.verb}`, fields: { VALUE: value } };
      }
      case 'set': case 'setattr': {
        const rhs = src[s.line - 1].split('#')[0].trim().replace(/^[A-Za-z_]\w*\s*(?:\+=|-=|=)\s*/, '');
        if (friendly && s.k === 'set' && /^\d+$/.test(rhs)) return s.op ? { type: 'adv_change', fields: { NAME: s.name, BY: s.op === '-=' ? `-${rhs}` : rhs } } : { type: 'adv_let', fields: { NAME: s.name, VALUE: rhs } };
        return { type: 'adv_set', fields: { NAME: s.k === 'set' ? s.name : `${s.obj}.${s.name}`, OP: s.op ?? '=', VALUE: src[s.line - 1].split('#')[0].trim().replace(/^[A-Za-z_]\w*(?:\.[A-Za-z_]\w*)?\s*(?:\+=|-=|=)\s*/, '') } };
      }
      case 'assert': return { type: 'adv_assert', fields: { VALUE: after(s, 'assert') } };
      case 'append': return { type: 'adv_append', fields: { NAME: s.name, VALUE: /\.append\s*\((.*)\)\s*$/.exec(src[s.line - 1].split('#')[0])?.[1].trim() ?? '' } };
      case 'each': { const b = chain(s.body); return { type: 'adv_each', fields: { VAR: s.name, LIST: /\bin\s+(.+?)\s*:\s*$/.exec(src[s.line - 1].split('#')[0])?.[1].trim() ?? '' }, ...(b ? { inputs: { DO: { block: b } } } : {}) }; }
      case 'call': return friendly && !s.args.length ? { type: 'adv_build', fields: { NAME: s.name } } : { type: 'adv_call', fields: { CALL: src[s.line - 1].split('#')[0].trim() } };
      case 'return': return { type: 'adv_return', fields: { VALUE: after(s, 'return') } };
      case 'def': { const b = chain(s.body); if (friendly && !s.params.length) return { type: 'adv_make', fields: { NAME: s.name }, ...(b ? { inputs: { DO: { block: b } } } : {}) }; return { type: 'adv_def', fields: { NAME: s.name, PARAMS: s.params.join(', ') }, ...(b ? { inputs: { DO: { block: b } } } : {}) }; }
      case 'if': {
        const wrap = (type: string, body: Stmt[], fields?: Record<string, string>): BlockState => { const b = chain(body); return { type, ...(fields ? { fields } : {}), ...(b ? { inputs: { DO: { block: b } } } : {}) }; };
        return [
          ...s.branches.map((br, i) => {
            const cond = condAt(br.line, i ? 'elif' : 'if'), color = friendly ? /^robot\s*==\s*"(\w+)"$/.exec(cond)?.[1] : undefined;
            const cmp = friendly ? /^([A-Za-z_]\w*)\s*(>|<|==)\s*(\d+)$/.exec(cond) : null;
            if (cmp) return wrap(i ? 'adv_elif_cmp' : 'adv_if_cmp', br.body, { FACT: cmp[1], OP: cmp[2] === '==' ? '=' : cmp[2], NUM: cmp[3] });
            return color ? wrap(i ? 'adv_elif_is' : 'adv_if_is', br.body, { COLOR: color }) : wrap(i ? 'adv_elif' : 'adv_if', br.body, { COND: cond });
          }),
          ...(s.otherwise ? [wrap(friendly ? 'adv_otherwise' : 'adv_else', s.otherwise.body)] : []),
        ];
      }
      case 'while': {
        const cond = condAt(s.line, 'while'), body = chain(s.body);
        const until = friendly ? /^not\s+([A-Za-z_]\w*)\s*(>|<|==)\s*(\d+)$/.exec(cond) : null;
        if (until) return { type: 'adv_until', fields: { FACT: until[1], OP: until[2] === '==' ? '=' : until[2], NUM: until[3] }, ...(body ? { inputs: { DO: { block: body } } } : {}) };
        return { type: 'adv_while', fields: { COND: cond }, ...(body ? { inputs: { DO: { block: body } } } : {}) };
      }
      case 'for': {
        const count = /range\s*\((.*)\)\s*:\s*$/.exec(src[s.line - 1].split('#')[0])?.[1].trim() ?? '1';
        const body = chain(s.body);
        if (friendly && s.name === 'i' && /^\d+$/.test(count)) return { type: 'adv_repeat', fields: { COUNT: count }, ...(body ? { inputs: { DO: { block: body } } } : {}) };
        return { type: 'adv_for', fields: { VAR: s.name, COUNT: count }, ...(body ? { inputs: { DO: { block: body } } } : {}) };
      }
    }
  };
  const chain = (list: Stmt[]): BlockState | undefined => list.flatMap(one).reduceRight<BlockState | undefined>((next, b) => ({ ...b, ...(next ? { next: { block: next } } : {}) }), undefined);
  // A def is a stack of its own (it has nothing above or below it); other lines chain together.
  const groups: Stmt[][] = [];
  for (const st of program) { if (st.k === 'def' || !groups.length || groups[groups.length - 1][0].k === 'def') groups.push([st]); else groups[groups.length - 1].push(st); }
  const tops = groups.map((g, k) => ({ ...chain(g)!, x: 24, y: 24 + k * 1000 }));
  return { blocks: { languageVersion: 0, blocks: tops } };
}

/** Blocks → typed code, plus the block id behind each line (for highlighting the running line). */
export function blocksToText(state: WorkspaceState | { blocks?: { blocks?: BlockState[] } }): { code: string; ids: (string | undefined)[] } {
  const lines: string[] = [], ids: (string | undefined)[] = [];
  const emit = (text: string, id?: string) => { lines.push(text); ids.push(id); };
  const walk = (b: BlockState | undefined, indent: string) => {
    for (let cur = b; cur; cur = cur.next?.block) {
      const f = cur.fields ?? {}, val = (k: string, d: string) => (f[k] ?? '').toString().trim() || d;
      switch (cur.type) {
        case 'adv_step': emit(`${indent}step ${val('AMOUNT', '10')}`, cur.id); break;
        case 'adv_walk': emit(`${indent}walk ${val('AMOUNT', '1')}`, cur.id); break;
        case 'adv_turn': emit(`${indent}turn ${val('DIR', 'right')}`, cur.id); break;
        case 'adv_turn_by': emit(`${indent}turn ${val('AMOUNT', '45')}`, cur.id); break;
        case 'adv_turnto': emit(`${indent}turnTo ${val('TARGET', 'dock')}`, cur.id); break;
        case 'adv_add': emit(`${indent}add ${val('ITEM', 'banana')}`, cur.id); break;
        case 'adv_place': emit(`${indent}place ${val('VALUE', 'body')}`, cur.id); break;
        case 'adv_paint': emit(`${indent}paint ${val('VALUE', 'red')}`, cur.id); break;
        case 'adv_dig': emit(`${indent}dig ${val('VALUE', '0')}`, cur.id); break;
        case 'adv_say': emit(`${indent}say ${val('VALUE', '0')}`, cur.id); break;
        case 'adv_set': emit(`${indent}${val('NAME', 'count')} ${val('OP', '=')} ${val('VALUE', '0')}`, cur.id); break;
        case 'adv_assert': emit(`${indent}assert ${val('VALUE', 'True')}`, cur.id); break;
        case 'adv_append': emit(`${indent}${val('NAME', 'found')}.append(${val('VALUE', 'i')})`, cur.id); break;
        case 'adv_each': {
          emit(`${indent}for ${val('VAR', 'item')} in ${val('LIST', 'holes')}:`, cur.id);
          if (cur.inputs?.DO?.block) walk(cur.inputs.DO.block, `${indent}    `);
          else emit(`${indent}    # add blocks inside the loop`);
          break;
        }
        case 'adv_call': emit(`${indent}${val('CALL', 'car()')}`, cur.id); break;
        case 'adv_return': emit(`${indent}return${(f.VALUE ?? '').toString().trim() ? ` ${f.VALUE.toString().trim()}` : ''}`, cur.id); break;
        case 'adv_def': {
          emit(`${indent}def ${val('NAME', 'build')}(${(f.PARAMS ?? '').toString().trim()}):`, cur.id);
          if (cur.inputs?.DO?.block) walk(cur.inputs.DO.block, `${indent}    `);
          else emit(`${indent}    # add blocks inside the function`);
          break;
        }
        case 'adv_if': case 'adv_elif': case 'adv_else': {
          const word = cur.type.slice(4);
          emit(`${indent}${word}${word === 'else' ? '' : ` ${val('COND', 'True')}`}:`, cur.id);
          if (cur.inputs?.DO?.block) walk(cur.inputs.DO.block, `${indent}    `);
          else emit(`${indent}    # add blocks inside`);
          break;
        }
        case 'adv_if_is': case 'adv_elif_is': case 'adv_otherwise': {
          emit(`${indent}${cur.type === 'adv_otherwise' ? 'else' : `${cur.type === 'adv_if_is' ? 'if' : 'elif'} robot == "${val('COLOR', 'red')}"`}:`, cur.id);
          if (cur.inputs?.DO?.block) walk(cur.inputs.DO.block, `${indent}    `);
          else emit(`${indent}    # add blocks inside`);
          break;
        }
        case 'adv_fixit': emit(`${indent}serve`, cur.id); break;
        case 'adv_give': emit(`${indent}add ${val('ITEM', 'gold')}`, cur.id); break;
        case 'adv_until': case 'adv_while': {
          const op = val('OP', '>');
          emit(cur.type === 'adv_until' ? `${indent}while not ${val('FACT', 'eggs')} ${op === '=' ? '==' : op} ${val('NUM', '9')}:` : `${indent}while ${val('COND', 'True')}:`, cur.id);
          if (cur.inputs?.DO?.block) walk(cur.inputs.DO.block, `${indent}    `);
          else emit(`${indent}    # add blocks inside the loop`);
          break;
        }
        case 'adv_if_cmp': case 'adv_elif_cmp': {
          const op = val('OP', '>');
          emit(`${indent}${cur.type === 'adv_if_cmp' ? 'if' : 'elif'} ${val('FACT', 'stars')} ${op === '=' ? '==' : op} ${val('NUM', '5')}:`, cur.id);
          if (cur.inputs?.DO?.block) walk(cur.inputs.DO.block, `${indent}    `);
          else emit(`${indent}    # add blocks inside`);
          break;
        }
        case 'adv_let': emit(`${indent}${val('NAME', 'pellets')} = ${val('VALUE', '0')}`, cur.id); break;
        case 'adv_change': { const by = Number(val('BY', '1')) || 0; emit(`${indent}${val('NAME', 'pellets')} ${by < 0 ? '-=' : '+='} ${Math.abs(by)}`, cur.id); break; }
        case 'adv_feed': emit(`${indent}feed ${val('NAME', 'pellets')}`, cur.id); break;
        case 'adv_place_pick': emit(`${indent}place ${val('VALUE', 'body')}`, cur.id); break;
        case 'adv_paint_pick': emit(`${indent}paint ${val('VALUE', 'red')}`, cur.id); break;
        case 'adv_build': emit(`${indent}${val('NAME', 'car')}()`, cur.id); break;
        case 'adv_make': {
          emit(`${indent}def ${val('NAME', 'car')}():`, cur.id);
          if (cur.inputs?.DO?.block) walk(cur.inputs.DO.block, `${indent}    `);
          else emit(`${indent}    # add blocks inside your block`);
          break;
        }
        case 'adv_repeat': {
          emit(`${indent}for i in range(${val('COUNT', '3')}):`, cur.id);
          if (cur.inputs?.DO?.block) walk(cur.inputs.DO.block, `${indent}    `);
          else emit(`${indent}    # add blocks inside the loop`);
          break;
        }
        case 'adv_for': {
          emit(`${indent}for ${val('VAR', 'i')} in range(${val('COUNT', '3')}):`, cur.id);
          if (cur.inputs?.DO?.block) walk(cur.inputs.DO.block, `${indent}    `);
          else emit(`${indent}    # add blocks inside the loop`);
          break;
        }
        default: if (BLOCK_ACT[cur.type]) emit(`${indent}${BLOCK_ACT[cur.type]}`, cur.id);
      }
    }
  };
  // Loose stacks run top to bottom, like reading the workspace.
  // "make a block" stacks always come first, so a block is made before anything builds it.
  const tops = [...(state.blocks?.blocks ?? [])].sort((a, b) => Number(b.type === 'adv_make') - Number(a.type === 'adv_make') || (a.y ?? 0) - (b.y ?? 0) || (a.x ?? 0) - (b.x ?? 0));
  for (const top of tops) walk(top, '');
  return { code: lines.length ? `${lines.join('\n')}\n` : '', ids };
}

/** Which blocks the toolbox offers for the commands a level allows. */
export function toolboxFor(allowed: Command[], names: string[], friendly = false, machines: string[] = [], variables: string[] = [], facts: string[] = []): { kind: 'block'; type: string; fields?: Record<string, string> }[] {
  const out: { kind: 'block'; type: string; fields?: Record<string, string> }[] = [];
  const has = (c: Command) => allowed.includes(c);
  if (has('step')) out.push({ kind: 'block', type: 'adv_step', fields: { AMOUNT: '10' } });
  if (has('distanceTo')) out.push({ kind: 'block', type: 'adv_step', fields: { AMOUNT: `distanceTo ${names.includes('bolt') ? 'bolt' : names[0] ?? 'dock'}` } });
  if (has('turn')) out.push({ kind: 'block', type: 'adv_turn' }, ...(friendly ? [] : [{ kind: 'block' as const, type: 'adv_turn_by', fields: { AMOUNT: '45' } }]));
  if (has('turnTo')) out.push({ kind: 'block', type: 'adv_turnto' });
  if (has('walk')) out.push({ kind: 'block', type: 'adv_walk', fields: { AMOUNT: '1' } });
  for (const a of ['jump', 'climb', 'plank', 'pick', 'drop', 'lay', 'carry'] as const) if (has(a)) out.push({ kind: 'block', type: ACT_BLOCK[a] });
  if (has('add')) for (const item of names) out.push({ kind: 'block', type: friendly ? 'adv_give' : 'adv_add', fields: { ITEM: item } });
  if (has('serve')) out.push({ kind: 'block', type: friendly ? 'adv_fixit' : 'adv_serve' });
  if (has('place')) for (const part of PICK_PARTS) out.push({ kind: 'block', type: friendly ? 'adv_place_pick' : 'adv_place', fields: { VALUE: part } });
  if (has('paint')) out.push(...(friendly ? [{ kind: 'block' as const, type: 'adv_paint_pick', fields: { VALUE: 'red' } }] : [{ kind: 'block' as const, type: 'adv_paint', fields: { VALUE: 'red' } }, { kind: 'block' as const, type: 'adv_paint', fields: { VALUE: 'color' } }]));
  if (has('pack')) out.push({ kind: 'block', type: 'adv_pack' });
  if (has('dig')) out.push({ kind: 'block', type: 'adv_dig', fields: { VALUE: 'i' } });
  if (has('say')) out.push({ kind: 'block', type: 'adv_say', fields: { VALUE: 'count' } });
  const boxes = variables.length ? variables : ['pellets'];
  if (friendly && has('feed')) for (const v of boxes) out.push({ kind: 'block', type: 'adv_feed', fields: { NAME: v } });
  if (friendly && has('set')) for (const v of boxes) out.push({ kind: 'block', type: 'adv_let', fields: { NAME: v, VALUE: '2' } }, { kind: 'block', type: 'adv_change', fields: { NAME: v, BY: '1' } });
  else if (has('set')) out.push({ kind: 'block', type: 'adv_set', fields: { NAME: 'count', VALUE: '0' } }, { kind: 'block', type: 'adv_set', fields: { NAME: 'count', VALUE: 'count + 1' } });
  if (has('assert')) out.push({ kind: 'block', type: 'adv_assert', fields: { VALUE: 'clamp(12) == 9' } });
  if (has('append')) out.push({ kind: 'block', type: 'adv_set', fields: { NAME: 'found', VALUE: '[]' } }, { kind: 'block', type: 'adv_append', fields: { NAME: 'found', VALUE: 'i' } });
  if (has('for') && has('dig')) out.push({ kind: 'block', type: 'adv_each', fields: { VAR: 'item', LIST: 'holes' } });
  if (has('def')) {
    if (friendly) for (const m of machines.length ? machines : ['car']) out.push({ kind: 'block', type: 'adv_make', fields: { NAME: m } }, { kind: 'block', type: 'adv_build', fields: { NAME: m } });
    else out.push({ kind: 'block', type: 'adv_def', fields: { NAME: 'car', PARAMS: 'color' } }, { kind: 'block', type: 'adv_call', fields: { CALL: 'car(red)' } });
  }
  if (has('return')) out.push({ kind: 'block', type: 'adv_return', fields: { VALUE: 'n * 2' } });
  // Explorers: a number to compare (like stars) gets "if stars > 5"; the robot's colour gets "if robot is red".
  const number = friendly && facts.length > 0 && facts[0] !== 'robot' ? facts[0] : null;
  if (has('if')) out.push(number ? { kind: 'block', type: 'adv_if_cmp', fields: { FACT: number, OP: '>', NUM: '5' } } : friendly ? { kind: 'block', type: 'adv_if_is', fields: { COLOR: 'red' } } : { kind: 'block', type: 'adv_if', fields: { COND: 'customer == "monkey"' } });
  if (has('elif')) out.push(number ? { kind: 'block', type: 'adv_elif_cmp', fields: { FACT: number, OP: '<', NUM: '3' } } : friendly ? { kind: 'block', type: 'adv_elif_is', fields: { COLOR: 'blue' } } : { kind: 'block', type: 'adv_elif', fields: { COND: 'customer == "rabbit"' } });
  if (has('else')) out.push({ kind: 'block', type: friendly ? 'adv_otherwise' : 'adv_else' });
  if (has('while')) out.push(number ? { kind: 'block', type: 'adv_until', fields: { FACT: number, OP: '>', NUM: '9' } } : { kind: 'block', type: 'adv_while', fields: { COND: 'count < 3' } });
  if (has('for')) out.push(friendly ? { kind: 'block', type: 'adv_repeat', fields: { COUNT: '3' } } : { kind: 'block', type: 'adv_for', fields: { VAR: 'i', COUNT: '3' } });
  // Explorers: the choice blocks and your own blocks are what those worlds are about, so they come first.
  const choice = (b: { type: string }) => ['adv_if_is', 'adv_elif_is', 'adv_if_cmp', 'adv_elif_cmp', 'adv_otherwise', 'adv_make', 'adv_build', 'adv_until'].includes(b.type);
  return friendly ? [...out.filter(choice), ...out.filter(b => !choice(b))] : out;
}
