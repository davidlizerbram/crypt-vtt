/**
 * D&D 2024 Calculations
 * Handles ability modifiers, proficiency bonuses, and other game math
 */

// Calculate ability modifier from ability score
export function getAbilityModifier(score) {
  return Math.floor((score - 10) / 2);
}

// Get proficiency bonus by level
export function getProficiencyBonus(level) {
  return Math.floor((level - 1) / 4) + 2;
}

// Calculate skill modifier
export function getSkillModifier(abilityScore, level, isProficient, hasExpertise = false) {
  const abilityMod = getAbilityModifier(abilityScore);
  const profBonus = getProficiencyBonus(level);

  if (hasExpertise) {
    return abilityMod + (profBonus * 2);
  }
  if (isProficient) {
    return abilityMod + profBonus;
  }
  return abilityMod;
}

// Calculate saving throw modifier
export function getSavingThrowModifier(abilityScore, level, isProficient) {
  const abilityMod = getAbilityModifier(abilityScore);
  const profBonus = getProficiencyBonus(level);
  return isProficient ? abilityMod + profBonus : abilityMod;
}

// Calculate spell save DC
export function getSpellSaveDC(spellcastingAbilityScore, level) {
  return 8 + getProficiencyBonus(level) + getAbilityModifier(spellcastingAbilityScore);
}

// Calculate spell attack bonus
export function getSpellAttackBonus(spellcastingAbilityScore, level) {
  return getProficiencyBonus(level) + getAbilityModifier(spellcastingAbilityScore);
}

// Calculate passive perception
export function getPassivePerception(wisdomScore, level, isProficient, hasExpertise = false) {
  return 10 + getSkillModifier(wisdomScore, level, isProficient, hasExpertise);
}

// Format modifier for display (+X or -X)
export function formatModifier(modifier) {
  return modifier >= 0 ? `+${modifier}` : `${modifier}`;
}

// Skill to ability mapping (D&D 2024)
export const skillAbilities = {
  acrobatics: 'dex',
  'animal-handling': 'wis',
  arcana: 'int',
  athletics: 'str',
  deception: 'cha',
  history: 'int',
  insight: 'wis',
  intimidation: 'cha',
  investigation: 'int',
  medicine: 'wis',
  nature: 'int',
  perception: 'wis',
  performance: 'cha',
  persuasion: 'cha',
  religion: 'int',
  'sleight-of-hand': 'dex',
  stealth: 'dex',
  survival: 'wis'
};

// All skills list
export const skills = [
  { id: 'acrobatics', name: 'Acrobatics', ability: 'dex' },
  { id: 'animal-handling', name: 'Animal Handling', ability: 'wis' },
  { id: 'arcana', name: 'Arcana', ability: 'int' },
  { id: 'athletics', name: 'Athletics', ability: 'str' },
  { id: 'deception', name: 'Deception', ability: 'cha' },
  { id: 'history', name: 'History', ability: 'int' },
  { id: 'insight', name: 'Insight', ability: 'wis' },
  { id: 'intimidation', name: 'Intimidation', ability: 'cha' },
  { id: 'investigation', name: 'Investigation', ability: 'int' },
  { id: 'medicine', name: 'Medicine', ability: 'wis' },
  { id: 'nature', name: 'Nature', ability: 'int' },
  { id: 'perception', name: 'Perception', ability: 'wis' },
  { id: 'performance', name: 'Performance', ability: 'cha' },
  { id: 'persuasion', name: 'Persuasion', ability: 'cha' },
  { id: 'religion', name: 'Religion', ability: 'int' },
  { id: 'sleight-of-hand', name: 'Sleight of Hand', ability: 'dex' },
  { id: 'stealth', name: 'Stealth', ability: 'dex' },
  { id: 'survival', name: 'Survival', ability: 'wis' }
];

// Ability score names
export const abilities = [
  { id: 'str', name: 'Strength', abbr: 'STR' },
  { id: 'dex', name: 'Dexterity', abbr: 'DEX' },
  { id: 'con', name: 'Constitution', abbr: 'CON' },
  { id: 'int', name: 'Intelligence', abbr: 'INT' },
  { id: 'wis', name: 'Wisdom', abbr: 'WIS' },
  { id: 'cha', name: 'Charisma', abbr: 'CHA' }
];

