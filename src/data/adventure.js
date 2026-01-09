/**
 * Adventure Content - Crypt of the Fallen Knight
 * Complete adventure data including rooms, NPCs, and story content
 */

export const adventureInfo = {
  title: 'The Crypt of the Fallen Knight',
  system: 'D&D 2024 (5e)',
  partySize: '4-5 players',
  level: 1,
  estimatedDuration: '3 hours',
  setting: 'Classic fantasy, ruined underground fortress',
  tone: 'Dark, melancholic, morally complex'
};

export const npcs = {
  'lady-sera': {
    id: 'lady-sera',
    name: 'Lady Sera Vane',
    role: 'Quest Giver',
    description: 'An elderly noblewoman in her late sixties, Lady Sera moves with quiet dignity despite her years. Her silver hair is always perfectly arranged, and her eyes hold both grief and determination. She speaks softly but with the authority of one accustomed to being obeyed.',
    location: 'Vane Estate',
    motivation: 'To finally lay her husband to rest and reclaim the family sword Dawnedge',
    secrets: ['Has been trying to hire adventurers for years', 'Knows her husband may have become undead', 'The sword Dawnedge is a family heirloom with magical properties'],
    dialogue: {
      greeting: "Thank you for coming. I am Lady Sera Vane, and I have a task that requires brave souls.",
      quest: "Twenty years ago, my husband Sir Aldric rode out to face the bandit lord Kragmor. He succeeded... but never returned. I need someone to enter his resting place and bring back his remains, along with our family sword, Dawnedge.",
      payment: "I can offer 150 gold pieces, and you may keep whatever other treasures you find. But the sword and his signet ring must return to me.",
      warning: "Others have tried before. None returned. Whatever darkness holds my husband's tomb... be prepared."
    }
  },
  'thomil': {
    id: 'thomil',
    name: 'Thomil Vane',
    role: 'Information Source',
    description: 'Lady Sera\'s son, a man in his forties with graying temples. He has his father\'s strong jaw but his mother\'s gentle eyes. He manages the family estate and is protective of his mother.',
    location: 'Vane Estate',
    motivation: 'Protect his mother, honor his father\'s memory',
    secrets: ['Has explored near the ruins himself', 'Saw lights moving in the darkness'],
    dialogue: {
      info: "The stronghold collapsed in an earthquake five years ago. The upper levels are accessible now through the rubble. But at night... lights move in those ruins. No one who\'s gone in has come back out.",
      father: "I never knew him. He died before I was born. But Mother speaks of him often - a man devoted to duty above all else. Perhaps too devoted."
    }
  },
  'sir-aldric': {
    id: 'sir-aldric',
    name: 'Sir Aldric Vane',
    role: 'Tragic Antagonist',
    description: 'Once a noble knight in gleaming armor, Sir Aldric is now a wight - his flesh pallid, his eyes burning with pale fire. He wears battered plate armor bearing his family crest, and clutches the gleaming sword Dawnedge.',
    location: 'Aldric\'s Tomb (Room 7)',
    motivation: 'Guard Dawnedge forever - his duty that he cannot release',
    secrets: ['He is tormented, not evil', 'Part of him remembers his family', 'Can be convinced to find peace'],
    dialogue: {
      awakening: "Who dares disturb my vigil? The sword must be protected!",
      combat: [
        "I killed Kragmor... Why won\'t my duty END?",
        "Sera... I\'m sorry...",
        "Twenty years. Every night they come...",
        "Are you thieves? More bandits come to take what is mine?"
      ],
      redemption: "You... you know Sera? She sent you? Then... perhaps my duty is finally done. Tell her... tell her I\'m sorry I never came home."
    }
  },
  'vex': {
    id: 'vex',
    name: 'Vex',
    role: 'Optional Combat/Roleplay',
    description: 'A spectral figure in the tattered remnants of leather armor. In life, Vex was Kragmor\'s most trusted lieutenant - a cunning warrior who valued loyalty above all.',
    location: 'Barracks (Room 4)',
    motivation: 'Guard the barracks - his last order from Kragmor',
    secrets: ['Doesn\'t know Kragmor is dead', 'Can be convinced to stand down', 'Loyal even in death'],
    dialogue: {
      challenge: "None shall pass! I guard this place by order of Lord Kragmor himself!",
      reasoning: "Kragmor... dead? You lie! He is invincible! Show me proof of this claim!",
      acceptance: "Then... my watch is over. At last."
    }
  }
};

