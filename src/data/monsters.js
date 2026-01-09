/**
 * Monster data for Crypt of the Fallen Knight
 * Pre-configured creatures from the adventure
 */

export const monsters = {
  skeleton: {
    id: 'skeleton',
    name: 'Skeleton',
    type: 'Undead',
    size: 'Medium',
    ac: 13,
    hp: { max: 13, current: 13 },
    speed: '30 ft.',
    abilities: { str: 10, dex: 14, con: 15, int: 6, wis: 8, cha: 5 },
    vulnerabilities: ['bludgeoning'],
    immunities: ['poison'],
    conditionImmunities: ['exhaustion', 'poisoned'],
    senses: 'darkvision 60 ft., passive Perception 9',
    cr: '1/4',
    xp: 50,
    attacks: [
      {
        name: 'Shortsword',
        type: 'melee',
        bonus: 4,
        reach: '5 ft.',
        damage: '1d6+2',
        damageType: 'piercing'
      },
      {
        name: 'Shortbow',
        type: 'ranged',
        bonus: 4,
        range: '80/320 ft.',
        damage: '1d6+2',
        damageType: 'piercing'
      }
    ],
    description: 'Animated bones of the dead, these skeletal warriors attack with single-minded purpose.',
    tokenColor: '#d4d4d4',
    tokenIcon: '💀'
  },

  specter: {
    id: 'specter',
    name: 'Specter (Vex)',
    type: 'Undead',
    size: 'Medium',
    ac: 12,
    hp: { max: 22, current: 22 },
    speed: '0 ft., fly 50 ft. (hover)',
    abilities: { str: 1, dex: 14, con: 11, int: 10, wis: 10, cha: 11 },
    resistances: ['acid', 'cold', 'fire', 'lightning', 'thunder', 'nonmagical weapons'],
    immunities: ['necrotic', 'poison'],
    conditionImmunities: ['charmed', 'exhaustion', 'grappled', 'paralyzed', 'petrified', 'poisoned', 'prone', 'restrained', 'unconscious'],
    senses: 'darkvision 60 ft., passive Perception 10',
    cr: '1',
    xp: 200,
    traits: [
      {
        name: 'Incorporeal Movement',
        description: 'The specter can move through other creatures and objects as if they were difficult terrain. It takes 5 (1d10) force damage if it ends its turn inside an object.'
      },
      {
        name: 'Sunlight Sensitivity',
        description: 'While in sunlight, the specter has disadvantage on attack rolls, as well as on Wisdom (Perception) checks that rely on sight.'
      }
    ],
    attacks: [
      {
        name: 'Life Drain',
        type: 'melee spell',
        bonus: 4,
        reach: '5 ft.',
        damage: '3d6',
        damageType: 'necrotic',
        special: 'Target must succeed on a DC 10 Constitution saving throw or its hit point maximum is reduced by an amount equal to the damage taken. This reduction lasts until the creature finishes a long rest. The target dies if this effect reduces its hit point maximum to 0.'
      }
    ],
    description: 'Vex was Kragmor\'s lieutenant, bound to guard the barracks. He doesn\'t know Kragmor is dead.',
    roleplayNote: 'Can be convinced to stand down with proof of Kragmor\'s death (DC 16 Persuasion)',
    tokenColor: '#6366f1',
    tokenIcon: '👻'
  },

  zombie: {
    id: 'zombie',
    name: 'Zombie',
    type: 'Undead',
    size: 'Medium',
    ac: 8,
    hp: { max: 22, current: 22 },
    speed: '20 ft.',
    abilities: { str: 13, dex: 6, con: 16, int: 3, wis: 6, cha: 5 },
    savingThrows: { wis: 0 },
    immunities: ['poison'],
    conditionImmunities: ['poisoned'],
    senses: 'darkvision 60 ft., passive Perception 8',
    cr: '1/4',
    xp: 50,
    traits: [
      {
        name: 'Undead Fortitude',
        description: 'If damage reduces the zombie to 0 hit points, it must make a Constitution saving throw with a DC of 5 + the damage taken, unless the damage is radiant or from a critical hit. On a success, the zombie drops to 1 hit point instead.'
      }
    ],
    attacks: [
      {
        name: 'Slam',
        type: 'melee',
        bonus: 3,
        reach: '5 ft.',
        damage: '1d6+1',
        damageType: 'bludgeoning'
      }
    ],
    description: 'Shambling corpses animated by dark magic, these zombies were once bandits who fell in the crypt.',
    tokenColor: '#4a5568',
    tokenIcon: '🧟'
  },

  wight: {
    id: 'wight',
    name: 'Sir Aldric Vane (Wight)',
    type: 'Undead',
    size: 'Medium',
    ac: 14,
    hp: { max: 32, current: 32 }, // Reduced from 45 for 1st-level party
    speed: '30 ft.',
    abilities: { str: 15, dex: 14, con: 16, int: 10, wis: 13, cha: 15 },
    savingThrows: { wis: 3 },
    resistances: ['necrotic', 'nonmagical weapons not silvered'],
    immunities: ['poison'],
    conditionImmunities: ['exhaustion', 'poisoned'],
    senses: 'darkvision 60 ft., passive Perception 13',
    cr: '2', // Adjusted from 3
    xp: 450,
    traits: [
      {
        name: 'Sunlight Sensitivity',
        description: 'While in sunlight, Sir Aldric has disadvantage on attack rolls, as well as on Wisdom (Perception) checks that rely on sight.'
      }
    ],
    attacks: [
      {
        name: 'Multiattack',
        description: 'Sir Aldric makes two attacks with Dawnedge or one Life Drain attack.'
      },
      {
        name: 'Dawnedge',
        type: 'melee',
        bonus: 4,
        reach: '5 ft.',
        damage: '1d8+3',
        damageType: 'slashing',
        twoHanded: '1d10+3',
        special: '+1 magical weapon'
      },
      {
        name: 'Life Drain',
        type: 'melee',
        bonus: 4,
        reach: '5 ft.',
        damage: '1d6+2',
        damageType: 'necrotic',
        special: 'Target must succeed on a DC 13 Constitution saving throw or its hit point maximum is reduced by an amount equal to the damage taken. This reduction lasts until the target finishes a long rest. The target dies if this effect reduces its hit point maximum to 0. A humanoid slain by this attack rises 24 hours later as a zombie under the wight\'s control.'
      }
    ],
    description: 'Sir Aldric Vane was a renowned knight who killed the bandit lord Kragmor twenty years ago. His obsession with duty has bound his spirit to his ancestral sword, transforming him into a wight that guards the crypt eternally.',
    roleplayNote: 'Sir Aldric is tormented, tragic - not malicious. He respects warriors, hates trickery. Can be convinced to stand down with proof from Lady Sera (DC 16 Persuasion with advantage if showing family tokens).',
    combatDialogue: [
      "I killed Kragmor... Why won't my duty END?",
      "Sera... I'm sorry...",
      "Twenty years. Every night they come...",
      "The sword... must be protected...",
      "Are you thieves? More bandits?"
    ],
    tokenColor: '#1e3a5f',
    tokenIcon: '⚔️'
  }
};

