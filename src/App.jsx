import { useState, useMemo } from 'react';
import { GameProvider } from './context/GameContext';
import { MultiplayerProvider, useMultiplayer } from './context/MultiplayerContext';
import GameLayout from './components/Layout/GameLayout';
import WelcomeScreen from './components/WelcomeScreen';

function GameWrapper({ gameStarted, setGameStarted }) {
  const multiplayer = useMultiplayer();

  // Create sync callbacks for Firebase
  const syncCallbacks = useMemo(() => {
    if (!multiplayer.isOnline) return null;
    return {
      syncToken: multiplayer.syncToken,
      syncRemoveToken: multiplayer.syncRemoveToken,
      syncMessage: multiplayer.syncMessage,
      syncCharacter: multiplayer.syncCharacter,
      syncInitiative: multiplayer.syncInitiative,
      syncFog: multiplayer.syncFog,
      syncCurrentMap: multiplayer.syncCurrentMap,
    };
  }, [
    multiplayer.isOnline,
    multiplayer.syncToken,
    multiplayer.syncRemoveToken,
    multiplayer.syncMessage,
    multiplayer.syncCharacter,
    multiplayer.syncInitiative,
    multiplayer.syncFog,
    multiplayer.syncCurrentMap,
  ]);

  // Create multiplayer state for game context
  const multiplayerState = useMemo(() => {
    if (!multiplayer.isOnline) return null;
    return {
      tokens: multiplayer.tokens,
      messages: multiplayer.messages,
      characters: multiplayer.characters,
      initiative: multiplayer.initiative,
      fogState: multiplayer.fogState,
      currentMap: multiplayer.currentMap,
      isGM: multiplayer.isGM,
      playerName: multiplayer.playerName,
    };
  }, [
    multiplayer.isOnline,
    multiplayer.tokens,
    multiplayer.messages,
    multiplayer.characters,
    multiplayer.initiative,
    multiplayer.fogState,
    multiplayer.currentMap,
    multiplayer.isGM,
    multiplayer.playerName,
  ]);

  return (
    <GameProvider syncCallbacks={syncCallbacks} multiplayerState={multiplayerState}>
      {gameStarted ? (
        <GameLayout />
      ) : (
        <WelcomeScreen onStart={() => setGameStarted(true)} />
      )}
    </GameProvider>
  );
}

function App() {
  const [gameStarted, setGameStarted] = useState(false);

  return (
    <MultiplayerProvider>
      <GameWrapper gameStarted={gameStarted} setGameStarted={setGameStarted} />
    </MultiplayerProvider>
  );
}

export default App;