export const rooms = {
  'collapsed-entry': {
    id: 'collapsed-entry',
    name: '1. The Collapsed Entry',
    gridSize: { width: 3, height: 2 },
    pixelSize: { width: 150, height: 100 },
    description: 'A fifteen-foot slope of loose rubble descends into darkness. The ancient stones are slick with moisture, and the air smells of earth and decay. Bootprints mark the dust, all leading down - none coming back up.',
    features: [
      'Rubble slope (DC 10 Acrobatics to descend quietly)',
      'Multiple bootprints, none exiting (DC 12 Survival to notice)',
      'Faint glow from below'
    ],
    boxedText: "Before you, a jagged hole gapes in the hillside where the earthquake tore away the earth. Loose rubble forms a treacherous slope descending into darkness. The air rising from below is cold and carries the smell of old stone and something else - something like rusted iron and decay. In the dust, you can make out bootprints... all leading down.",
    checks: [
      { skill: 'Acrobatics', dc: 10, success: 'Descend quietly', failure: 'Slide down noisily, alerting Room 2' },
      { skill: 'Survival', dc: 12, success: 'Notice bootprints lead in but none come out' }
    ],
    connections: ['entry-hall'],
    lighting: 'Darkness',
    treasure: []
  },

  'entry-hall': {
    id: 'entry-hall',
    name: '2. The Entry Hall',
    gridSize: { width: 8, height: 6 },
    pixelSize: { width: 400, height: 300 },
    description: 'A grand hall, now fallen to ruin. Four cracked pillars support a sagging ceiling. A massive iron chandelier lies fallen in the center, its candles long since melted away. Dozens of corpses litter the floor - the remains of a battle fought two decades ago.',
    features: [
      'Four cracked pillars (half cover)',
      'Fallen iron chandelier (difficult terrain; climbable for +2 ranged attack bonus)',
      'Dozens of corpses (bandits and one armored figure)',
      '15 ft. ceiling'
    ],
    boxedText: "The rubble slope opens into a vast hall, easily forty feet wide. Four massive stone pillars, now cracked and leaning, march down its length. In the center, a great iron chandelier lies where it fell, its metal frame twisted and candles long melted to nothing. But it\'s the bodies that draw your eye - dozens of them, scattered across the floor. Most wear the ragged remains of leather armor, but one near the far door wears the rusted remnants of plate mail, a torn tabard still showing traces of a noble crest.",
    checks: [
      { skill: 'Perception', dc: 14, success: 'Notice corpses killed each other - bandits vs one knight\'s squire' },
      { skill: 'Investigation', dc: 12, success: 'Find holy symbol of war god on squire' }
    ],
    encounter: 'entry-hall',
    connections: ['collapsed-entry', 'trophy-room'],
    lighting: 'Darkness',
    treasure: [
      { item: 'Scattered coins', value: '23 gp, 45 sp' },
      { item: 'Silver holy symbol', value: '25 gp' },
      { item: 'Rusted shortsword', value: 'Salvageable' }
    ]
  },

  'trophy-room': {
    id: 'trophy-room',
    name: '3. Kragmor\'s Trophy Room',
    gridSize: { width: 5, height: 4 },
    pixelSize: { width: 250, height: 200 },
    description: 'Once Kragmor\'s hall of conquest, this room displays the bandit lord\'s vanity. Moth-eaten tapestries depict his victories. Shattered display cases hold tarnished trophies. At the far end, a skeleton sits on a makeshift throne, its skull bearing the mark of a crushing blow.',
    features: [
      'Moth-eaten tapestries (one shows Kragmor fighting a "demon knight" - Sir Aldric)',
      'Shattered display cases',
      'Raised platform with wooden throne',
      'Kragmor\'s skeleton on throne'
    ],
    boxedText: "This chamber reeks of faded grandeur and ego. Tapestries line the walls, their images moth-eaten but still visible - scenes of a massive, cruel-faced man leading charges, accepting surrenders, standing over fallen foes. Display cases, mostly shattered, hold tarnished trophies. At the far end, on a raised platform, a large wooden chair serves as a makeshift throne. A skeleton sits upon it, wearing the rotted remains of fine clothes. Its skull is caved in on one side - a killing blow.",
    checks: [
      { skill: 'Medicine', dc: 12, success: 'Kragmor\'s skull was crushed by a single powerful blow - likely a mace or hammer' },
      { skill: 'History', dc: 14, success: 'Recognize Kragmor from old wanted posters' }
    ],
    keyItem: {
      name: 'Bandit Lord\'s Key',
      description: 'Heavy iron key shaped like a clenched fist, hanging on a chain around Kragmor\'s neck',
      shape: 'fist'
    },
    connections: ['entry-hall', 'barracks'],
    lighting: 'Darkness',
    treasure: [
      { item: "Kragmor's gold ring", value: '50 gp' },
      { item: 'Jeweled dagger', value: '75 gp (functional weapon)' },
      { item: '3 Noble signet rings', value: '15 gp each' },
      { item: 'Faded naval commission', value: 'Historical curiosity' }
    ]
  },

  'barracks': {
    id: 'barracks',
    name: '4. The Barracks',
    gridSize: { width: 10, height: 4 },
    pixelSize: { width: 500, height: 200 },
    description: 'Rows of rotted wooden bunks line this long chamber. Personal effects - dice, cards, crude carvings - hint at the lives once lived here. A weapon rack holds a few salvageable items. The air grows noticeably colder here.',
    features: [
      'Rows of rotted bunks',
      'Scattered personal effects',
      'Weapon rack (1 functional handaxe, 1 shortbow, 12 arrows)',
      'Locked footlocker (DC 12 thieves\' tools or DC 15 Strength)'
    ],
    boxedText: "The temperature drops as you enter this long chamber. Rows of wooden bunks, now rotted and collapsed, line both walls. Among the debris, you spot the sad remnants of lives once lived - scattered dice, a few playing cards, crude wooden carvings. A weapon rack against one wall still holds a few items that might be salvaged. The cold seems to emanate from the far end of the room, where shadows gather unnaturally thick.",
    encounter: 'barracks',
    checks: [
      { skill: 'Perception', dc: 14, success: 'Notice unnatural cold emanating from shadows' },
      { skill: 'Thieves\' Tools', dc: 12, success: 'Open footlocker' },
      { skill: 'Athletics', dc: 15, success: 'Force open footlocker' }
    ],
    keyItem: {
      name: "Lieutenant's Key",
      description: 'Spectral key that becomes solid iron when Vex is destroyed or convinced to stand down. Shaped like a dagger.',
      shape: 'dagger'
    },
    connections: ['trophy-room', 'echoing-hall'],
    lighting: 'Darkness',
    treasure: [
      { item: 'Handaxe', value: 'Functional' },
      { item: 'Shortbow + 12 arrows', value: 'Functional' },
      { item: '34 gp in footlocker', value: '34 gp' },
      { item: 'Potion of Healing', value: 'In footlocker' },
      { item: 'Personal letters', value: 'Humanizing detail' }
    ]
  },

  'echoing-hall': {
    id: 'echoing-hall',
    name: '5. The Echoing Hall',
    gridSize: { width: 12, height: 3 },
    pixelSize: { width: 600, height: 150 },
    description: 'A long corridor leading to three iron doors bearing symbols: a fist, a dagger, and a shield. As you enter, ghostly images flicker to life - echoes of Sir Aldric\'s final battle, playing out before your eyes.',
    features: [
      'Three iron doors with symbols (fist, dagger, shield)',
      'Spectral echoes that play when triggered',
      'Secret alcove in eastern wall (DC 14 Investigation)'
    ],
    boxedText: "This corridor stretches sixty feet to three imposing iron doors set into the far wall. Each door bears a different symbol worked in tarnished bronze: a clenched fist, a dagger, and a shield. As you step inside, the air shimmers, and ghostly blue light flares. Before you, translucent figures appear - a knight in gleaming armor fighting desperately against a tide of bandits. The battle plays out in eerie silence, the echoes of a fight that happened twenty years ago.",
    spectralEchoes: [
      {
        trigger: 'On entry',
        description: 'A knight cuts down two bandits. A third stabs him from behind. He reaches the three doors but lacks a key, turns to fight again.'
      },
      {
        trigger: 'Examining doors',
        description: 'A bandit with a dagger-shaped key charges. The knight kills him, takes the key, gives it to a squire: "Get it to the vault! Seal the sword away!" The squire is cut down near the eastern wall.'
      },
      {
        trigger: 'Examining eastern wall',
        description: 'The dying squire crawls along the wall, presses a stone, and a section opens. He crawls inside. The panel closes behind him.'
      }
    ],
    secretArea: {
      name: 'Secret Alcove',
      findDC: 14,
      skill: 'Investigation',
      description: 'A narrow passage revealed by pressing a slightly different stone. Inside lies a skeleton in squire\'s livery, clutching an iron key shaped like a shield. Carved into the stone: "I failed him. Forgive me. — Tam"',
      contents: ['Squire\'s Key (shield-shaped)', 'Squire Tam\'s remains']
    },
    connections: ['barracks', 'sealed-door'],
    lighting: 'Darkness (ghostly light during echoes)',
    treasure: []
  },

  'sealed-door': {
    id: 'sealed-door',
    name: '6. The Sealed Door',
    gridSize: { width: 3, height: 3 },
    pixelSize: { width: 150, height: 150 },
    description: 'A massive iron door with three keyholes arranged in a triangle. An inscription reads: "HONOR BINDS. HONOR BREAKS. TURN AS ONE." This is the final barrier to Sir Aldric\'s tomb.',
    features: [
      'Massive iron door',
      'Three keyholes in triangle formation (fist, dagger, shield)',
      'Inscription above door',
      'Lightning trap if forced (DC 14 Dex save, 2d6 lightning)'
    ],
    boxedText: "The three corridors converge at a single massive door of black iron. Three keyholes are arranged in a triangle upon its surface, each shaped differently - one for a fist, one for a dagger, one for a shield. Above the keyholes, words are engraved in the metal: HONOR BINDS. HONOR BREAKS. TURN AS ONE.",
    puzzle: {
      solution: 'All three keys must be inserted and turned simultaneously by three different characters',
      trap: 'Attempting to force or pick the locks triggers a lightning trap',
      trapDC: 14,
      trapDamage: '2d6 lightning damage'
    },
    connections: ['echoing-hall', 'aldrics-tomb'],
    lighting: 'Darkness',
    treasure: []
  },

  'aldrics-tomb': {
    id: 'aldrics-tomb',
    name: '7. Sir Aldric\'s Tomb',
    gridSize: { width: 6, height: 6 },
    pixelSize: { width: 300, height: 300 },
    isCircular: true,
    description: 'A circular chamber with a stone bier at its center. Upon it lies an armored knight, hands clasped over a gleaming longsword. As the door opens, pale fire ignites in his eyes, and Sir Aldric rises to face the intruders.',
    features: [
      'Circular chamber (30 ft. diameter)',
      'Stone bier in center',
      'Sir Aldric\'s armored form',
      'Dawnedge - the gleaming longsword',
      'Two fallen bandits (become zombies)'
    ],
    boxedText: `Beyond the sealed door lies a circular chamber of worked stone. In its center stands a stone bier, and upon it lies a figure in ancient plate armor, hands clasped over a longsword that gleams even in the darkness. For a moment, all is still. Then pale fire kindles in the knight's empty eye sockets. With a grinding of metal on stone, Sir Aldric Vane rises. "Who dares disturb my vigil?" His voice is the rasp of a blade drawn from a rusted sheath. "The sword... must be protected."`,
    encounter: 'aldrics-tomb',
    peacefulResolution: {
      dc: 16,
      skill: 'Persuasion',
      advantageConditions: [
        'Showing proof from Lady Sera (letter, token)',
        'Mentioning specific family details from Thomil',
        'Promising to return sword to family'
      ],
      success: 'Sir Aldric\'s cold fire flickers. He recognizes his torment and accepts his death. His body crumbles peacefully to dust, leaving only armor and Dawnedge. Zombies collapse. Full XP awarded.',
      failure: '"Pretty words. That\'s how bandits spoke! LIES!" Combat resumes with renewed fury. Can only attempt once.'
    },
    connections: ['sealed-door'],
    lighting: 'Darkness (pale ghostly fire from Sir Aldric)',
    treasure: [
      { item: 'Dawnedge', value: 'Uncommon magic longsword (+1, light ability)' },
      { item: "Sir Aldric's signet ring", value: 'Family heirloom' },
      { item: 'Locket with portrait', value: 'Contains portrait of young Lady Sera' },
      { item: "Sir Aldric's armor", value: 'Damaged, 200 gp to repair' }
    ]
  }
};

