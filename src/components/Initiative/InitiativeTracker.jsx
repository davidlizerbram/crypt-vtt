import { useState } from 'react';
import { useGame, useGameDispatch } from '../../context/GameContext';
import { rollInitiative } from '../../utils/diceParser';
import { conditions } from '../../utils/calculations';

export default function InitiativeTracker() {
  const game = useGame();
  const dispatch = useGameDispatch();
  const [newName, setNewName] = useState('');
  const [newInitMod, setNewInitMod] = useState(0);

  const handleStartCombat = () => {
    dispatch({
      type: 'SET_INITIATIVE',
      payload: { active: true, currentTurn: 0, round: 1 }
    });
    dispatch({ type: 'SORT_INITIATIVE' });

    dispatch({
      type: 'ADD_MESSAGE',
      payload: {
        type: 'system',
        content: 'Combat has started! Roll for initiative!'
      }
    });
  };

  const handleEndCombat = () => {
    dispatch({
      type: 'SET_INITIATIVE',
      payload: { active: false, currentTurn: 0, round: 1 }
    });

    dispatch({
      type: 'ADD_MESSAGE',
      payload: {
        type: 'system',
        content: 'Combat has ended.'
      }
    });
  };

  const handleNextTurn = () => {
    dispatch({ type: 'NEXT_TURN' });

    const nextIndex = (game.initiative.currentTurn + 1) % game.initiative.combatants.length;
    const nextCombatant = game.initiative.combatants[nextIndex];

    dispatch({
      type: 'ADD_MESSAGE',
      payload: {
        type: 'system',
        content: `${nextCombatant?.name || 'Unknown'}'s turn!`
      }
    });
  };

  const handleAddCombatant = (e) => {
    e.preventDefault();
    if (!newName.trim()) return;

    const result = rollInitiative(newInitMod);

    dispatch({
      type: 'ADD_COMBATANT',
      payload: {
        name: newName,
        initiative: result.total,
        hp: { current: 10, max: 10 },
        conditions: []
      }
    });

    dispatch({
      type: 'ADD_MESSAGE',
      payload: {
        type: 'roll',
        sender: 'System',
        expression: `${newName} Initiative`,
        total: result.total,
        breakdown: result.breakdown
      }
    });

    setNewName('');
    setNewInitMod(0);
  };

  const handleRemoveCombatant = (id) => {
    dispatch({ type: 'REMOVE_COMBATANT', payload: id });
  };

  const handleUpdateHP = (id, change) => {
    const combatant = game.initiative.combatants.find(c => c.id === id);
    if (!combatant) return;

    const newHP = Math.max(0, Math.min(combatant.hp.max, combatant.hp.current + change));
    dispatch({
      type: 'UPDATE_COMBATANT',
      payload: { id, hp: { ...combatant.hp, current: newHP } }
    });
  };

  const handleSetInitiative = (id, value) => {
    dispatch({
      type: 'UPDATE_COMBATANT',
      payload: { id, initiative: parseInt(value) || 0 }
    });
  };

  const handleRollAll = () => {
    game.initiative.combatants.forEach(combatant => {
      const result = rollInitiative(0);
      dispatch({
        type: 'UPDATE_COMBATANT',
        payload: { id: combatant.id, initiative: result.total }
      });
    });
    dispatch({ type: 'SORT_INITIATIVE' });

    dispatch({
      type: 'ADD_MESSAGE',
      payload: {
        type: 'system',
        content: 'Initiative rolled for all combatants!'
      }
    });
  };

  const handleSort = () => {
    dispatch({ type: 'SORT_INITIATIVE' });
  };

  const handleToggleCondition = (combatantId, conditionName) => {
    const combatant = game.initiative.combatants.find(c => c.id === combatantId);
    if (!combatant) return;

    const hasCondition = combatant.conditions?.includes(conditionName);
    const newConditions = hasCondition
      ? combatant.conditions.filter(c => c !== conditionName)
      : [...(combatant.conditions || []), conditionName];

    dispatch({
      type: 'UPDATE_COMBATANT',
      payload: { id: combatantId, conditions: newConditions }
    });
  };

  return (
    <div className="h-full flex flex-col p-3 overflow-y-auto">
      {/* Combat controls */}
      <div className="mb-4 flex gap-2">
        {!game.initiative.active ? (
          <button
            onClick={handleStartCombat}
            className="flex-1 py-3 bg-gradient-to-b from-red-600 to-red-800 border border-red-500 text-white rounded-lg font-display tracking-wide hover:brightness-110 transition-all shadow-lg"
          >
            &#9876; Start Combat
          </button>
        ) : (
          <>
            <button
              onClick={handleNextTurn}
              className="flex-1 py-3 btn-fantasy-lg text-base"
            >
              Next Turn &#8594;
            </button>
            <button
              onClick={handleEndCombat}
              className="px-4 py-3 bg-slate-700 hover:bg-slate-600 border border-slate-600 text-slate-200 rounded-lg font-display tracking-wide transition-colors"
            >
              End
            </button>
          </>
        )}
      </div>

      {/* Round indicator */}
      {game.initiative.active && (
        <div className="mb-4 text-center py-3 bg-gradient-to-r from-slate-800 via-slate-700 to-slate-800 rounded-lg border border-slate-600">
          <span className="text-slate-400 font-body">Round </span>
          <span className="text-amber-400 font-bold text-2xl font-display">{game.initiative.round}</span>
        </div>
      )}

      {/* Combatant list */}
      <div className="flex-1 space-y-2 mb-4">
        {game.initiative.combatants.length === 0 ? (
          <div className="text-center py-8">
            <div className="text-slate-600 text-4xl mb-2">&#9876;</div>
            <div className="text-slate-500 text-sm font-body">No combatants</div>
            <div className="text-slate-600 text-xs mt-1 font-body">Add characters below</div>
          </div>
        ) : (
          game.initiative.combatants.map((combatant, index) => (
            <CombatantRow
              key={combatant.id}
              combatant={combatant}
              isActive={game.initiative.active && game.initiative.currentTurn === index}
              isGM={game.isGM}
              onUpdateHP={handleUpdateHP}
              onSetInitiative={handleSetInitiative}
              onRemove={handleRemoveCombatant}
              onToggleCondition={handleToggleCondition}
            />
          ))
        )}
      </div>

      {/* Add combatant form */}
      {game.isGM && (
        <form onSubmit={handleAddCombatant} className="space-y-3 border-t border-slate-700 pt-4">
          <div className="section-header">
            <h2 className="text-xs">Add Combatant</h2>
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Name"
              className="flex-1 input-fantasy text-sm"
            />
            <input
              type="number"
              value={newInitMod}
              onChange={(e) => setNewInitMod(parseInt(e.target.value) || 0)}
              placeholder="Mod"
              className="w-16 input-fantasy text-sm text-center"
            />
            <button
              type="submit"
              className="px-4 py-2 bg-gradient-to-b from-green-600 to-green-800 border border-green-500 text-white rounded font-display hover:brightness-110 transition-all"
            >
              Add
            </button>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={handleRollAll}
              className="flex-1 py-2 bg-slate-700/50 hover:bg-slate-700 border border-slate-600 text-slate-200 rounded-lg text-sm font-display tracking-wide transition-colors"
            >
              Roll All
            </button>
            <button
              type="button"
              onClick={handleSort}
              className="flex-1 py-2 bg-slate-700/50 hover:bg-slate-700 border border-slate-600 text-slate-200 rounded-lg text-sm font-display tracking-wide transition-colors"
            >
              Sort
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

function CombatantRow({ combatant, isActive, isGM, onUpdateHP, onSetInitiative, onRemove, onToggleCondition }) {
  const [showConditions, setShowConditions] = useState(false);
  const hpPercent = (combatant.hp.current / combatant.hp.max) * 100;

  return (
    <div className={`p-3 rounded-lg border-2 transition-all ${
      isActive
        ? 'bg-amber-900/20 border-amber-500 shadow-lg shadow-amber-500/10'
        : 'bg-slate-800/50 border-slate-700 hover:border-slate-600'
    }`}>
      <div className="flex items-center gap-3">
        {/* Initiative */}
        <div className="w-12 text-center">
          {isGM ? (
            <input
              type="number"
              value={combatant.initiative}
              onChange={(e) => onSetInitiative(combatant.id, e.target.value)}
              className="w-12 px-1 py-1 bg-slate-700 border border-slate-600 rounded text-center text-lg text-amber-400 font-display font-bold focus:outline-none focus:border-amber-500"
            />
          ) : (
            <span className="text-amber-400 font-bold text-xl font-display">{combatant.initiative}</span>
          )}
        </div>

        {/* Name and HP */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className={`font-display tracking-wide truncate ${
              combatant.hp.current <= 0 ? 'text-red-400 line-through' : 'text-slate-200'
            }`}>
              {combatant.name}
            </span>
            {isActive && (
              <span className="px-2 py-0.5 bg-amber-500/20 border border-amber-500/50 text-amber-400 text-[10px] font-display tracking-widest rounded">
                ACTIVE
              </span>
            )}
          </div>

          {/* HP Bar */}
          <div className="flex items-center gap-2 mt-2">
            <div className="flex-1 h-2.5 bg-slate-900 rounded-full overflow-hidden border border-slate-700">
              <div
                className={`h-full transition-all rounded-full ${
                  hpPercent > 50 ? 'bg-gradient-to-r from-green-600 to-green-500' :
                  hpPercent > 25 ? 'bg-gradient-to-r from-yellow-600 to-yellow-500' :
                  'bg-gradient-to-r from-red-600 to-red-500'
                }`}
                style={{ width: `${Math.max(0, hpPercent)}%` }}
              />
            </div>
            <span className="text-xs text-slate-400 w-14 text-right font-body">
              {combatant.hp.current}/{combatant.hp.max}
            </span>
          </div>

          {/* Conditions */}
          {combatant.conditions?.length > 0 && (
            <div className="flex gap-1 mt-2 flex-wrap">
              {combatant.conditions.map(cond => (
                <span
                  key={cond}
                  className="text-[10px] px-1.5 py-0.5 bg-purple-900/50 border border-purple-600/50 text-purple-300 rounded cursor-pointer hover:bg-purple-900 transition-colors"
                  onClick={() => onToggleCondition(combatant.id, cond)}
                  title={conditions[cond]?.effects?.join(', ')}
                >
                  {conditions[cond]?.icon} {cond}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Actions */}
        {isGM && (
          <div className="flex items-center gap-1">
            <button
              onClick={() => onUpdateHP(combatant.id, -1)}
              className="w-7 h-7 bg-red-900/50 hover:bg-red-800 border border-red-700/50 text-red-300 rounded text-sm font-bold transition-colors"
            >
              −
            </button>
            <button
              onClick={() => onUpdateHP(combatant.id, 1)}
              className="w-7 h-7 bg-green-900/50 hover:bg-green-800 border border-green-700/50 text-green-300 rounded text-sm font-bold transition-colors"
            >
              +
            </button>
            <button
              onClick={() => setShowConditions(!showConditions)}
              className="w-7 h-7 bg-purple-900/50 hover:bg-purple-800 border border-purple-700/50 text-purple-300 rounded text-sm transition-colors"
              title="Conditions"
            >
              &#9889;
            </button>
            <button
              onClick={() => onRemove(combatant.id)}
              className="w-7 h-7 bg-slate-700 hover:bg-slate-600 border border-slate-600 text-slate-400 rounded text-sm transition-colors"
            >
              &#10005;
            </button>
          </div>
        )}
      </div>

      {/* Conditions panel */}
      {showConditions && isGM && (
        <div className="mt-3 pt-3 border-t border-slate-700 flex flex-wrap gap-1">
          {Object.entries(conditions).map(([key, cond]) => (
            <button
              key={key}
              onClick={() => onToggleCondition(combatant.id, key)}
              className={`text-[10px] px-2 py-1 rounded border transition-colors ${
                combatant.conditions?.includes(key)
                  ? 'bg-purple-600 border-purple-500 text-white'
                  : 'bg-slate-700/50 border-slate-600 text-slate-300 hover:bg-slate-700'
              }`}
            >
              {cond.icon} {cond.name}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
