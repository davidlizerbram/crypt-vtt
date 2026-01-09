import { createContext, useContext, useReducer, useEffect, useCallback, useRef } from 'react';
import { v4 as uuidv4 } from 'uuid';

const GameContext = createContext(null);
const GameDispatchContext = createContext(null);
const GameSyncContext = createContext(null);

// Initial state
const initialState = {
  // Session info
  sessionId: null,
  isGM: true, // Local-first: default to GM mode
  playerName: 'Game Master',

  // Current map
  currentMap: 'entry-hall',

  // Tokens on the map
  tokens: [],

  // Characters (player characters)
  characters: [],

  // Fog of war state per map
  fogState: {},

  // Chat messages
  messages: [],

  // Initiative tracker
  initiative: {
    active: false,
    combatants: [],
    currentTurn: 0,
    round: 1
  },

  // UI state
  selectedTokenId: null,
  sidebarTab: 'chat',
  showCharacterSheet: null, // character id to show

  // Custom templates (GM-created content)
  customMonsters: {},
  customNPCs: {},
  customItems: {},
};

// Load state from localStorage
function loadState() {
  try {
    const saved = localStorage.getItem('crypt-vtt-state');
    if (saved) {
      return { ...initialState, ...JSON.parse(saved) };
    }
  } catch (e) {
    console.error('Failed to load state:', e);
  }
  return initialState;
}

// Save state to localStorage
function saveState(state) {
  try {
    localStorage.setItem('crypt-vtt-state', JSON.stringify(state));
  } catch (e) {
    console.error('Failed to save state:', e);
  }
}

