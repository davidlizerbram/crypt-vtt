import { useRef, useState, useEffect } from 'react';
import { Group, Circle, Rect, Text, Ring, Image as KonvaImage, Arc } from 'react-konva';
import { useGameDispatch } from '../../context/GameContext';

export default function Token({ token, isSelected, isGM, gridSize, onDragStart, onDragEnd }) {
  const dispatch = useGameDispatch();
  const groupRef = useRef(null);
  const [portraitImage, setPortraitImage] = useState(null);
  const [prevHp, setPrevHp] = useState(token.hp?.current);
  const [hpFlash, setHpFlash] = useState(null); // 'damage' or 'heal'

  // Item tokens are smaller
  const isItem = token.type === 'item';
  const tokenSize = isItem ? gridSize * 0.5 : gridSize * 0.8;
  const hpPercent = token.hp ? (token.hp.current / token.hp.max) * 100 : 100;

  // Load portrait image if provided
  useEffect(() => {
    if (token.portrait) {
      const img = new window.Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => setPortraitImage(img);
      img.src = token.portrait;
    } else {
      setPortraitImage(null);
    }
  }, [token.portrait]);

  // HP change flash effect
  useEffect(() => {
    if (token.hp && prevHp !== undefined && prevHp !== token.hp.current) {
      setHpFlash(token.hp.current < prevHp ? 'damage' : 'heal');
      const timeout = setTimeout(() => setHpFlash(null), 300);
      setPrevHp(token.hp.current);
      return () => clearTimeout(timeout);
    }
    setPrevHp(token.hp?.current);
  }, [token.hp?.current]);

  const handleDragStart = (e) => {
    // Stop event from bubbling to stage
    e.cancelBubble = true;
    dispatch({ type: 'SELECT_TOKEN', payload: token.id });
    onDragStart?.();
  };

  const handleDragEnd = (e) => {
    // Stop event from bubbling to stage
    e.cancelBubble = true;

    // Snap to grid center
    const newX = Math.round(e.target.x() / gridSize) * gridSize + gridSize / 2;
    const newY = Math.round(e.target.y() / gridSize) * gridSize + gridSize / 2;

    dispatch({
      type: 'UPDATE_TOKEN',
      payload: { id: token.id, x: newX, y: newY }
    });

    onDragEnd?.();
  };

  const handleClick = (e) => {
    e.cancelBubble = true;
    dispatch({ type: 'SELECT_TOKEN', payload: token.id });
  };

  const handleDblClick = (e) => {
    e.cancelBubble = true;
    if (token.characterId) {
      dispatch({ type: 'SHOW_CHARACTER_SHEET', payload: token.characterId });
    }
  };

  // Determine if this token can be dragged
  const canDrag = isGM || token.isPlayerControlled;

  // Token color based on type
  const getTokenColor = () => {
    if (token.color) return token.color;
    if (token.type === 'player') return '#22c55e';
    if (token.type === 'enemy') return '#ef4444';
    if (token.type === 'npc') return '#3b82f6';
    if (token.type === 'item') return '#f59e0b';
    return '#6b7280';
  };

  const tokenColor = getTokenColor();

  return (
    <Group
      ref={groupRef}
      x={token.x}
      y={token.y}
      draggable={canDrag}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onClick={handleClick}
      onTap={handleClick}
      onDblClick={handleDblClick}
      onDblTap={handleDblClick}
    >
      {/* HP flash effect */}
      {hpFlash && (
        <Circle
          radius={tokenSize / 2 + 4}
          fill={hpFlash === 'damage' ? 'rgba(239, 68, 68, 0.5)' : 'rgba(34, 197, 94, 0.5)'}
        />
      )}

      {/* Selection ring with glow */}
      {isSelected && (
        <>
          <Circle
            radius={tokenSize / 2 + 8}
            fill="transparent"
            stroke="#c9a227"
            strokeWidth={2}
            opacity={0.4}
            dash={[4, 4]}
          />
          <Ring
            innerRadius={tokenSize / 2 + 2}
            outerRadius={tokenSize / 2 + 5}
            fill="#c9a227"
            opacity={0.8}
          />
        </>
      )}

      {/* Token body - outer ring for depth */}
      <Circle
        radius={tokenSize / 2 + 1}
        fill="#1a1a1a"
        shadowColor="black"
        shadowBlur={8}
        shadowOpacity={0.6}
        shadowOffsetY={2}
      />

      {/* Token body - main circle */}
      <Circle
        radius={tokenSize / 2}
        fill={tokenColor}
        stroke={isSelected ? '#c9a227' : '#2a2a2a'}
        strokeWidth={isSelected ? 3 : 2}
      />

      {/* Portrait image or icon/initial */}
      {portraitImage ? (
        <Group
          clipFunc={(ctx) => {
            ctx.arc(0, 0, tokenSize / 2 - 2, 0, Math.PI * 2, false);
          }}
        >
          <KonvaImage
            image={portraitImage}
            x={-tokenSize / 2 + 2}
            y={-tokenSize / 2 + 2}
            width={tokenSize - 4}
            height={tokenSize - 4}
          />
        </Group>
      ) : (
        <Text
          text={token.icon || token.name?.charAt(0) || '?'}
          fontSize={token.icon ? 20 : 16}
          fill="white"
          fontStyle="bold"
          align="center"
          verticalAlign="middle"
          width={tokenSize}
          height={tokenSize}
          x={-tokenSize / 2}
          y={-tokenSize / 2 + (token.icon ? 4 : 6)}
        />
      )}

      {/* Inner highlight for depth */}
      <Arc
        angle={160}
        innerRadius={0}
        outerRadius={tokenSize / 2 - 3}
        fill="rgba(255, 255, 255, 0.1)"
        rotation={-100}
      />

      {/* HP Bar (if token has HP and is not an item) */}
      {token.hp && !isItem && (
        <Group y={tokenSize / 2 + 5}>
          {/* Background with inset effect */}
          <Rect
            x={-tokenSize / 2 - 1}
            y={-1}
            width={tokenSize + 2}
            height={8}
            fill="#0a0a0a"
            cornerRadius={3}
            stroke="#333"
            strokeWidth={1}
          />
          {/* Inner shadow */}
          <Rect
            x={-tokenSize / 2}
            width={tokenSize}
            height={6}
            fill="#151515"
            cornerRadius={2}
          />
          {/* Fill gradient */}
          <Rect
            x={-tokenSize / 2}
            width={Math.max(0, tokenSize * (hpPercent / 100))}
            height={6}
            fillLinearGradientStartPoint={{ x: 0, y: 0 }}
            fillLinearGradientEndPoint={{ x: 0, y: 6 }}
            fillLinearGradientColorStops={
              hpPercent > 50
                ? [0, '#4ade80', 0.5, '#22c55e', 1, '#16a34a']
                : hpPercent > 25
                ? [0, '#fbbf24', 0.5, '#f59e0b', 1, '#d97706']
                : [0, '#f87171', 0.5, '#ef4444', 1, '#dc2626']
            }
            cornerRadius={2}
          />
          {/* Shine effect */}
          <Rect
            x={-tokenSize / 2}
            width={Math.max(0, tokenSize * (hpPercent / 100))}
            height={2}
            fill="rgba(255, 255, 255, 0.2)"
            cornerRadius={2}
          />
          {/* HP text (GM only) */}
          {isGM && (
            <Text
              text={`${token.hp.current}/${token.hp.max}`}
              fontSize={8}
              fill="white"
              stroke="#000"
              strokeWidth={0.3}
              x={-tokenSize / 2}
              y={9}
              width={tokenSize}
              align="center"
            />
          )}
        </Group>
      )}

      {/* Token name */}
      <Text
        text={token.name}
        fontSize={10}
        fill="white"
        stroke="black"
        strokeWidth={0.5}
        x={-tokenSize / 2}
        y={-tokenSize / 2 - 14}
        width={tokenSize}
        align="center"
      />

      {/* Condition icons */}
      {token.conditions?.length > 0 && (
        <Group x={tokenSize / 2 - 5} y={-tokenSize / 2 - 5}>
          {token.conditions.slice(0, 3).map((condition, i) => (
            <Circle
              key={condition}
              x={i * 12}
              radius={6}
              fill="#7c3aed"
              stroke="#a855f7"
              strokeWidth={1}
            />
          ))}
        </Group>
      )}

      {/* Dead indicator (not for items) */}
      {token.hp?.current <= 0 && !isItem && (
        <Text
          text="💀"
          fontSize={24}
          x={-12}
          y={-12}
        />
      )}
    </Group>
  );
}
