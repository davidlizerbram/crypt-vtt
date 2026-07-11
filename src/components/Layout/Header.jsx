import { useState } from 'react';
import { useGame, useGameDispatch } from '../../context/GameContext';
import { useMultiplayer } from '../../context/MultiplayerContext';
import { maps, getMapOrder } from '../../data/maps';

export default function Header({ onToggleSidebar, sidebarOpen }) {
  const game = useGame();
  const dispatch = useGameDispatch();
  const multiplayer = useMultiplayer();
  const mapOrder = getMapOrder();
  const currentMapData = maps[game.currentMap];
  const [showShareMenu, setShowShareMenu] = useState(false);

  const handleMapChange = (mapId) => {
    dispatch({ type: 'SET_MAP', payload: mapId });
  };

  const handlePrevMap = () => {
    const currentIndex = mapOrder.indexOf(game.currentMap);
    if (currentIndex > 0) {
      handleMapChange(mapOrder[currentIndex - 1]);
    }
  };

  const handleNextMap = () => {
    const currentIndex = mapOrder.indexOf(game.currentMap);
    if (currentIndex < mapOrder.length - 1) {
      handleMapChange(mapOrder[currentIndex + 1]);
    }
  };

  return (
    <header className="bg-gradient-to-b from-slate-800 to-slate-850 border-b-2 border-slate-700 px-2 sm:px-4 py-2 flex items-center justify-between relative">
      {/* Subtle gold accent line */}
      <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-amber-500/30 to-transparent" />

      {/* Left: Title and role */}
      <div className="flex items-center gap-2 sm:gap-4 min-w-0">
        <h1 className="text-amber-400 font-semibold text-base sm:text-lg font-display tracking-wide text-glow-gold hidden sm:block">
          Crypt of the Fallen Knight
        </h1>
        <h1 className="text-amber-400 font-semibold text-base font-display tracking-wide text-glow-gold sm:hidden">
          CotFK
        </h1>
        <div className={`hidden sm:flex items-center gap-2 px-3 py-1 rounded-sm ${
          game.isGM
            ? 'bg-amber-900/30 border border-amber-600/50'
            : 'bg-blue-900/30 border border-blue-600/50'
        }`}>
          <span className={`w-2 h-2 rounded-full ${game.isGM ? 'bg-amber-400' : 'bg-blue-400'}`} />
          <span className={`text-xs font-display tracking-wide ${game.isGM ? 'text-amber-400' : 'text-blue-400'}`}>
            {game.isGM ? 'Game Master' : 'Player'}
          </span>
          <span className="text-slate-500 text-xs">|</span>
          <span className="text-slate-300 text-xs font-body">{game.playerName}</span>
        </div>
        {/* Mobile role indicator */}
        <span className={`sm:hidden w-2.5 h-2.5 rounded-full ${game.isGM ? 'bg-amber-400' : 'bg-blue-400'}`} title={game.isGM ? 'Game Master' : 'Player'} />
      </div>

      {/* Center: Map navigation */}
      <div className="flex items-center gap-1 bg-slate-900/50 rounded px-1 sm:px-2 py-1 border border-slate-700">
        <button
          onClick={handlePrevMap}
          disabled={mapOrder.indexOf(game.currentMap) === 0}
          className="w-7 h-7 sm:w-8 sm:h-8 flex items-center justify-center text-slate-400 hover:text-amber-400 hover:bg-slate-700/50 rounded transition-colors disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:text-slate-400 disabled:hover:bg-transparent"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>

        <select
          value={game.currentMap}
          onChange={(e) => handleMapChange(e.target.value)}
          className="bg-transparent border-none px-1 sm:px-3 py-1 text-slate-200 font-display text-xs sm:text-sm tracking-wide focus:outline-none focus:ring-0 cursor-pointer min-w-[80px] sm:min-w-[180px] text-center"
        >
          {mapOrder.map((mapId) => (
            <option key={mapId} value={mapId} className="bg-slate-800">
              {maps[mapId]?.name || mapId}
            </option>
          ))}
        </select>

        <button
          onClick={handleNextMap}
          disabled={mapOrder.indexOf(game.currentMap) === mapOrder.length - 1}
          className="w-7 h-7 sm:w-8 sm:h-8 flex items-center justify-center text-slate-400 hover:text-amber-400 hover:bg-slate-700/50 rounded transition-colors disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:text-slate-400 disabled:hover:bg-transparent"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>

      {/* Right: Quick info, multiplayer, and reset */}
      <div className="flex items-center gap-2 sm:gap-4 text-sm">
        {/* Desktop-only stats */}
        <div className="hidden sm:flex items-center gap-3 text-slate-400 font-body">
          <span className="flex items-center gap-1">
            <svg className="w-4 h-4 text-slate-500" fill="currentColor" viewBox="0 0 24 24">
              <circle cx="12" cy="12" r="10" />
            </svg>
            <span>{game.tokens.filter(t => t.mapId === game.currentMap || !t.mapId).length}</span>
          </span>
          {game.initiative.active && (
            <span className="flex items-center gap-1 text-amber-400">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
              <span className="font-display">Round {game.initiative.round}</span>
            </span>
          )}
        </div>

        {/* Multiplayer status - simplified on mobile */}
        {multiplayer.isOnline && (
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 px-2 py-1 bg-green-900/30 border border-green-700/50 rounded">
              <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
              <span className="hidden sm:inline text-green-400 text-xs font-display">Online</span>
              <span className="text-slate-500 text-xs">
                ({multiplayer.players.filter(p => p.online).length})
              </span>
            </div>
            <div className="relative hidden sm:block">
              <button
                onClick={() => setShowShareMenu(!showShareMenu)}
                className="px-3 py-1 bg-blue-900/30 border border-blue-700/50 text-blue-400 rounded text-xs font-display tracking-wide hover:bg-blue-900/50 hover:border-blue-600 transition-all"
              >
                Share
              </button>
              {showShareMenu && (
                <div className="absolute right-0 top-full mt-2 w-72 p-4 bg-slate-800 border border-slate-600 rounded-lg shadow-xl z-50">
                  <p className="text-xs text-slate-400 mb-2 font-body">Share this link with players:</p>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      readOnly
                      value={multiplayer.getShareableLink() || ''}
                      className="flex-1 text-xs px-3 py-2 input-fantasy"
                    />
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(multiplayer.getShareableLink());
                        setShowShareMenu(false);
                      }}
                      className="px-3 py-2 bg-amber-600 text-white rounded text-xs font-display hover:bg-amber-500 transition-colors"
                    >
                      Copy
                    </button>
                  </div>
                  <button
                    onClick={() => {
                      if (confirm('Disconnect from online session?')) {
                        multiplayer.disconnect();
                        window.location.reload();
                      }
                    }}
                    className="mt-3 w-full px-3 py-2 bg-red-900/30 border border-red-700 text-red-400 rounded text-xs font-display hover:bg-red-900/50 transition-colors"
                  >
                    Disconnect
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {!multiplayer.isOnline && (
          <button
            onClick={() => {
              if (confirm('Reset the entire adventure? This will clear all tokens, characters, messages, and progress.')) {
                dispatch({ type: 'RESET_STATE' });
                window.location.reload();
              }
            }}
            className="hidden sm:block px-3 py-1.5 bg-red-900/20 border border-red-800/50 text-red-400 rounded text-xs font-display tracking-wide hover:bg-red-900/40 hover:border-red-700 transition-all"
          >
            Reset
          </button>
        )}

        {/* Mobile menu button */}
        <button
          onClick={onToggleSidebar}
          className="md:hidden w-9 h-9 flex items-center justify-center text-slate-300 hover:text-amber-400 hover:bg-slate-700/50 rounded transition-colors"
          aria-label="Toggle sidebar"
        >
          {sidebarOpen ? (
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          ) : (
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          )}
        </button>
      </div>
    </header>
  );
}
