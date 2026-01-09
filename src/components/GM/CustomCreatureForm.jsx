import { useState } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { useGameDispatch } from '../../context/GameContext';
import { getAbilityModifier, formatModifier } from '../../utils/calculations';
import AttackBuilder from './AttackBuilder';

const creatureTypes = [
  'Aberration', 'Beast', 'Celestial', 'Construct', 'Dragon', 'Elemental',
  'Fey', 'Fiend', 'Giant', 'Humanoid', 'Monstrosity', 'Ooze', 'Plant', 'Undead'
];

const sizes = ['Tiny', 'Small', 'Medium', 'Large', 'Huge', 'Gargantuan'];

const challengeRatings = [
  '0', '1/8', '1/4', '1/2', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10',
  '11', '12', '13', '14', '15', '16', '17', '18', '19', '20', '21', '22', '23', '24', '25', '26', '27', '28', '29', '30'
];

const defaultAbilities = { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 };

const defaultCreature = {
  name: '',
  type: 'Humanoid',
  size: 'Medium',
  ac: 10,
  hp: { max: 10, current: 10 },
  speed: '30 ft.',
  abilities: { ...defaultAbilities },
  attacks: [],
  traits: [],
  cr: '1',
  xp: 200,
  tokenColor: '#ef4444',
  tokenIcon: '',
  description: '',
  roleplayNote: '',
  isCustom: true
};

const defaultNPC = {
  ...defaultCreature,
  tokenColor: '#3b82f6',
  role: '',
  location: '',
  motivation: '',
  personality: '',
  dialogue: { greeting: '', quest: '', farewell: '' },
  secrets: [],
  isNPC: true
};

