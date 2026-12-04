// Step-by-step guidance for every Adventure level: what to do, in order, in a child's words.
// The mission briefing and the code panel show `steps`; `example` teaches the level's new code
// without giving the answer away; `hint2` is the second Power-Up (the first is the level's own
// `hint`, the third is the solution's outline with blanks, made by `outline`).
export type Guide = { steps: string[]; example?: { code: string; says: string }; hint2: string };

/** The reference solution with its numbers and words blanked out: the shape of a working program. */
export function outline(solution: string): string {
  return solution.split('\n').map(line => line
    .replace(/"[^"]*"|'[^']*'/g, '"___"')
    .replace(/(?<![\w.])-?\d+(?:\.\d+)?(?![\w])/g, '___')).join('\n');
}

export const GUIDES: Record<string, Guide> = {
  /* ---------- Robot City (Byte) ---------- */
  'rc-01': {
    steps: ['Find the bolt and the dock. They are straight ahead of Byte.', 'The ruler shows the steps to the bolt. The dock is 18 steps past the bolt.', 'Add them together, write `step` and that number, then press Run.'],
    example: { code: 'step 10', says: 'Byte walks 10 steps forward. Change the number to walk further.' },
    hint2: 'The ruler shows the steps to the next target. Byte passes the bolt on the way, so measure all the way to the dock: it is more than 30.',
  },
  'rc-02': {
    steps: ['Both bolts and the dock are in one straight line.', 'Measure from Byte to the dock with the ruler.', 'One `step` with that number collects both bolts on the way.'],
    hint2: 'You only need one line. Try a number between 35 and 40.',
  },
  'rc-03': {
    steps: ['Walk up to the bolt with `step`.', 'Turn to face the dock with `turn right`.', 'Walk to the dock with another `step`.'],
    example: { code: 'turn right', says: 'Byte spins a quarter turn on the spot. `turn left` spins the other way.' },
    hint2: 'The bolt is 18 steps up. After turning right, the dock is 30 steps away.',
  },
  'rc-04': {
    steps: ['Walk up to the first bolt.', 'Turn right and walk to the second bolt.', 'Turn left and walk up to the dock.'],
    hint2: 'Up 14, turn right, along 20, turn left, up 22.',
  },
  'rc-05': {
    steps: ['Take a few steps up, but stop before the crate.', 'Turn right and step sideways to get past it, landing on the bolt.', 'Turn left and walk up to the dock.'],
    hint2: 'Step 6, turn right, step 10, turn left, step 26.',
  },
  'rc-06': {
    steps: ['The bolt and the dock are on a slanted line.', 'Turn Byte 45 degrees so he faces along that line.', 'Take one long step to pass the bolt and reach the dock.'],
    example: { code: 'turn 45', says: 'Byte turns right by 45 degrees: half a quarter turn. A minus number like `turn -45` turns left.' },
    hint2: 'turn 45, then step 42.',
  },
  'rc-07': {
    steps: ['Make Byte face the bolt with `turnTo bolt`.', 'Step to the bolt. The ruler tells you how far.', 'Do the same for the dock: `turnTo dock`, then step.'],
    example: { code: 'turnTo dock', says: 'Byte turns to face the dock, whatever angle it is.' },
    hint2: 'The bolt is 25 steps away after turnTo bolt. The dock is 30 steps from the bolt.',
  },
  'rc-08': {
    steps: ['Turn to the bolt with `turnTo bolt`.', 'Instead of measuring, write `step distanceTo bolt`.', 'Do the same two lines for the dock.'],
    example: { code: 'step distanceTo dock', says: '`distanceTo dock` is the number of steps to the dock, so Byte walks exactly that far.' },
    hint2: 'Four lines: turnTo bolt, step distanceTo bolt, turnTo dock, step distanceTo dock.',
  },
  'rc-09': {
    steps: ['Byte already faces the bridge and the bolt. Walk straight to the bolt.', 'Turn to the dock.', 'Walk to the dock. Stay off the water!'],
    hint2: 'step distanceTo bolt walks over the bridge to the bolt. Then turnTo dock and step distanceTo dock.',
  },
  'rc-10': {
    steps: ['`bolt` always means the closest bolt you still need.', 'Turn to it and step to it. Repeat that for all three bolts.', 'Finish with the dock.'],
    hint2: 'The same two lines, three times: turnTo bolt, step distanceTo bolt. Then turnTo dock, step distanceTo dock.',
  },
  'rc-11': {
    steps: ['Step past the crate first.', 'Get the bolt beside the bridge.', 'Cross the bridge to the second bolt, then go to the dock.'],
    hint2: 'step 10 clears the crate. Then turnTo bolt, then turnTo bridge to cross, then turnTo bolt again, then the dock.',
  },
  'rc-12': {
    steps: ['Choose any 3 of the 5 bolts.', 'Plan which bridge you will cross. Byte can\'t swim.', 'Finish at the dock.'],
    hint2: 'The three bolts below the canal are closest. Get them with turnTo bolt, then cross bridge2 and go to the dock.',
  },

  /* ---------- Looping Jungle (Gigi) ---------- */
  'lj-01': {
    steps: ['Each log needs the same two moves: `walk 1`, then `jump`.', 'There are 3 logs, so repeat those two moves 3 times.', 'Put them inside `for i in range(3):`, indented by 4 spaces.'],
    example: { code: 'for i in range(3):\n    walk 1', says: 'The indented line runs 3 times, so Gigi walks 3 columns in total.' },
    hint2: 'Line 1: for i in range(3):   Lines 2 and 3, indented: walk 1 and jump.',
  },
  'lj-02': {
    steps: ['The river is 4 columns wide.', 'For each column: lay a `plank`, then `walk 1` onto it.', 'Repeat that 4 times, then walk to the golden leaf.'],
    example: { code: 'plank', says: 'Gigi lays a plank on the river column just in front of her.' },
    hint2: 'A loop that runs 4 times with plank and walk 1 inside. After the loop (not indented), walk 2.',
  },
  'lj-03': {
    steps: ['Each cliff needs `walk 1`, then `climb`.', 'There are 3 cliffs.', 'Put the two moves in a loop that runs 3 times.'],
    example: { code: 'climb', says: 'Gigi climbs up the vine on the wall in front of her and stands on top.' },
    hint2: 'for i in range(3): then walk 1 and climb, both indented.',
  },
  'lj-04': {
    steps: ['Gigi starts under the mango tree.', 'Pick 3 mangoes using a loop.', 'Walk to the basket, `drop` them, then walk to the golden leaf.'],
    example: { code: 'pick\ndrop', says: '`pick` takes one mango from the tree above Gigi. `drop` puts everything she carries into the basket.' },
    hint2: 'Loop 3 times with pick inside. Then (not indented): walk 4, drop, walk 2.',
  },
  'lj-05': {
    steps: ['Press Run and watch where Gigi goes wrong.', 'Look at the `jump` line. Is it indented like the line above it?', 'Only indented lines repeat. Fix the indent and run again.'],
    hint2: 'Put 4 spaces in front of jump so it is inside the loop.',
  },
  'lj-06': {
    steps: ['Look for the part of the path that repeats: a gap, a log, then flat ground.', 'That is: `jump`, `jump`, `walk 1`.', 'Repeat those three moves 3 times.'],
    hint2: 'for i in range(3): with jump, jump, walk 1 inside.',
  },
  'lj-07': {
    steps: ['First, use a loop to bridge the 3 river columns: `plank`, `walk 1`.', 'After the loop (not indented), walk to the log.', 'Jump the log and walk to the golden leaf.'],
    example: { code: 'for i in range(2):\n    walk 1\njump', says: 'The walk repeats twice. The jump is not indented, so it runs once, after the loop.' },
    hint2: 'Loop 3 times: plank, walk 1. Then walk 1, jump, walk 1 with no indent.',
  },
  'lj-08': {
    steps: ['Count the walking before each gap: 0, then 1, then 2, then 3.', '`i` counts the same way: 0, 1, 2, 3.', 'Inside a loop, use `walk i` then `jump`.'],
    example: { code: 'for i in range(3):\n    walk i', says: 'Gigi walks 0, then 1, then 2 columns, because i goes 0, 1, 2.' },
    hint2: 'for i in range(4): with walk i and jump inside.',
  },
  'lj-09': {
    steps: ['Gigi\'s backpack only holds 3 mangoes, but the basket needs 6.', 'One trip is: pick 3 (with a loop), walk 4, drop, walk -4 back.', 'Put that whole trip in an outer loop that runs twice. Then walk to the leaf.'],
    example: { code: 'for j in range(2):\n    for i in range(3):\n        pick', says: 'A loop inside a loop: the inner loop picks 3, and the outer loop does that twice.' },
    hint2: 'Outer loop j (2 times). Inside it: inner loop i (3 times) with pick, then walk 4, drop, walk -4. After everything: walk 6.',
  },
  'lj-10': {
    steps: ['Going up, each cliff needs `climb` then `walk 1`. That happens 3 times.', 'Going down, each gap needs a `jump`. That also happens 3 times.', 'Write two loops, one after the other.'],
    hint2: 'First loop (3 times): climb, walk 1. Second loop (3 times): jump.',
  },
  'lj-11': {
    steps: ['First, bridge the river: `plank` and `walk 1`, 3 times.', 'Then each log needs `walk 1` and `jump`, 3 times.', 'Use two loops.'],
    hint2: 'Loop 1 (3 times): plank, walk 1. Loop 2 (3 times): walk 1, jump.',
  },
  'lj-12': {
    steps: ['Pick all 4 mangoes at the start with a loop.', 'Carry them over both logs: `walk 2`, then `jump`, twice.', 'Drop them in the basket and walk to the leaf.'],
    hint2: 'Loop 4 times: pick. Loop 2 times: walk 2, jump. Then drop and walk 2.',
  },

  /* ---------- Decision Jungle (Milo) ---------- */
  'dj-01': {
    steps: ['Your code runs once for every customer.', 'Use `if customer == "gold":` and put `add banana` under it, indented.', 'Put `serve` at the end with no indent, so every customer gets served.'],
    example: { code: 'if customer == "violet":\n    add berry\nserve', says: 'Only violet customers get a berry. Everyone gets served, because serve is not indented.' },
    hint2: 'Three lines: the if line, add banana (indented), serve (not indented).',
  },
  'dj-02': {
    steps: ['Write one `if` for gold customers with `add banana`.', 'Write a second `if` for teal customers with `add carrot`.', 'End with `serve`, not indented.'],
    hint2: 'if customer == "gold": add banana. if customer == "teal": add carrot. Then serve.',
  },
  'dj-03': {
    steps: ['Gold customers get banana: use an `if`.', 'Everyone else gets mango: use `else:` with `add mango` under it.', 'End with `serve`.'],
    example: { code: 'if customer == "violet":\n    add berry\nelse:\n    add mango', says: 'Violet customers get a berry. Everyone else gets a mango. Exactly one of the two runs.' },
    hint2: 'if gold → add banana. else: → add mango. Then serve.',
  },
  'dj-04': {
    steps: ['Start with `if` for gold customers.', 'Add `elif` for teal customers. Milo only checks it if the customer is not gold.', 'Finish with `else:` for everyone else, then `serve`.'],
    example: { code: 'if customer == "violet":\n    add berry\nelif customer == "coral":\n    add banana\nelse:\n    add mango', says: 'Milo checks from the top and stops at the first check that is true.' },
    hint2: 'if gold → banana. elif teal → carrot. else → mango. Then serve.',
  },
  'dj-05': {
    steps: ['Press Run and see which customer gets the wrong smoothie.', 'Read that customer\'s check letter by letter.', 'Fix the spelling and run again.'],
    hint2: 'Look at "teel". How do you spell teal?',
  },
  'dj-06': {
    steps: ['Use if / elif / else, like before.', 'Under the gold and teal checks, put two `add` lines each.', 'Indent both add lines the same amount, then `serve` at the end.'],
    hint2: 'Gold: add banana, add berry. Teal: add carrot, add mango. Everyone else: add coconut.',
  },
  'dj-07': {
    steps: ['Everyone gets a banana, so write `add banana` with no if.', 'Check the size: `if size == 3:` and add coconut.', 'Then `serve`.'],
    example: { code: 'if size == 2:\n    add berry', says: '`size` is how hungry the customer is, from 1 to 3. The dots above their head show it too.' },
    hint2: 'add banana. if size == 3: add coconut (indented). serve.',
  },
  'dj-08': {
    steps: ['Each customer gets as many fruits as their size, so loop `size` times.', 'Inside the loop, check: teal customers get carrot, everyone else gets banana.', 'After the loop, `serve`.'],
    example: { code: 'for i in range(size):\n    add berry', says: 'Adds one berry for each size point: a size 3 customer gets 3 berries.' },
    hint2: 'for i in range(size): then inside it, if teal → add carrot, else → add banana. serve at the end with no indent.',
  },
  'dj-09': {
    steps: ['Gold customers and coral customers get the same smoothie.', 'Join both checks with `or` in one if line.', 'Use `else:` for everyone else, then `serve`.'],
    example: { code: 'if customer == "violet" or customer == "blue":', says: 'True when the customer is violet, or blue.' },
    hint2: 'if customer == "gold" or customer == "coral": add banana. else: add mango. serve.',
  },
  'dj-10': {
    steps: ['Check for gold customers with an `if`, and add banana.', 'Inside that if, indented once more, check `if size == 3:` and add coconut.', 'Use `else:` for everyone else (berry), then `serve`.'],
    example: { code: 'if customer == "violet":\n    add berry\n    if size == 3:\n        add mango', says: 'The second if is inside the first, so only big violet customers get a mango.' },
    hint2: 'The inner if is indented 4 spaces more than add banana.',
  },
  'dj-11': {
    steps: ['First pick the main fruit with if / elif / else.', 'Then, in a separate if, add coconut for size 3.', 'End with `serve`.'],
    hint2: 'if gold → banana, elif teal → carrot, else → mango. Then a new if size == 3 → coconut. Then serve.',
  },
  'dj-12': {
    steps: ['Read the night market menu carefully.', 'Violet customers get one berry for each size point. Use a loop inside the violet check.', 'Coral customers get two fruits, teal customers a carrot, everyone else a coconut. Then `serve`.'],
    hint2: 'if violet: loop size times adding berry. elif coral: banana and mango. elif teal: carrot. else: coconut.',
  },

  /* ---------- Function Factory (Fix) ---------- */
  'ff-01': {
    steps: ['Write `def car():` to make a new command called car.', 'Under it, indented, put the 5 steps: place body, place wheel, place wheel, paint red, pack.', 'Then write `car()` three times with no indent.'],
    example: { code: 'def wave():\n    paint blue\n    pack\nwave()', says: '`def` teaches Fix a new command. Writing `wave()` runs those steps.' },
    hint2: 'The 6 lines of the def, then car(), car(), car().',
  },
  'ff-02': {
    steps: ['Make one function for a car and one for a plane.', 'A plane is: place body, place wing, place wing, paint blue, pack.', 'Call them in the order on the board: car, plane, car, plane.'],
    hint2: 'def car(): … and def plane(): …, then car(), plane(), car(), plane().',
  },
  'ff-03': {
    steps: ['Add a parameter: `def car(color):`.', 'Inside, write `paint color` instead of a fixed colour.', 'Call `car(red)`, `car(blue)` and `car(yellow)`.'],
    example: { code: 'def wave(color):\n    paint color\nwave(green)', says: 'Inside wave, `color` holds whatever you put in the brackets: here, green.' },
    hint2: 'Change paint red to paint color, then call car three times with different colours.',
  },
  'ff-04': {
    steps: ['Press Run. Which toy comes out the wrong colour?', 'Look at the paint line inside the function.', 'Make it use the parameter, then run again.'],
    hint2: 'paint green always paints green. Use paint color.',
  },
  'ff-05': {
    steps: ['Give the function two parameters: `def car(color, wheels):`.', 'Place the body, then loop `wheels` times to place each wheel.', 'Paint, pack, then call it 4 times with the colours and wheels on the board.'],
    example: { code: 'def toy(color, n):\n    for i in range(n):\n        place gear', says: 'Two values go in: toy(red, 3) places 3 gears.' },
    hint2: 'car(red, 2), car(blue, 4), car(green, 2), car(yellow, 4).',
  },
  'ff-06': {
    steps: ['`wheels(n)` is already started: it places n wheels.', 'Make `robot(color)`: body, gear, light, `wheels(2)`, paint, pack.', 'Make `truck(color)`: body, `wheels(4)`, paint, pack. Then build the 3 orders.'],
    example: { code: 'def robot(color):\n    wheels(2)', says: 'A function can call another function, like wheels(2).' },
    hint2: 'Calls at the end: robot(red), truck(blue), robot(green).',
  },
  'ff-07': {
    steps: ['Fix `wheels_for` so it returns 2 wheels for every axle: `return axles * 2`.', 'Make `truck(color, axles)` that loops `range(wheels_for(axles))` to place wheels.', 'Build the 3 trucks: 2, 3 and 2 axles.'],
    example: { code: 'def double(n):\n    return n * 2', says: '`return` sends a value back. double(3) gives 6.' },
    hint2: 'truck(red, 2), truck(blue, 3), truck(green, 2).',
  },
  'ff-08': {
    steps: ['Make `color_for(size)`: if size is big, return red. Otherwise return blue.', 'Make `car(size)` that paints `color_for(size)`.', 'Build the cars in order: big, small, small, big.'],
    hint2: 'def color_for(size): if size == big: return red, then return blue on the next line (not inside the if).',
  },
  'ff-09': {
    steps: ['Make `robot(color)` that builds and packs one robot.', 'Use a `for` loop to call it 6 times.', 'Every robot is blue.'],
    hint2: 'for i in range(6): robot(blue).',
  },
  'ff-10': {
    steps: ['Make `car(color)` and `plane(color)`.', 'Look at the board: the order goes car, plane, car, plane, car, plane.', 'Call each with the right colour.'],
    hint2: 'car(red), plane(blue), car(yellow), plane(green), car(blue), plane(red).',
  },
  'ff-11': {
    steps: ['Make a `wheels(n)` helper first.', 'Make `robot`, `truck` and `plane`, each with a colour.', 'Build the 5 orders in the order on the board.'],
    hint2: 'robot(yellow), truck(red), plane(green), robot(blue), truck(green).',
  },
  'ff-12': {
    steps: ['Each colour on the board gets a car and a plane.', 'Make `car(color)` and `plane(color)`.', 'Make `parade(color)` that calls both, then call parade for each colour.'],
    hint2: 'parade(red), parade(blue), parade(yellow), parade(green).',
  },

  /* ---------- Treasure Grove (Nova) ---------- */
  'tg-01': {
    steps: ['Find the gem and the shell in the hollows.', 'Read the number under each one. The first hollow is 0, not 1!', 'Write `dig` and the number for each.'],
    example: { code: 'dig 2', says: 'Nova digs in hollow number 2: the third one, because counting starts at 0.' },
    hint2: 'The gem is in hollow 3 and the shell is in hollow 0.',
  },
  'tg-02': {
    steps: ['`len(holes)` is how many hollows there are.', 'Loop `i` over `range(len(holes))`.', 'Inside the loop, `dig i`.'],
    example: { code: 'for i in range(len(holes)):', says: 'i takes every hollow number: 0, 1, 2… up to the last one, however many there are.' },
    hint2: 'Two lines: for i in range(len(holes)): and dig i (indented).',
  },
  'tg-03': {
    steps: ['Make your own list of the hollow numbers on the map: `plan = [1, 2, 5, 6, 7]`.', 'Loop over it: `for h in plan:`.', 'Inside, `dig h`.'],
    example: { code: 'plan = [0, 3]\nfor h in plan:\n    dig h', says: 'A list holds several values in order. The loop digs hollow 0, then hollow 3.' },
    hint2: 'plan = [1, 2, 5, 6, 7], then for h in plan: dig h.',
  },
  'tg-04': {
    steps: ['Loop over every hollow number `i`.', '`holes[i]` is what is in hollow i. Check if it is "acorn".', 'Only dig when it is.'],
    example: { code: 'if holes[2] == "gem":', says: '`holes[2]` is what is in hollow 2. Compare it with a word in quotes.' },
    hint2: 'for i in range(len(holes)): if holes[i] == "acorn": dig i.',
  },
  'tg-05': {
    steps: ['Press Run. What does Nova dig up?', 'Compare the numbers in `plan` with the numbers under the gems.', 'Lists count from 0. Fix each number.'],
    hint2: 'Every number is one too big. The gems are in hollows 0, 2 and 4.',
  },
  'tg-06': {
    steps: ['Make a counter: `count = 0`.', 'Loop over every item in holes. If it is "acorn", add 1: `count = count + 1`.', 'After the loop, `say count`.'],
    example: { code: 'total = 0\ntotal = total + 1', says: 'A variable is a name that holds a value. Now total holds 1.' },
    hint2: 'count = 0, then for item in holes: if item == "acorn": count = count + 1. Then say count with no indent.',
  },
  'tg-07': {
    steps: ['Start an empty list: `gems = []`.', 'Loop over every hollow number i. When `holes[i]` is "gem", add i to the list: `gems.append(i)`.', 'After the loop, `say gems`.'],
    example: { code: 'found = []\nfound.append(4)', says: 'Now found is [4]. append adds to the end of a list.' },
    hint2: 'Use range(len(holes)) so you know each hollow number i.',
  },
  'tg-08': {
    steps: ['Start with an empty word: `word = ""`.', 'For each item in holes, add its first letter: `word = word + item[0]`.', 'After the loop, `say word`.'],
    example: { code: 'name = "nova"\nsay name[0]', says: 'Words are lists of letters. `name[0]` is "n". `"a" + "b"` is "ab".' },
    hint2: 'Three lines plus say: word = "", for item in holes:, word = word + item[0], say word.',
  },
  'tg-09': {
    steps: ['Loop over every hollow number i.', 'Check how long the name is: `len(holes[i]) > 5`.', 'Dig when it is longer than 5 letters.'],
    example: { code: 'len("acorn")', says: 'That is 5: acorn has 5 letters.' },
    hint2: 'for i in range(len(holes)): if len(holes[i]) > 5: dig i.',
  },
  'tg-10': {
    steps: ['`wanted` is a list of what Nova needs.', 'Loop over every hollow number i.', 'Dig when `holes[i] in wanted`.'],
    example: { code: 'if "gem" in wanted:', says: '`in` is True when the list has that item.' },
    hint2: 'for i in range(len(holes)): if holes[i] in wanted: dig i.',
  },
  'tg-11': {
    steps: ['Make `count = 0` for the acorns.', 'Loop over every hollow i. If "berry" is in its name, dig it.', 'Also count the acorns. After the loop, `say count`.'],
    hint2: 'Two separate ifs inside the loop: one digs berries, one counts acorns.',
  },
  'tg-12': {
    steps: ['Start an empty list `kinds = []`.', 'For each item in holes: if it is `not in` kinds yet, append it.', 'After the loop, `say kinds`.'],
    example: { code: 'if "gem" not in kinds:', says: '`not in` is True when the list does not have that item yet.' },
    hint2: 'kinds = [], for item in holes:, if item not in kinds:, kinds.append(item), say kinds.',
  },

  /* ---------- Little Coders · Robot City Hops (Byte) ---------- */
  'lr-01': {
    steps: ['Find the charger.', 'Tap the → arrow once for every tile Byte must hop.', 'Press Play!'],
    example: { code: '→ →', says: 'Each → arrow makes Byte hop one tile to the right.' },
    hint2: 'Tap → two times, then press Play.',
  },
  'lr-02': {
    steps: ['Count the tiles from Byte to the charger.', 'Tap → that many times. Byte picks up the bolts on the way.', 'Press Play!'],
    hint2: 'There are five tiles to hop. Tap → five times.',
  },
  'lr-03': {
    steps: ['The charger is on the left this time.', 'Use the ← arrow.', 'Count the tiles, then press Play!'],
    example: { code: '←', says: 'The ← arrow makes Byte hop one tile to the left.' },
    hint2: 'Tap ← three times.',
  },
  'lr-04': {
    steps: ['Byte cannot step up onto a higher tile.', 'Hop → to the tile in front of the high one, then use the ↗ jump arrow.', 'Then hop → to the charger.'],
    example: { code: '↗', says: 'The ↗ arrow makes Byte jump up onto a tile that is one higher.' },
    hint2: 'Tap → then ↗ then → then →.',
  },
  'lr-05': {
    steps: ['Every stair is one tile higher.', 'Tap ↗ once for each stair.', 'Then hop → to the charger.'],
    hint2: 'Tap ↗ three times, then → once.',
  },
  'lr-06': {
    steps: ['Jump ↗ up onto the high tiles.', 'Use → to walk along and to step down. Stepping down is easy!', 'Jump ↗ up again to reach the charger.'],
    hint2: 'Tap ↗ → → → ↗, then press Play.',
  },
  'lr-07': {
    steps: ['Go ← left to the bolt first.', 'The bolt tile is higher, so use ↖ to jump up-left onto it.', 'Then hop → all the way to the charger.'],
    example: { code: '↖', says: 'The ↖ arrow jumps Byte up and to the left.' },
    hint2: '← ← ↖, then → five times.',
  },
  'lr-08': {
    steps: ['Look at each next tile before you choose: same height or lower? Use →. One higher? Use ↗.', 'Go up the hill, down into the dip, then up again.', 'Collect all three bolts on the way to the charger.'],
    hint2: '→ ↗ ↗ → → → ↗ ↗',
  },

  /* ---------- Little Coders · Compass Canyon (Dash) ---------- */
  'cc-01': {
    steps: ['Find the carrot basket.', 'Tap → once for each square Dash must hop.', 'Press Play!'],
    example: { code: '→ →', says: 'Each → arrow moves Dash one square to the right.' },
    hint2: 'Tap → three times, then press Play.',
  },
  'cc-02': {
    steps: ['The basket is above Dash.', 'Use the ↑ arrow to hop up.', 'Count the squares, then press Play!'],
    example: { code: '↑', says: 'The ↑ arrow moves Dash one square up.' },
    hint2: 'Tap ↑ three times.',
  },
  'cc-03': {
    steps: ['The basket is below Dash.', 'Use the ↓ arrow to hop down.', 'Count the squares, then press Play!'],
    example: { code: '↓', says: 'The ↓ arrow moves Dash one square down.' },
    hint2: 'Tap ↓ three times.',
  },
  'cc-04': {
    steps: ['First hop → to the carrot.', 'Then turn the corner with ↓.', 'Keep going ↓ to the basket.'],
    hint2: 'Tap → → → then ↓ ↓.',
  },
  'cc-05': {
    steps: ['The basket is on the left, so use ←.', 'Hop ← all the way to the corner.', 'Then hop ↓ down to the basket.'],
    example: { code: '←', says: 'The ← arrow moves Dash one square to the left.' },
    hint2: 'Tap ← four times, then ↓ two times.',
  },
  'cc-06': {
    steps: ['Dash cannot hop through a rock.', 'Go ↑ above the rock and → along the top.', 'Then hop ↓ back down and → to the basket.'],
    hint2: 'Tap → ↑ → → ↓ →.',
  },
  'cc-07': {
    steps: ['The carrots go up like stairs.', 'Each stair is ↑ then →.', 'After the last carrot, hop → to the basket.'],
    hint2: 'Tap ↑ → ↑ → ↑ → →.',
  },
  'cc-08': {
    steps: ['Look for the path between the rocks.', 'Go ↑ up first, all the way to the carrot.', 'Then follow the carrots → and ↑ to the basket.'],
    hint2: 'Tap ↑ ↑ ↑ → → ↑ → → →.',
  },

  /* ---------- Little Coders · Looping Jungle Jr (Gigi) ---------- */
  'lj-jr-01': {
    steps: ['Tap the Repeat button. A purple Repeat box appears.', 'Tap → once. It goes inside the box.', 'Tap + until the box says ×5, then tap Done and Play!'],
    example: { code: '[3 →]', says: 'A Repeat box does the arrows inside it again and again. This one hops right 3 times.' },
    hint2: 'Make a Repeat box with one → inside, set to ×5.',
  },
  'lj-jr-02': {
    steps: ['Every stair needs a ↗ jump.', 'Put ↗ in a Repeat box, one time for each stair.', 'After the box, add → to reach the leaf.'],
    hint2: 'Repeat ×3 with ↗ inside, then →.',
  },
  'lj-jr-03': {
    steps: ['Look at the path: hop, jump, hop, jump…', 'Put → and ↗ inside one Repeat box.', 'Count how many times the pattern happens.'],
    example: { code: '[2 → ↗]', says: 'Two arrows in a Repeat box: Gigi hops, jumps, hops, jumps.' },
    hint2: 'Repeat ×3 with → and ↗ inside.',
  },
  'lj-jr-04': {
    steps: ['Going down only needs →.', 'Put → in a Repeat box.', 'Count the tiles down to the leaf.'],
    hint2: 'Repeat ×4 with → inside.',
  },
  'lj-jr-05': {
    steps: ['Use a Repeat box for the three stairs.', 'Tap Done to close the box.', 'Then add → → after it, outside the box.'],
    hint2: 'Repeat ×3 with ↗, then → →.',
  },
  'lj-jr-06': {
    steps: ['Each bump is: jump up ↗, then step down →.', 'Put both arrows in a Repeat box.', 'Count the bumps.'],
    hint2: 'Repeat ×3 with ↗ and → inside.',
  },
  'lj-jr-07': {
    steps: ['The path is very long: 8 hops!', 'A Repeat box can count to 5, so put two → inside.', 'Two hops, four times, makes 8.'],
    hint2: 'Repeat ×4 with → → inside.',
  },
  'lj-jr-08': {
    steps: ['Going up the mountain, use a Repeat box with ↗.', 'Tap Done, then add a second Repeat box for going down with →.', 'Count the steps up and the steps down.'],
    hint2: 'Repeat ×3 with ↗, then Repeat ×3 with →.',
  },

  /* ---------- Little Coders · Bug Workshop (Fix) ---------- */
  'bw-01': {
    steps: ['Press Play and watch Fix.', 'The arrow that goes wrong turns red. Tap it to choose it.', 'Tap the right arrow to swap it in, then Play again.'],
    example: { code: '→ ↑ →', says: 'A bug is a mistake in the plan. Here the ↑ should be →.' },
    hint2: 'The middle arrow is wrong. Swap it for →.',
  },
  'bw-02': {
    steps: ['Press Play. Where does Fix end up?', 'The toolbox is down. Find the arrow that points the wrong way.', 'Tap it, then tap ↓ to swap it.'],
    hint2: 'The last arrow should be ↓, not ↑.',
  },
  'bw-03': {
    steps: ['Press Play. Fix stops one square too early.', 'An arrow is missing at the end.', 'Tap ↓ to add it, then Play.'],
    hint2: 'Add one more ↓ at the end.',
  },
  'bw-04': {
    steps: ['Press Play. Fix goes too far.', 'Count the squares to the toolbox. One → is extra.', 'Tap one →, then tap the red × to take it out.'],
    hint2: 'The plan should be → → ↑.',
  },
  'bw-05': {
    steps: ['Press Play. Fix crashes into the crate.', 'Fix should go ↑ before the crate.', 'Swap the second arrow for ↑ and the third for →.'],
    hint2: 'The plan should be → ↑ → → ↓ →.',
  },
  'bw-06': {
    steps: ['Press Play. Fix reaches the toolbox but misses the gear.', 'The gear is at the top. Fix must go ↑ sooner.', 'Swap the last two arrows.'],
    hint2: 'The plan should be ↑ → ↑ →.',
  },
  'bw-07': {
    steps: ['Press Play. Fix stops before the toolbox.', 'The Repeat block needs a bigger number.', 'Tap + until Fix reaches the toolbox.'],
    hint2: 'Count 5 squares: make it Repeat 5 times.',
  },
  'bw-08': {
    steps: ['Press Play and find the first bug.', 'Fix it, then press Play again.', 'Find and fix the second bug too.'],
    hint2: 'Fix should go ↑ three times first, then → five times.',
  },

  /* ---------- Little Coders · Banana Grove (Milo) ---------- */
  'bg-01': {
    steps: ['Tap → to walk Milo to the bananas.', 'Tap the hand to grab them.', 'Walk on to the basket and press Play.'],
    example: { code: 'R G', says: 'Step onto the bananas, then grab them.' },
    hint2: 'Try → → ✋ → →.',
  },
  'bg-02': {
    steps: ['Walk to the first bunch and grab it.', 'Walk to the second bunch and grab it.', 'Walk to the basket.'],
    hint2: 'Try → ✋ → → ✋ →.',
  },
  'bg-03': {
    steps: ['Look at the colours. Yellow bananas are ready.', 'Grab the yellow ones only.', 'Walk past the green one, then go to the basket.'],
    hint2: 'Do not grab on the middle bunch. Try → ✋ → → ✋ →.',
  },
  'bg-04': {
    steps: ['Milo will try this plan two times.', 'The first time the banana is yellow. The next time it is green!', 'Use the green "if" tile: it grabs only yellow bananas.'],
    example: { code: 'R Y', says: 'The "if" tile checks first. Yellow? Grab it. Green? Leave it.' },
    hint2: 'Try → → if → →.',
  },
  'bg-05': {
    steps: ['Each try, a different bunch is yellow.', 'Put an "if" tile on both bunches.', 'Then walk to the basket.'],
    hint2: 'Try → if → → if →.',
  },
  'bg-06': {
    steps: ['There are four bunches in a row.', 'Make a Repeat box with → and the "if" tile inside.', 'Repeat it 4 times, then step to the basket.'],
    hint2: 'Repeat 4 times: → and if. Then one more →.',
  },
  'bg-07': {
    steps: ['The bananas are up the path.', 'Repeat 2 times: ↑ and the "if" tile.', 'Then walk → → to the basket.'],
    hint2: 'Repeat 2 times: ↑ and if. Then → →.',
  },
  'bg-08': {
    steps: ['Check the three bunches along the bottom with Repeat.', 'Go up ↑ ↑ and step → to the last bunch.', 'Check it with "if", then step to the basket.'],
    hint2: 'Repeat 3 times: → and if. Then ↑ ↑ → if →.',
  },

  /* ---------- Code Explorers · Robot City Blocks (Byte) ---------- */
  'rb-01': {
    steps: ['Tap the ruler to see how far the dock is.', 'Drag a `step` block into the white space.', 'Type that number into the step block, then press Run.'],
    example: { code: 'step 10', says: 'Byte walks forward 10 steps.' },
    hint2: 'The dock is 30 steps ahead. One `step 30` block does it.',
  },
  'rb-02': {
    steps: ['Step up to the bolt.', 'Snap a `turn right` block under it.', 'Step on to the dock.'],
    example: { code: 'turn right', says: 'Byte turns a quarter turn to the right, without moving.' },
    hint2: 'Try `step 20`, `turn right`, `step 30`.',
  },
  'rb-03': {
    steps: ['Step up to the first bolt.', 'Turn right and step along to below the second bolt.', 'Turn left and step up to the dock.'],
    hint2: 'Try `step 15`, `turn right`, `step 20`, `turn left`, `step 20`.',
  },
  'rb-04': {
    steps: ['Drag a `repeat` block and set it to 3 times.', 'Put one stair inside: step 10, turn right, step 10, turn left.', 'Press Run and watch Byte climb.'],
    example: { code: 'for i in range(3):\n    step 10', says: 'The blocks inside repeat run 3 times.' },
    hint2: 'Inside repeat 3 times: `step 10`, `turn right`, `step 10`, `turn left`.',
  },
  'rb-05': {
    steps: ['Each side of the walk is: step 30, then turn right.', 'Put those two blocks inside a repeat block.', 'How many sides does Byte walk? Set the repeat number.'],
    hint2: 'Repeat 3 times: `step 30`, `turn right`.',
  },
  'rb-06': {
    steps: ['Drag a `turnTo` block and pick bolt1 from its menu.', 'Measure with the ruler and add a step block.', 'Do the same again for the dock.'],
    example: { code: 'turnTo dock', says: 'Byte turns to face the dock, whichever way it is.' },
    hint2: '`turnTo bolt1`, `step 40`, `turnTo dock`, `step 30`.',
  },
  'rb-07': {
    steps: ['Build one stair inside a repeat block.', 'Set repeat to 4 times for 4 stairs.', 'Add one more step block after the repeat to reach the dock.'],
    hint2: 'Repeat 4 times: `step 10`, `turn right`, `step 10`, `turn left`. Then `step 10`.',
  },
  'rb-08': {
    steps: ['Climb two stairs with a repeat block.', 'Then use `turnTo` to face the dock.', 'Measure the last step: it passes the last bolt on the way.'],
    hint2: 'Repeat 2 times: the stair. Then `turnTo dock` and `step 25`.',
  },

  /* ---------- Code Explorers · Looping Jungle (Gigi) ---------- */
  'le-01': {
    steps: ['Drag a `walk` block into the white space. Gigi walks up to the log.', 'Snap a `jump` block under it to hop the log.', 'Snap one more `walk` block under that, then press Run.'],
    example: { code: 'walk 1\njump', says: 'Gigi walks one column, then hops over the log.' },
    hint2: '`walk 1`, `jump`, `walk 1`.',
  },
  'le-02': {
    steps: ['Drag a `repeat` block into the white space.', 'Put `walk 1` and `jump` inside it.', 'Set the number to how many logs there are, then Run.'],
    example: { code: 'for i in range(3):\n    walk 1\n    jump', says: 'Walk and jump, three times over.' },
    hint2: 'Repeat 3 times: `walk 1`, `jump`.',
  },
  'le-03': {
    steps: ['Count the gaps in the river.', 'Put one `jump` block inside a repeat block.', 'Set the repeat number to the number of gaps.'],
    hint2: 'Repeat 4 times: `jump`.',
  },
  'le-04': {
    steps: ['Inside a repeat: `plank`, then `walk 1`.', 'Repeat until the bridge reaches the far bank.', 'After the repeat, walk on to the golden leaf.'],
    example: { code: 'plank\nwalk 1', says: 'Lay a plank, then step onto it.' },
    hint2: 'Repeat 4 times: `plank`, `walk 1`. Then `walk 2`.',
  },
  'le-05': {
    steps: ['Each cliff is: `walk 1`, then `climb`.', 'Put those two blocks inside a repeat block.', 'Set it to the number of cliffs.'],
    hint2: 'Repeat 3 times: `walk 1`, `climb`.',
  },
  'le-06': {
    steps: ['Repeat `pick` 3 times to fill Gigi\'s backpack.', 'After the repeat, walk to the basket and `drop`.', 'Then walk on to the golden leaf.'],
    hint2: 'Repeat 3 times: `pick`. Then `walk 4`, `drop`, `walk 2`.',
  },
  'le-07': {
    steps: ['Look for the part of the path that repeats.', 'One part is: jump the gap, jump the log, walk 1.', 'Put those three blocks inside a repeat block.'],
    hint2: 'Repeat 3 times: `jump`, `jump`, `walk 1`.',
  },
  'le-08': {
    steps: ['First repeat: build the bridge with `plank` and `walk 1`.', 'Second repeat, under the first: `walk 1` and `jump` for each log.', 'Count the gaps and the logs to set each number.'],
    hint2: 'Repeat 3 times: `plank`, `walk 1`. Then repeat 3 times: `walk 1`, `jump`.',
  },

  /* ---------- Code Explorers · Byte's Fix-it Shop ---------- */
  'fs-01': {
    steps: ['Drag an `if robot is` block into the white space. Leave it on red.', 'Put an `add oil` block inside it.', 'Snap a `fix it!` block under the if block, not inside it. Then press Run.'],
    example: { code: 'if robot == "red":\n    add oil', says: 'Only red robots get oil. The other robots skip it.' },
    hint2: '`if robot is red`: `add oil`. Then `fix it!` under the if block.',
  },
  'fs-02': {
    steps: ['Make the red check, just like last time.', 'Snap a second `if robot is` block under it. Change its colour to blue.', 'Put `add battery` inside the blue check, then `fix it!` at the bottom.'],
    hint2: '`if robot is red`: `add oil`. `if robot is blue`: `add battery`. Then `fix it!`.',
  },
  'fs-03': {
    steps: ['Make the red check with `add oil` inside.', 'Snap an `else` block right under it. Put `add gear` inside.', 'Snap `fix it!` at the bottom.'],
    example: { code: 'if robot == "red":\n    add oil\nelse:\n    add gear', says: 'Red robots get oil. Every other robot gets a gear.' },
    hint2: '`if robot is red`: `add oil`. `else`: `add gear`. Then `fix it!`.',
  },
  'fs-04': {
    steps: ['Start with the red check.', 'Snap an `else if robot is` block under it, set to blue.', 'Snap an `else` block under that for every other robot, then `fix it!`.'],
    hint2: '`if robot is red`: `add oil`. `else if robot is blue`: `add battery`. `else`: `add gear`. Then `fix it!`.',
  },
  'fs-05': {
    steps: ['Press Run and watch which robot gets the wrong part.', 'Compare each colour in the blocks with the repair list.', 'Change the wrong colour with its menu, then Run again.'],
    hint2: 'Batteries are for blue robots, but the else if block checks for green. Change green to blue.',
  },
  'fs-06': {
    steps: ['Make the checks: red, else if blue, else.', 'Stack two `add` blocks inside the red check and two inside the blue check.', 'Put one `add gear` inside else, then `fix it!` at the bottom.'],
    hint2: 'Red: `add oil`, `add bolt`. Blue: `add battery`, `add spring`. Else: `add gear`.',
  },
  'fs-07': {
    steps: ['Make an `if robot is yellow` check and an `else` block.', 'Inside the yellow check, put a `repeat` block set to 3, with `add bolt` inside.', 'Put `add oil` inside else, then `fix it!` at the bottom.'],
    example: { code: 'for i in range(3):\n    add bolt', says: 'Three bolts with just two blocks.' },
    hint2: '`if robot is yellow`: repeat 3 times `add bolt`. `else`: `add oil`. Then `fix it!`.',
  },
  'fs-08': {
    steps: ['Read the repair list: red, blue, and every other robot.', 'Make the checks: if red, else if blue, else.', 'Blue robots need 3 batteries: use a repeat block. Then `fix it!`.'],
    hint2: 'Red: `add oil`. Blue: repeat 3 times `add battery`. Else: `add gear`. Then `fix it!`.',
  },

  /* ---------- Code Explorers · Function Factory (Fix) ---------- */
  'fb-01': {
    steps: ['Drag a `make a block called car` block into the white space.', 'Snap the car steps inside it: `place body`, `place wheel`, `place wheel`, `paint red`, `pack`.', 'Under it, on its own, put `build car` three times. Then press Run.'],
    example: { code: 'def car():\n    place body\ncar()', says: 'The make block holds the steps. build car does them.' },
    hint2: 'Inside the car block: body, wheel, wheel, paint red, pack. Then `build car`, `build car`, `build car`.',
  },
  'fb-02': {
    steps: ['Make the car block, just like last time.', 'Drag a `repeat` block into the space and set it to 5.', 'Put `build car` inside the repeat, then Run.'],
    hint2: 'Make the car block. Then repeat 5 times: `build car`.',
  },
  'fb-03': {
    steps: ['Make a car block: body, two wheels, paint red, pack.', 'Make a plane block: body, two wings, paint blue, pack.', 'Then build car, build plane, build car, build plane.'],
    hint2: 'Two make blocks. Then `build car`, `build plane`, `build car`, `build plane`.',
  },
  'fb-04': {
    steps: ['Press Run and look at the first plane Fix packs.', 'Compare it with the plane on the order board.', 'Add the missing part inside the plane block, then Run again.'],
    hint2: 'The plane block has only one wing. Snap one more `place wing` under the first one.',
  },
  'fb-05': {
    steps: ['Make a robot block.', 'Inside: body, gear, light, wheel, wheel, paint green, pack.', 'Then repeat 4 times: `build robot`.'],
    hint2: 'Seven steps in the robot block, then repeat 4 times: `build robot`.',
  },
  'fb-06': {
    steps: ['Make a car block and a plane block.', 'Drag in a repeat block and set it to 3.', 'Put `build car` and `build plane` inside it.'],
    hint2: 'Repeat 3 times: `build car`, `build plane`.',
  },
  'fb-07': {
    steps: ['Make a car block and a plane block.', 'First repeat: 3 times `build car`.', 'Second repeat, under the first: 4 times `build plane`.'],
    hint2: 'Repeat 3 times: `build car`. Then repeat 4 times: `build plane`.',
  },
  'fb-08': {
    steps: ['Make three blocks: robot, car and plane.', 'Repeat 2 times: `build robot`.', 'Then repeat 2 times: `build car`, `build plane`.'],
    hint2: 'Robot: body, gear, light, two wheels, paint green, pack. Then the two repeats.',
  },

  /* ---------- Code Explorers · Coral Reef (Finn) ---------- */
  'cr-01': {
    steps: ['Drag a `set pellets to 2` block into the white space. Now the pellets box holds 2.', 'Snap `feed pellets` under it. Each feed gives the fish at the front 2 pellets.', 'Feed all three fish, then press Run.'],
    example: { code: 'pellets = 2\nfeed pellets', says: 'The box holds 2, so the fish gets 2 pellets.' },
    hint2: 'One `set pellets to 2` block, then three `feed pellets` blocks under it.',
  },
  'cr-02': {
    steps: ['Set pellets to 3.', 'Drag in a `repeat` block and set it to 4, one for each fish.', 'Put `feed pellets` inside the repeat, then Run.'],
    hint2: 'Set pellets to 3. Then repeat 4 times: `feed pellets`.',
  },
  'cr-03': {
    steps: ['Press Run and watch the first fish. Is it full?', 'Count how many pellets each fish wants.', 'Change the number in the `set pellets to` block, then Run again.'],
    hint2: 'Each fish wants 4. Change set pellets to 2 into set pellets to 4.',
  },
  'cr-04': {
    steps: ['Set pellets to 1 and feed the first fish.', 'Snap in `change pellets by 1`. Now the box holds 2. Feed the next fish.', 'Change and feed one more time for the third fish.'],
    example: { code: 'pellets = 1\nfeed pellets\npellets += 1', says: 'After the change, the box holds 2.' },
    hint2: 'Set pellets to 1, feed, change by 1, feed, change by 1, feed.',
  },
  'cr-05': {
    steps: ['Set pellets to 1.', 'Drag in a repeat block and set it to 5.', 'Inside the repeat: `feed pellets`, then `change pellets by 1`.'],
    hint2: 'Repeat 5 times: feed pellets, then change pellets by 1. The box grows each time round.',
  },
  'cr-06': {
    steps: ['The first fish wants 5, so set pellets to 5.', 'Inside a repeat 5 times: feed pellets.', 'Then change pellets by -1, so the box gets smaller each time.'],
    hint2: 'Set pellets to 5. Repeat 5 times: feed pellets, change pellets by -1.',
  },
  'cr-07': {
    steps: ['How many more does each fish want than the one before? That is your change.', 'Set pellets to 2.', 'Repeat 4 times: feed pellets, then change pellets by 2.'],
    hint2: '2, 4, 6, 8 goes up by 2 each time: change pellets by 2.',
  },
  'cr-08': {
    steps: ['The fish come in pairs: 3, 3, then 4, 4, then 5, 5.', 'Set pellets to 3.', 'Repeat 3 times: feed pellets two times, then change pellets by 1.'],
    hint2: 'Inside the repeat: feed pellets, feed pellets, change pellets by 1.',
  },

  /* ---------- Code Explorers · Potion Tower (Luna) ---------- */
  'pt-01': {
    steps: ['Drag an `if stars > 5` block into the white space. The > sign means "more than".', 'Put `give gold potion` inside it.', 'Snap an `else` block under it, put `give silver potion` inside, then Run.'],
    example: { code: 'if stars > 5:\n    add gold', says: 'A card with 7 stars gets gold. A card with 3 stars does not.' },
    hint2: 'If stars > 5: give gold potion. Else: give silver potion.',
  },
  'pt-02': {
    steps: ['Drag in an `if` block and change the sign to <, "less than".', 'Set the number to 4, and put `give silver potion` inside.', 'Snap an `else` under it with `give gold potion`.'],
    hint2: 'If stars < 4: give silver potion. Else: give gold potion.',
  },
  'pt-03': {
    steps: ['Drag in an `if` block and change the sign to =, "exactly".', 'Set the number to 3, and put `give ruby potion` inside.', 'Snap an `else` under it with `give silver potion`.'],
    hint2: 'If stars = 3: give ruby potion. Else: give silver potion.',
  },
  'pt-04': {
    steps: ['Press Run. Who got the wrong potion?', 'Read the spell board: more than 6 gets gold.', 'Which way should the sign point? Fix it, then Run again.'],
    hint2: 'The if block says stars < 6. Change the sign to >.',
  },
  'pt-05': {
    steps: ['Start with `if stars > 7` and give gold inside.', 'Snap `else if stars < 3` right under it and give ruby inside.', 'Finish with `else` and give silver.'],
    hint2: 'If stars > 7: gold. Else if stars < 3: ruby. Else: silver.',
  },
  'pt-06': {
    steps: ['A card with exactly 5 must get gold too.', 'Is 5 more than 5? No! Which number is 5 more than?', 'Use if stars > 4 for gold, else silver.'],
    hint2: '5 or more is the same as more than 4: if stars > 4, give gold.',
  },
  'pt-07': {
    steps: ['First check for the special card: `if stars = 10`, give ruby.', 'Then `else if stars > 5`, give gold.', 'Then `else`, give silver.'],
    hint2: 'Check 10 first, or the 10-star cards get gold (10 is more than 5).',
  },
  'pt-08': {
    steps: ['Check the biggest group first: `if stars > 8`, ruby.', 'Then `else if stars > 4`, gold.', 'Then `else`, silver. Watch the 8 and the 4!'],
    hint2: 'An 8 is not more than 8, so it gets gold. A 4 is not more than 4, so it gets silver.',
  },

  /* ---------- Code Explorers · Lucky Coop (Lucky) ---------- */
  'lc-01': {
    steps: ['Today Lucky lays 2 eggs every time.', 'How many lays make 6 eggs? 2 + 2 + 2.', 'Put `lay eggs` inside a repeat block, set it to that number, then Run.'],
    hint2: 'Repeat 3 times: lay eggs.',
  },
  'lc-02': {
    steps: ['Lucky lays 1, 2 or 3 eggs. Each day is different!', 'Drag in a `repeat until eggs > 5` block. It keeps going until the basket has more than 5.', 'Put `lay eggs` inside it, then Run. Watch all three days.'],
    example: { code: 'while not eggs > 5:\n    lay', says: 'Lucky keeps laying until there are more than 5 eggs, however lucky she is.' },
    hint2: 'Repeat until eggs > 5: lay eggs. Just two blocks.',
  },
  'lc-03': {
    steps: ['The basket needs at least 10 eggs now.', 'At least 10 is the same as more than 9.', 'Use repeat until eggs > 9 with lay eggs inside.'],
    hint2: 'Change the number in the check to 9.',
  },
  'lc-04': {
    steps: ['Press Run and count the eggs when Lucky stops.', 'The basket needs at least 8.', 'Fix the number in the repeat until block, then Run again.'],
    hint2: 'At least 8 means more than 7: repeat until eggs > 7.',
  },
  'lc-05': {
    steps: ['Some days the basket already has eggs in it.', 'Repeat until checks before every lay, even the first one.', 'Use repeat until eggs > 8 with lay eggs inside.'],
    hint2: 'On day 3 the basket already has 9, so Lucky lays nothing. That is right!',
  },
  'lc-06': {
    steps: ['Fill the basket with repeat until eggs > 5 and lay eggs.', 'Under the loop (not inside it), snap `carry the basket`.', 'Only carry a full basket, then Run.'],
    hint2: 'Repeat until eggs > 5: lay eggs. Then carry the basket.',
  },
  'lc-07': {
    steps: ['Start with a repeat 2 times block.', 'Inside it: a repeat until eggs > 4 block with lay eggs.', 'Still inside the repeat, under the loop: carry the basket.'],
    hint2: 'Repeat 2 times: [repeat until eggs > 4: lay eggs], carry the basket.',
  },
  'lc-08': {
    steps: ['Three baskets: start with repeat 3 times.', 'Inside: fill the basket until eggs > 6.', 'Then carry the basket, still inside the repeat.'],
    hint2: 'Repeat 3 times: [repeat until eggs > 6: lay eggs], carry the basket.',
  },

  /* ---------- Little Coders · Number Garden (Bunny) ---------- */
  'ng-01': {
    steps: ['Bunny is on stone 0. The burrow is on 3.', 'Each → hops to the next number: 1, 2, 3.', 'Tap → three times, then tap Play!'],
    example: { code: '→ →', says: 'Two hops: from 0 to 2.' },
    hint2: 'Count the hops: 1, 2, 3. Tap → three times.',
  },
  'ng-02': {
    steps: ['Tap the Repeat button.', 'Tap → once. It goes inside the box.', 'Tap + until it says ×5. Then tap Play!'],
    hint2: 'From 0 to 5 is 5 hops: a Repeat box with → inside, ×5.',
  },
  'ng-03': {
    steps: ['← hops back to one fewer.', 'From 6 to 2: 5, 4, 3, 2. That is 4 hops back.', 'Make a Repeat box with ← inside, ×4.'],
    hint2: 'A Repeat box with ← inside, set to ×4.',
  },
  'ng-04': {
    steps: ['The carrots are on 2, 4, 6 and 8.', 'Two hops reach the next carrot: → →.', 'Put → → in a Repeat box, ×4.'],
    hint2: 'Count by 2s: a Repeat box with → → inside, ×4.',
  },
  'ng-05': {
    steps: ['The carrots are on 3, 6 and 9.', 'Three hops reach the next carrot: → → →.', 'Put → → → in a Repeat box, ×3.'],
    hint2: 'Count by 3s: a Repeat box with → → → inside, ×3.',
  },
  'ng-06': {
    steps: ['First hop more, from 1 up to the carrot on 7.', 'Then hop back fewer, from 7 down to the burrow on 4.', 'Use two Repeat boxes: one with → →, one with ←.'],
    hint2: 'Repeat → → three times, then repeat ← three times.',
  },
  'ng-07': {
    steps: ['Bunny starts on 10.', 'Two hops back reach the next carrot: ← ←.', 'Put ← ← in a Repeat box, ×4.'],
    hint2: 'Count back by 2s: a Repeat box with ← ← inside, ×4.',
  },
  'ng-08': {
    steps: ['Hop all the way up to 10. Bunny picks the carrot on 5 on the way.', 'Two hops at a time is quick: a Repeat box with → → inside, ×5, reaches 10.', 'Then hop back from 10 to the burrow on 7: that is 3 fewer.'],
    hint2: 'Repeat → → ×5 to reach 10. Then repeat ← ×3 to get back to 7.',
  },

  /* ---------- Code Creators · Sobo's Meadow (SOBO) ---------- */
  'sm-01': {
    steps: ['Read the farmer\'s question and the numbers on the board.', '`white` and `black` hold how many sheep of each colour. Add them with `+`.', 'Write `say` and your sum, then press Run. Watch every round!'],
    example: { code: 'say white + black', says: 'In the first round that says 5 + 2, which is 7.' },
    hint2: 'say white + black. Use the names, not the numbers: the numbers change each round.',
  },
  'sm-02': {
    steps: ['How many more white sheep than black?', 'Take the smaller number away from the bigger one with `-`.', 'say white - black'],
    hint2: 'say white - black',
  },
  'sm-03': {
    steps: ['Each sheep has 4 legs.', '`*` multiplies: sheep * 4 is four legs for every sheep.', 'say sheep * 4'],
    hint2: 'say sheep * 4',
  },
  'sm-04': {
    steps: ['The hay is shared equally between the pens.', '`/` divides: hay / pens.', 'say hay / pens'],
    hint2: 'say hay / pens',
  },
  'sm-05': {
    steps: ['Every sheep gets the same number of apples.', '`%` gives what is left over after sharing.', 'say apples % sheep'],
    example: { code: 'say 7 % 3', says: '3 + 3 = 6, so 1 is left over: it says 1.' },
    hint2: 'say apples % sheep',
  },
  'sm-06': {
    steps: ['First save how many sheep there are: total = white + black.', 'Each sheep has 4 legs.', 'say total * 4'],
    hint2: 'total = white + black, then say total * 4.',
  },
  'sm-07': {
    steps: ['A number is even when it splits into pairs with none left: sheep % 2 == 0.', 'If it is even, say "even".', 'else, say "odd".'],
    hint2: 'if sheep % 2 == 0:\n    say "even"\nelse:\n    say "odd"',
  },
  'sm-08': {
    steps: ['Each sheep gives 3 bags: bags = sheep * 3.', 'Carts take 5 bags at a time.', 'The bags left over: say bags % 5.'],
    hint2: 'bags = sheep * 3, then say bags % 5.',
  },

  /* ---------- Game Lab (Pip) ---------- */
  'gl-01': {
    steps: ['The arcade runs `on_key(key)` every time a key is pressed.', 'Inside it, check `if key == "space":`.', 'Only then add 1: `game.score += 1`.'],
    example: { code: 'def on_key(key):\n    if key == "left":\n        game.score += 1', says: '`game.score` is the score stored on the game object. `+= 1` adds 1 to it.' },
    hint2: 'Indent game.score += 1 under the if line.',
  },
  'gl-02': {
    steps: ['In `on_key`, check for "right" and add 1 to `player.x`.', 'Check for "left" and take 1 away: `player.x -= 1`.', 'Watch the player move on the screen when you run.'],
    example: { code: 'player.x += 1', says: '`player.x` is the player\'s column: 0 on the left, 9 on the right.' },
    hint2: 'Two ifs in on_key: right → player.x += 1, left → player.x -= 1.',
  },
  'gl-03': {
    steps: ['Only move right if the player is not at the right edge: `player.x < 9`.', 'Only move left if the player is not at the left edge: `player.x > 0`.', 'Join each with `and` in the if line.'],
    example: { code: 'if key == "right" and player.x < 9:', says: 'Both parts must be true for the player to move.' },
    hint2: 'if key == "right" and player.x < 9: … and if key == "left" and player.x > 0: …',
  },
  'gl-04': {
    steps: ['Keep the movement code. Add `def on_tick():`, which runs every tick.', 'In on_tick, check if the player is on the coin: `player.x == coin.x`.', 'If so, add 1 to the score and move the coin: `coin.x = (coin.x + 3) % 10`.'],
    example: { code: '(8 + 3) % 10', says: '`%` gives the remainder after dividing. 11 % 10 is 1, so the coin wraps back round.' },
    hint2: 'In on_tick: if player.x == coin.x: then game.score += 1 and coin.x = (coin.x + 3) % 10, both indented.',
  },
  'gl-05': {
    steps: ['Press Run and watch the hearts.', 'Find the line that checks if the enemy has reached the player.', 'Is it comparing x with x? Fix it.'],
    hint2: 'enemy.x == player.y compares across with up and down. Use player.x.',
  },
  'gl-06': {
    steps: ['The space key starts a jump: set `player.vy = -2` (only when on the ground, y == 5).', 'In on_tick: `player.y += player.vy`, then `player.vy += 1` (gravity).', 'If the player goes below the ground (y > 5), put y back to 5 and vy to 0.'],
    example: { code: 'player.vy = -2', says: '`vy` is the speed up or down. Smaller y is higher on the screen, so -2 moves up.' },
    hint2: 'on_tick has 3 lines plus an if with 2 lines inside it.',
  },
  'gl-07': {
    steps: ['Write `def on_tick():`.', 'Loop over the list: `for e in enemies:`.', 'Move each one left: `e.x -= 1`. If `e.x < 0`, set `e.x = 9`.'],
    example: { code: 'for e in enemies:\n    e.y += 1', says: '`e` is each enemy object in turn, so every enemy moves.' },
    hint2: 'Inside the loop: e.x -= 1, then if e.x < 0: e.x = 9.',
  },
  'gl-08': {
    steps: ['Inside the enemy loop, check `if e.x == player.x:` and take away a life.', 'After the loop, check `if game.lives == 0:`.', 'Then set `game.over = True`.'],
    example: { code: 'game.over = True', says: '`True` and `False` are values. This one ends the game.' },
    hint2: 'The lives check is inside the for loop. The game.over check is outside it, still inside on_tick.',
  },
  'gl-09': {
    steps: ['`clamp(x)` should keep x between 0 and 9.', 'Write an `assert` for a number below 0, one above 9, and one in between.', 'Your tests must pass on the real clamp and catch each buggy one.'],
    example: { code: 'assert clamp(4) == 4', says: 'A test says what should be true. If it is false, the test fails.' },
    hint2: 'clamp(-3) should be 0. clamp(12) should be 9. clamp(5) should be 5.',
  },
  'gl-10': {
    steps: ['A coin is worth 1, a gem 5, anything else 0.', 'Write an assert for "coin", one for "gem", and one for something else.', 'Run and see which bugs your tests catch.'],
    hint2: 'assert points("coin") == 1, points("gem") == 5, points("rock") == 0.',
  },
  'gl-11': {
    steps: ['In `on_key`: move left and right, but never off the screen.', 'In `on_tick`: when the player is on the coin, add to the score.', 'Then move the coin with `(coin.x + 3) % 10`.'],
    hint2: 'Put your Stay on screen code and your Coin catcher on_tick together.',
  },
  'gl-12': {
    steps: ['Start with your mini game: movement and the coin.', 'In on_tick, move the enemy right: `enemy.x = (enemy.x + 1) % 10`. If it reaches the player, take away a life.', 'Add at least one `assert`, like `assert player.x == 4`.'],
    hint2: 'The assert can go first, before the defs, to check where the player starts.',
  },
};

/** The guide for a level, with a safe fallback built from its own hint. */
export function guideFor(level: { id: string; hint: string; goal: string }): Guide {
  return GUIDES[level.id] ?? { steps: [level.goal], hint2: level.hint };
}
