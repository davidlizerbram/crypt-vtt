import { useGame, useGameDispatch } from '../../context/GameContext';
import ChatPanel from '../Chat/ChatPanel';
import DiceRoller from '../Dice/DiceRoller';
import InitiativeTracker from '../Initiative/InitiativeTracker';
import GMPanel from '../GM/GMPanel';
import CharacterList from '../Character/CharacterList';

// Custom SVG icons for fantasy theme
const icons = {
  chat: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5">
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
    </svg>
  ),
  dice: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5">
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <circle cx="8" cy="8" r="1.5" fill="currentColor" />
      <circle cx="16" cy="8" r="1.5" fill="currentColor" />
      <circle cx="8" cy="16" r="1.5" fill="currentColor" />
      <circle cx="16" cy="16" r="1.5" fill="currentColor" />
      <circle cx="12" cy="12" r="1.5" fill="currentColor" />
    </svg>
  ),
  initiative: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5">
      <path d="M14.5 4L18 2l-1.5 4L20 8l-4 .5L14.5 12l-1-3.5L10 8l3.5-2.5L14.5 4z" />
      <path d="M6 14l2-1v8l-2-1" />
      <path d="M18 14l-2-1v8l2-1" />
      <path d="M12 12v9" />
    </svg>
  ),
  characters: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5">
      <circle cx="12" cy="7" r="4" />
      <path d="M5.5 21a6.5 6.5 0 0 1 13 0" />
      <path d="M16 11l2 2 4-4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  gm: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
      <line x1="12" y1="18" x2="12" y2="12" />
      <line x1="9" y1="15" x2="15" y2="15" />
    </svg>
  ),
};

const tabs = [
  { id: 'chat', label: 'Chat' },
  { id: 'dice', label: 'Dice' },
  { id: 'initiative', label: 'Initiative' },
  { id: 'characters', label: 'Characters' },
  { id: 'gm', label: 'GM' },
];

export default function Sidebar({ onClose, isMobile }) {
  const game = useGame();
  const dispatch = useGameDispatch();

  const renderTabContent = () => {
    switch (game.sidebarTab) {
      case 'chat':
        return <ChatPanel />;
      case 'dice':
        return <DiceRoller />;
      case 'initiative':
        return <InitiativeTracker />;
      case 'characters':
        return <CharacterList />;
      case 'gm':
        return <GMPanel />;
      default:
        return <ChatPanel />;
    }
  };

  return (
    <div className="h-full flex flex-col bg-slate-800 border-l border-slate-700 relative">
      {/* Subtle background texture */}
      <div
        className="absolute inset-0 bg-cover bg-center opacity-[0.04] pointer-events-none"
        style={{ backgroundImage: 'url(/bg-battle.png)' }}
      />

      {/* Mobile header with close button */}
      {isMobile && (
        <div className="flex items-center justify-between px-4 py-3 border-b border-slate-700 relative z-10">
          <span className="text-amber-400 font-display font-semibold">Menu</span>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center text-slate-400 hover:text-slate-200 hover:bg-slate-700 rounded transition-colors"
            aria-label="Close menu"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      )}

      {/* Tabs */}
      <div className="flex border-b border-slate-700 relative z-10">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => dispatch({ type: 'SET_SIDEBAR_TAB', payload: tab.id })}
            className={`flex-1 px-2 py-3 transition-all duration-200 flex flex-col sm:flex-row items-center justify-center gap-1 ${
              game.sidebarTab === tab.id
                ? 'bg-slate-700/90 text-amber-400 border-b-2 border-amber-400 tab-active-glow'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-700/50 border-b-2 border-transparent'
            }`}
            title={tab.label}
          >
            {icons[tab.id]}
            <span className="text-[10px] sm:hidden">{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Tab content */}
      <div className="flex-1 overflow-hidden relative z-10">
        {renderTabContent()}
      </div>
    </div>
  );
}