export default function CustomCreatureForm({ mode = 'monster', initialData = null, onSubmit, onCancel }) {
  const dispatch = useGameDispatch();
  const isNPC = mode === 'npc';
  const [formData, setFormData] = useState(initialData || (isNPC ? defaultNPC : defaultCreature));
  const [newTrait, setNewTrait] = useState({ name: '', description: '' });
  const [newSecret, setNewSecret] = useState('');
  const [newDialogueKey, setNewDialogueKey] = useState('');
  const [newDialogueValue, setNewDialogueValue] = useState('');

  const updateField = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const updateAbility = (ability, value) => {
    setFormData(prev => ({
      ...prev,
      abilities: { ...prev.abilities, [ability]: parseInt(value) || 10 }
    }));
  };

  const updateHP = (field, value) => {
    const numVal = parseInt(value) || 0;
    setFormData(prev => ({
      ...prev,
      hp: {
        ...prev.hp,
        [field]: numVal,
        ...(field === 'max' ? { current: numVal } : {})
      }
    }));
  };

  const addAttack = (attack) => {
    setFormData(prev => ({
      ...prev,
      attacks: [...prev.attacks, { id: uuidv4(), ...attack }]
    }));
  };

  const updateAttack = (id, attack) => {
    setFormData(prev => ({
      ...prev,
      attacks: prev.attacks.map(a => a.id === id ? { ...a, ...attack } : a)
    }));
  };

  const removeAttack = (id) => {
    setFormData(prev => ({
      ...prev,
      attacks: prev.attacks.filter(a => a.id !== id)
    }));
  };

  const addTrait = () => {
    if (!newTrait.name.trim()) return;
    setFormData(prev => ({
      ...prev,
      traits: [...prev.traits, { id: uuidv4(), ...newTrait }]
    }));
    setNewTrait({ name: '', description: '' });
  };

  const removeTrait = (id) => {
    setFormData(prev => ({
      ...prev,
      traits: prev.traits.filter(t => t.id !== id)
    }));
  };

  const addSecret = () => {
    if (!newSecret.trim()) return;
    setFormData(prev => ({
      ...prev,
      secrets: [...(prev.secrets || []), newSecret]
    }));
    setNewSecret('');
  };

  const removeSecret = (index) => {
    setFormData(prev => ({
      ...prev,
      secrets: prev.secrets.filter((_, i) => i !== index)
    }));
  };

  const addDialogue = () => {
    if (!newDialogueKey.trim() || !newDialogueValue.trim()) return;
    setFormData(prev => ({
      ...prev,
      dialogue: { ...prev.dialogue, [newDialogueKey]: newDialogueValue }
    }));
    setNewDialogueKey('');
    setNewDialogueValue('');
  };

  const removeDialogue = (key) => {
    setFormData(prev => {
      const { [key]: removed, ...rest } = prev.dialogue;
      return { ...prev, dialogue: rest };
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name.trim()) return;

    const id = formData.id || uuidv4();
    const payload = {
      ...formData,
      id,
      tokenIcon: formData.tokenIcon || formData.name.charAt(0).toUpperCase()
    };

    if (onSubmit) {
      onSubmit(payload);
    } else {
      dispatch({
        type: isNPC ? 'ADD_CUSTOM_NPC' : 'ADD_CUSTOM_MONSTER',
        payload
      });
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 max-h-[70vh] overflow-y-auto pr-2">
      {/* Basic Info */}
      <details open className="group">
        <summary className="cursor-pointer flex items-center gap-2 text-amber-400 font-display text-sm tracking-wide mb-3">
          <svg className="w-4 h-4 transition-transform group-open:rotate-90" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
          Basic Information
        </summary>
        <div className="space-y-3 pl-6">
          <input
            type="text"
            value={formData.name}
            onChange={(e) => updateField('name', e.target.value)}
            placeholder={isNPC ? "NPC Name" : "Creature Name"}
            className="w-full input-fantasy"
            required
          />

          <div className="grid grid-cols-3 gap-2">
            <select
              value={formData.type}
              onChange={(e) => updateField('type', e.target.value)}
              className="input-fantasy text-sm"
            >
              {creatureTypes.map(t => <option key={t} value={t}>{t}</option>)}
            </select>

            <select
              value={formData.size}
              onChange={(e) => updateField('size', e.target.value)}
              className="input-fantasy text-sm"
            >
              {sizes.map(s => <option key={s} value={s}>{s}</option>)}
            </select>

            <select
              value={formData.cr}
              onChange={(e) => updateField('cr', e.target.value)}
              className="input-fantasy text-sm"
            >
              {challengeRatings.map(cr => <option key={cr} value={cr}>CR {cr}</option>)}
            </select>
          </div>

          {isNPC && (
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={formData.role || ''}
                onChange={(e) => updateField('role', e.target.value)}
                placeholder="Role (e.g., Merchant, Guard)"
                className="input-fantasy text-sm"
              />
              <input
                type="text"
                value={formData.location || ''}
                onChange={(e) => updateField('location', e.target.value)}
                placeholder="Location"
                className="input-fantasy text-sm"
              />
            </div>
          )}

          <textarea
            value={formData.description}
            onChange={(e) => updateField('description', e.target.value)}
            placeholder="Description..."
            className="w-full input-fantasy text-sm h-16 resize-none"
          />
        </div>
      </details>

      {/* Ability Scores */}
      <details className="group">
        <summary className="cursor-pointer flex items-center gap-2 text-amber-400 font-display text-sm tracking-wide mb-3">
          <svg className="w-4 h-4 transition-transform group-open:rotate-90" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
          Ability Scores
        </summary>
        <div className="grid grid-cols-6 gap-2 pl-6">
          {Object.entries(formData.abilities).map(([ability, score]) => (
            <div key={ability} className="text-center">
              <div className="text-[10px] text-slate-500 uppercase font-display tracking-wider mb-1">
                {ability}
              </div>
              <input
                type="number"
                value={score}
                onChange={(e) => updateAbility(ability, e.target.value)}
                className="w-full input-fantasy text-center text-sm py-1"
                min="1"
                max="30"
              />
              <div className="text-xs text-amber-400 font-display mt-1">
                {formatModifier(getAbilityModifier(score))}
              </div>
            </div>
          ))}
        </div>
      </details>

      {/* Combat Stats */}
      <details className="group">
        <summary className="cursor-pointer flex items-center gap-2 text-amber-400 font-display text-sm tracking-wide mb-3">
          <svg className="w-4 h-4 transition-transform group-open:rotate-90" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
          Combat Stats
        </summary>
        <div className="space-y-3 pl-6">
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="text-[10px] text-slate-500 uppercase font-display tracking-wider">AC</label>
              <input
                type="number"
                value={formData.ac}
                onChange={(e) => updateField('ac', parseInt(e.target.value) || 10)}
                className="w-full input-fantasy text-center"
                min="1"
              />
            </div>
            <div>
              <label className="text-[10px] text-slate-500 uppercase font-display tracking-wider">HP</label>
              <input
                type="number"
                value={formData.hp.max}
                onChange={(e) => updateHP('max', e.target.value)}
                className="w-full input-fantasy text-center"
                min="1"
              />
            </div>
            <div>
              <label className="text-[10px] text-slate-500 uppercase font-display tracking-wider">Speed</label>
              <input
                type="text"
                value={formData.speed}
                onChange={(e) => updateField('speed', e.target.value)}
                className="w-full input-fantasy text-center text-sm"
                placeholder="30 ft."
              />
            </div>
          </div>
        </div>
      </details>

      {/* Attacks */}
      <details className="group">
        <summary className="cursor-pointer flex items-center gap-2 text-amber-400 font-display text-sm tracking-wide mb-3">
          <svg className="w-4 h-4 transition-transform group-open:rotate-90" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
          Attacks ({formData.attacks.length})
        </summary>
        <div className="space-y-3 pl-6">
          {formData.attacks.map(attack => (
            <AttackBuilder
              key={attack.id}
              attack={attack}
              onChange={(updated) => updateAttack(attack.id, updated)}
              onRemove={() => removeAttack(attack.id)}
            />
          ))}
          <AttackBuilder
            isNew
            onAdd={addAttack}
          />
        </div>
      </details>

      {/* Traits/Abilities */}
      <details className="group">
        <summary className="cursor-pointer flex items-center gap-2 text-amber-400 font-display text-sm tracking-wide mb-3">
          <svg className="w-4 h-4 transition-transform group-open:rotate-90" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
          Traits & Abilities ({formData.traits.length})
        </summary>
        <div className="space-y-2 pl-6">
          {formData.traits.map(trait => (
            <div key={trait.id} className="bg-slate-800/50 border border-slate-700 rounded-lg p-2">
              <div className="flex justify-between items-start">
                <div className="font-display text-slate-200 text-sm">{trait.name}</div>
                <button
                  type="button"
                  onClick={() => removeTrait(trait.id)}
                  className="text-red-400 hover:text-red-300 text-xs"
                >
                  Remove
                </button>
              </div>
              <div className="text-xs text-slate-400 mt-1">{trait.description}</div>
            </div>
          ))}

          <div className="bg-slate-900/50 border border-slate-700 rounded-lg p-2 space-y-2">
            <input
              type="text"
              value={newTrait.name}
              onChange={(e) => setNewTrait(prev => ({ ...prev, name: e.target.value }))}
              placeholder="Trait name"
              className="w-full input-fantasy text-sm py-1"
            />
            <textarea
              value={newTrait.description}
              onChange={(e) => setNewTrait(prev => ({ ...prev, description: e.target.value }))}
              placeholder="Trait description..."
              className="w-full input-fantasy text-sm py-1 h-12 resize-none"
            />
            <button
              type="button"
              onClick={addTrait}
              className="w-full py-1.5 bg-slate-700/50 hover:bg-slate-700 border border-slate-600 text-slate-200 rounded text-xs font-display"
            >
              + Add Trait
            </button>
          </div>
        </div>
      </details>

      {/* Token Appearance */}
      <details className="group">
        <summary className="cursor-pointer flex items-center gap-2 text-amber-400 font-display text-sm tracking-wide mb-3">
          <svg className="w-4 h-4 transition-transform group-open:rotate-90" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
          Token Appearance
        </summary>
        <div className="space-y-3 pl-6">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[10px] text-slate-500 uppercase font-display tracking-wider">Icon/Emoji</label>
              <input
                type="text"
                value={formData.tokenIcon}
                onChange={(e) => updateField('tokenIcon', e.target.value)}
                placeholder={formData.name.charAt(0) || 'M'}
                className="w-full input-fantasy text-center text-lg"
                maxLength={2}
              />
            </div>
            <div>
              <label className="text-[10px] text-slate-500 uppercase font-display tracking-wider">Color</label>
              <div className="flex gap-2">
                <input
                  type="color"
                  value={formData.tokenColor}
                  onChange={(e) => updateField('tokenColor', e.target.value)}
                  className="w-10 h-10 rounded cursor-pointer bg-transparent"
                />
                <input
                  type="text"
                  value={formData.tokenColor}
                  onChange={(e) => updateField('tokenColor', e.target.value)}
                  className="flex-1 input-fantasy text-sm"
                />
              </div>
            </div>
          </div>

          {/* Preview */}
          <div className="flex items-center gap-3 p-3 bg-slate-900/50 rounded-lg border border-slate-700">
            <div
              className="w-12 h-12 rounded-full flex items-center justify-center text-xl font-bold text-white border-2"
              style={{ backgroundColor: formData.tokenColor, borderColor: formData.tokenColor }}
            >
              {formData.tokenIcon || formData.name.charAt(0) || '?'}
            </div>
            <div>
              <div className="text-slate-200 font-display">{formData.name || 'Preview'}</div>
              <div className="text-xs text-slate-500">{formData.size} {formData.type}</div>
            </div>
          </div>
        </div>
      </details>

      {/* NPC-specific: Roleplay */}
      {isNPC && (
        <>
          <details className="group">
            <summary className="cursor-pointer flex items-center gap-2 text-amber-400 font-display text-sm tracking-wide mb-3">
              <svg className="w-4 h-4 transition-transform group-open:rotate-90" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
              Roleplay Details
            </summary>
            <div className="space-y-3 pl-6">
              <textarea
                value={formData.motivation || ''}
                onChange={(e) => updateField('motivation', e.target.value)}
                placeholder="Motivation (what does this NPC want?)"
                className="w-full input-fantasy text-sm h-12 resize-none"
              />
              <textarea
                value={formData.personality || ''}
                onChange={(e) => updateField('personality', e.target.value)}
                placeholder="Personality traits..."
                className="w-full input-fantasy text-sm h-12 resize-none"
              />
              <textarea
                value={formData.roleplayNote || ''}
                onChange={(e) => updateField('roleplayNote', e.target.value)}
                placeholder="GM roleplay notes..."
                className="w-full input-fantasy text-sm h-12 resize-none"
              />
            </div>
          </details>

          <details className="group">
            <summary className="cursor-pointer flex items-center gap-2 text-amber-400 font-display text-sm tracking-wide mb-3">
              <svg className="w-4 h-4 transition-transform group-open:rotate-90" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
              Dialogue
            </summary>
            <div className="space-y-2 pl-6">
              {Object.entries(formData.dialogue || {}).map(([key, value]) => (
                <div key={key} className="bg-slate-800/50 border border-slate-700 rounded-lg p-2">
                  <div className="flex justify-between items-start">
                    <div className="text-amber-400 text-xs font-display uppercase">{key}</div>
                    <button
                      type="button"
                      onClick={() => removeDialogue(key)}
                      className="text-red-400 hover:text-red-300 text-xs"
                    >
                      Remove
                    </button>
                  </div>
                  <div className="text-sm text-slate-300 mt-1 italic">"{value}"</div>
                </div>
              ))}

              <div className="bg-slate-900/50 border border-slate-700 rounded-lg p-2 space-y-2">
                <input
                  type="text"
                  value={newDialogueKey}
                  onChange={(e) => setNewDialogueKey(e.target.value)}
                  placeholder="Dialogue key (e.g., greeting, quest)"
                  className="w-full input-fantasy text-sm py-1"
                />
                <textarea
                  value={newDialogueValue}
                  onChange={(e) => setNewDialogueValue(e.target.value)}
                  placeholder="What the NPC says..."
                  className="w-full input-fantasy text-sm py-1 h-12 resize-none"
                />
                <button
                  type="button"
                  onClick={addDialogue}
                  className="w-full py-1.5 bg-slate-700/50 hover:bg-slate-700 border border-slate-600 text-slate-200 rounded text-xs font-display"
                >
                  + Add Dialogue
                </button>
              </div>
            </div>
          </details>

          <details className="group">
            <summary className="cursor-pointer flex items-center gap-2 text-amber-400 font-display text-sm tracking-wide mb-3">
              <svg className="w-4 h-4 transition-transform group-open:rotate-90" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
              Secrets (GM Only)
            </summary>
            <div className="space-y-2 pl-6">
              {(formData.secrets || []).map((secret, index) => (
                <div key={index} className="bg-red-900/20 border border-red-700/50 rounded-lg p-2 flex justify-between items-start">
                  <div className="text-sm text-red-200">{secret}</div>
                  <button
                    type="button"
                    onClick={() => removeSecret(index)}
                    className="text-red-400 hover:text-red-300 text-xs ml-2"
                  >
                    Remove
                  </button>
                </div>
              ))}

              <div className="flex gap-2">
                <input
                  type="text"
                  value={newSecret}
                  onChange={(e) => setNewSecret(e.target.value)}
                  placeholder="Add a secret..."
                  className="flex-1 input-fantasy text-sm py-1"
                />
                <button
                  type="button"
                  onClick={addSecret}
                  className="px-3 py-1.5 bg-red-900/50 hover:bg-red-900 border border-red-700/50 text-red-200 rounded text-xs font-display"
                >
                  + Add
                </button>
              </div>
            </div>
          </details>
        </>
      )}

      {/* GM Notes (for monsters) */}
      {!isNPC && (
        <details className="group">
          <summary className="cursor-pointer flex items-center gap-2 text-amber-400 font-display text-sm tracking-wide mb-3">
            <svg className="w-4 h-4 transition-transform group-open:rotate-90" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
            GM Notes
          </summary>
          <div className="pl-6">
            <textarea
              value={formData.roleplayNote || ''}
              onChange={(e) => updateField('roleplayNote', e.target.value)}
              placeholder="Roleplay notes, tactics, behavior..."
              className="w-full input-fantasy text-sm h-20 resize-none"
            />
          </div>
        </details>
      )}

      {/* Submit */}
      <div className="flex gap-2 pt-4 border-t border-slate-700">
        <button
          type="submit"
          className="flex-1 py-3 bg-gradient-to-b from-green-600 to-green-800 border border-green-500 text-white rounded-lg font-display tracking-wide hover:brightness-110 transition-all"
        >
          {initialData ? 'Update' : 'Save'} {isNPC ? 'NPC' : 'Monster'}
        </button>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="px-6 py-3 bg-slate-700 hover:bg-slate-600 border border-slate-600 text-slate-200 rounded-lg font-display transition-colors"
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
