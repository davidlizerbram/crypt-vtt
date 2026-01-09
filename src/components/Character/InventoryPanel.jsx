import { useGame, useGameDispatch } from '../../context/GameContext';
import { GRID_SIZE } from '../../data/maps';
import ItemCard from './ItemCard';

export default function InventoryPanel({ characterId }) {
  const game = useGame();
  const dispatch = useGameDispatch();
  const character = game.characters.find(c => c.id === characterId);
  const inventory = character?.inventory || [];

  // Get item details from templates
  const getItemDetails = (itemId) => {
    return game.customItems?.[itemId] || null;
  };

  const handleRemoveItem = (inventoryItemId) => {
    dispatch({
      type: 'REMOVE_FROM_INVENTORY',
      payload: { characterId, inventoryItemId }
    });
  };

  const handleDropOnMap = (inventoryItemId, item) => {
    // Remove from inventory
    dispatch({ type: 'REMOVE_FROM_INVENTORY', payload: { characterId, inventoryItemId } });

    // Create map token
    dispatch({
      type: 'ADD_TOKEN',
      payload: {
        name: item.name,
        type: 'item',
        x: GRID_SIZE * 4,
        y: GRID_SIZE * 4,
        mapId: game.currentMap,
        itemId: item.id,
        color: item.tokenColor || '#f59e0b',
        icon: item.tokenIcon || '\uD83D\uDCE6'
      }
    });

    dispatch({
      type: 'ADD_MESSAGE',
      payload: {
        type: 'system',
        content: `${character?.name} dropped ${item.name} on the map.`
      }
    });
  };

  const handleUpdateQuantity = (inventoryItemId, delta) => {
    const invItem = inventory.find(i => i.id === inventoryItemId);
    if (!invItem) return;

    const newQuantity = Math.max(0, (invItem.quantity || 1) + delta);

    if (newQuantity === 0) {
      handleRemoveItem(inventoryItemId);
    } else {
      dispatch({
        type: 'UPDATE_INVENTORY_ITEM',
        payload: {
          characterId,
          inventoryItemId,
          updates: { quantity: newQuantity }
        }
      });
    }
  };

  const handleToggleEquipped = (inventoryItemId) => {
    const invItem = inventory.find(i => i.id === inventoryItemId);
    if (!invItem) return;

    dispatch({
      type: 'UPDATE_INVENTORY_ITEM',
      payload: {
        characterId,
        inventoryItemId,
        updates: { equipped: !invItem.equipped }
      }
    });
  };

  if (inventory.length === 0) {
    return (
      <div className="text-center py-4">
        <div className="text-slate-600 text-2xl mb-1">\uD83C\uDF92</div>
        <div className="text-slate-500 text-xs font-body">No items in inventory</div>
        <div className="text-slate-600 text-[10px] mt-1 font-body">
          GM can give items from Library
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {inventory.map(invItem => {
        const item = getItemDetails(invItem.itemId);
        if (!item) {
          return (
            <div key={invItem.id} className="text-xs text-slate-500 italic p-2 bg-slate-800/30 rounded">
              Unknown item (ID: {invItem.itemId?.substring(0, 8)}...)
            </div>
          );
        }
        return (
          <ItemCard
            key={invItem.id}
            item={item}
            inventoryItem={invItem}
            onRemove={() => handleRemoveItem(invItem.id)}
            onDropOnMap={() => handleDropOnMap(invItem.id, item)}
            onUpdateQuantity={(delta) => handleUpdateQuantity(invItem.id, delta)}
            onToggleEquipped={() => handleToggleEquipped(invItem.id)}
            isGM={game.isGM}
          />
        );
      })}
    </div>
  );
}
