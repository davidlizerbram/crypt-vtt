import { useState, useEffect } from 'react';
import { useGame, useGameDispatch } from '../context/GameContext';
import { useMultiplayer } from '../context/MultiplayerContext';
import { adventureInfo } from '../data/adventure';

export default function WelcomeScreen({ onStart }) {
  const game = useGame();
  const dispatch = useGameDispatch();
  const multiplayer = useMultiplayer();

  const [playerName, setPlayerName] = useState(game.playerName || 'Game Master');
  const [isGM, setIsGM] = useState(true);
  const [mode, setMode] = useState('local'); // 'local', 'create', 'join'
  const [sessionIdInput, setSessionIdInput] = useState('');
  const [sessionName, setSessionName] = useState('Crypt of the Fallen Knight');

  // Check URL for session ID on mount
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const urlSessionId = urlParams.get('session');
    if (urlSessionId) {
      setMode('join');
      setSessionIdInput(urlSessionId);
      setIsGM(false);
    }
  }, []);

  const handleLocalStart = () => {
    dispatch({ type: 'SET_PLAYER_NAME', payload: playerName });
    dispatch({ type: 'SET_GM_MODE', payload: isGM });
    onStart();
  };

  const handleCreateSession = async () => {
    if (!playerName.trim()) return;

    const sessionId = await multiplayer.createNewSession(sessionName, playerName);
    if (sessionId) {
      dispatch({ type: 'SET_PLAYER_NAME', payload: playerName });
      dispatch({ type: 'SET_GM_MODE', payload: true });
      onStart();
    }
  };

  const handleJoinSession = async () => {
    if (!playerName.trim() || !sessionIdInput.trim()) return;

    const success = await multiplayer.joinExistingSession(sessionIdInput.trim(), playerName);
    if (success) {
      dispatch({ type: 'SET_PLAYER_NAME', payload: playerName });
      dispatch({ type: 'SET_GM_MODE', payload: false });
      onStart();
    }
  };

  const handleReset = () => {
    if (confirm('This will reset all game data. Are you sure?')) {
      dispatch({ type: 'RESET_STATE' });
      setPlayerName('Game Master');
      setIsGM(true);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background image */}
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat scale-105"
        style={{ backgroundImage: 'url(/bg-epic.png)' }}
      />
      {/* Dark overlay for readability */}
      <div className="absolute inset-0 bg-gradient-to-b from-slate-900/80 via-slate-900/70 to-slate-900/85" />
      {/* Vignette effect */}
      <div className="absolute inset-0" style={{
        background: 'radial-gradient(ellipse at center, transparent 0%, rgba(0,0,0,0.5) 100%)'
      }} />

      {/* Animated background particles */}
      <div className="absolute inset-0 pointer-events-none z-10">
        {[...Array(15)].map((_, i) => (
          <div
            key={i}
            className="absolute w-1 h-1 bg-amber-400/40 rounded-full dust-particle"
            style={{
              left: `${10 + (i * 7) % 80}%`,
              top: `${15 + (i * 11) % 70}%`,
              animationDelay: `${i * 0.3}s`,
              animationDuration: `${3 + (i % 3)}s`
            }}
          />
        ))}
      </div>

      <div className="max-w-2xl w-full relative z-20">
        {/* Title Section */}
        <div className="text-center mb-6">
          <h1 className="text-5xl md:text-6xl font-bold text-amber-400 mb-3 tracking-wider text-glow-gold font-display">
            {adventureInfo.title}
          </h1>
          <div className="divider-ornate">
            <span className="divider-ornate-icon">&#9876;</span>
          </div>
          <p className="text-slate-400 text-lg font-body tracking-widest uppercase">Virtual Tabletop</p>
        </div>

        {/* Main Panel with Ornate Border */}
        <div className="panel-ornate p-8">
          {/* Corner decorations */}
          <div className="corner-decoration corner-tl"></div>
          <div className="corner-decoration corner-tr"></div>
          <div className="corner-decoration corner-bl"></div>
          <div className="corner-decoration corner-br"></div>

          {/* Adventure Info - D&D Stat Block Style */}
          <div className="stat-block mb-6">
            <div className="section-header">
              <h2>Adventure Information</h2>
            </div>
            <dl className="info-grid">
              <dt>System</dt>
              <dd>{adventureInfo.system}</dd>
              <dt>Party Size</dt>
              <dd>{adventureInfo.partySize}</dd>
              <dt>Level</dt>
              <dd>{adventureInfo.level}</dd>
              <dt>Duration</dt>
              <dd>{adventureInfo.estimatedDuration}</dd>
            </dl>
          </div>

          {/* Mode Selection - Medieval Tabs */}
          <div className="flex gap-1 mb-6 border-b border-slate-700">
            <button
              onClick={() => setMode('local')}
              className={`tab-medieval ${mode === 'local' ? 'active' : ''}`}
            >
              Local Play
            </button>
            <button
              onClick={() => { setMode('create'); setIsGM(true); }}
              className={`tab-medieval ${mode === 'create' ? 'active' : ''}`}
            >
              Host Online
            </button>
            <button
              onClick={() => { setMode('join'); setIsGM(false); }}
              className={`tab-medieval ${mode === 'join' ? 'active' : ''}`}
            >
              Join Game
            </button>
          </div>

          {/* Error message */}
          {multiplayer.error && (
            <div className="mb-4 p-3 bg-red-900/30 border border-red-700 text-red-400 rounded text-sm font-body">
              {multiplayer.error}
            </div>
          )}

          {/* Firebase not configured warning */}
          {!multiplayer.firebaseReady && mode !== 'local' && (
            <div className="mb-4 p-3 bg-amber-900/30 border border-amber-700 text-amber-400 rounded text-sm font-body">
              <strong>Firebase not configured.</strong> Online multiplayer requires Firebase setup.
            </div>
          )}

          {/* Mode-specific content */}
          <div className="space-y-5 mb-6">
            {/* Player Name Input */}
            <div>
              <label className="block text-slate-400 text-sm mb-2 font-display tracking-wide">Your Name</label>
              <input
                type="text"
                value={playerName}
                onChange={(e) => setPlayerName(e.target.value)}
                className="w-full input-fantasy"
                placeholder="Enter your name..."
              />
            </div>

            {/* Local mode: Role selection */}
            {mode === 'local' && (
              <div>
                <label className="block text-slate-400 text-sm mb-3 font-display tracking-wide">Select Role</label>
                <div className="flex gap-4">
                  <button
                    onClick={() => setIsGM(true)}
                    className={`role-card flex-1 text-center ${isGM ? 'selected' : ''}`}
                  >
                    <div className="relative z-10">
                      <div className="text-2xl mb-2">&#9881;</div>
                      <div className={`font-display font-semibold tracking-wide ${isGM ? 'text-amber-400' : 'text-slate-300'}`}>
                        Game Master
                      </div>
                      <div className={`text-xs mt-1 ${isGM ? 'text-amber-400/70' : 'text-slate-500'}`}>
                        Full control of the game
                      </div>
                    </div>
                  </button>
                  <button
                    onClick={() => setIsGM(false)}
                    className={`role-card flex-1 text-center ${!isGM ? 'selected' : ''}`}
                  >
                    <div className="relative z-10">
                      <div className="text-2xl mb-2">&#9876;</div>
                      <div className={`font-display font-semibold tracking-wide ${!isGM ? 'text-amber-400' : 'text-slate-300'}`}>
                        Player
                      </div>
                      <div className={`text-xs mt-1 ${!isGM ? 'text-amber-400/70' : 'text-slate-500'}`}>
                        Control your character
                      </div>
                    </div>
                  </button>
                </div>
              </div>
            )}

            {/* Create mode: Session name */}
            {mode === 'create' && (
              <div>
                <label className="block text-slate-400 text-sm mb-2 font-display tracking-wide">Session Name</label>
                <input
                  type="text"
                  value={sessionName}
                  onChange={(e) => setSessionName(e.target.value)}
                  className="w-full input-fantasy"
                  placeholder="Name your session..."
                />
                <p className="text-slate-500 text-xs mt-2 font-body italic">You will be the Game Master</p>
              </div>
            )}

            {/* Join mode: Session ID */}
            {mode === 'join' && (
              <div>
                <label className="block text-slate-400 text-sm mb-2 font-display tracking-wide">Session ID or Link</label>
                <input
                  type="text"
                  value={sessionIdInput}
                  onChange={(e) => {
                    const input = e.target.value;
                    const match = input.match(/session=([^&]+)/);
                    setSessionIdInput(match ? match[1] : input);
                  }}
                  className="w-full input-fantasy"
                  placeholder="Paste session link or ID..."
                />
                <p className="text-slate-500 text-xs mt-2 font-body italic">You will join as a Player</p>
              </div>
            )}
          </div>

          {/* Decorative divider before button */}
          <div className="divider-ornate mb-6">
            <span className="divider-ornate-icon">&#10022;</span>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-4">
            {mode === 'local' && (
              <>
                <button
                  onClick={handleLocalStart}
                  className="flex-1 btn-fantasy-lg"
                >
                  {game.currentMap !== 'collapsed-entry' || game.tokens.length > 0
                    ? 'Continue Adventure'
                    : 'Begin Adventure'}
                </button>
                {(game.tokens.length > 0 || game.messages.length > 0) && (
                  <button
                    onClick={handleReset}
                    className="px-6 py-3 bg-red-900/20 border-2 border-red-800 text-red-400 rounded font-display tracking-wide hover:bg-red-900/40 hover:border-red-700 transition-all"
                  >
                    Reset
                  </button>
                )}
              </>
            )}

            {mode === 'create' && (
              <button
                onClick={handleCreateSession}
                disabled={!playerName.trim() || !multiplayer.firebaseReady || multiplayer.isConnecting}
                className="flex-1 btn-fantasy-lg disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {multiplayer.isConnecting ? 'Creating Session...' : 'Create Online Session'}
              </button>
            )}

            {mode === 'join' && (
              <button
                onClick={handleJoinSession}
                disabled={!playerName.trim() || !sessionIdInput.trim() || !multiplayer.firebaseReady || multiplayer.isConnecting}
                className="flex-1 btn-fantasy-lg disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {multiplayer.isConnecting ? 'Joining...' : 'Join Session'}
              </button>
            )}
          </div>

          {/* Saved game indicator */}
          {mode === 'local' && game.tokens.length > 0 && (
            <div className="mt-4 text-center text-slate-500 text-sm font-body">
              <span className="text-amber-400/60">&#9733;</span> Saved game: {game.tokens.length} tokens, {game.messages.length} messages
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="text-center mt-6">
          <p className="text-slate-500 text-sm font-body">A D&D 2024 adventure for 1st-level characters</p>
          <p className="text-slate-600 text-xs mt-2 font-body">
            {mode === 'local' ? 'Local play mode \u2022 Data saved in browser' : 'Online multiplayer mode'}
          </p>
        </div>
      </div>
    </div>
  );
}