// Monster groups for encounters
export const encounters = {
  'entry-hall': {
    name: 'Entry Hall - Skeletal Guards',
    monsters: [
      { monsterId: 'skeleton', count: 4 }
    ],
    description: 'Four skeletons patrol the entry hall. Two engage in melee while two use shortbows from behind pillars.',
    tactics: 'Two skeletons melee, two use shortbows. Use pillars for cover. Do not pursue beyond this room.',
    difficulty: 'Medium',
    xp: 200
  },
  'barracks': {
    name: 'Barracks - Vex the Specter',
    monsters: [
      { monsterId: 'specter', count: 1 }
    ],
    description: 'Vex, Kragmor\'s lieutenant, is bound to guard this room. He can be reasoned with.',
    tactics: 'Uses Life Drain on heavily armored targets. Can pass through walls. If at half HP, attacks more desperately.',
    difficulty: 'Hard',
    xp: 200
  },
  'aldrics-tomb': {
    name: 'Aldric\'s Tomb - Final Battle',
    monsters: [
      { monsterId: 'wight', count: 1 },
      { monsterId: 'zombie', count: 2 }
    ],
    description: 'Sir Aldric rises with two zombie attendants when the tomb is disturbed.',
    tactics: 'Sir Aldric focuses on whoever approaches Dawnedge. Uses Life Drain on strongest warrior. Zombies intercept and defend.',
    difficulty: 'Deadly',
    xp: 550
  }
};

// Helper function to create a monster instance
export function createMonsterInstance(monsterId, overrides = {}) {
  const template = monsters[monsterId];
  if (!template) {
    console.error(`Monster not found: ${monsterId}`);
    return null;
  }

  return {
    ...template,
    id: `${monsterId}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    hp: { ...template.hp },
    conditions: [],
    ...overrides
  };
}

// Get all monsters for a specific encounter
export function getEncounterMonsters(encounterId) {
  const encounter = encounters[encounterId];
  if (!encounter) return [];

  const result = [];
  for (const { monsterId, count } of encounter.monsters) {
    for (let i = 0; i < count; i++) {
      result.push(createMonsterInstance(monsterId, {
        name: count > 1 ? `${monsters[monsterId].name} ${i + 1}` : monsters[monsterId].name
      }));
    }
  }
  return result;
}
