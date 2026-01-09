import { useState } from 'react';
import { useGame, useGameDispatch } from '../../context/GameContext';
import Header from './Header';
import Sidebar from './Sidebar';
import GameTable from '../Map/GameTable';
import CharacterSheet from '../Character/CharacterSheet';

export default function GameLayout() {
  const game = useGame();
  const dispatch = useGameDispatch();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const handleCloseCharacterSheet = () => {
    dispatch({ type: 'SHOW_CHARACTER_SHEET', payload: null });
  };

  return (
    <div className="h-screen flex flex-col bg-slate-900 overflow-hidden relative">
      {/* Subtle background texture */}
      <div
        className="absolute inset-0 bg-cover bg-center opacity-[0.03] pointer-events-none"
        style={{ backgroundImage: 'url(/bg-dungeon.png)' }}
      />

      {/* Header */}
      <Header />

      {/* Main content area */}
      <div className="flex-1 flex overflow-hidden">
        {/* Map area */}
        <div className="flex-1 relative overflow-hidden">
          <GameTable />
        </div>

        {/* Sidebar toggle button */}
        <button
          onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
          className="absolute right-0 top-1/2 -translate-y-1/2 z-20 bg-slate-800 border border-slate-700 px-1 py-4 rounded-l hover:bg-slate-700 transition-colors"
          style={{ right: sidebarCollapsed ? 0 : '320px' }}
        >
          <span className="text-slate-400">
            {sidebarCollapsed ? '◀' : '▶'}
          </span>
        </button>

        {/* Sidebar */}
        <div
          className={`transition-all duration-300 ${
            sidebarCollapsed ? 'w-0 overflow-hidden' : 'w-80'
          }`}
        >
          <Sidebar />
        </div>
      </div>

      {/* Character sheet modal */}
      {game.showCharacterSheet && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
          <div className="bg-slate-800 rounded-lg shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-auto relative">
            {/* Background image */}
            <div
              className="absolute inset-0 bg-cover bg-center opacity-[0.08] rounded-lg pointer-events-none"
              style={{ backgroundImage: 'url(/bg-battle.png)' }}
            />
            <div className="relative z-10">
              <div className="sticky top-0 bg-slate-800/95 backdrop-blur border-b border-slate-700 px-4 py-3 flex justify-between items-center">
                <h2 className="text-lg font-semibold text-amber-400 font-display">Character Sheet</h2>
                <button
                  onClick={handleCloseCharacterSheet}
                  className="text-slate-400 hover:text-slate-200 text-xl w-8 h-8 flex items-center justify-center rounded hover:bg-slate-700 transition-colors"
                >
                  ✕
                </button>
              </div>
              <div className="p-4">
                <CharacterSheet characterId={game.showCharacterSheet} />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
