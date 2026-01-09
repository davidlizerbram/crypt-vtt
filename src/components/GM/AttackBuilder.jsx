import { useState } from 'react';

const attackTypes = ['Melee', 'Ranged', 'Melee Spell', 'Ranged Spell'];
const damageTypes = [
  'Slashing', 'Piercing', 'Bludgeoning', 'Fire', 'Cold', 'Lightning',
  'Thunder', 'Acid', 'Poison', 'Necrotic', 'Radiant', 'Force', 'Psychic'
];

const defaultAttack = {
  name: '',
  type: 'Melee',
  bonus: 0,
  reach: '5 ft.',
  damage: '1d6',
  damageType: 'Slashing',
  special: ''
};

export default function AttackBuilder({ attack, onChange, onRemove, isNew = false, onAdd }) {
  const [localAttack, setLocalAttack] = useState(attack || { ...defaultAttack });

  const updateField = (field, value) => {
    const updated = { ...localAttack, [field]: value };
    setLocalAttack(updated);
    if (!isNew && onChange) {
      onChange(updated);
    }
  };

  const handleAdd = () => {
    if (!localAttack.name.trim()) return;
    onAdd(localAttack);
    setLocalAttack({ ...defaultAttack });
  };

  if (isNew) {
    return (
      <div className="bg-slate-900/50 border border-dashed border-slate-600 rounded-lg p-3 space-y-2">
        <div className="text-xs text-slate-500 font-display mb-2">Add New Attack</div>

        <div className="grid grid-cols-2 gap-2">
          <input
            type="text"
            value={localAttack.name}
            onChange={(e) => updateField('name', e.target.value)}
            placeholder="Attack name"
            className="input-fantasy text-sm py-1"
          />
          <select
            value={localAttack.type}
            onChange={(e) => updateField('type', e.target.value)}
            className="input-fantasy text-sm py-1"
          >
            {attackTypes.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>

        <div className="grid grid-cols-3 gap-2">
          <div>
            <label className="text-[10px] text-slate-600">Bonus</label>
            <div className="flex items-center">
              <span className="text-slate-400 mr-1">+</span>
              <input
                type="number"
                value={localAttack.bonus}
                onChange={(e) => updateField('bonus', parseInt(e.target.value) || 0)}
                className="w-full input-fantasy text-sm py-1 text-center"
              />
            </div>
          </div>
          <div>
            <label className="text-[10px] text-slate-600">Reach/Range</label>
            <input
              type="text"
              value={localAttack.reach}
              onChange={(e) => updateField('reach', e.target.value)}
              placeholder="5 ft."
              className="w-full input-fantasy text-sm py-1"
            />
          </div>
          <div>
            <label className="text-[10px] text-slate-600">Damage</label>
            <input
              type="text"
              value={localAttack.damage}
              onChange={(e) => updateField('damage', e.target.value)}
              placeholder="1d6+3"
              className="w-full input-fantasy text-sm py-1"
            />
          </div>
        </div>

        <select
          value={localAttack.damageType}
          onChange={(e) => updateField('damageType', e.target.value)}
          className="w-full input-fantasy text-sm py-1"
        >
          {damageTypes.map(t => <option key={t} value={t}>{t}</option>)}
        </select>

        <input
          type="text"
          value={localAttack.special}
          onChange={(e) => updateField('special', e.target.value)}
          placeholder="Special effects (optional)"
          className="w-full input-fantasy text-sm py-1"
        />

        <button
          type="button"
          onClick={handleAdd}
          disabled={!localAttack.name.trim()}
          className="w-full py-1.5 bg-green-900/50 hover:bg-green-900 border border-green-700/50 text-green-200 rounded text-xs font-display disabled:opacity-50 disabled:cursor-not-allowed"
        >
          + Add Attack
        </button>
      </div>
    );
  }

  return (
    <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-3 space-y-2">
      <div className="flex justify-between items-start">
        <div className="flex items-center gap-2">
          <span className="font-display text-slate-200">{localAttack.name}</span>
          <span className="text-[10px] px-1.5 py-0.5 bg-slate-700 text-slate-400 rounded">
            {localAttack.type}
          </span>
        </div>
        <button
          type="button"
          onClick={onRemove}
          className="text-red-400 hover:text-red-300 text-xs"
        >
          Remove
        </button>
      </div>

      <div className="grid grid-cols-3 gap-2">
        <div>
          <label className="text-[10px] text-slate-600">Bonus</label>
          <div className="flex items-center">
            <span className="text-slate-400 mr-1">+</span>
            <input
              type="number"
              value={localAttack.bonus}
              onChange={(e) => updateField('bonus', parseInt(e.target.value) || 0)}
              className="w-full input-fantasy text-sm py-1 text-center"
            />
          </div>
        </div>
        <div>
          <label className="text-[10px] text-slate-600">Reach</label>
          <input
            type="text"
            value={localAttack.reach}
            onChange={(e) => updateField('reach', e.target.value)}
            className="w-full input-fantasy text-sm py-1"
          />
        </div>
        <div>
          <label className="text-[10px] text-slate-600">Damage</label>
          <input
            type="text"
            value={localAttack.damage}
            onChange={(e) => updateField('damage', e.target.value)}
            className="w-full input-fantasy text-sm py-1"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <select
          value={localAttack.damageType}
          onChange={(e) => updateField('damageType', e.target.value)}
          className="input-fantasy text-sm py-1"
        >
          {damageTypes.map(t => <option key={t} value={t}>{t}</option>)}
        </select>
        <input
          type="text"
          value={localAttack.special || ''}
          onChange={(e) => updateField('special', e.target.value)}
          placeholder="Special"
          className="input-fantasy text-sm py-1"
        />
      </div>
    </div>
  );
}
