import { useState } from 'react';
import { useGame, useGameDispatch } from '../../context/GameContext';
import { rooms, npcs, magicItems } from '../../data/adventure';
import { monsters, encounters, createMonsterInstance } from '../../data/monsters';
import { maps, GRID_SIZE } from '../../data/maps';
import MonsterCreatorTab from './MonsterCreatorTab';
import NPCCreatorTab from './NPCCreatorTab';
import ItemCreatorTab from './ItemCreatorTab';
import TemplateLibrary from './TemplateLibrary';

export default function GMPanel() {
  const [activeTab, setActiveTab] = useState('rooms');
  const [createSubTab, setCreateSubTab] = useState('monster');

  const tabs = [
    { id: 'rooms', label: 'Rooms', icon: '\uD83C\uDFF0' },
    { id: 'monsters', label: 'Spawn', icon: '\uD83D\uDC79' },
    { id: 'npcs', label: 'NPCs', icon: '\uD83D\uDC64' },
    { id: 'create', label: 'Create', icon: '\u2728' },
    { id: 'library', label: 'Library', icon: '\uD83D\uDCDA' },
    { id: 'fog', label: 'Fog', icon: '\uD83C\uDF2B\uFE0F' }
  ];

  return (
    <div className="h-full flex flex-col">
      {/* Tabs */}
      <div className="flex border-b border-slate-700 bg-slate-800/50">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            title={tab.label}
            className={`flex-1 px-1 py-2 text-[10px] font-display tracking-wide transition-all flex flex-col items-center gap-0.5 ${
              activeTab === tab.id
                ? 'bg-slate-700/50 text-amber-400 border-b-2 border-amber-400'
                : 'text-slate-500 hover:text-slate-300 hover:bg-slate-700/30 border-b-2 border-transparent'
            }`}
          >
            <span className="text-sm">{tab.icon}</span>
            <span className="truncate w-full text-center">{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Tab content */}
      <div className="flex-1 overflow-y-auto">
        {activeTab === 'rooms' && <div className="p-3"><RoomInfo /></div>}
        {activeTab === 'monsters' && <div className="p-3"><MonsterSpawner /></div>}
        {activeTab === 'npcs' && <div className="p-3"><NPCInfo /></div>}
        {activeTab === 'fog' && <div className="p-3"><FogControls /></div>}
        {activeTab === 'library' && <TemplateLibrary />}
        {activeTab === 'create' && (
          <div className="flex flex-col h-full">
            {/* Create sub-tabs */}
            <div className="flex gap-1 p-2 bg-slate-900/50 border-b border-slate-700">
              {['monster', 'npc', 'item'].map(sub => (
                <button
                  key={sub}
                  onClick={() => setCreateSubTab(sub)}
                  className={`flex-1 py-2 text-xs font-display tracking-wide rounded transition-all capitalize ${
                    createSubTab === sub
                      ? 'bg-purple-600 text-white'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-700/50'
                  }`}
                >
                  {sub}
                </button>
              ))}
            </div>
            <div className="flex-1 overflow-y-auto">
              {createSubTab === 'monster' && <MonsterCreatorTab onComplete={() => setActiveTab('library')} />}
              {createSubTab === 'npc' && <NPCCreatorTab onComplete={() => setActiveTab('library')} />}
              {createSubTab === 'item' && <ItemCreatorTab onComplete={() => setActiveTab('library')} />}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function RoomInfo() {
  const game = useGame();
  const dispatch = useGameDispatch();
  const room = rooms[game.currentMap];

  if (!room) {
    return (
      <div className="text-center py-8">
        <div className="text-slate-600 text-3xl mb-2">🗺</div>
        <div className="text-slate-500 text-sm font-body">No room data for this map</div>
      </div>
    );
  }

  const sendBoxedText = () => {
    if (room.boxedText) {
      dispatch({
        type: 'ADD_MESSAGE',
        payload: {
          type: 'chat',
          sender: 'GM',
          content: room.boxedText,
          isGM: true
        }
      });
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-amber-400 font-display tracking-wide mb-2">{room.name}</h3>
        <p className="text-sm text-slate-300 font-body leading-relaxed">{room.description}</p>
      </div>

      {room.boxedText && (
        <button
          onClick={sendBoxedText}
          className="w-full py-2.5 bg-amber-900/30 hover:bg-amber-900/50 border border-amber-600/50 text-amber-400 rounded-lg text-sm font-display tracking-wide transition-colors"
        >
          📜 Send Boxed Text to Chat
        </button>
      )}

      {room.features && (
        <div className="stat-block">
          <div className="section-header mb-2">
            <h2 className="text-xs">Features</h2>
          </div>
          <ul className="text-sm text-slate-300 space-y-1.5 font-body">
            {room.features.map((f, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="text-amber-400 mt-0.5">•</span>
                <span>{f}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {room.checks && (
        <div>
          <div className="section-header mb-2">
            <h2 className="text-xs">Checks</h2>
          </div>
          <div className="space-y-2">
            {room.checks.map((check, i) => (
              <div key={i} className="bg-slate-800/80 border border-slate-700 rounded-lg p-3">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-amber-400 font-display">{check.skill}</span>
                  <span className="px-2 py-0.5 bg-amber-900/30 border border-amber-600/50 text-amber-400 text-xs rounded font-display">
                    DC {check.dc}
                  </span>
                </div>
                <div className="text-slate-400 text-xs font-body space-y-0.5">
                  <div className="flex items-start gap-1">
                    <span className="text-green-400">✓</span>
                    <span>{check.success}</span>
                  </div>
                  {check.failure && (
                    <div className="flex items-start gap-1">
                      <span className="text-red-400">✗</span>
                      <span>{check.failure}</span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {room.keyItem && (
        <div className="bg-amber-900/20 border-2 border-amber-600/50 rounded-lg p-3">
          <h4 className="text-amber-400 font-display tracking-wide mb-1">🔑 Key Item</h4>
          <div className="text-slate-200 text-sm font-body">{room.keyItem.name}</div>
          <div className="text-slate-400 text-xs font-body mt-1">{room.keyItem.description}</div>
        </div>
      )}

      {room.treasure && room.treasure.length > 0 && (
        <div>
          <div className="section-header mb-2">
            <h2 className="text-xs">Treasure</h2>
          </div>
          <div className="bg-slate-800/50 border border-slate-700 rounded-lg divide-y divide-slate-700">
            {room.treasure.map((t, i) => (
              <div key={i} className="flex justify-between px-3 py-2 text-sm">
                <span className="text-slate-300 font-body">{t.item}</span>
                <span className="text-amber-400 font-display">{t.value}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {room.encounter && encounters[room.encounter] && (
        <div className="bg-red-900/20 border-2 border-red-600/50 rounded-lg p-3">
          <h4 className="text-red-400 font-display tracking-wide mb-1">⚔ Encounter</h4>
          <div className="text-slate-200 text-sm font-body">{encounters[room.encounter].name}</div>
          <div className="text-slate-400 text-xs font-body mt-1">{encounters[room.encounter].tactics}</div>
          <div className="text-xs mt-2">
            <span className="text-slate-500">XP: </span>
            <span className="text-amber-400 font-display">{encounters[room.encounter].xp}</span>
          </div>
        </div>
      )}
    </div>
  );
}

function MonsterSpawner() {
  const game = useGame();
  const dispatch = useGameDispatch();
  const currentMap = maps[game.currentMap];

  // Combine built-in and custom monsters
  const customMonsters = game.customMonsters || {};

  const spawnMonster = (monsterId, isCustom = false) => {
    const monster = isCustom
      ? { ...customMonsters[monsterId], hp: { ...customMonsters[monsterId].hp } }
      : createMonsterInstance(monsterId);
    if (!monster) return;

    const startX = currentMap ? (currentMap.gridWidth / 2) * GRID_SIZE : GRID_SIZE * 3;
    const startY = currentMap ? (currentMap.gridHeight / 2) * GRID_SIZE : GRID_SIZE * 3;

    dispatch({
      type: 'ADD_TOKEN',
      payload: {
        name: monster.name,
        type: 'enemy',
        x: startX,
        y: startY,
        hp: { ...monster.hp },
        mapId: game.currentMap,
        color: monster.tokenColor || '#ef4444',
        icon: monster.tokenIcon || monster.name.charAt(0),
        monsterId: monsterId,
        ac: monster.ac,
        cr: monster.cr
      }
    });

    dispatch({
      type: 'ADD_COMBATANT',
      payload: {
        name: monster.name,
        initiative: 10,
        hp: { ...monster.hp },
        conditions: []
      }
    });

    dispatch({
      type: 'ADD_MESSAGE',
      payload: {
        type: 'system',
        content: `${monster.name} spawned!`
      }
    });
  };

  const spawnEncounter = (encounterId) => {
    const encounter = encounters[encounterId];
    if (!encounter) return;

    encounter.monsters.forEach(({ monsterId, count }) => {
      for (let i = 0; i < count; i++) {
        setTimeout(() => spawnMonster(monsterId), i * 100);
      }
    });
  };

  return (
    <div className="space-y-4">
      {/* Quick spawn encounters */}
      <div>
        <div className="section-header mb-2">
          <h2 className="text-xs">Room Encounters</h2>
        </div>
        <div className="space-y-2">
          {Object.entries(encounters).map(([id, encounter]) => (
            <button
              key={id}
              onClick={() => spawnEncounter(id)}
              className="w-full text-left p-3 bg-red-900/20 border border-red-600/50 rounded-lg hover:bg-red-900/40 hover:border-red-500 transition-colors"
            >
              <div className="text-red-400 text-sm font-display tracking-wide">{encounter.name}</div>
              <div className="text-slate-400 text-xs font-body mt-1">
                {encounter.monsters.map(m => `${m.count}× ${monsters[m.monsterId]?.name}`).join(', ')}
              </div>
              <div className="flex items-center gap-3 mt-2 text-xs">
                <span className="text-slate-500 font-body">{encounter.difficulty}</span>
                <span className="text-amber-400 font-display">{encounter.xp} XP</span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Custom monsters */}
      {Object.keys(customMonsters).length > 0 && (
        <div>
          <div className="section-header mb-2">
            <h2 className="text-xs">Custom Monsters</h2>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {Object.entries(customMonsters).map(([id, monster]) => (
              <button
                key={id}
                onClick={() => spawnMonster(id, true)}
                className="p-2.5 bg-purple-900/30 border border-purple-600/50 rounded-lg hover:bg-purple-900/50 hover:border-purple-500 text-left transition-colors"
              >
                <div className="text-slate-200 text-sm font-body">{monster.tokenIcon || monster.name.charAt(0)} {monster.name}</div>
                <div className="text-[10px] text-slate-500 font-body mt-0.5">
                  CR {monster.cr} • HP {monster.hp?.max || 10}
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Individual monsters */}
      <div>
        <div className="section-header mb-2">
          <h2 className="text-xs">Built-in Monsters</h2>
        </div>
        <div className="grid grid-cols-2 gap-2">
          {Object.entries(monsters).map(([id, monster]) => (
            <button
              key={id}
              onClick={() => spawnMonster(id)}
              className="p-2.5 bg-slate-800/50 border border-slate-700 rounded-lg hover:bg-slate-700 hover:border-slate-600 text-left transition-colors"
            >
              <div className="text-slate-200 text-sm font-body">{monster.tokenIcon} {monster.name}</div>
              <div className="text-[10px] text-slate-500 font-body mt-0.5">
                CR {monster.cr} • HP {monster.hp.max}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Monster stat reference */}
      <div>
        <div className="section-header mb-2">
          <h2 className="text-xs">Quick Reference</h2>
        </div>
        {Object.entries(monsters).map(([id, monster]) => (
          <details key={id} className="bg-slate-800/30 border border-slate-700 rounded-lg mb-2 group">
            <summary className="p-3 cursor-pointer text-slate-300 text-sm font-body hover:text-slate-100 transition-colors flex items-center justify-between">
              <span>{monster.name} <span className="text-slate-500">(CR {monster.cr})</span></span>
              <span className="text-slate-600 group-open:rotate-180 transition-transform">▼</span>
            </summary>
            <div className="px-3 pb-3 text-xs space-y-2 font-body">
              <div className="flex gap-4">
                <div><span className="text-slate-500">AC:</span> <span className="text-slate-300">{monster.ac}</span></div>
                <div><span className="text-slate-500">HP:</span> <span className="text-slate-300">{monster.hp.max}</span></div>
                <div><span className="text-slate-500">Speed:</span> <span className="text-slate-300">{monster.speed}</span></div>
              </div>
              {monster.attacks?.map((atk, i) => (
                <div key={i} className="bg-slate-900/50 rounded p-2 border border-slate-700">
                  <span className="text-amber-400 font-display">{atk.name}:</span>{' '}
                  <span className="text-slate-300">
                    {atk.bonus !== undefined ? `+${atk.bonus} to hit` : atk.description}
                    {atk.damage && `, ${atk.damage} ${atk.damageType}`}
                  </span>
                  {atk.special && <div className="text-slate-500 text-[10px] mt-1">{atk.special}</div>}
                </div>
              ))}
              {monster.roleplayNote && (
                <div className="text-green-400 italic">{monster.roleplayNote}</div>
              )}
            </div>
          </details>
        ))}
      </div>
    </div>
  );
}

function NPCInfo() {
  const dispatch = useGameDispatch();

  const sendDialogue = (npcName, dialogue) => {
    dispatch({
      type: 'ADD_MESSAGE',
      payload: {
        type: 'chat',
        sender: npcName,
        content: dialogue,
        isGM: true
      }
    });
  };

  return (
    <div className="space-y-3">
      {Object.entries(npcs).map(([id, npc]) => (
        <details key={id} className="bg-slate-800/30 border border-slate-700 rounded-lg group">
          <summary className="p-3 cursor-pointer text-amber-400 font-display tracking-wide hover:text-amber-300 transition-colors flex items-center justify-between">
            <span>{npc.name}</span>
            <span className="text-slate-600 group-open:rotate-180 transition-transform">▼</span>
          </summary>
          <div className="px-3 pb-3 text-sm space-y-3">
            <div className="text-slate-500 text-xs font-body">{npc.role} • {npc.location}</div>
            <p className="text-slate-300 font-body leading-relaxed">{npc.description}</p>

            {npc.motivation && (
              <div className="text-xs">
                <span className="text-slate-500 font-body">Motivation: </span>
                <span className="text-slate-300 font-body">{npc.motivation}</span>
              </div>
            )}

            {npc.dialogue && (
              <div className="space-y-1.5">
                <div className="text-xs text-slate-500 uppercase font-display tracking-wider">Dialogue</div>
                {Object.entries(npc.dialogue).map(([key, text]) => (
                  <button
                    key={key}
                    onClick={() => sendDialogue(npc.name, Array.isArray(text) ? text[0] : text)}
                    className="w-full text-left p-2 bg-slate-900/50 border border-slate-700 rounded hover:bg-slate-800 hover:border-slate-600 text-xs transition-colors"
                  >
                    <span className="text-amber-400 capitalize font-display">{key}:</span>
                    <span className="text-slate-400 ml-1 font-body">
                      {Array.isArray(text) ? text[0].substring(0, 50) + '...' : text.substring(0, 50) + '...'}
                    </span>
                  </button>
                ))}
              </div>
            )}

            {npc.secrets && (
              <div className="bg-purple-900/20 border border-purple-600/30 rounded-lg p-2">
                <div className="text-xs text-purple-400 uppercase font-display tracking-wider mb-1">Secrets (GM Only)</div>
                <ul className="text-xs text-slate-400 font-body space-y-0.5">
                  {npc.secrets.map((secret, i) => (
                    <li key={i}>• {secret}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </details>
      ))}
    </div>
  );
}

function FogControls() {
  const game = useGame();
  const dispatch = useGameDispatch();
  const fogState = game.fogState[game.currentMap] || { revealedAreas: [], fullReveal: false };

  const revealAll = () => {
    dispatch({
      type: 'SET_FOG',
      payload: { ...fogState, fullReveal: true }
    });
  };

  const hideAll = () => {
    dispatch({
      type: 'SET_FOG',
      payload: { revealedAreas: [], fullReveal: false }
    });
  };

  const revealRoom = () => {
    const currentMap = maps[game.currentMap];
    if (!currentMap) return;

    for (let x = 0; x < currentMap.gridWidth; x++) {
      for (let y = 0; y < currentMap.gridHeight; y++) {
        dispatch({
          type: 'REVEAL_FOG_AREA',
          payload: { type: 'cell', x, y }
        });
      }
    }
  };

  return (
    <div className="space-y-4">
      <div className="text-sm text-slate-300 font-body leading-relaxed">
        Click on fog squares on the map to reveal them. Use these buttons for quick actions.
      </div>

      <div className="space-y-2">
        <button
          onClick={revealRoom}
          className="w-full py-3 bg-blue-900/30 hover:bg-blue-900/50 border border-blue-600/50 text-blue-400 rounded-lg font-display tracking-wide transition-colors"
        >
          🔍 Reveal Current Room
        </button>
        <button
          onClick={revealAll}
          className="w-full py-3 bg-green-900/30 hover:bg-green-900/50 border border-green-600/50 text-green-400 rounded-lg font-display tracking-wide transition-colors"
        >
          👁 Reveal All
        </button>
        <button
          onClick={hideAll}
          className="w-full py-3 bg-red-900/30 hover:bg-red-900/50 border border-red-600/50 text-red-400 rounded-lg font-display tracking-wide transition-colors"
        >
          🌫 Hide All (Reset Fog)
        </button>
      </div>

      <div className="text-xs text-slate-500 font-body text-center py-2 bg-slate-800/50 rounded-lg border border-slate-700">
        Status: {fogState.fullReveal ? (
          <span className="text-green-400">All revealed</span>
        ) : (
          <span>{fogState.revealedAreas?.length || 0} cells revealed</span>
        )}
      </div>
    </div>
  );
}

function ItemsInfo() {
  return (
    <div className="space-y-4">
      <div>
        <div className="section-header mb-3">
          <h2 className="text-xs">Magic Items</h2>
        </div>
        {Object.entries(magicItems).map(([id, item]) => (
          <div key={id} className="bg-slate-800/50 border border-slate-700 rounded-lg p-3 mb-3">
            <div className="text-amber-400 font-display tracking-wide">{item.name}</div>
            <div className="text-xs text-slate-500 font-body">{item.type} • {item.rarity}</div>
            <p className="text-sm text-slate-300 mt-2 font-body leading-relaxed">{item.description}</p>
            <ul className="text-sm text-slate-400 mt-2 font-body space-y-0.5">
              {item.properties.map((prop, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="text-amber-400">•</span>
                  <span>{prop}</span>
                </li>
              ))}
            </ul>
            {item.storyNote && (
              <div className="text-xs text-amber-400/70 mt-3 italic font-body">{item.storyNote}</div>
            )}
          </div>
        ))}
      </div>

      <div>
        <div className="section-header mb-3">
          <h2 className="text-xs">Key Items</h2>
        </div>
        <div className="space-y-2">
          <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-3">
            <div className="text-amber-400 font-display text-sm">🔑 Bandit Lord's Key (Fist)</div>
            <div className="text-slate-500 text-xs font-body mt-1">Found: Trophy Room, around Kragmor's neck</div>
          </div>
          <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-3">
            <div className="text-amber-400 font-display text-sm">🗡 Lieutenant's Key (Dagger)</div>
            <div className="text-slate-500 text-xs font-body mt-1">Found: Barracks, from Vex when defeated/convinced</div>
          </div>
          <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-3">
            <div className="text-amber-400 font-display text-sm">🛡 Squire's Key (Shield)</div>
            <div className="text-slate-500 text-xs font-body mt-1">Found: Echoing Hall secret alcove, DC 14 Investigation</div>
          </div>
        </div>
      </div>
    </div>
  );
}
