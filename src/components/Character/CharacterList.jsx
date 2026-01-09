import { useState } from 'react';
import { useGame, useGameDispatch } from '../../context/GameContext';
import { getAbilityModifier, formatModifier } from '../../utils/calculations';
import { GRID_SIZE } from '../../data/maps';

export default function CharacterList() {
  const game = useGame();
  const dispatch = useGameDispatch();
  const [showCreate, setShowCreate] = useState(false);

  const handleCreateCharacter = (character) => {
    dispatch({ type: 'ADD_CHARACTER', payload: character });
    setShowCreate(false);
  };

  const handleDeleteCharacter = (id) => {
    if (confirm('Delete this character?')) {
      dispatch({ type: 'REMOVE_CHARACTER', payload: id });
      // Also remove any tokens for this character
      game.tokens
        .filter(t => t.characterId === id)
        .forEach(t => dispatch({ type: 'REMOVE_TOKEN', payload: t.id }));
    }
  };

  const handleOpenSheet = (id) => {
    dispatch({ type: 'SHOW_CHARACTER_SHEET', payload: id });
  };

  const handleAddToMap = (character) => {
    dispatch({
      type: 'ADD_TOKEN',
      payload: {
        name: character.name,
        characterId: character.id,
        type: 'player',
        x: GRID_SIZE * 2,
        y: GRID_SIZE * 2,
        hp: { current: character.hp?.current || 10, max: character.hp?.max || 10 },
        mapId: game.currentMap,
        isPlayerControlled: true,
        color: '#22c55e',
        icon: character.name.charAt(0)
      }
    });

    dispatch({
      type: 'ADD_MESSAGE',
      payload: {
        type: 'system',
        content: `${character.name} added to the map.`
      }
    });
  };

  return (
    <div className="h-full flex flex-col p-3 overflow-y-auto">
      {/* Character list */}
      <div className="flex-1 space-y-3 mb-4">
        {game.characters.length === 0 ? (
          <div className="text-center py-8">
            <div className="text-slate-600 text-4xl mb-2">&#9876;</div>
            <div className="text-slate-500 text-sm font-body">No characters yet</div>
            <div className="text-slate-600 text-xs mt-1 font-body">Create one below!</div>
          </div>
        ) : (
          game.characters.map((character) => (
            <CharacterCard
              key={character.id}
              character={character}
              isGM={game.isGM}
              onOpen={handleOpenSheet}
              onDelete={handleDeleteCharacter}
              onAddToMap={handleAddToMap}
              hasToken={game.tokens.some(t => t.characterId === character.id)}
            />
          ))
        )}
      </div>

      {/* Create character button/form */}
      {showCreate ? (
        <CreateCharacterForm
          onSubmit={handleCreateCharacter}
          onCancel={() => setShowCreate(false)}
        />
      ) : (
        <button
          onClick={() => setShowCreate(true)}
          className="w-full py-3 bg-gradient-to-b from-green-600 to-green-800 border border-green-500 text-white rounded-lg font-display tracking-wide hover:brightness-110 transition-all shadow-lg"
        >
          + Create Character
        </button>
      )}
    </div>
  );
}

