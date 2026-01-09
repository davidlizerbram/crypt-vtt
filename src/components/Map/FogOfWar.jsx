import { Rect, Group, Circle } from 'react-konva';
import { useGame, useGameDispatch } from '../../context/GameContext';
import { GRID_SIZE } from '../../data/maps';

export default function FogOfWar({ mapId, width, height, isGM }) {
  const game = useGame();
  const dispatch = useGameDispatch();

  const fogState = game.fogState[mapId] || { revealedAreas: [], fullReveal: false };

  // If GM and fog fully revealed, don't render fog
  if (fogState.fullReveal) {
    return null;
  }

  // Create fog cells
  const gridWidth = Math.ceil(width / GRID_SIZE);
  const gridHeight = Math.ceil(height / GRID_SIZE);

  // Check if a cell is revealed
  const isCellRevealed = (cellX, cellY) => {
    return fogState.revealedAreas?.some(area => {
      if (area.type === 'cell') {
        return area.x === cellX && area.y === cellY;
      }
      if (area.type === 'radius') {
        const dx = cellX - area.x;
        const dy = cellY - area.y;
        return Math.sqrt(dx * dx + dy * dy) <= area.radius;
      }
      if (area.type === 'rect') {
        return cellX >= area.x && cellX < area.x + area.width &&
               cellY >= area.y && cellY < area.y + area.height;
      }
      return false;
    });
  };

  // Handle click to reveal fog (GM only)
  const handleFogClick = (cellX, cellY) => {
    if (!isGM) return;

    dispatch({
      type: 'REVEAL_FOG_AREA',
      payload: { type: 'cell', x: cellX, y: cellY }
    });
  };

  // Render fog cells
  const fogCells = [];

  for (let y = 0; y < gridHeight; y++) {
    for (let x = 0; x < gridWidth; x++) {
      const revealed = isCellRevealed(x, y);

      // For players, don't show revealed areas at all (transparent)
      // For GM, show semi-transparent fog for unrevealed areas
      if (!revealed) {
        fogCells.push(
          <Rect
            key={`fog-${x}-${y}`}
            x={x * GRID_SIZE}
            y={y * GRID_SIZE}
            width={GRID_SIZE}
            height={GRID_SIZE}
            fill={isGM ? 'rgba(0, 0, 0, 0.5)' : 'rgba(0, 0, 0, 0.95)'}
            onClick={() => handleFogClick(x, y)}
            onTap={() => handleFogClick(x, y)}
          />
        );
      } else if (isGM) {
        // GM can see revealed areas with a subtle indicator
        fogCells.push(
          <Circle
            key={`revealed-${x}-${y}`}
            x={x * GRID_SIZE + GRID_SIZE / 2}
            y={y * GRID_SIZE + GRID_SIZE / 2}
            radius={3}
            fill="rgba(201, 162, 39, 0.3)"
          />
        );
      }
    }
  }

  return (
    <Group>
      {fogCells}
    </Group>
  );
}

// Helper component for fog controls (used in GM panel)
export function FogControls({ mapId }) {
  const game = useGame();
  const dispatch = useGameDispatch();
  const fogState = game.fogState[mapId] || { revealedAreas: [], fullReveal: false };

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

  const revealRadius = (x, y, radius) => {
    dispatch({
      type: 'REVEAL_FOG_AREA',
      payload: { type: 'radius', x, y, radius }
    });
  };

  return {
    revealAll,
    hideAll,
    revealRadius,
    isFullyRevealed: fogState.fullReveal
  };
}
