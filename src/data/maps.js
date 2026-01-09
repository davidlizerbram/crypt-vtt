/**
 * Map Visual Data for Crypt of the Fallen Knight
 * Defines the visual elements, grid, and features for each map
 */

// Grid size in pixels
export const GRID_SIZE = 50; // 50px per 5ft square

// Color palette for dungeon
export const colors = {
  floor: '#3d3d3d',
  floorLight: '#4a4a4a',
  wall: '#1a1a1a',
  wallHighlight: '#2a2a2a',
  pillar: '#2d2d2d',
  pillarHighlight: '#3a3a3a',
  rubble: '#4a4035',
  door: '#5a4a3a',
  doorFrame: '#3a3020',
  water: '#1a3a4a',
  blood: '#4a1a1a',
  bone: '#d4c4a0',
  gold: '#c9a227',
  torch: '#ff6b35',
  ghostLight: '#6366f1',
  secretDoor: '#2a2a2a'
};

// Map definitions with visual elements
export const maps = {
  'collapsed-entry': {
    id: 'collapsed-entry',
    name: 'Collapsed Entry',
    gridWidth: 3,
    gridHeight: 2,
    backgroundColor: colors.floor,
    walls: [
      // Surrounding walls (irregular for collapsed look)
      { x: 0, y: 0, width: 3, height: 0.2, color: colors.wall },
      { x: 0, y: 1.8, width: 1, height: 0.2, color: colors.wall },
      { x: 2, y: 1.8, width: 1, height: 0.2, color: colors.wall },
      { x: 0, y: 0, width: 0.2, height: 2, color: colors.wall },
      { x: 2.8, y: 0, width: 0.2, height: 2, color: colors.wall },
    ],
    features: [
      // Rubble slope
      { type: 'rubble', x: 0.5, y: 0.3, width: 2, height: 1.4, density: 'heavy' },
      // Exit opening at bottom
      { type: 'opening', x: 1, y: 1.8, width: 1 },
    ],
    pointsOfInterest: [
      { x: 1.5, y: 1, label: 'Rubble Slope', description: 'DC 10 Acrobatics to descend quietly' },
      { x: 1.5, y: 1.7, label: 'Bootprints', description: 'DC 12 Survival: All lead down, none return' }
    ],
    startPosition: { x: 1.5, y: 0.5 },
    exits: [{ direction: 'south', x: 1.5, y: 2, leadsTo: 'entry-hall' }]
  },

  'entry-hall': {
    id: 'entry-hall',
    name: 'Entry Hall',
    gridWidth: 8,
    gridHeight: 6,
    backgroundColor: colors.floor,
    walls: [
      // Outer walls
      { x: 0, y: 0, width: 8, height: 0.3, color: colors.wall },
      { x: 0, y: 5.7, width: 3, height: 0.3, color: colors.wall },
      { x: 5, y: 5.7, width: 3, height: 0.3, color: colors.wall },
      { x: 0, y: 0, width: 0.3, height: 6, color: colors.wall },
      { x: 7.7, y: 0, width: 0.3, height: 6, color: colors.wall },
    ],
    features: [
      // Four pillars
      { type: 'pillar', x: 2, y: 1.5, radius: 0.4 },
      { type: 'pillar', x: 6, y: 1.5, radius: 0.4 },
      { type: 'pillar', x: 2, y: 4.5, radius: 0.4 },
      { type: 'pillar', x: 6, y: 4.5, radius: 0.4 },
      // Fallen chandelier in center
      { type: 'chandelier', x: 4, y: 3, width: 2, height: 1.5 },
      // Corpses scattered
      { type: 'corpses', x: 1, y: 2, count: 3 },
      { type: 'corpses', x: 6, y: 2, count: 2 },
      { type: 'corpses', x: 3, y: 4.5, count: 4 },
      { type: 'corpse-special', x: 7, y: 5, label: "Squire's Body" },
      // Entry from collapsed area
      { type: 'opening', x: 3, y: 0, width: 2 },
      // Exit to trophy room
      { type: 'door', x: 3.5, y: 5.7, width: 1, state: 'open' }
    ],
    pointsOfInterest: [
      { x: 4, y: 3, label: 'Fallen Chandelier', description: 'Difficult terrain. Climb for +2 ranged attack bonus.' },
      { x: 2, y: 1.5, label: 'Pillar', description: 'Half cover' },
      { x: 7, y: 5, label: "Squire's Body", description: 'DC 14 Perception: Died defending, wears knight\'s tabard' }
    ],
    encounterPositions: [
      { type: 'skeleton', x: 1, y: 2 },
      { type: 'skeleton', x: 7, y: 2 },
      { type: 'skeleton', x: 2, y: 4 },
      { type: 'skeleton', x: 6, y: 4 }
    ],
    exits: [
      { direction: 'north', x: 4, y: 0, leadsTo: 'collapsed-entry' },
      { direction: 'south', x: 4, y: 6, leadsTo: 'trophy-room' }
    ]
  },

  'trophy-room': {
    id: 'trophy-room',
    name: "Kragmor's Trophy Room",
    gridWidth: 5,
    gridHeight: 4,
    backgroundColor: colors.floor,
    walls: [
      { x: 0, y: 0, width: 2, height: 0.3, color: colors.wall },
      { x: 3, y: 0, width: 2, height: 0.3, color: colors.wall },
      { x: 0, y: 3.7, width: 2, height: 0.3, color: colors.wall },
      { x: 3, y: 3.7, width: 2, height: 0.3, color: colors.wall },
      { x: 0, y: 0, width: 0.3, height: 4, color: colors.wall },
      { x: 4.7, y: 0, width: 0.3, height: 4, color: colors.wall },
    ],
    features: [
      // Throne platform
      { type: 'platform', x: 1.5, y: 2.5, width: 2, height: 1.2 },
      // Throne with skeleton
      { type: 'throne', x: 2.5, y: 3, hasOccupant: true, occupant: 'Kragmor' },
      // Display cases
      { type: 'display-case', x: 0.5, y: 1, width: 0.8, height: 0.4, broken: true },
      { type: 'display-case', x: 4, y: 1, width: 0.8, height: 0.4, broken: false },
      // Tapestries on walls
      { type: 'tapestry', x: 0.3, y: 0.5, width: 0.1, height: 1.5, description: 'Battle scene' },
      { type: 'tapestry', x: 4.6, y: 0.5, width: 0.1, height: 1.5, description: 'Kragmor vs "Demon Knight"' },
      // Doors
      { type: 'door', x: 2, y: 0, width: 1, state: 'open' },
      { type: 'door', x: 2, y: 3.7, width: 1, state: 'closed' }
    ],
    pointsOfInterest: [
      { x: 2.5, y: 3, label: "Kragmor's Throne", description: 'Skeleton with crushed skull. KEY: Fist-shaped key around neck.' },
      { x: 4.6, y: 1.2, label: 'Propaganda Tapestry', description: 'Shows Kragmor fighting a "demon" - actually Sir Aldric' },
      { x: 4, y: 1, label: 'Display Case', description: 'Contains jeweled dagger, noble signet rings' }
    ],
    exits: [
      { direction: 'north', x: 2.5, y: 0, leadsTo: 'entry-hall' },
      { direction: 'south', x: 2.5, y: 4, leadsTo: 'barracks' }
    ]
  },

  'barracks': {
    id: 'barracks',
    name: 'The Barracks',
    gridWidth: 10,
    gridHeight: 4,
    backgroundColor: colors.floor,
    walls: [
      { x: 0, y: 0, width: 4, height: 0.3, color: colors.wall },
      { x: 6, y: 0, width: 4, height: 0.3, color: colors.wall },
      { x: 0, y: 3.7, width: 4, height: 0.3, color: colors.wall },
      { x: 6, y: 3.7, width: 4, height: 0.3, color: colors.wall },
      { x: 0, y: 0, width: 0.3, height: 4, color: colors.wall },
      { x: 9.7, y: 0, width: 0.3, height: 4, color: colors.wall },
    ],
    features: [
      // Bunks along walls
      { type: 'bunk', x: 0.5, y: 0.5, width: 1.5, height: 0.6, broken: true },
      { type: 'bunk', x: 0.5, y: 1.3, width: 1.5, height: 0.6, broken: true },
      { type: 'bunk', x: 0.5, y: 2.1, width: 1.5, height: 0.6, broken: false },
      { type: 'bunk', x: 8, y: 0.5, width: 1.5, height: 0.6, broken: true },
      { type: 'bunk', x: 8, y: 1.3, width: 1.5, height: 0.6, broken: false },
      { type: 'bunk', x: 8, y: 2.1, width: 1.5, height: 0.6, broken: true },
      // Weapon rack
      { type: 'weapon-rack', x: 3, y: 3.2, width: 1, height: 0.4 },
      // Footlocker
      { type: 'footlocker', x: 7, y: 3, width: 0.6, height: 0.4, locked: true },
      // Cold shadow area (specter)
      { type: 'shadow-area', x: 7, y: 1, width: 2.5, height: 2, label: 'Unnatural Cold' },
      // Doors
      { type: 'door', x: 4.5, y: 0, width: 1, state: 'open' },
      { type: 'door', x: 4.5, y: 3.7, width: 1, state: 'closed' }
    ],
    pointsOfInterest: [
      { x: 3, y: 3.2, label: 'Weapon Rack', description: 'Handaxe, shortbow, 12 arrows' },
      { x: 7, y: 3, label: 'Footlocker', description: 'DC 12 Thieves\' Tools / DC 15 STR. Contains 34gp, potion, letters.' },
      { x: 8, y: 2, label: 'Cold Shadows', description: 'Unnatural cold. Vex the Specter lurks here.' }
    ],
    encounterPositions: [
      { type: 'specter', x: 8, y: 2 }
    ],
    exits: [
      { direction: 'north', x: 5, y: 0, leadsTo: 'trophy-room' },
      { direction: 'south', x: 5, y: 4, leadsTo: 'echoing-hall' }
    ]
  },

  'echoing-hall': {
    id: 'echoing-hall',
    name: 'The Echoing Hall',
    gridWidth: 12,
    gridHeight: 3,
    backgroundColor: colors.floor,
    walls: [
      { x: 0, y: 0, width: 5, height: 0.3, color: colors.wall },
      { x: 7, y: 0, width: 5, height: 0.3, color: colors.wall },
      { x: 0, y: 2.7, width: 12, height: 0.3, color: colors.wall },
      { x: 0, y: 0, width: 0.3, height: 3, color: colors.wall },
      { x: 11.7, y: 0, width: 0.3, height: 3, color: colors.wall },
    ],
    features: [
      // Three doors at end
      { type: 'sealed-door', x: 3, y: 2.5, width: 0.8, symbol: 'fist' },
      { type: 'sealed-door', x: 6, y: 2.5, width: 0.8, symbol: 'dagger' },
      { type: 'sealed-door', x: 9, y: 2.5, width: 0.8, symbol: 'shield' },
      // Secret alcove (initially hidden)
      { type: 'secret-door', x: 10.5, y: 1, width: 0.3, height: 1, revealed: false },
      // Entry door
      { type: 'door', x: 5.5, y: 0, width: 1, state: 'open' },
      // Ghostly area
      { type: 'ghost-area', x: 2, y: 0.5, width: 8, height: 2, label: 'Spectral Echoes' }
    ],
    pointsOfInterest: [
      { x: 3.4, y: 2.5, label: 'Fist Door', description: 'Requires Fist Key (from Kragmor)' },
      { x: 6.4, y: 2.5, label: 'Dagger Door', description: 'Requires Dagger Key (from Vex)' },
      { x: 9.4, y: 2.5, label: 'Shield Door', description: 'Requires Shield Key (from secret alcove)' },
      { x: 10.5, y: 1.5, label: 'Secret Alcove', description: 'DC 14 Investigation. Contains squire Tam\'s remains and Shield Key.' }
    ],
    secretAreas: [
      {
        id: 'tams-alcove',
        x: 10.2,
        y: 0.8,
        width: 1.3,
        height: 1.4,
        findDC: 14,
        description: "Squire Tam's final resting place with Shield Key"
      }
    ],
    exits: [
      { direction: 'north', x: 6, y: 0, leadsTo: 'barracks' },
      { direction: 'south', x: 6, y: 3, leadsTo: 'sealed-door', requiresKeys: true }
    ]
  },

  'sealed-door': {
    id: 'sealed-door',
    name: 'The Sealed Door',
    gridWidth: 3,
    gridHeight: 3,
    backgroundColor: colors.floor,
    walls: [
      { x: 0, y: 0, width: 1, height: 0.3, color: colors.wall },
      { x: 2, y: 0, width: 1, height: 0.3, color: colors.wall },
      { x: 0, y: 2.7, width: 1, height: 0.3, color: colors.wall },
      { x: 2, y: 2.7, width: 1, height: 0.3, color: colors.wall },
      { x: 0, y: 0, width: 0.3, height: 3, color: colors.wall },
      { x: 2.7, y: 0, width: 0.3, height: 3, color: colors.wall },
    ],
    features: [
      // The sealed door itself
      { type: 'grand-door', x: 1.5, y: 2.4, width: 1.5, height: 0.5, locked: true },
      // Three keyholes
      { type: 'keyhole', x: 1, y: 2.2, symbol: 'fist' },
      { type: 'keyhole', x: 1.5, y: 2, symbol: 'dagger' },
      { type: 'keyhole', x: 2, y: 2.2, symbol: 'shield' },
      // Inscription
      { type: 'inscription', x: 1.5, y: 1.5, text: 'HONOR BINDS. HONOR BREAKS. TURN AS ONE.' },
      // Entry
      { type: 'opening', x: 1, y: 0, width: 1 }
    ],
    pointsOfInterest: [
      { x: 1.5, y: 2.2, label: 'Three Keyholes', description: 'Fist, Dagger, Shield. Must turn simultaneously.' },
      { x: 1.5, y: 1.5, label: 'Inscription', description: '"HONOR BINDS. HONOR BREAKS. TURN AS ONE."' }
    ],
    trap: {
      trigger: 'Forcing or picking locks',
      dc: 14,
      damage: '2d6 lightning',
      saveType: 'DEX'
    },
    exits: [
      { direction: 'north', x: 1.5, y: 0, leadsTo: 'echoing-hall' },
      { direction: 'south', x: 1.5, y: 3, leadsTo: 'aldrics-tomb', locked: true }
    ]
  },

  'aldrics-tomb': {
    id: 'aldrics-tomb',
    name: "Sir Aldric's Tomb",
    gridWidth: 6,
    gridHeight: 6,
    backgroundColor: colors.floor,
    isCircular: true,
    circleCenter: { x: 3, y: 3 },
    circleRadius: 2.8,
    walls: [
      // Circular room - walls defined by circle
      { type: 'circular', cx: 3, cy: 3, radius: 3, color: colors.wall }
    ],
    features: [
      // Stone bier in center
      { type: 'bier', x: 3, y: 3, width: 1.5, height: 0.8 },
      // Sir Aldric's position
      { type: 'boss-position', x: 3, y: 3, label: 'Sir Aldric' },
      // Two zombie positions
      { type: 'minion-position', x: 2, y: 4, label: 'Zombie' },
      { type: 'minion-position', x: 4, y: 4, label: 'Zombie' },
      // Entry
      { type: 'opening', x: 2.5, y: 0.3, width: 1 },
      // Decorative elements
      { type: 'brazier', x: 1.5, y: 1.5, lit: false },
      { type: 'brazier', x: 4.5, y: 1.5, lit: false },
      { type: 'brazier', x: 1.5, y: 4.5, lit: false },
      { type: 'brazier', x: 4.5, y: 4.5, lit: false }
    ],
    pointsOfInterest: [
      { x: 3, y: 3, label: 'Stone Bier', description: 'Sir Aldric lies here with Dawnedge. He will rise when disturbed.' },
      { x: 3, y: 2.5, label: 'Dawnedge', description: '+1 longsword with light ability. Lady Sera wants it returned.' }
    ],
    encounterPositions: [
      { type: 'wight', x: 3, y: 3 },
      { type: 'zombie', x: 2, y: 4 },
      { type: 'zombie', x: 4, y: 4 }
    ],
    exits: [
      { direction: 'north', x: 3, y: 0, leadsTo: 'sealed-door' }
    ],
    ambiance: {
      lighting: 'ghostly-pale',
      temperature: 'freezing',
      sounds: ['whispers', 'rattling armor']
    }
  }
};

// Get map by ID
export function getMap(mapId) {
  return maps[mapId] || null;
}

// Get all map IDs in order
export function getMapOrder() {
  return [
    'collapsed-entry',
    'entry-hall',
    'trophy-room',
    'barracks',
    'echoing-hall',
    'sealed-door',
    'aldrics-tomb'
  ];
}

// Convert grid coordinates to pixel coordinates
export function gridToPixel(gridX, gridY) {
  return {
    x: gridX * GRID_SIZE,
    y: gridY * GRID_SIZE
  };
}

// Convert pixel coordinates to grid coordinates
export function pixelToGrid(pixelX, pixelY) {
  return {
    x: Math.floor(pixelX / GRID_SIZE),
    y: Math.floor(pixelY / GRID_SIZE)
  };
}

// Snap to grid
export function snapToGrid(pixelX, pixelY) {
  const grid = pixelToGrid(pixelX, pixelY);
  return gridToPixel(grid.x + 0.5, grid.y + 0.5);
}
