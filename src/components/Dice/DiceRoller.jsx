import { useState } from 'react';
import { useGame, useGameDispatch } from '../../context/GameContext';
import { parseDiceExpression, rollD20, rollWithAdvantage, rollWithDisadvantage } from '../../utils/diceParser';

const diceTypes = [
  { sides: 4, color: 'from-violet-600 to-violet-800', border: 'border-violet-500' },
  { sides: 6, color: 'from-blue-600 to-blue-800', border: 'border-blue-500' },
  { sides: 8, color: 'from-emerald-600 to-emerald-800', border: 'border-emerald-500' },
  { sides: 10, color: 'from-amber-600 to-amber-800', border: 'border-amber-500' },
  { sides: 12, color: 'from-red-600 to-red-800', border: 'border-red-500' },
  { sides: 20, color: 'from-amber-500 to-amber-700', border: 'border-amber-400' },
  { sides: 100, color: 'from-slate-500 to-slate-700', border: 'border-slate-400' },
];

export default function DiceRoller() {
  const game = useGame();
  const dispatch = useGameDispatch();
  const [modifier, setModifier] = useState(0);
  const [customDice, setCustomDice] = useState('');
  const [advantageMode, setAdvantageMode] = useState('normal');
  const [lastRoll, setLastRoll] = useState(null);
  const [isRolling, setIsRolling] = useState(false);

  const sendRollToChat = (result, label = '') => {
    dispatch({
      type: 'ADD_MESSAGE',
      payload: {
        type: 'roll',
        sender: game.playerName,
        expression: label || result.expression,
        total: result.total,
        breakdown: result.breakdown,
        rolls: result.rolls,
        natural20: result.natural20,
        natural1: result.natural1,
        advantage: result.advantage,
        disadvantage: result.disadvantage
      }
    });
    setLastRoll(result);
  };

  const handleQuickRoll = (sides) => {
    setIsRolling(true);

    setTimeout(() => {
      let result;
      if (sides === 20) {
        if (advantageMode === 'advantage') {
          result = rollWithAdvantage(20, modifier);
        } else if (advantageMode === 'disadvantage') {
          result = rollWithDisadvantage(20, modifier);
        } else {
          result = rollD20(modifier);
        }
      } else {
        result = parseDiceExpression(`1d${sides}${modifier >= 0 ? '+' : ''}${modifier}`);
      }

      sendRollToChat(result);
      setIsRolling(false);
    }, 300);
  };

  const handleCustomRoll = (e) => {
    e.preventDefault();
    if (!customDice.trim()) return;

    setIsRolling(true);

    setTimeout(() => {
      const result = parseDiceExpression(customDice);
      sendRollToChat(result);
      setIsRolling(false);
      setCustomDice('');
    }, 300);
  };

  const handleAbilityCheck = (abilityName, mod) => {
    setIsRolling(true);

    setTimeout(() => {
      let result;
      if (advantageMode === 'advantage') {
        result = rollWithAdvantage(20, mod);
      } else if (advantageMode === 'disadvantage') {
        result = rollWithDisadvantage(20, mod);
      } else {
        result = rollD20(mod);
      }

      sendRollToChat(result, `${abilityName} Check`);
      setIsRolling(false);
    }, 300);
  };

  return (
    <div className="h-full flex flex-col p-3 overflow-y-auto">
      {/* Last roll display */}
      {lastRoll && (
        <div className={`mb-4 p-4 rounded-lg text-center border-2 ${
          lastRoll.natural20 ? 'bg-green-900/30 border-green-500' :
          lastRoll.natural1 ? 'bg-red-900/30 border-red-500' :
          'bg-slate-800/80 border-slate-600'
        }`}>
          <div className="text-slate-400 text-sm font-display tracking-wide">{lastRoll.expression}</div>
          <div className={`text-5xl font-bold my-3 font-display ${
            lastRoll.natural20 ? 'text-green-400 text-glow-gold' :
            lastRoll.natural1 ? 'text-red-400' :
            'text-amber-400'
          } ${isRolling ? 'dice-rolling' : ''}`}>
            {lastRoll.total}
          </div>
          <div className="text-slate-400 text-xs font-body">{lastRoll.breakdown}</div>
          {lastRoll.natural20 && (
            <div className="text-green-400 text-sm mt-2 font-display tracking-widest">&#9733; CRITICAL! &#9733;</div>
          )}
          {lastRoll.natural1 && (
            <div className="text-red-400 text-sm mt-2 font-display tracking-widest">FUMBLE!</div>
          )}
          {lastRoll.advantage && (
            <div className="text-blue-400 text-xs mt-2 font-body">With Advantage</div>
          )}
          {lastRoll.disadvantage && (
            <div className="text-orange-400 text-xs mt-2 font-body">With Disadvantage</div>
          )}
        </div>
      )}

      {/* Advantage/Disadvantage toggle */}
      <div className="mb-4">
        <div className="section-header mb-2">
          <h2 className="text-xs">D20 Mode</h2>
        </div>
        <div className="flex gap-1 p-1 bg-slate-900/50 rounded-lg">
          <button
            onClick={() => setAdvantageMode('disadvantage')}
            className={`flex-1 py-2 text-xs font-display tracking-wide rounded transition-all ${
              advantageMode === 'disadvantage'
                ? 'bg-orange-600 text-white shadow-lg'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-700/50'
            }`}
          >
            Disadv.
          </button>
          <button
            onClick={() => setAdvantageMode('normal')}
            className={`flex-1 py-2 text-xs font-display tracking-wide rounded transition-all ${
              advantageMode === 'normal'
                ? 'bg-slate-600 text-white shadow-lg'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-700/50'
            }`}
          >
            Normal
          </button>
          <button
            onClick={() => setAdvantageMode('advantage')}
            className={`flex-1 py-2 text-xs font-display tracking-wide rounded transition-all ${
              advantageMode === 'advantage'
                ? 'bg-blue-600 text-white shadow-lg'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-700/50'
            }`}
          >
            Adv.
          </button>
        </div>
      </div>

      {/* Modifier */}
      <div className="mb-4">
        <div className="section-header mb-2">
          <h2 className="text-xs">Modifier</h2>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setModifier(m => m - 1)}
            className="w-11 h-11 min-w-[44px] min-h-[44px] bg-slate-700 hover:bg-slate-600 border border-slate-600 rounded-lg text-slate-200 font-bold text-lg transition-colors"
          >
            −
          </button>
          <input
            type="number"
            value={modifier}
            onChange={(e) => setModifier(parseInt(e.target.value) || 0)}
            className="flex-1 px-3 py-2 min-h-[44px] input-fantasy text-center font-display text-lg"
          />
          <button
            onClick={() => setModifier(m => m + 1)}
            className="w-11 h-11 min-w-[44px] min-h-[44px] bg-slate-700 hover:bg-slate-600 border border-slate-600 rounded-lg text-slate-200 font-bold text-lg transition-colors"
          >
            +
          </button>
        </div>
      </div>

      {/* Quick dice buttons */}
      <div className="mb-4">
        <div className="section-header mb-2">
          <h2 className="text-xs">Quick Roll</h2>
        </div>
        <div className="grid grid-cols-4 gap-1.5 sm:gap-2">
          {diceTypes.map(({ sides, color, border }) => (
            <button
              key={sides}
              onClick={() => handleQuickRoll(sides)}
              disabled={isRolling}
              className={`py-3 sm:py-3 min-h-[44px] rounded-lg font-bold text-white font-display tracking-wide text-sm sm:text-base
                bg-gradient-to-b ${color} border ${border}
                transition-all hover:scale-105 hover:shadow-lg hover:brightness-110
                active:scale-95 disabled:opacity-50 disabled:hover:scale-100`}
            >
              d{sides}
            </button>
          ))}
        </div>
      </div>

      {/* Custom dice input */}
      <form onSubmit={handleCustomRoll} className="mb-4">
        <div className="section-header mb-2">
          <h2 className="text-xs">Custom Roll</h2>
        </div>
        <div className="flex gap-2">
          <input
            type="text"
            value={customDice}
            onChange={(e) => setCustomDice(e.target.value)}
            placeholder="2d6+3, 4d6kh3..."
            className="flex-1 input-fantasy text-sm"
          />
          <button
            type="submit"
            disabled={isRolling || !customDice.trim()}
            className="px-4 py-2 btn-fantasy font-display disabled:opacity-50"
          >
            Roll
          </button>
        </div>
        <div className="text-xs text-slate-600 mt-2 font-body">
          XdY, +/- modifiers, <span className="text-amber-400/60">kh/kl</span> (keep high/low)
        </div>
      </form>

      {/* Common rolls */}
      <div>
        <div className="section-header mb-2">
          <h2 className="text-xs">Common Rolls</h2>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => handleAbilityCheck('Attack', modifier)}
            className="py-2.5 min-h-[44px] bg-slate-700/50 hover:bg-slate-700 border border-slate-600 rounded-lg text-slate-200 text-sm font-display tracking-wide transition-colors"
          >
            Attack
          </button>
          <button
            onClick={() => {
              const result = parseDiceExpression(`2d6${modifier >= 0 ? '+' : ''}${modifier}`);
              sendRollToChat(result, 'Damage');
            }}
            className="py-2.5 min-h-[44px] bg-slate-700/50 hover:bg-slate-700 border border-slate-600 rounded-lg text-slate-200 text-sm font-display tracking-wide transition-colors"
          >
            Damage (2d6)
          </button>
          <button
            onClick={() => handleAbilityCheck('Saving Throw', modifier)}
            className="py-2.5 min-h-[44px] bg-slate-700/50 hover:bg-slate-700 border border-slate-600 rounded-lg text-slate-200 text-sm font-display tracking-wide transition-colors"
          >
            Save
          </button>
          <button
            onClick={() => handleAbilityCheck('Initiative', modifier)}
            className="py-2.5 min-h-[44px] bg-slate-700/50 hover:bg-slate-700 border border-slate-600 rounded-lg text-slate-200 text-sm font-display tracking-wide transition-colors"
          >
            Initiative
          </button>
        </div>
      </div>
    </div>
  );
}