// Reducer for game state
function gameReducer(state, action) {
  let newState;

  switch (action.type) {
    case 'SET_MAP':
      newState = { ...state, currentMap: action.payload };
      break;

    case 'ADD_TOKEN':
      newState = {
        ...state,
        tokens: [...state.tokens, { id: uuidv4(), ...action.payload }]
      };
      break;

    case 'UPDATE_TOKEN':
      newState = {
        ...state,
        tokens: state.tokens.map(t =>
          t.id === action.payload.id ? { ...t, ...action.payload } : t
        )
      };
      break;

    case 'REMOVE_TOKEN':
      newState = {
        ...state,
        tokens: state.tokens.filter(t => t.id !== action.payload)
      };
      break;

    case 'SELECT_TOKEN':
      newState = { ...state, selectedTokenId: action.payload };
      break;

    case 'ADD_CHARACTER':
      newState = {
        ...state,
        characters: [...state.characters, { id: uuidv4(), ...action.payload }]
      };
      break;

    case 'UPDATE_CHARACTER':
      newState = {
        ...state,
        characters: state.characters.map(c =>
          c.id === action.payload.id ? { ...c, ...action.payload } : c
        )
      };
      break;

    case 'REMOVE_CHARACTER':
      newState = {
        ...state,
        characters: state.characters.filter(c => c.id !== action.payload)
      };
      break;

    case 'SET_FOG':
      newState = {
        ...state,
        fogState: {
          ...state.fogState,
          [state.currentMap]: action.payload
        }
      };
      break;

    case 'REVEAL_FOG_AREA':
      const currentFog = state.fogState[state.currentMap] || { revealedAreas: [] };
      newState = {
        ...state,
        fogState: {
          ...state.fogState,
          [state.currentMap]: {
            ...currentFog,
            revealedAreas: [...(currentFog.revealedAreas || []), action.payload]
          }
        }
      };
      break;

    case 'ADD_MESSAGE':
      newState = {
        ...state,
        messages: [...state.messages, {
          id: uuidv4(),
          timestamp: Date.now(),
          ...action.payload
        }]
      };
      break;

    case 'CLEAR_MESSAGES':
      newState = { ...state, messages: [] };
      break;

    case 'SET_INITIATIVE':
      newState = {
        ...state,
        initiative: { ...state.initiative, ...action.payload }
      };
      break;

    case 'ADD_COMBATANT':
      newState = {
        ...state,
        initiative: {
          ...state.initiative,
          combatants: [...state.initiative.combatants, {
            id: uuidv4(),
            ...action.payload
          }]
        }
      };
      break;

    case 'UPDATE_COMBATANT':
      newState = {
        ...state,
        initiative: {
          ...state.initiative,
          combatants: state.initiative.combatants.map(c =>
            c.id === action.payload.id ? { ...c, ...action.payload } : c
          )
        }
      };
      break;

    case 'REMOVE_COMBATANT':
      newState = {
        ...state,
        initiative: {
          ...state.initiative,
          combatants: state.initiative.combatants.filter(c => c.id !== action.payload)
        }
      };
      break;

    case 'NEXT_TURN':
      const nextTurn = (state.initiative.currentTurn + 1) % state.initiative.combatants.length;
      const nextRound = nextTurn === 0 ? state.initiative.round + 1 : state.initiative.round;
      newState = {
        ...state,
        initiative: {
          ...state.initiative,
          currentTurn: nextTurn,
          round: nextRound
        }
      };
      break;

    case 'SORT_INITIATIVE':
      newState = {
        ...state,
        initiative: {
          ...state.initiative,
          combatants: [...state.initiative.combatants].sort((a, b) => b.initiative - a.initiative)
        }
      };
      break;

    case 'SET_SIDEBAR_TAB':
      newState = { ...state, sidebarTab: action.payload };
      break;

    case 'SHOW_CHARACTER_SHEET':
      newState = { ...state, showCharacterSheet: action.payload };
      break;

    case 'SET_GM_MODE':
      newState = { ...state, isGM: action.payload };
      break;

    case 'SET_PLAYER_NAME':
      newState = { ...state, playerName: action.payload };
      break;

    case 'RESET_STATE':
      newState = { ...initialState };
      break;

    case 'LOAD_STATE':
      newState = { ...state, ...action.payload };
      break;

    // Custom Monster Actions
    case 'ADD_CUSTOM_MONSTER':
      newState = {
        ...state,
        customMonsters: {
          ...state.customMonsters,
          [action.payload.id]: { ...action.payload, createdAt: Date.now(), updatedAt: Date.now() }
        }
      };
      break;

    case 'UPDATE_CUSTOM_MONSTER':
      newState = {
        ...state,
        customMonsters: {
          ...state.customMonsters,
          [action.payload.id]: {
            ...state.customMonsters[action.payload.id],
            ...action.payload,
            updatedAt: Date.now()
          }
        }
      };
      break;

    case 'REMOVE_CUSTOM_MONSTER': {
      const { [action.payload]: removed, ...remainingMonsters } = state.customMonsters;
      newState = { ...state, customMonsters: remainingMonsters };
      break;
    }

    // Custom NPC Actions
    case 'ADD_CUSTOM_NPC':
      newState = {
        ...state,
        customNPCs: {
          ...state.customNPCs,
          [action.payload.id]: { ...action.payload, createdAt: Date.now(), updatedAt: Date.now() }
        }
      };
      break;

    case 'UPDATE_CUSTOM_NPC':
      newState = {
        ...state,
        customNPCs: {
          ...state.customNPCs,
          [action.payload.id]: {
            ...state.customNPCs[action.payload.id],
            ...action.payload,
            updatedAt: Date.now()
          }
        }
      };
      break;

    case 'REMOVE_CUSTOM_NPC': {
      const { [action.payload]: removed, ...remainingNPCs } = state.customNPCs;
      newState = { ...state, customNPCs: remainingNPCs };
      break;
    }

    // Custom Item Actions
    case 'ADD_CUSTOM_ITEM':
      newState = {
        ...state,
        customItems: {
          ...state.customItems,
          [action.payload.id]: { ...action.payload, createdAt: Date.now(), updatedAt: Date.now() }
        }
      };
      break;

    case 'UPDATE_CUSTOM_ITEM':
      newState = {
        ...state,
        customItems: {
          ...state.customItems,
          [action.payload.id]: {
            ...state.customItems[action.payload.id],
            ...action.payload,
            updatedAt: Date.now()
          }
        }
      };
      break;

    case 'REMOVE_CUSTOM_ITEM': {
      const { [action.payload]: removed, ...remainingItems } = state.customItems;
      newState = { ...state, customItems: remainingItems };
      break;
    }

    // Inventory Actions
    case 'ADD_TO_INVENTORY':
      newState = {
        ...state,
        characters: state.characters.map(c =>
          c.id === action.payload.characterId
            ? {
                ...c,
                inventory: [...(c.inventory || []), {
                  id: uuidv4(),
                  itemId: action.payload.itemId,
                  quantity: action.payload.quantity || 1,
                  equipped: false,
                  notes: ''
                }]
              }
            : c
        )
      };
      break;

    case 'REMOVE_FROM_INVENTORY':
      newState = {
        ...state,
        characters: state.characters.map(c =>
          c.id === action.payload.characterId
            ? {
                ...c,
                inventory: (c.inventory || []).filter(i => i.id !== action.payload.inventoryItemId)
              }
            : c
        )
      };
      break;

    case 'UPDATE_INVENTORY_ITEM':
      newState = {
        ...state,
        characters: state.characters.map(c =>
          c.id === action.payload.characterId
            ? {
                ...c,
                inventory: (c.inventory || []).map(i =>
                  i.id === action.payload.inventoryItemId
                    ? { ...i, ...action.payload.updates }
                    : i
                )
              }
            : c
        )
      };
      break;

    default:
      return state;
  }

  // Save to localStorage after each action
  saveState(newState);
  return newState;
}

