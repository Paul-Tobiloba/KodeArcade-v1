import { describe, expect, it } from 'vitest';
import { GUIDES, outline } from './levels/guides';
import { robotCity } from './levels/robotCity';
import { loopingJungle } from './levels/loopingJungle';
import { decisionJungle } from './levels/decisionJungle';
import { functionFactory } from './levels/functionFactory';
import { treasureGrove } from './levels/treasureGrove';
import { gameLab } from './levels/gameLab';
import { littleRobotCity } from './levels/littleRobotCity';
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

const all: { id: string }[] = [...robotCity, ...loopingJungle, ...decisionJungle, ...functionFactory, ...treasureGrove, ...gameLab, ...littleRobotCity, ...compassCanyon, ...loopingJungleJr, ...bugWorkshop, ...bananaGrove, ...robotCityBlocks, ...loopingJungleBlocks, ...fixitShop, ...functionFactoryBlocks, ...coralReef, ...potionTower, ...luckyCoop, ...numberGarden, ...sobosMeadow];

describe('level guides', () => {
  it('every level has numbered steps, a second hint, and no guide is left over', () => {
    for (const l of all) {
      const g = GUIDES[l.id];
      expect(g, l.id).toBeDefined();
      expect(g.steps.length, l.id).toBeGreaterThanOrEqual(2);
      expect(g.hint2.length, l.id).toBeGreaterThan(10);
    }
    expect(Object.keys(GUIDES).sort()).toEqual(all.map(l => l.id).sort());
  });
  it('the first level of each world shows an example of its new code', () => {
    for (const world of [robotCity, loopingJungle, decisionJungle, functionFactory, treasureGrove, gameLab]) expect(GUIDES[world[0].id].example, world[0].id).toBeDefined();
  });
  it('the outline keeps the program shape but blanks numbers and words', () => {
    expect(outline('for i in range(3):\n    walk 1\n    jump')).toBe('for i in range(___):\n    walk ___\n    jump');
    expect(outline('if customer == "monkey":\n    add banana')).toBe('if customer == "___":\n    add banana');
    expect(outline('coin.x = (coin.x + 3) % 10\nassert clamp(-3) == 0')).toBe('coin.x = (coin.x + ___) % ___\nassert clamp(___) == ___');
    expect(outline('def wheels_for(axles):\n    return axles * 2')).toBe('def wheels_for(axles):\n    return axles * ___');
  });
});
