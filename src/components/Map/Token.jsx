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

  // Helper to lighten/darken a hex color
  const adjustColor = (hex, amount) => {
    const num = parseInt(hex.replace('#', ''), 16);
    const r = Math.min(255, Math.max(0, (num >> 16) + amount));
    const g = Math.min(255, Math.max(0, ((num >> 8) & 0x00FF) + amount));
    const b = Math.min(255, Math.max(0, (num & 0x0000FF) + amount));
    return `#${(1 << 24 | r << 16 | g << 8 | b).toString(16).slice(1)}`;
  };

  // Token colors based on type - returns gradient colors for 3D effect
  const getTokenColors = () => {
    if (token.color) {
      return {
        main: token.color,
        light: adjustColor(token.color, 40),
        dark: adjustColor(token.color, -40),
        rim: '#fcd34d'
      };
    }
    if (token.type === 'player') return { main: '#22c55e', light: '#4ade80', dark: '#15803d', rim: '#fcd34d' };
    if (token.type === 'enemy') return { main: '#ef4444', light: '#f87171', dark: '#b91c1c', rim: '#1e1e1e' };
    if (token.type === 'npc') return { main: '#3b82f6', light: '#60a5fa', dark: '#1d4ed8', rim: '#c9a227' };
    if (token.type === 'item') return { main: '#f59e0b', light: '#fbbf24', dark: '#b45309', rim: '#fef3c7' };
    return { main: '#6b7280', light: '#9ca3af', dark: '#4b5563', rim: '#d1d5db' };
  };

  const tokenColors = getTokenColors();
  const tokenColor = tokenColors.main;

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

      {/* Token shadow for depth */}
      <Circle
        radius={tokenSize / 2 + 2}
        x={2}
        y={3}
        fill="rgba(0,0,0,0.5)"
        listening={false}
      />

      {/* Outer metallic rim */}
      <Circle
        radius={tokenSize / 2 + 2}
        fillRadialGradientStartPoint={{ x: -tokenSize / 4, y: -tokenSize / 4 }}
        fillRadialGradientEndPoint={{ x: tokenSize / 4, y: tokenSize / 4 }}
        fillRadialGradientStartRadius={0}
        fillRadialGradientEndRadius={tokenSize}
        fillRadialGradientColorStops={[0, tokenColors.rim, 0.5, '#3a3a3a', 1, '#1a1a1a']}
      />

      {/* Token body - main circle with gradient */}
      <Circle
        radius={tokenSize / 2}
        fillRadialGradientStartPoint={{ x: -tokenSize / 4, y: -tokenSize / 4 }}
        fillRadialGradientEndPoint={{ x: tokenSize / 3, y: tokenSize / 3 }}
        fillRadialGradientStartRadius={0}
        fillRadialGradientEndRadius={tokenSize}
        fillRadialGradientColorStops={[0, tokenColors.light, 0.4, tokenColors.main, 1, tokenColors.dark]}
        stroke={isSelected ? '#c9a227' : tokenColors.rim}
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
          text={token.icon || (token.type === 'enemy' ? '💀' : token.type === 'npc' ? '👤' : token.name?.charAt(0)?.toUpperCase() || '?')}
          fontSize={token.icon ? 22 : (token.type === 'enemy' || token.type === 'npc') ? 20 : 18}
          fill="white"
          fontStyle="bold"
          align="center"
          verticalAlign="middle"
          width={tokenSize}
          height={tokenSize}
          x={-tokenSize / 2}
          y={-tokenSize / 2 + (token.icon || token.type === 'enemy' || token.type === 'npc' ? 5 : 7)}
          shadowColor="black"
          shadowBlur={2}
          shadowOpacity={0.8}
        />
      )}

      {/* Inner highlight for 3D depth */}
      <Arc
        angle={140}
        innerRadius={tokenSize / 4}
        outerRadius={tokenSize / 2 - 2}
        fill="rgba(255, 255, 255, 0.15)"
        rotation={-110}
      />

      {/* Bottom shadow crescent */}
      <Arc
        angle={120}
        innerRadius={tokenSize / 4}
        outerRadius={tokenSize / 2 - 2}
        fill="rgba(0, 0, 0, 0.15)"
        rotation={50}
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

      {/* Dead indicator - big red X (not for items) */}
      {token.hp?.current <= 0 && !isItem && (
        <Group>
          {/* X shadow for depth */}
          <Text
            text="✕"
            fontSize={tokenSize * 1.2}
            x={-tokenSize / 2 + 3}
            y={-tokenSize / 2 + 3}
            width={tokenSize}
            height={tokenSize}
            align="center"
            verticalAlign="middle"
            fill="rgba(0,0,0,0.5)"
            fontStyle="bold"
          />
          {/* Red X */}
          <Text
            text="✕"
            fontSize={tokenSize * 1.2}
            x={-tokenSize / 2}
            y={-tokenSize / 2}
            width={tokenSize}
            height={tokenSize}
            align="center"
            verticalAlign="middle"
            fill="#dc2626"
            stroke="#7f1d1d"
            strokeWidth={2}
            fontStyle="bold"
          />
        </Group>
      )}
    </Group>
  );
}