export function GameProvider({ children, syncCallbacks = null, multiplayerState = null }) {
  const [state, baseDispatch] = useReducer(gameReducer, null, loadState);
  const syncCallbacksRef = useRef(syncCallbacks);

  // Keep sync callbacks updated
  useEffect(() => {
    syncCallbacksRef.current = syncCallbacks;
  }, [syncCallbacks]);

  // Wrapped dispatch that also syncs to multiplayer
  const dispatch = useCallback((action) => {
    baseDispatch(action);

    // If we have sync callbacks, sync to Firebase
    const callbacks = syncCallbacksRef.current;
    if (callbacks) {
      switch (action.type) {
        case 'ADD_TOKEN':
        case 'UPDATE_TOKEN':
          if (action.payload) {
            const tokenId = action.payload.id || uuidv4();
            callbacks.syncToken?.({ ...action.payload, id: tokenId });
          }
          break;
        case 'REMOVE_TOKEN':
          callbacks.syncRemoveToken?.(action.payload);
          break;
        case 'ADD_MESSAGE':
          callbacks.syncMessage?.(action.payload);
          break;
        case 'ADD_CHARACTER':
        case 'UPDATE_CHARACTER':
          if (action.payload) {
            const charId = action.payload.id || uuidv4();
            callbacks.syncCharacter?.({ ...action.payload, id: charId });
          }
          break;
        case 'SET_INITIATIVE':
          callbacks.syncInitiative?.(action.payload);
          break;
        case 'SET_MAP':
          callbacks.syncCurrentMap?.(action.payload);
          break;
        case 'SET_FOG':
        case 'REVEAL_FOG_AREA':
          // Fog sync handled by the action itself
          break;
      }
    }
  }, []);

  // Merge multiplayer state with local state when online
  const effectiveState = multiplayerState ? {
    ...state,
    tokens: multiplayerState.tokens || state.tokens,
    messages: multiplayerState.messages || state.messages,
    characters: multiplayerState.characters || state.characters,
    initiative: multiplayerState.initiative || state.initiative,
    fogState: multiplayerState.fogState || state.fogState,
    currentMap: multiplayerState.currentMap || state.currentMap,
    isGM: multiplayerState.isGM ?? state.isGM,
    playerName: multiplayerState.playerName || state.playerName,
  } : state;

  return (
    <GameContext.Provider value={effectiveState}>
      <GameDispatchContext.Provider value={dispatch}>
        <GameSyncContext.Provider value={syncCallbacksRef}>
          {children}
        </GameSyncContext.Provider>
      </GameDispatchContext.Provider>
    </GameContext.Provider>
  );
}

export function useGame() {
  const context = useContext(GameContext);
  if (context === null) {
    throw new Error('useGame must be used within a GameProvider');
  }
  return context;
}

export function useGameDispatch() {
  const context = useContext(GameDispatchContext);
  if (context === null) {
    throw new Error('useGameDispatch must be used within a GameProvider');
  }
  return context;
}
