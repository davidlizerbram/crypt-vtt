import { useState } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { useGameDispatch } from '../../context/GameContext';

const itemTypes = ['Weapon', 'Armor', 'Consumable', 'Wondrous', 'Tool', 'Treasure'];
const rarities = ['Common', 'Uncommon', 'Rare', 'Very Rare', 'Legendary', 'Artifact'];
const damageTypes = [
  'Slashing', 'Piercing', 'Bludgeoning', 'Fire', 'Cold', 'Lightning',
  'Thunder', 'Acid', 'Poison', 'Necrotic', 'Radiant', 'Force', 'Psychic'
];

const defaultItem = {
  name: '',
  type: 'Wondrous',
  subtype: '',
  rarity: 'Common',
  description: '',
  properties: [],
  damage: '',
  damageType: '',
  acBonus: null,
  weight: '',
  value: '',
  attunement: false,
  charges: null,
  tokenIcon: '',
  tokenColor: '#f59e0b',
  stackable: false,
  maxStack: 1,
  storyNote: '',
  isCustom: true
};

export default function ItemCreatorTab({ onComplete }) {
  const dispatch = useGameDispatch();
  const [formData, setFormData] = useState({ ...defaultItem });
  const [newProperty, setNewProperty] = useState('');

  const updateField = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const addProperty = () => {
    if (!newProperty.trim()) return;
    setFormData(prev => ({
      ...prev,
      properties: [...prev.properties, newProperty]
    }));
    setNewProperty('');
  };

  const removeProperty = (index) => {
    setFormData(prev => ({
      ...prev,
      properties: prev.properties.filter((_, i) => i !== index)
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name.trim()) return;

    const item = {
      ...formData,
      id: uuidv4(),
      tokenIcon: formData.tokenIcon || getDefaultIcon(formData.type)
    };

    dispatch({
      type: 'ADD_CUSTOM_ITEM',
      payload: item
    });

    dispatch({
      type: 'ADD_MESSAGE',
      payload: {
        type: 'system',
        content: `Custom item "${item.name}" created and saved to library.`
      }
    });

    setFormData({ ...defaultItem });
    if (onComplete) onComplete();
  };

  const getDefaultIcon = (type) => {
    switch (type) {
      case 'Weapon': return '\u2694';
      case 'Armor': return '\uD83D\uDEE1';
      case 'Consumable': return '\uD83E\uDDEA';
      case 'Wondrous': return '\u2728';
      case 'Tool': return '\uD83D\uDD27';
      case 'Treasure': return '\uD83D\uDCB0';
      default: return '\uD83D\uDCE6';
    }
  };

  const getRarityColor = (rarity) => {
    switch (rarity) {
      case 'Common': return 'text-slate-400';
      case 'Uncommon': return 'text-green-400';
      case 'Rare': return 'text-blue-400';
      case 'Very Rare': return 'text-purple-400';
      case 'Legendary': return 'text-amber-400';
      case 'Artifact': return 'text-red-400';
      default: return 'text-slate-400';
    }
  };

  return (
    <div className="p-3">
      <div className="section-header mb-4">
        <h2 className="text-xs">Create Item</h2>
      </div>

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
              placeholder="Item Name"
              className="w-full input-fantasy"
              required
            />

            <div className="grid grid-cols-3 gap-2">
              <select
                value={formData.type}
                onChange={(e) => updateField('type', e.target.value)}
                className="input-fantasy text-sm"
              >
                {itemTypes.map(t => <option key={t} value={t}>{t}</option>)}
              </select>

              <input
                type="text"
                value={formData.subtype}
                onChange={(e) => updateField('subtype', e.target.value)}
                placeholder="Subtype"
                className="input-fantasy text-sm"
              />

              <select
                value={formData.rarity}
                onChange={(e) => updateField('rarity', e.target.value)}
                className={`input-fantasy text-sm ${getRarityColor(formData.rarity)}`}
              >
                {rarities.map(r => <option key={r} value={r}>{r}</option>)}
              </select>
            </div>

            <textarea
              value={formData.description}
              onChange={(e) => updateField('description', e.target.value)}
              placeholder="Item description..."
              className="w-full input-fantasy text-sm h-20 resize-none"
            />
          </div>
        </details>

        {/* Properties */}
        <details className="group">
          <summary className="cursor-pointer flex items-center gap-2 text-amber-400 font-display text-sm tracking-wide mb-3">
            <svg className="w-4 h-4 transition-transform group-open:rotate-90" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
            Properties ({formData.properties.length})
          </summary>
          <div className="space-y-2 pl-6">
            {formData.properties.map((prop, index) => (
              <div key={index} className="flex justify-between items-center bg-slate-800/50 border border-slate-700 rounded-lg px-3 py-2">
                <span className="text-sm text-slate-300">{prop}</span>
                <button
                  type="button"
                  onClick={() => removeProperty(index)}
                  className="text-red-400 hover:text-red-300 text-xs"
                >
                  Remove
                </button>
              </div>
            ))}

            <div className="flex gap-2">
              <input
                type="text"
                value={newProperty}
                onChange={(e) => setNewProperty(e.target.value)}
                placeholder="Add property (e.g., 'Restores 2d4+2 HP')"
                className="flex-1 input-fantasy text-sm py-1"
                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addProperty())}
              />
              <button
                type="button"
                onClick={addProperty}
                className="px-3 py-1.5 bg-slate-700/50 hover:bg-slate-700 border border-slate-600 text-slate-200 rounded text-xs font-display"
              >
                + Add
              </button>
            </div>
          </div>
        </details>

        {/* Weapon Stats (conditional) */}
        {formData.type === 'Weapon' && (
          <details open className="group">
            <summary className="cursor-pointer flex items-center gap-2 text-amber-400 font-display text-sm tracking-wide mb-3">
              <svg className="w-4 h-4 transition-transform group-open:rotate-90" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
              Weapon Stats
            </summary>
            <div className="grid grid-cols-2 gap-3 pl-6">
              <div>
                <label className="text-[10px] text-slate-500 uppercase font-display tracking-wider">Damage</label>
                <input
                  type="text"
                  value={formData.damage}
                  onChange={(e) => updateField('damage', e.target.value)}
                  placeholder="1d8+1"
                  className="w-full input-fantasy text-sm"
                />
              </div>
              <div>
                <label className="text-[10px] text-slate-500 uppercase font-display tracking-wider">Damage Type</label>
                <select
                  value={formData.damageType}
                  onChange={(e) => updateField('damageType', e.target.value)}
                  className="w-full input-fantasy text-sm"
                >
                  <option value="">Select...</option>
                  {damageTypes.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
            </div>
          </details>
        )}

        {/* Armor Stats (conditional) */}
        {formData.type === 'Armor' && (
          <details open className="group">
            <summary className="cursor-pointer flex items-center gap-2 text-amber-400 font-display text-sm tracking-wide mb-3">
              <svg className="w-4 h-4 transition-transform group-open:rotate-90" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
              Armor Stats
            </summary>
            <div className="pl-6">
              <label className="text-[10px] text-slate-500 uppercase font-display tracking-wider">AC Bonus</label>
              <input
                type="number"
                value={formData.acBonus || ''}
                onChange={(e) => updateField('acBonus', parseInt(e.target.value) || null)}
                placeholder="e.g., 2"
                className="w-full input-fantasy text-sm"
              />
            </div>
          </details>
        )}

        {/* Magic Item Details */}
        <details className="group">
          <summary className="cursor-pointer flex items-center gap-2 text-amber-400 font-display text-sm tracking-wide mb-3">
            <svg className="w-4 h-4 transition-transform group-open:rotate-90" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
            Magic Item Details
          </summary>
          <div className="space-y-3 pl-6">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.attunement}
                onChange={(e) => updateField('attunement', e.target.checked)}
                className="w-4 h-4 rounded bg-slate-700 border-slate-600"
              />
              <span className="text-sm text-slate-300">Requires Attunement</span>
            </label>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[10px] text-slate-500 uppercase font-display tracking-wider">Weight</label>
                <input
                  type="text"
                  value={formData.weight}
                  onChange={(e) => updateField('weight', e.target.value)}
                  placeholder="1 lb."
                  className="w-full input-fantasy text-sm"
                />
              </div>
              <div>
                <label className="text-[10px] text-slate-500 uppercase font-display tracking-wider">Value</label>
                <input
                  type="text"
                  value={formData.value}
                  onChange={(e) => updateField('value', e.target.value)}
                  placeholder="50 gp"
                  className="w-full input-fantasy text-sm"
                />
              </div>
            </div>

            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.stackable}
                onChange={(e) => updateField('stackable', e.target.checked)}
                className="w-4 h-4 rounded bg-slate-700 border-slate-600"
              />
              <span className="text-sm text-slate-300">Stackable</span>
              {formData.stackable && (
                <input
                  type="number"
                  value={formData.maxStack}
                  onChange={(e) => updateField('maxStack', parseInt(e.target.value) || 1)}
                  min="1"
                  className="w-16 input-fantasy text-sm py-0.5 text-center ml-2"
                />
              )}
            </label>
          </div>
        </details>

        {/* Token Appearance */}
        <details className="group">
          <summary className="cursor-pointer flex items-center gap-2 text-amber-400 font-display text-sm tracking-wide mb-3">
            <svg className="w-4 h-4 transition-transform group-open:rotate-90" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
            Map Token Appearance
          </summary>
          <div className="space-y-3 pl-6">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[10px] text-slate-500 uppercase font-display tracking-wider">Icon/Emoji</label>
                <input
                  type="text"
                  value={formData.tokenIcon}
                  onChange={(e) => updateField('tokenIcon', e.target.value)}
                  placeholder={getDefaultIcon(formData.type)}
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
                className="w-10 h-10 rounded-full flex items-center justify-center text-lg font-bold text-white border-2"
                style={{ backgroundColor: formData.tokenColor, borderColor: formData.tokenColor }}
              >
                {formData.tokenIcon || getDefaultIcon(formData.type)}
              </div>
              <div>
                <div className="text-slate-200 font-display">{formData.name || 'Item Preview'}</div>
                <div className={`text-xs ${getRarityColor(formData.rarity)}`}>
                  {formData.rarity} {formData.type}
                </div>
              </div>
            </div>
          </div>
        </details>

        {/* GM Notes */}
        <details className="group">
          <summary className="cursor-pointer flex items-center gap-2 text-amber-400 font-display text-sm tracking-wide mb-3">
            <svg className="w-4 h-4 transition-transform group-open:rotate-90" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
            GM Notes
          </summary>
          <div className="pl-6">
            <textarea
              value={formData.storyNote}
              onChange={(e) => updateField('storyNote', e.target.value)}
              placeholder="Story notes, where to find it, plot hooks..."
              className="w-full input-fantasy text-sm h-16 resize-none"
            />
          </div>
        </details>

        {/* Submit */}
        <div className="pt-4 border-t border-slate-700">
          <button
            type="submit"
            className="w-full py-3 bg-gradient-to-b from-amber-600 to-amber-800 border border-amber-500 text-white rounded-lg font-display tracking-wide hover:brightness-110 transition-all"
          >
            Save Item
          </button>
        </div>
      </form>
    </div>
  );
}
