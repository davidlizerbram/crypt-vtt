import { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import { v4 as uuidv4 } from 'uuid';
import {
  initializeFirebase,
  createSession,
  joinSession,
  getSession,
  subscribeToTokens,
  subscribeToMessages,
  subscribeToCharacters,
  subscribeToInitiative,
  subscribeToFog,
  subscribeToCurrentMap,
  subscribeToPlayers,
  updateToken,
  removeToken,
  sendMessage,
  updateCharacter,
  updateInitiative,
  updateFog,
  setCurrentMap,
  updateGameState,
} from '../firebase';

const MultiplayerContext = createContext(null);

// Check if Firebase is configured
function isFirebaseConfigured() {
  const apiKey = import.meta.env.VITE_FIREBASE_API_KEY;
  return apiKey && apiKey !== 'YOUR_API_KEY' && !apiKey.includes('YOUR_');
}

export function MultiplayerProvider({ children }) {
  const [isOnline, setIsOnline] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [sessionId, setSessionId] = useState(null);
  const [playerId, setPlayerId] = useState(null);
  const [playerName, setPlayerName] = useState('');
  const [isGM, setIsGM] = useState(false);
  const [players, setPlayers] = useState([]);
  const [error, setError] = useState(null);
  const [firebaseReady, setFirebaseReady] = useState(false);

  // Synced game state
  const [tokens, setTokens] = useState([]);
  const [messages, setMessages] = useState([]);
  const [characters, setCharacters] = useState([]);
  const [initiative, setInitiative] = useState({ active: false, order: [], currentIndex: 0, round: 1 });
  const [fogState, setFogState] = useState({});
  const [currentMap, setCurrentMapState] = useState('collapsed-entry');

  const unsubscribesRef = useRef([]);

  // Initialize Firebase on mount
  useEffect(() => {
    if (isFirebaseConfigured()) {
      try {
        initializeFirebase();
        setFirebaseReady(true);
      } catch (err) {
        console.error('Firebase init error:', err);
        setError('Failed to initialize Firebase');
      }
    }
  }, []);

  // Check URL for session ID on mount
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const urlSessionId = urlParams.get('session');
    if (urlSessionId) {
      setSessionId(urlSessionId);
    }
  }, []);

  // Clean up subscriptions
  useEffect(() => {
    return () => {
      unsubscribesRef.current.forEach(unsub => {
        if (typeof unsub === 'function') unsub();
      });
    };
  }, []);

  // Subscribe to session data when connected
  useEffect(() => {
    if (!isOnline || !sessionId) return;

    // Clear old subscriptions
    unsubscribesRef.current.forEach(unsub => {
      if (typeof unsub === 'function') unsub();
    });
    unsubscribesRef.current = [];

    // Subscribe to all game state
    unsubscribesRef.current.push(
      subscribeToTokens(sessionId, setTokens),
      subscribeToMessages(sessionId, setMessages),
      subscribeToCharacters(sessionId, setCharacters),
      subscribeToInitiative(sessionId, setInitiative),
      subscribeToFog(sessionId, setFogState),
      subscribeToCurrentMap(sessionId, setCurrentMapState),
      subscribeToPlayers(sessionId, setPlayers)
    );

    return () => {
      unsubscribesRef.current.forEach(unsub => {
        if (typeof unsub === 'function') unsub();
      });
    };
  }, [isOnline, sessionId]);

  // Create a new multiplayer session
  const createNewSession = useCallback(async (name, playerNameInput) => {
    if (!firebaseReady) {
      setError('Firebase not configured. Please add your Firebase config.');
      return null;
    }

    setIsConnecting(true);
    setError(null);

    try {
      const newPlayerId = uuidv4();
      const newSessionId = await createSession({
        name,
        playerId: newPlayerId
      });

      await joinSession(newSessionId, {
        id: newPlayerId,
        name: playerNameInput,
        isGM: true
      });

      // Initialize default game state
      await updateGameState(newSessionId, 'currentMap', 'collapsed-entry');
      await updateGameState(newSessionId, 'tokens', {});
      await updateGameState(newSessionId, 'characters', {});
      await updateGameState(newSessionId, 'fogState', {});
      await updateGameState(newSessionId, 'initiative', { active: false, order: [], currentIndex: 0, round: 1 });

      setSessionId(newSessionId);
      setPlayerId(newPlayerId);
      setPlayerName(playerNameInput);
      setIsGM(true);
      setIsOnline(true);

      // Update URL
      window.history.pushState({}, '', `?session=${newSessionId}`);

      return newSessionId;
    } catch (err) {
      console.error('Failed to create session:', err);
      setError('Failed to create session: ' + err.message);
      return null;
    } finally {
      setIsConnecting(false);
    }
  }, [firebaseReady]);

  // Join an existing session
  const joinExistingSession = useCallback(async (sessionIdToJoin, playerNameInput) => {
    if (!firebaseReady) {
      setError('Firebase not configured. Please add your Firebase config.');
      return false;
    }

    setIsConnecting(true);
    setError(null);

    try {
      const session = await getSession(sessionIdToJoin);
      if (!session) {
        setError('Session not found');
        return false;
      }

      const newPlayerId = uuidv4();
      await joinSession(sessionIdToJoin, {
        id: newPlayerId,
        name: playerNameInput,
        isGM: false
      });

      setSessionId(sessionIdToJoin);
      setPlayerId(newPlayerId);
      setPlayerName(playerNameInput);
      setIsGM(false);
      setIsOnline(true);

      // Update URL
      window.history.pushState({}, '', `?session=${sessionIdToJoin}`);

      return true;
    } catch (err) {
      console.error('Failed to join session:', err);
      setError('Failed to join session: ' + err.message);
      return false;
    } finally {
      setIsConnecting(false);
    }
  }, [firebaseReady]);

  // Disconnect from session
  const disconnect = useCallback(() => {
    unsubscribesRef.current.forEach(unsub => {
      if (typeof unsub === 'function') unsub();
    });
    unsubscribesRef.current = [];

    setIsOnline(false);
    setSessionId(null);
    setPlayerId(null);
    setIsGM(false);
    setPlayers([]);
    setTokens([]);
    setMessages([]);
    setCharacters([]);
    setInitiative({ active: false, order: [], currentIndex: 0, round: 1 });
    setFogState({});
    setCurrentMapState('collapsed-entry');

    window.history.pushState({}, '', window.location.pathname);
  }, []);

  // Sync functions for game state changes
  const syncToken = useCallback(async (token) => {
    if (!isOnline || !sessionId) return;
    await updateToken(sessionId, token);
  }, [isOnline, sessionId]);

  const syncRemoveToken = useCallback(async (tokenId) => {
    if (!isOnline || !sessionId) return;
    await removeToken(sessionId, tokenId);
  }, [isOnline, sessionId]);

  const syncMessage = useCallback(async (message) => {
    if (!isOnline || !sessionId) return;
    await sendMessage(sessionId, { ...message, playerId, playerName });
  }, [isOnline, sessionId, playerId, playerName]);

  const syncCharacter = useCallback(async (character) => {
    if (!isOnline || !sessionId) return;
    await updateCharacter(sessionId, character);
  }, [isOnline, sessionId]);

  const syncInitiative = useCallback(async (initiativeData) => {
    if (!isOnline || !sessionId) return;
    await updateInitiative(sessionId, initiativeData);
  }, [isOnline, sessionId]);

  const syncFog = useCallback(async (mapId, revealed) => {
    if (!isOnline || !sessionId) return;
    await updateFog(sessionId, mapId, revealed);
  }, [isOnline, sessionId]);

  const syncCurrentMap = useCallback(async (mapId) => {
    if (!isOnline || !sessionId) return;
    await setCurrentMap(sessionId, mapId);
  }, [isOnline, sessionId]);

  // Get shareable link
  const getShareableLink = useCallback(() => {
    if (!sessionId) return null;
    return `${window.location.origin}${window.location.pathname}?session=${sessionId}`;
  }, [sessionId]);

  const value = {
    // Connection state
    isOnline,
    isConnecting,
    sessionId,
    playerId,
    playerName,
    isGM,
    players,
    error,
    firebaseReady,

    // Connection actions
    createNewSession,
    joinExistingSession,
    disconnect,
    getShareableLink,

    // Synced game state
    tokens,
    messages,
    characters,
    initiative,
    fogState,
    currentMap,

    // Sync functions
    syncToken,
    syncRemoveToken,
    syncMessage,
    syncCharacter,
    syncInitiative,
    syncFog,
    syncCurrentMap,
  };

  return (
    <MultiplayerContext.Provider value={value}>
      {children}
    </MultiplayerContext.Provider>
  );
}

export function useMultiplayer() {
  const context = useContext(MultiplayerContext);
  if (!context) {
    throw new Error('useMultiplayer must be used within a MultiplayerProvider');
  }
  return context;
}
