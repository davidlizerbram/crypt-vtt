import { useState } from 'react';
import { useGame, useGameDispatch } from '../../context/GameContext';
import {
  getAbilityModifier,
  getProficiencyBonus,
  getSkillModifier,
  getSavingThrowModifier,
  formatModifier,
  skills,
  abilities,
  classHitDice
} from '../../utils/calculations';
import { rollD20 } from '../../utils/diceParser';
import InventoryPanel from './InventoryPanel';

// Token color options for easy identification
const TOKEN_COLORS = [
  { id: 'green', color: '#22c55e', name: 'Green' },
  { id: 'blue', color: '#3b82f6', name: 'Blue' },
  { id: 'purple', color: '#8b5cf6', name: 'Purple' },
  { id: 'pink', color: '#ec4899', name: 'Pink' },
  { id: 'orange', color: '#f97316', name: 'Orange' },
  { id: 'yellow', color: '#eab308', name: 'Yellow' },
  { id: 'cyan', color: '#06b6d4', name: 'Cyan' },
  { id: 'red', color: '#ef4444', name: 'Red' },
  { id: 'teal', color: '#14b8a6', name: 'Teal' },
  { id: 'indigo', color: '#6366f1', name: 'Indigo' },
];

export default function CharacterSheet({ characterId }) {
  const game = useGame();
  const dispatch = useGameDispatch();
  const character = game.characters.find(c => c.id === characterId);

  if (!character) {
    return <div className="text-slate-400 p-4">Character not found</div>;
  }

  const profBonus = getProficiencyBonus(character.level || 1);

  const updateCharacter = (updates) => {
    dispatch({
      type: 'UPDATE_CHARACTER',
      payload: { id: characterId, ...updates }
    });
  };

  const handleRoll = (label, modifier) => {
    const result = rollD20(modifier);
    dispatch({
      type: 'ADD_MESSAGE',
      payload: {
        type: 'roll',
        sender: character.name,
        expression: label,
        total: result.total,
        breakdown: result.breakdown,
        natural20: result.natural20,
        natural1: result.natural1
      }
    });
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:grid sm:grid-cols-3 gap-3 sm:gap-4">
        <div className="sm:col-span-2">
          <input
            type="text"
            value={character.name}
            onChange={(e) => updateCharacter({ name: e.target.value })}
            className="w-full text-xl sm:text-2xl font-bold bg-transparent border-b border-slate-600 text-slate-200 focus:outline-none focus:border-amber-500"
          />
          <div className="flex flex-wrap gap-2 sm:gap-4 mt-2 text-sm">
            <div>
              <span className="text-slate-500">Race: </span>
              <input
                type="text"
                value={character.race || ''}
                onChange={(e) => updateCharacter({ race: e.target.value })}
                className="w-20 sm:w-auto bg-transparent border-b border-slate-700 text-slate-300 focus:outline-none focus:border-amber-500"
              />
            </div>
            <div>
              <span className="text-slate-500">Class: </span>
              <input
                type="text"
                value={character.class || ''}
                onChange={(e) => updateCharacter({ class: e.target.value })}
                className="w-20 sm:w-auto bg-transparent border-b border-slate-700 text-slate-300 focus:outline-none focus:border-amber-500"
              />
            </div>
            <div>
              <span className="text-slate-500">Level: </span>
              <input
                type="number"
                value={character.level || 1}
                onChange={(e) => updateCharacter({ level: parseInt(e.target.value) || 1 })}
                min="1"
                max="20"
                className="w-12 bg-transparent border-b border-slate-700 text-slate-300 focus:outline-none focus:border-amber-500 text-center"
              />
            </div>
          </div>
        </div>
        <div className="flex sm:block sm:text-right space-x-4 sm:space-x-0 sm:space-y-2">
          <div>
            <div className="text-slate-500 text-sm">Proficiency Bonus</div>
            <div className="text-xl sm:text-2xl font-bold text-amber-400">{formatModifier(profBonus)}</div>
          </div>
        </div>
      </div>

      {/* Token Color Picker */}
      <div className="bg-slate-700/50 rounded p-3">
        <div className="text-xs text-slate-500 uppercase mb-2">Token Color</div>
        <div className="flex flex-wrap gap-2">
          {TOKEN_COLORS.map(({ id, color, name }) => (
            <button
              key={id}
              onClick={() => {
                updateCharacter({ tokenColor: color });
                // Also update any existing token for this character
                const token = game.tokens.find(t => t.characterId === characterId);
                if (token) {
                  dispatch({
                    type: 'UPDATE_TOKEN',
                    payload: { id: token.id, color }
                  });
                }
              }}
              className={`w-8 h-8 rounded-full border-2 transition-all hover:scale-110 ${
                character.tokenColor === color ? 'border-white ring-2 ring-amber-400' : 'border-slate-600'
              }`}
              style={{ backgroundColor: color }}
              title={name}
            />
          ))}
        </div>
      </div>

      {/* Ability Scores */}
      <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
        {abilities.map(({ id, name, abbr }) => {
          const score = character.abilities?.[id] || 10;
          const mod = getAbilityModifier(score);
          const isProficient = character.proficiencies?.saves?.includes(id);
          const saveMod = getSavingThrowModifier(score, character.level || 1, isProficient);

          return (
            <div key={id} className="bg-slate-700/50 rounded p-3 text-center">
              <div className="text-xs text-slate-500 uppercase mb-1">{abbr}</div>
              <input
                type="number"
                value={score}
                onChange={(e) => updateCharacter({
                  abilities: { ...character.abilities, [id]: parseInt(e.target.value) || 10 }
                })}
                className="w-12 text-xl font-bold text-center bg-transparent border border-slate-600 rounded text-slate-200 focus:outline-none focus:border-amber-500"
              />
              <button
                onClick={() => handleRoll(`${name} Check`, mod)}
                className="block w-full mt-1 text-lg font-bold text-amber-400 hover:text-amber-300"
              >
                {formatModifier(mod)}
              </button>
              <button
                onClick={() => handleRoll(`${name} Save`, saveMod)}
                className={`block w-full mt-1 text-xs ${isProficient ? 'text-green-400' : 'text-slate-400'} hover:text-slate-200`}
              >
                Save: {formatModifier(saveMod)}
              </button>
              <label className="flex items-center justify-center gap-1 mt-1 text-xs text-slate-500">
                <input
                  type="checkbox"
                  checked={isProficient}
                  onChange={(e) => {
                    const saves = character.proficiencies?.saves || [];
                    updateCharacter({
                      proficiencies: {
                        ...character.proficiencies,
                        saves: e.target.checked
                          ? [...saves, id]
                          : saves.filter(s => s !== id)
                      }
                    });
                  }}
                  className="rounded"
                />
                Prof
              </label>
            </div>
          );
        })}
      </div>

      {/* Combat stats and Skills in columns */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
        {/* Left column: Combat */}
        <div className="space-y-3 sm:space-y-4">
          <h3 className="text-sm font-semibold text-amber-400 border-b border-slate-700 pb-1">Combat</h3>

          {/* HP */}
          <div className="bg-slate-700/50 rounded p-3">
            <div className="text-xs text-slate-500 mb-1">Hit Points</div>
            <div className="flex items-center gap-2">
              <input
                type="number"
                value={character.hp?.current || 0}
                onChange={(e) => updateCharacter({
                  hp: { ...character.hp, current: parseInt(e.target.value) || 0 }
                })}
                className="w-16 text-xl font-bold text-center bg-transparent border border-slate-600 rounded text-green-400 focus:outline-none focus:border-amber-500"
              />
              <span className="text-slate-500">/</span>
              <input
                type="number"
                value={character.hp?.max || 0}
                onChange={(e) => updateCharacter({
                  hp: { ...character.hp, max: parseInt(e.target.value) || 0 }
                })}
                className="w-16 text-xl text-center bg-transparent border border-slate-600 rounded text-slate-300 focus:outline-none focus:border-amber-500"
              />
            </div>
            <div className="mt-2 h-2 bg-slate-600 rounded overflow-hidden">
              <div
                className="h-full bg-green-500 transition-all"
                style={{
                  width: `${Math.max(0, ((character.hp?.current || 0) / (character.hp?.max || 1)) * 100)}%`
                }}
              />
            </div>
          </div>

          {/* AC, Initiative, Speed */}
          <div className="grid grid-cols-3 gap-2">
            <div className="bg-slate-700/50 rounded p-2 text-center">
              <div className="text-xs text-slate-500">AC</div>
              <input
                type="number"
                value={character.ac || 10}
                onChange={(e) => updateCharacter({ ac: parseInt(e.target.value) || 10 })}
                className="w-12 text-xl font-bold text-center bg-transparent text-slate-200 focus:outline-none"
              />
            </div>
            <div className="bg-slate-700/50 rounded p-2 text-center">
              <div className="text-xs text-slate-500">Initiative</div>
              <button
                onClick={() => handleRoll('Initiative', getAbilityModifier(character.abilities?.dex || 10))}
                className="text-xl font-bold text-amber-400 hover:text-amber-300"
              >
                {formatModifier(getAbilityModifier(character.abilities?.dex || 10))}
              </button>
            </div>
            <div className="bg-slate-700/50 rounded p-2 text-center">
              <div className="text-xs text-slate-500">Speed</div>
              <input
                type="text"
                value={character.speed || '30'}
                onChange={(e) => updateCharacter({ speed: e.target.value })}
                className="w-12 text-lg text-center bg-transparent text-slate-200 focus:outline-none"
              />
            </div>
          </div>

          {/* Hit Dice */}
          <div className="bg-slate-700/50 rounded p-3">
            <div className="text-xs text-slate-500 mb-1">Hit Dice</div>
            <div className="text-lg text-slate-200">
              {character.level || 1}d{classHitDice[character.class?.toLowerCase()] || 8}
            </div>
          </div>

          {/* Attacks */}
          <div>
            <div className="text-xs text-slate-500 mb-2">Attacks</div>
            <textarea
              value={character.attacks || ''}
              onChange={(e) => updateCharacter({ attacks: e.target.value })}
              placeholder="List your attacks here..."
              className="w-full h-24 px-3 py-2 bg-slate-700/50 border border-slate-600 rounded text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-amber-500"
            />
          </div>
        </div>

        {/* Right column: Skills */}
        <div>
          <h3 className="text-sm font-semibold text-amber-400 border-b border-slate-700 pb-1 mb-2">Skills</h3>
          <div className="space-y-1 max-h-64 sm:max-h-96 overflow-y-auto">
            {skills.map(skill => {
              const abilityScore = character.abilities?.[skill.ability] || 10;
              const isProficient = character.proficiencies?.skills?.includes(skill.id);
              const hasExpertise = character.expertise?.includes(skill.id);
              const mod = getSkillModifier(abilityScore, character.level || 1, isProficient, hasExpertise);

              return (
                <div key={skill.id} className="flex items-center gap-2 py-1 hover:bg-slate-700/30 rounded px-1">
                  <input
                    type="checkbox"
                    checked={isProficient}
                    onChange={(e) => {
                      const skillProfs = character.proficiencies?.skills || [];
                      updateCharacter({
                        proficiencies: {
                          ...character.proficiencies,
                          skills: e.target.checked
                            ? [...skillProfs, skill.id]
                            : skillProfs.filter(s => s !== skill.id)
                        }
                      });
                    }}
                    className="rounded"
                    title="Proficient"
                  />
                  <button
                    onClick={() => handleRoll(`${skill.name}`, mod)}
                    className={`flex-1 text-left text-sm ${isProficient ? 'text-slate-200' : 'text-slate-400'} hover:text-amber-400`}
                  >
                    {skill.name}
                    <span className="text-xs text-slate-500 ml-1">({skill.ability.toUpperCase()})</span>
                  </button>
                  <span className={`font-mono ${isProficient ? 'text-amber-400' : 'text-slate-500'}`}>
                    {formatModifier(mod)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Notes section */}
      <div>
        <h3 className="text-sm font-semibold text-amber-400 border-b border-slate-700 pb-1 mb-2">Features & Notes</h3>
        <textarea
          value={character.notes || ''}
          onChange={(e) => updateCharacter({ notes: e.target.value })}
          placeholder="Character features, traits, and notes..."
          className="w-full h-32 px-3 py-2 bg-slate-700/50 border border-slate-600 rounded text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-amber-500"
        />
      </div>

      {/* Equipment */}
      <div>
        <h3 className="text-sm font-semibold text-amber-400 border-b border-slate-700 pb-1 mb-2">Equipment</h3>
        <textarea
          value={character.equipment || ''}
          onChange={(e) => updateCharacter({ equipment: e.target.value })}
          placeholder="Weapons, armor, and other equipment..."
          className="w-full h-24 px-3 py-2 bg-slate-700/50 border border-slate-600 rounded text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-amber-500"
        />
      </div>

      {/* Inventory */}
      <div>
        <h3 className="text-sm font-semibold text-amber-400 border-b border-slate-700 pb-1 mb-2">Inventory</h3>
        <InventoryPanel characterId={characterId} />
      </div>
    </div>
  );
}
