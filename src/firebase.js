import { initializeApp } from 'firebase/app';
import { getDatabase, ref, set, onValue, push, update, remove, get, onDisconnect } from 'firebase/database';

// Firebase configuration - Replace with your own config from Firebase Console
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "YOUR_API_KEY",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "YOUR_PROJECT.firebaseapp.com",
  databaseURL: import.meta.env.VITE_FIREBASE_DATABASE_URL || "https://YOUR_PROJECT.firebaseio.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "YOUR_PROJECT_ID",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "YOUR_PROJECT.appspot.com",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "YOUR_SENDER_ID",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "YOUR_APP_ID"
};

// Initialize Firebase
let app;
let database;

export function initializeFirebase() {
  if (!app) {
    app = initializeApp(firebaseConfig);
    database = getDatabase(app);
  }
  return { app, database };
}

export function getFirebaseDatabase() {
  if (!database) {
    initializeFirebase();
  }
  return database;
}

// Session management
export async function createSession(sessionData) {
  const db = getFirebaseDatabase();
  const sessionsRef = ref(db, 'sessions');
  const newSessionRef = push(sessionsRef);
  const sessionId = newSessionRef.key;

  const session = {
    id: sessionId,
    name: sessionData.name || 'Crypt of the Fallen Knight',
    createdAt: Date.now(),
    gmId: sessionData.playerId,
    currentMap: 'collapsed-entry',
    ...sessionData
  };

  await set(newSessionRef, session);
  return sessionId;
}

export async function joinSession(sessionId, playerData) {
  const db = getFirebaseDatabase();
  const playerRef = ref(db, `sessions/${sessionId}/players/${playerData.id}`);

  await set(playerRef, {
    ...playerData,
    joinedAt: Date.now(),
    online: true
  });

  // Set up presence system
  const presenceRef = ref(db, `sessions/${sessionId}/players/${playerData.id}/online`);
  onDisconnect(presenceRef).set(false);

  return true;
}

export async function getSession(sessionId) {
  const db = getFirebaseDatabase();
  const sessionRef = ref(db, `sessions/${sessionId}`);
  const snapshot = await get(sessionRef);
  return snapshot.val();
}

export function subscribeToSession(sessionId, callback) {
  const db = getFirebaseDatabase();
  const sessionRef = ref(db, `sessions/${sessionId}`);
  return onValue(sessionRef, (snapshot) => {
    callback(snapshot.val());
  });
}

// Game state sync
export function subscribeToGameState(sessionId, callback) {
  const db = getFirebaseDatabase();
  const gameStateRef = ref(db, `sessions/${sessionId}/gameState`);
  return onValue(gameStateRef, (snapshot) => {
    callback(snapshot.val());
  });
}

export async function updateGameState(sessionId, path, value) {
  const db = getFirebaseDatabase();
  const stateRef = ref(db, `sessions/${sessionId}/gameState/${path}`);
  await set(stateRef, value);
}

export async function updateGameStatePartial(sessionId, updates) {
  const db = getFirebaseDatabase();
  const stateRef = ref(db, `sessions/${sessionId}/gameState`);
  await update(stateRef, updates);
}

// Token sync
export function subscribeToTokens(sessionId, callback) {
  const db = getFirebaseDatabase();
  const tokensRef = ref(db, `sessions/${sessionId}/gameState/tokens`);
  return onValue(tokensRef, (snapshot) => {
    const tokens = snapshot.val();
    callback(tokens ? Object.values(tokens) : []);
  });
}

export async function updateToken(sessionId, token) {
  const db = getFirebaseDatabase();
  const tokenRef = ref(db, `sessions/${sessionId}/gameState/tokens/${token.id}`);
  await set(tokenRef, token);
}

export async function removeToken(sessionId, tokenId) {
  const db = getFirebaseDatabase();
  const tokenRef = ref(db, `sessions/${sessionId}/gameState/tokens/${tokenId}`);
  await remove(tokenRef);
}

// Chat sync
export function subscribeToMessages(sessionId, callback) {
  const db = getFirebaseDatabase();
  const messagesRef = ref(db, `sessions/${sessionId}/messages`);
  return onValue(messagesRef, (snapshot) => {
    const messages = snapshot.val();
    callback(messages ? Object.values(messages).sort((a, b) => a.timestamp - b.timestamp) : []);
  });
}

export async function sendMessage(sessionId, message) {
  const db = getFirebaseDatabase();
  const messagesRef = ref(db, `sessions/${sessionId}/messages`);
  const newMessageRef = push(messagesRef);
  await set(newMessageRef, {
    ...message,
    id: newMessageRef.key,
    timestamp: Date.now()
  });
}

// Characters sync
export function subscribeToCharacters(sessionId, callback) {
  const db = getFirebaseDatabase();
  const charsRef = ref(db, `sessions/${sessionId}/gameState/characters`);
  return onValue(charsRef, (snapshot) => {
    const characters = snapshot.val();
    callback(characters ? Object.values(characters) : []);
  });
}

export async function updateCharacter(sessionId, character) {
  const db = getFirebaseDatabase();
  const charRef = ref(db, `sessions/${sessionId}/gameState/characters/${character.id}`);
  await set(charRef, character);
}

// Initiative sync
export function subscribeToInitiative(sessionId, callback) {
  const db = getFirebaseDatabase();
  const initRef = ref(db, `sessions/${sessionId}/gameState/initiative`);
  return onValue(initRef, (snapshot) => {
    callback(snapshot.val() || { active: false, order: [], currentIndex: 0, round: 1 });
  });
}

export async function updateInitiative(sessionId, initiative) {
  const db = getFirebaseDatabase();
  const initRef = ref(db, `sessions/${sessionId}/gameState/initiative`);
  await set(initRef, initiative);
}

// Fog of war sync
export function subscribeToFog(sessionId, callback) {
  const db = getFirebaseDatabase();
  const fogRef = ref(db, `sessions/${sessionId}/gameState/fogState`);
  return onValue(fogRef, (snapshot) => {
    callback(snapshot.val() || {});
  });
}

export async function updateFog(sessionId, mapId, revealed) {
  const db = getFirebaseDatabase();
  const fogRef = ref(db, `sessions/${sessionId}/gameState/fogState/${mapId}`);
  await set(fogRef, revealed);
}

// Map sync
export async function setCurrentMap(sessionId, mapId) {
  const db = getFirebaseDatabase();
  const mapRef = ref(db, `sessions/${sessionId}/gameState/currentMap`);
  await set(mapRef, mapId);
}

export function subscribeToCurrentMap(sessionId, callback) {
  const db = getFirebaseDatabase();
  const mapRef = ref(db, `sessions/${sessionId}/gameState/currentMap`);
  return onValue(mapRef, (snapshot) => {
    callback(snapshot.val() || 'collapsed-entry');
  });
}

// Players sync
export function subscribeToPlayers(sessionId, callback) {
  const db = getFirebaseDatabase();
  const playersRef = ref(db, `sessions/${sessionId}/players`);
  return onValue(playersRef, (snapshot) => {
    const players = snapshot.val();
    callback(players ? Object.values(players) : []);
  });
}

export async function updatePlayerStatus(sessionId, playerId, status) {
  const db = getFirebaseDatabase();
  const playerRef = ref(db, `sessions/${sessionId}/players/${playerId}`);
  await update(playerRef, status);
}

export { ref, set, onValue, push, update, remove, get };