function CharacterCard({ character, isGM, onOpen, onDelete, onAddToMap, hasToken }) {
  const hpPercent = character.hp ? (character.hp.current / character.hp.max) * 100 : 100;

  return (
    <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-3 hover:border-slate-600 transition-colors">
      <div className="flex items-start justify-between mb-2">
        <div>
          <div className="font-display text-slate-200 tracking-wide">{character.name}</div>
          <div className="text-xs text-slate-500 font-body">
            {character.race} {character.class} {character.level}
          </div>
        </div>
        <div className="flex gap-1">
          <button
            onClick={() => onOpen(character.id)}
            className="w-8 h-8 flex items-center justify-center bg-slate-700/50 hover:bg-slate-700 border border-slate-600 text-slate-300 rounded transition-colors"
            title="Open Sheet"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </button>
          {!hasToken && (
            <button
              onClick={() => onAddToMap(character)}
              className="w-8 h-8 flex items-center justify-center bg-green-900/50 hover:bg-green-800 border border-green-700/50 text-green-300 rounded transition-colors"
              title="Add to Map"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </button>
          )}
          {isGM && (
            <button
              onClick={() => onDelete(character.id)}
              className="w-8 h-8 flex items-center justify-center bg-red-900/50 hover:bg-red-800 border border-red-700/50 text-red-300 rounded transition-colors"
              title="Delete"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>
          )}
        </div>
      </div>

      {/* HP bar */}
      {character.hp && (
        <div className="flex items-center gap-2 mb-2">
          <div className="flex-1 h-2 bg-slate-900 rounded-full overflow-hidden border border-slate-700">
            <div
              className={`h-full rounded-full ${
                hpPercent > 50 ? 'bg-gradient-to-r from-green-600 to-green-500' :
                hpPercent > 25 ? 'bg-gradient-to-r from-yellow-600 to-yellow-500' :
                'bg-gradient-to-r from-red-600 to-red-500'
              }`}
              style={{ width: `${Math.max(0, hpPercent)}%` }}
            />
          </div>
          <span className="text-xs text-slate-400 font-body w-12 text-right">
            {character.hp.current}/{character.hp.max}
          </span>
        </div>
      )}

      {/* Quick stats */}
      {character.abilities && (
        <div className="flex justify-between mt-3 pt-3 border-t border-slate-700">
          {Object.entries(character.abilities).map(([key, value]) => (
            <div key={key} className="text-center">
              <div className="text-[10px] text-slate-600 uppercase font-display tracking-wider">{key}</div>
              <div className="text-sm text-slate-300 font-body">{value}</div>
              <div className="text-xs text-amber-400 font-display">{formatModifier(getAbilityModifier(value))}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function CreateCharacterForm({ onSubmit, onCancel }) {
  const [name, setName] = useState('');
  const [race, setRace] = useState('Human');
  const [charClass, setCharClass] = useState('Fighter');
  const [level, setLevel] = useState(1);

  const races = ['Human', 'Elf', 'Dwarf', 'Halfling', 'Dragonborn', 'Gnome', 'Half-Elf', 'Half-Orc', 'Tiefling'];
  const classes = ['Barbarian', 'Bard', 'Cleric', 'Druid', 'Fighter', 'Monk', 'Paladin', 'Ranger', 'Rogue', 'Sorcerer', 'Warlock', 'Wizard'];

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) return;

    onSubmit({
      name,
      race,
      class: charClass,
      level,
      abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
      hp: { current: 10, max: 10 },
      ac: 10,
      proficiencies: { skills: [], saves: [] }
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3 border-t border-slate-700 pt-4">
      <div className="section-header">
        <h2 className="text-xs">Create Character</h2>
      </div>

      <input
        type="text"
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Character Name"
        className="w-full input-fantasy"
        autoFocus
      />

      <div className="flex gap-2">
        <select
          value={race}
          onChange={(e) => setRace(e.target.value)}
          className="flex-1 input-fantasy text-sm"
        >
          {races.map(r => <option key={r} value={r}>{r}</option>)}
        </select>

        <select
          value={charClass}
          onChange={(e) => setCharClass(e.target.value)}
          className="flex-1 input-fantasy text-sm"
        >
          {classes.map(c => <option key={c} value={c}>{c}</option>)}
        </select>

        <input
          type="number"
          value={level}
          onChange={(e) => setLevel(Math.max(1, parseInt(e.target.value) || 1))}
          min="1"
          max="20"
          className="w-16 input-fantasy text-sm text-center"
        />
      </div>

      <div className="flex gap-2">
        <button
          type="submit"
          className="flex-1 py-2.5 bg-gradient-to-b from-green-600 to-green-800 border border-green-500 text-white rounded-lg font-display tracking-wide hover:brightness-110 transition-all"
        >
          Create
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2.5 bg-slate-700 hover:bg-slate-600 border border-slate-600 text-slate-200 rounded-lg font-display tracking-wide transition-colors"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
