import { useState, useEffect } from 'react';
import { useGame, useGameDispatch } from '../../context/GameContext';
import Header from './Header';
import Sidebar from './Sidebar';
import GameTable from '../Map/GameTable';
import CharacterSheet from '../Character/CharacterSheet';

export default function GameLayout() {
  const game = useGame();
  const dispatch = useGameDispatch();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  // Close mobile sidebar when window resizes to desktop
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 768) {
        setMobileSidebarOpen(false);
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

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
      <Header
        onToggleSidebar={() => setMobileSidebarOpen(!mobileSidebarOpen)}
        sidebarOpen={mobileSidebarOpen}
      />

      {/* Main content area */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* Map area */}
        <div className="flex-1 relative overflow-hidden">
          <GameTable />
        </div>

        {/* Desktop sidebar toggle button */}
        <button
          onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
          className="hidden md:block absolute right-0 top-1/2 -translate-y-1/2 z-20 bg-slate-800 border border-slate-700 px-1 py-4 rounded-l hover:bg-slate-700 transition-colors"
          style={{ right: sidebarCollapsed ? 0 : '320px' }}
        >
          <span className="text-slate-400">
            {sidebarCollapsed ? '◀' : '▶'}
          </span>
        </button>

        {/* Desktop Sidebar */}
        <div
          className={`hidden md:block transition-all duration-300 ${
            sidebarCollapsed ? 'w-0 overflow-hidden' : 'w-80'
          }`}
        >
          <Sidebar />
        </div>

        {/* Mobile Sidebar Overlay */}
        {mobileSidebarOpen && (
          <div
            className="md:hidden fixed inset-0 z-40 bg-black/50 backdrop-blur-sm"
            onClick={() => setMobileSidebarOpen(false)}
          />
        )}

        {/* Mobile Sidebar */}
        <div
          className={`md:hidden fixed inset-y-0 right-0 z-50 w-full max-w-sm transform transition-transform duration-300 ease-in-out ${
            mobileSidebarOpen ? 'translate-x-0' : 'translate-x-full'
          }`}
        >
          <Sidebar onClose={() => setMobileSidebarOpen(false)} isMobile={true} />
        </div>
      </div>

      {/* Character sheet modal */}
      {game.showCharacterSheet && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-2 sm:p-4 backdrop-blur-sm">
          <div className="bg-slate-800 rounded-lg shadow-2xl max-w-4xl w-full max-h-[95vh] sm:max-h-[90vh] overflow-auto relative">
            {/* Background image */}
            <div
              className="absolute inset-0 bg-cover bg-center opacity-[0.08] rounded-lg pointer-events-none"
              style={{ backgroundImage: 'url(/bg-battle.png)' }}
            />
            <div className="relative z-10">
              <div className="sticky top-0 bg-slate-800/95 backdrop-blur border-b border-slate-700 px-3 sm:px-4 py-2 sm:py-3 flex justify-between items-center">
                <h2 className="text-base sm:text-lg font-semibold text-amber-400 font-display">Character Sheet</h2>
                <button
                  onClick={handleCloseCharacterSheet}
                  className="text-slate-400 hover:text-slate-200 text-xl w-8 h-8 flex items-center justify-center rounded hover:bg-slate-700 transition-colors"
                >
                  ✕
                </button>
              </div>
              <div className="p-3 sm:p-4">
                <CharacterSheet characterId={game.showCharacterSheet} />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
