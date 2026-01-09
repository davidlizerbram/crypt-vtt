import { useState, useMemo } from 'react';
import { useGame, useGameDispatch } from '../../context/GameContext';
import { monsters, createMonsterInstance } from '../../data/monsters';
import { GRID_SIZE } from '../../data/maps';

export default function TemplateLibrary() {
  const game = useGame();
  const dispatch = useGameDispatch();
  const [activeCategory, setActiveCategory] = useState('monsters');
  const [searchQuery, setSearchQuery] = useState('');

  // Combine built-in and custom templates
  const allMonsters = useMemo(() => ({
    ...monsters,
    ...game.customMonsters
  }), [game.customMonsters]);

  const allNPCs = useMemo(() => ({
    ...(game.customNPCs || {})
  }), [game.customNPCs]);

  const allItems = useMemo(() => ({
    ...(game.customItems || {})
  }), [game.customItems]);

  // Filter based on search and category
  const filteredTemplates = useMemo(() => {
    const templates = activeCategory === 'monsters' ? allMonsters
      : activeCategory === 'npcs' ? allNPCs
      : allItems;

    return Object.entries(templates).filter(([id, t]) =>
      t.name.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [activeCategory, searchQuery, allMonsters, allNPCs, allItems]);

  const spawnOnMap = (id, template) => {
    const isItem = activeCategory === 'items';
    const isNPC = activeCategory === 'npcs' || template.isNPC;

    if (isItem) {
      dispatch({
        type: 'ADD_TOKEN',
        payload: {
          name: template.name,
          type: 'item',
          x: GRID_SIZE * 4,
          y: GRID_SIZE * 4,
          mapId: game.currentMap,
          itemId: id,
          color: template.tokenColor || '#f59e0b',
          icon: template.tokenIcon || '\uD83D\uDCE6'
        }
      });
    } else {
      // Monster or NPC
      const instance = template.isCustom ? { ...template, hp: { ...template.hp } } : createMonsterInstance(id);
      if (!instance) return;

      dispatch({
        type: 'ADD_TOKEN',
        payload: {
          name: instance.name,
          type: isNPC ? 'npc' : 'enemy',
          x: GRID_SIZE * 4,
          y: GRID_SIZE * 4,
          hp: { ...instance.hp },
          mapId: game.currentMap,
          color: instance.tokenColor || (isNPC ? '#3b82f6' : '#ef4444'),
          icon: instance.tokenIcon || instance.name.charAt(0),
          monsterId: id,
          ac: instance.ac,
          cr: instance.cr
        }
      });

      // Add to initiative
      dispatch({
        type: 'ADD_COMBATANT',
        payload: {
          name: instance.name,
          initiative: 0,
          hp: { ...instance.hp },
          conditions: []
        }
      });
    }

    dispatch({
      type: 'ADD_MESSAGE',
      payload: {
        type: 'system',
        content: `${template.name} added to the map.`
      }
    });
  };

  const deleteTemplate = (id) => {
    if (!confirm(`Delete "${filteredTemplates.find(([tid]) => tid === id)?.[1]?.name}"?`)) return;

    const actionType = activeCategory === 'monsters' ? 'REMOVE_CUSTOM_MONSTER'
      : activeCategory === 'npcs' ? 'REMOVE_CUSTOM_NPC'
      : 'REMOVE_CUSTOM_ITEM';

    dispatch({ type: actionType, payload: id });
  };

  const giveToCharacter = (itemId, characterId) => {
    dispatch({
      type: 'ADD_TO_INVENTORY',
      payload: { characterId, itemId, quantity: 1 }
    });

    const item = allItems[itemId];
    const character = game.characters.find(c => c.id === characterId);

    dispatch({
      type: 'ADD_MESSAGE',
      payload: {
        type: 'system',
        content: `${item?.name} given to ${character?.name}.`
      }
    });
  };

  const getCategoryIcon = (cat) => {
    switch (cat) {
      case 'monsters': return '\uD83D\uDC79';
      case 'npcs': return '\uD83D\uDC64';
      case 'items': return '\u2694\uFE0F';
      default: return '\uD83D\uDCDA';
    }
  };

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

  return (
    <div className="p-3 h-full flex flex-col">
      <div className="section-header mb-3">
        <h2 className="text-xs">Template Library</h2>
      </div>

      {/* Category tabs */}
      <div className="flex gap-1 mb-3 p-1 bg-slate-900/50 rounded-lg">
        {['monsters', 'npcs', 'items'].map(cat => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={`flex-1 py-2 text-xs font-display tracking-wide rounded transition-all capitalize ${
              activeCategory === cat
                ? 'bg-amber-600 text-white shadow-lg'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-700/50'
            }`}
          >
            {getCategoryIcon(cat)} {cat}
          </button>
        ))}
      </div>

      {/* Search */}
      <input
        type="text"
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        placeholder={`Search ${activeCategory}...`}
        className="w-full input-fantasy text-sm mb-3"
      />

      {/* Template list */}
      <div className="flex-1 overflow-y-auto space-y-2">
        {filteredTemplates.length === 0 ? (
          <div className="text-center py-8">
            <div className="text-slate-600 text-4xl mb-2">{getCategoryIcon(activeCategory)}</div>
            <div className="text-slate-500 text-sm font-body">
              {searchQuery ? 'No matches found' : `No ${activeCategory} yet`}
            </div>
            <div className="text-slate-600 text-xs mt-1 font-body">
              {!searchQuery && 'Create one in the Create tab'}
            </div>
          </div>
        ) : (
          filteredTemplates.map(([id, template]) => (
            <TemplateCard
              key={id}
              id={id}
              template={template}
              category={activeCategory}
              onSpawn={() => spawnOnMap(id, template)}
              onDelete={() => deleteTemplate(id)}
              onGiveToCharacter={(charId) => giveToCharacter(id, charId)}
              characters={game.characters}
              getRarityColor={getRarityColor}
            />
          ))
        )}
      </div>
    </div>
  );
}

function TemplateCard({ id, template, category, onSpawn, onDelete, onGiveToCharacter, characters, getRarityColor }) {
  const [showActions, setShowActions] = useState(false);
  const isCustom = template.isCustom;
  const isItem = category === 'items';

  return (
    <div
      className={`rounded-lg border p-3 transition-all ${
        isItem ? getRarityColor(template.rarity) : 'bg-slate-800/50 border-slate-700'
      } hover:border-slate-500`}
    >
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-2">
          <div
            className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold text-white border"
            style={{
              backgroundColor: template.tokenColor || '#6b7280',
              borderColor: template.tokenColor || '#6b7280'
            }}
          >
            {template.tokenIcon || template.name?.charAt(0) || '?'}
          </div>
          <div>
            <div className="font-display text-slate-200 text-sm">{template.name}</div>
            <div className="text-[10px] text-slate-500">
              {isItem ? (
                <span className={getRarityTextColor(template.rarity)}>
                  {template.rarity} {template.type}
                </span>
              ) : (
                <>
                  {template.size} {template.type}
                  {template.cr && <span className="ml-1">CR {template.cr}</span>}
                </>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1">
          {isCustom && (
            <span className="text-[9px] px-1.5 py-0.5 bg-purple-900/50 border border-purple-600/50 text-purple-300 rounded">
              Custom
            </span>
          )}
          <button
            onClick={() => setShowActions(!showActions)}
            className="w-6 h-6 flex items-center justify-center text-slate-400 hover:text-slate-200 hover:bg-slate-700 rounded"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" />
            </svg>
          </button>
        </div>
      </div>

      {/* Stats preview */}
      {!isItem && template.hp && (
        <div className="flex gap-3 mt-2 text-[10px] text-slate-400">
          <span>AC {template.ac}</span>
          <span>HP {template.hp.max}</span>
          {template.speed && <span>{template.speed}</span>}
        </div>
      )}

      {/* Item properties preview */}
      {isItem && template.properties?.length > 0 && (
        <div className="mt-2 text-[10px] text-slate-400 line-clamp-1">
          {template.properties[0]}
        </div>
      )}

      {/* Actions panel */}
      {showActions && (
        <div className="mt-3 pt-3 border-t border-slate-700 space-y-2">
          <button
            onClick={onSpawn}
            className="w-full py-2 bg-green-900/50 hover:bg-green-900 border border-green-700/50 text-green-200 rounded text-xs font-display transition-colors"
          >
            {isItem ? '\uD83D\uDCCD Drop on Map' : '\u2694\uFE0F Spawn on Map'}
          </button>

          {isItem && characters.length > 0 && (
            <div className="space-y-1">
              <div className="text-[10px] text-slate-500 font-display">Give to Character:</div>
              <div className="grid grid-cols-2 gap-1">
                {characters.map(char => (
                  <button
                    key={char.id}
                    onClick={() => onGiveToCharacter(char.id)}
                    className="py-1.5 bg-slate-700/50 hover:bg-slate-700 border border-slate-600 text-slate-300 rounded text-[10px] font-display transition-colors truncate px-2"
                  >
                    {char.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          {isCustom && (
            <button
              onClick={onDelete}
              className="w-full py-2 bg-red-900/50 hover:bg-red-900 border border-red-700/50 text-red-200 rounded text-xs font-display transition-colors"
            >
              Delete Template
            </button>
          )}
        </div>
      )}
    </div>
  );
}

function getRarityTextColor(rarity) {
  switch (rarity) {
    case 'Common': return 'text-slate-400';
    case 'Uncommon': return 'text-green-400';
    case 'Rare': return 'text-blue-400';
    case 'Very Rare': return 'text-purple-400';
    case 'Legendary': return 'text-amber-400';
    case 'Artifact': return 'text-red-400';
    default: return 'text-slate-400';
  }
}