// Magic items
export const magicItems = {
  dawnedge: {
    name: 'Dawnedge',
    type: 'Weapon (longsword)',
    rarity: 'Uncommon',
    attunement: false,
    description: 'This elegant longsword has a blade of gleaming steel that never seems to tarnish. The crossguard is shaped like spreading wings, and the pommel contains a small crystal that faintly glows.',
    properties: [
      '+1 bonus to attack and damage rolls',
      'Glimmers faintly in darkness, shedding dim light in a 5-foot radius',
      'Once per day: Flare with bright light (20-foot radius) and dim light (additional 20 feet) for 1 minute'
    ],
    value: '500 gp',
    storyNote: 'Lady Sera wants this returned. Keeping it results in no payment and Vane family enmity.'
  }
};

// Map connection data
export const mapConnections = {
  'collapsed-entry': { south: 'entry-hall' },
  'entry-hall': { north: 'collapsed-entry', south: 'trophy-room' },
  'trophy-room': { north: 'entry-hall', south: 'barracks' },
  'barracks': { north: 'trophy-room', south: 'echoing-hall' },
  'echoing-hall': { north: 'barracks', south: 'sealed-door' },
  'sealed-door': { north: 'echoing-hall', south: 'aldrics-tomb' },
  'aldrics-tomb': { north: 'sealed-door' }
};

// Rewards summary
export const rewards = {
  questPayment: '150 gp from Lady Sera',
  bonusPayment: '50 gp extra if Sir Aldric freed peacefully',
  keeperNote: 'Players may keep all treasure except Dawnedge and signet ring',
  consequences: {
    returnSword: 'Full payment, family friendship, Potion of Greater Healing gift',
    keepSword: 'No payment, branded as grave robbers, disadvantage on Charisma checks with nobles in region'
  }
};
