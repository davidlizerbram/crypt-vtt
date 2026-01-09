import { useState } from 'react';

const getRarityColor = (rarity) => {
  switch (rarity) {
    case 'Common': return 'border-slate-600 bg-slate-800/50';
    case 'Uncommon': return 'border-green-600/50 bg-green-900/20';
    case 'Rare': return 'border-blue-600/50 bg-blue-900/20';
    case 'Very Rare': return 'border-purple-600/50 bg-purple-900/20';
    case 'Legendary': return 'border-amber-600/50 bg-amber-900/20';
    case 'Artifact': return 'border-red-600/50 bg-red-900/20';
    default: return 'border-slate-600 bg-slate-800/50';
  }
};

const getRarityTextColor = (rarity) => {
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

export default function ItemCard({
  item,
  inventoryItem,
  onRemove,
  onDropOnMap,
  onUpdateQuantity,
  onToggleEquipped,
  isGM
}) {
  const [expanded, setExpanded] = useState(false);
  const quantity = inventoryItem?.quantity || 1;
  const equipped = inventoryItem?.equipped || false;

  return (
    <div className={`rounded-lg border p-2 transition-all ${getRarityColor(item.rarity)}`}>
      {/* Header */}
      <div className="flex items-start justify-between gap-2">
        <div
          className="flex items-center gap-2 cursor-pointer flex-1 min-w-0"
          onClick={() => setExpanded(!expanded)}
        >
          <div
            className="w-7 h-7 rounded flex items-center justify-center text-sm flex-shrink-0"
            style={{ backgroundColor: item.tokenColor || '#f59e0b' }}
          >
            {item.tokenIcon || '\uD83D\uDCE6'}
          </div>
          <div className="min-w-0">
            <div className="font-display text-slate-200 text-sm truncate flex items-center gap-1">
              {item.name}
              {equipped && (
                <span className="text-[9px] px-1 py-0.5 bg-green-900/50 border border-green-600/50 text-green-400 rounded">
                  E
                </span>
              )}
            </div>
            <div className={`text-[10px] ${getRarityTextColor(item.rarity)}`}>
              {item.rarity} {item.type}
            </div>
          </div>
        </div>

        {/* Quantity */}
        {item.stackable && (
          <div className="flex items-center gap-1">
            <button
              onClick={() => onUpdateQuantity(-1)}
              className="w-5 h-5 bg-slate-700 hover:bg-slate-600 rounded text-slate-300 text-xs"
            >
              -
            </button>
            <span className="text-slate-300 text-sm font-display w-6 text-center">{quantity}</span>
            <button
              onClick={() => onUpdateQuantity(1)}
              className="w-5 h-5 bg-slate-700 hover:bg-slate-600 rounded text-slate-300 text-xs"
            >
              +
            </button>
          </div>
        )}
      </div>

      {/* Expanded details */}
      {expanded && (
        <div className="mt-2 pt-2 border-t border-slate-700/50 space-y-2">
          {item.description && (
            <p className="text-xs text-slate-400 font-body leading-relaxed">
              {item.description}
            </p>
          )}

          {item.properties?.length > 0 && (
            <ul className="text-xs text-slate-300 font-body space-y-0.5">
              {item.properties.map((prop, i) => (
                <li key={i} className="flex items-start gap-1">
                  <span className="text-amber-400">\u2022</span>
                  <span>{prop}</span>
                </li>
              ))}
            </ul>
          )}

          {/* Item stats */}
          <div className="flex flex-wrap gap-2 text-[10px]">
            {item.damage && (
              <span className="px-1.5 py-0.5 bg-red-900/30 border border-red-700/50 text-red-300 rounded">
                {item.damage} {item.damageType}
              </span>
            )}
            {item.acBonus && (
              <span className="px-1.5 py-0.5 bg-blue-900/30 border border-blue-700/50 text-blue-300 rounded">
                +{item.acBonus} AC
              </span>
            )}
            {item.attunement && (
              <span className="px-1.5 py-0.5 bg-purple-900/30 border border-purple-700/50 text-purple-300 rounded">
                Attunement
              </span>
            )}
            {item.value && (
              <span className="px-1.5 py-0.5 bg-amber-900/30 border border-amber-700/50 text-amber-300 rounded">
                {item.value}
              </span>
            )}
          </div>

          {/* Actions */}
          <div className="flex gap-1 pt-1">
            {(item.type === 'Weapon' || item.type === 'Armor') && (
              <button
                onClick={onToggleEquipped}
                className={`flex-1 py-1.5 text-[10px] font-display rounded transition-colors ${
                  equipped
                    ? 'bg-green-900/50 border border-green-700/50 text-green-300'
                    : 'bg-slate-700/50 border border-slate-600 text-slate-300 hover:bg-slate-700'
                }`}
              >
                {equipped ? 'Unequip' : 'Equip'}
              </button>
            )}
            {isGM && (
              <>
                <button
                  onClick={onDropOnMap}
                  className="flex-1 py-1.5 bg-amber-900/50 hover:bg-amber-900 border border-amber-700/50 text-amber-300 rounded text-[10px] font-display transition-colors"
                >
                  Drop
                </button>
                <button
                  onClick={onRemove}
                  className="px-2 py-1.5 bg-red-900/50 hover:bg-red-900 border border-red-700/50 text-red-300 rounded text-[10px] font-display transition-colors"
                >
                  \u2715
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