// Calculate hit points
export function calculateHP(hitDie, constitution, level, average = true) {
  const conMod = getAbilityModifier(constitution);

  if (level === 1) {
    // First level: max hit die + con mod
    return hitDie + conMod;
  }

  if (average) {
    // Average: first level max + (level-1) * (average + con mod)
    const avgRoll = Math.floor(hitDie / 2) + 1;
    return hitDie + conMod + (level - 1) * (avgRoll + conMod);
  }

  // This would need actual rolling
  return hitDie + conMod + (level - 1) * (Math.floor(hitDie / 2) + 1 + conMod);
}

// Class hit dice
export const classHitDice = {
  barbarian: 12,
  bard: 8,
  cleric: 8,
  druid: 8,
  fighter: 10,
  monk: 8,
  paladin: 10,
  ranger: 10,
  rogue: 8,
  sorcerer: 6,
  warlock: 8,
  wizard: 6
};

// Calculate AC (basic - doesn't account for all armor types)
export function calculateAC(dexterity, armorType = 'none', hasShield = false) {
  const dexMod = getAbilityModifier(dexterity);
  let baseAC = 10;

  switch (armorType) {
    case 'padded':
    case 'leather':
      baseAC = 11 + dexMod;
      break;
    case 'studded':
      baseAC = 12 + dexMod;
      break;
    case 'hide':
      baseAC = 12 + Math.min(dexMod, 2);
      break;
    case 'chain-shirt':
      baseAC = 13 + Math.min(dexMod, 2);
      break;
    case 'scale':
      baseAC = 14 + Math.min(dexMod, 2);
      break;
    case 'breastplate':
      baseAC = 14 + Math.min(dexMod, 2);
      break;
    case 'half-plate':
      baseAC = 15 + Math.min(dexMod, 2);
      break;
    case 'ring':
      baseAC = 14;
      break;
    case 'chain':
      baseAC = 16;
      break;
    case 'splint':
      baseAC = 17;
      break;
    case 'plate':
      baseAC = 18;
      break;
    default:
      baseAC = 10 + dexMod;
  }

  return hasShield ? baseAC + 2 : baseAC;
}

// Conditions and their effects
export const conditions = {
  blinded: {
    name: 'Blinded',
    icon: '👁️',
    effects: ['Auto-fail sight checks', 'Attack rolls have disadvantage', 'Attacks against have advantage']
  },
  charmed: {
    name: 'Charmed',
    icon: '💕',
    effects: ["Can't attack charmer", 'Charmer has advantage on social checks']
  },
  deafened: {
    name: 'Deafened',
    icon: '🔇',
    effects: ['Auto-fail hearing checks']
  },
  frightened: {
    name: 'Frightened',
    icon: '😨',
    effects: ['Disadvantage on checks while source visible', "Can't willingly move closer"]
  },
  grappled: {
    name: 'Grappled',
    icon: '🤼',
    effects: ['Speed is 0', "Can't benefit from speed bonuses"]
  },
  incapacitated: {
    name: 'Incapacitated',
    icon: '💫',
    effects: ["Can't take actions or reactions"]
  },
  invisible: {
    name: 'Invisible',
    icon: '👻',
    effects: ['Impossible to see without magic', 'Attacks have advantage', 'Attacks against have disadvantage']
  },
  paralyzed: {
    name: 'Paralyzed',
    icon: '⚡',
    effects: ['Incapacitated', "Can't move or speak", 'Auto-fail STR/DEX saves', 'Attacks against have advantage', 'Hits within 5ft are crits']
  },
  petrified: {
    name: 'Petrified',
    icon: '🗿',
    effects: ['Transformed to stone', 'Weight x10', 'Incapacitated', 'Resistance to all damage', 'Immune to poison/disease']
  },
  poisoned: {
    name: 'Poisoned',
    icon: '🤢',
    effects: ['Disadvantage on attacks and ability checks']
  },
  prone: {
    name: 'Prone',
    icon: '🔻',
    effects: ['Can only crawl', 'Disadvantage on attacks', 'Attacks within 5ft have advantage', 'Attacks beyond 5ft have disadvantage']
  },
  restrained: {
    name: 'Restrained',
    icon: '⛓️',
    effects: ['Speed is 0', 'Attacks have disadvantage', 'Attacks against have advantage', 'Disadvantage on DEX saves']
  },
  stunned: {
    name: 'Stunned',
    icon: '💥',
    effects: ['Incapacitated', "Can't move", 'Can only speak falteringly', 'Auto-fail STR/DEX saves', 'Attacks against have advantage']
  },
  unconscious: {
    name: 'Unconscious',
    icon: '😵',
    effects: ['Incapacitated', "Can't move or speak", 'Unaware', 'Drop held items', 'Fall prone', 'Auto-fail STR/DEX saves', 'Attacks have advantage', 'Hits within 5ft are crits']
  }
};
