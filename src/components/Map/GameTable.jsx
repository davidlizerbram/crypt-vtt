import { useState, useRef, useEffect, useCallback } from 'react';
import { Stage, Layer, Rect, Circle, Line, Text, Group, Ring, Arc, Star, Path } from 'react-konva';
import { useGame, useGameDispatch } from '../../context/GameContext';
import { maps, GRID_SIZE, colors } from '../../data/maps';
import Token from './Token';
import FogOfWar from './FogOfWar';
import { DynamicLighting, DustParticles, FogWisps, AmbientShadows } from './AtmosphericEffects';

export default function GameTable() {
  const game = useGame();
  const dispatch = useGameDispatch();
  const containerRef = useRef(null);
  const [dimensions, setDimensions] = useState({ width: 800, height: 600 });
  const [scale, setScale] = useState(1);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDraggingToken, setIsDraggingToken] = useState(false);
  const [isPanning, setIsPanning] = useState(false);
  const [lastPointer, setLastPointer] = useState({ x: 0, y: 0 });
  const stageRef = useRef(null);

  const currentMap = maps[game.currentMap];

  // Update dimensions on resize
  useEffect(() => {
    const updateDimensions = () => {
      if (containerRef.current) {
        setDimensions({
          width: containerRef.current.offsetWidth,
          height: containerRef.current.offsetHeight
        });
      }
    };

    updateDimensions();
    window.addEventListener('resize', updateDimensions);
    return () => window.removeEventListener('resize', updateDimensions);
  }, []);

  // Center map when it changes
  useEffect(() => {
    if (currentMap) {
      const mapWidth = currentMap.gridWidth * GRID_SIZE;
      const mapHeight = currentMap.gridHeight * GRID_SIZE;
      const newScale = Math.min(
        (dimensions.width - 40) / mapWidth,
        (dimensions.height - 40) / mapHeight,
        2
      );
      setScale(Math.max(newScale, 0.5));
      setPosition({
        x: (dimensions.width - mapWidth * newScale) / 2,
        y: (dimensions.height - mapHeight * newScale) / 2
      });
    }
  }, [currentMap, dimensions]);

  // Handle zoom
  const handleWheel = (e) => {
    e.evt.preventDefault();
    const scaleBy = 1.1;
    const stage = stageRef.current;
    const oldScale = scale;
    const pointer = stage.getPointerPosition();

    const mousePointTo = {
      x: (pointer.x - position.x) / oldScale,
      y: (pointer.y - position.y) / oldScale
    };

    const newScale = e.evt.deltaY < 0 ? oldScale * scaleBy : oldScale / scaleBy;
    const boundedScale = Math.max(0.3, Math.min(3, newScale));

    setScale(boundedScale);
    setPosition({
      x: pointer.x - mousePointTo.x * boundedScale,
      y: pointer.y - mousePointTo.y * boundedScale
    });
  };

  // Handle mouse down for panning (right-click or middle-click)
  const handleMouseDown = (e) => {
    // Right-click (button 2) or middle-click (button 1) for panning
    if (e.evt.button === 2 || e.evt.button === 1) {
      e.evt.preventDefault();
      setIsPanning(true);
      setLastPointer({ x: e.evt.clientX, y: e.evt.clientY });
    }
  };

  const handleMouseMove = (e) => {
    if (isPanning) {
      const dx = e.evt.clientX - lastPointer.x;
      const dy = e.evt.clientY - lastPointer.y;
      setPosition(prev => ({ x: prev.x + dx, y: prev.y + dy }));
      setLastPointer({ x: e.evt.clientX, y: e.evt.clientY });
    }
  };

  const handleMouseUp = () => {
    setIsPanning(false);
  };

  // Prevent context menu on right-click
  const handleContextMenu = (e) => {
    e.evt.preventDefault();
  };

  // Handle click on map
  const handleStageClick = (e) => {
    if (e.target === e.target.getStage() || e.target.name() === 'background' || e.target.name() === 'floor') {
      dispatch({ type: 'SELECT_TOKEN', payload: null });
    }
  };

  // Token drag handlers to communicate with parent
  const handleTokenDragStart = useCallback(() => {
    setIsDraggingToken(true);
  }, []);

  const handleTokenDragEnd = useCallback(() => {
    setIsDraggingToken(false);
  }, []);

  // Get tokens for current map
  const mapTokens = game.tokens.filter(t =>
    !t.mapId || t.mapId === game.currentMap
  );

  // Get selected token
  const selectedToken = game.selectedTokenId
    ? mapTokens.find(t => t.id === game.selectedTokenId)
    : null;

  // Handle delete token
  const handleDeleteToken = () => {
    if (selectedToken && game.isGM) {
      dispatch({ type: 'REMOVE_TOKEN', payload: selectedToken.id });
    }
  };

  // Handle HP change for selected token
  const handleTokenHPChange = (change) => {
    if (selectedToken && selectedToken.hp && game.isGM) {
      const newHP = Math.max(0, Math.min(selectedToken.hp.max, selectedToken.hp.current + change));
      dispatch({
        type: 'UPDATE_TOKEN',
        payload: {
          id: selectedToken.id,
          hp: { ...selectedToken.hp, current: newHP }
        }
      });
    }
  };

  if (!currentMap) {
    return (
      <div ref={containerRef} className="w-full h-full flex items-center justify-center text-slate-400">
        Map not found: {game.currentMap}
      </div>
    );
  }

  const mapWidth = currentMap.gridWidth * GRID_SIZE;
  const mapHeight = currentMap.gridHeight * GRID_SIZE;

  return (
    <div
      ref={containerRef}
      className="w-full h-full bg-slate-900 overflow-hidden"
      onContextMenu={(e) => e.preventDefault()}
    >
      <Stage
        ref={stageRef}
        width={dimensions.width}
        height={dimensions.height}
        onWheel={handleWheel}
        onClick={handleStageClick}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onContextMenu={handleContextMenu}
        x={position.x}
        y={position.y}
        scaleX={scale}
        scaleY={scale}
      >
        {/* Background & Environment layer */}
        <Layer>
          <DungeonFloor
            width={mapWidth}
            height={mapHeight}
            isCircular={currentMap.isCircular}
            mapId={game.currentMap}
          />

          {/* Render walls with better styling */}
          {currentMap.walls?.map((wall, i) => (
            <StoneWall key={`wall-${i}`} wall={wall} />
          ))}

          {/* Render atmospheric features */}
          {currentMap.features?.map((feature, i) => (
            <MapFeature key={`feature-${i}`} feature={feature} mapId={game.currentMap} />
          ))}

          {/* Grid overlay */}
          <GridOverlay width={mapWidth} height={mapHeight} isCircular={currentMap.isCircular} />
        </Layer>

        {/* Atmospheric effects layer */}
        <Layer>
          <DynamicLighting
            features={currentMap.features}
            gridSize={GRID_SIZE}
            mapWidth={mapWidth}
            mapHeight={mapHeight}
          />
          <DustParticles
            mapWidth={mapWidth}
            mapHeight={mapHeight}
            gridSize={GRID_SIZE}
            features={currentMap.features}
          />
          <FogWisps mapWidth={mapWidth} mapHeight={mapHeight} />
          <AmbientShadows mapWidth={mapWidth} mapHeight={mapHeight} />
        </Layer>

        {/* Fog of War layer */}
        <Layer>
          <FogOfWar
            mapId={game.currentMap}
            width={mapWidth}
            height={mapHeight}
            isGM={game.isGM}
          />
        </Layer>

        {/* Token layer */}
        <Layer>
          {mapTokens.map((token) => (
            <Token
              key={token.id}
              token={token}
              isSelected={game.selectedTokenId === token.id}
              isGM={game.isGM}
              gridSize={GRID_SIZE}
              onDragStart={handleTokenDragStart}
              onDragEnd={handleTokenDragEnd}
            />
          ))}
        </Layer>

        {/* Points of interest layer (GM only) */}
        {game.isGM && (
          <Layer>
            {currentMap.pointsOfInterest?.map((poi, i) => (
              <Group key={`poi-${i}`} x={poi.x * GRID_SIZE} y={poi.y * GRID_SIZE}>
                <Star
                  numPoints={4}
                  innerRadius={4}
                  outerRadius={10}
                  fill="rgba(201, 162, 39, 0.6)"
                  stroke={colors.gold}
                  strokeWidth={1}
                />
                <Text
                  text={poi.label}
                  fontSize={11}
                  fontStyle="bold"
                  fill={colors.gold}
                  stroke="#000"
                  strokeWidth={0.5}
                  x={14}
                  y={-6}
                />
              </Group>
            ))}
          </Layer>
        )}
      </Stage>

      {/* Map info overlay */}
      <div className="absolute bottom-4 left-4 bg-slate-800/95 rounded-lg px-4 py-3 text-sm border border-slate-700 shadow-lg">
        <div className="text-amber-400 font-bold text-lg">{currentMap.name}</div>
        <div className="text-slate-400 text-xs mt-1">
          Zoom: {Math.round(scale * 100)}% | Right-click drag to pan
        </div>
      </div>

      {/* Zoom controls */}
      <div className="absolute bottom-4 right-4 flex gap-2">
        <button
          onClick={() => setScale(Math.min(scale * 1.2, 3))}
          className="w-10 h-10 bg-slate-800/95 rounded-lg text-slate-200 hover:bg-slate-700 border border-slate-700 font-bold"
        >
          +
        </button>
        <button
          onClick={() => setScale(Math.max(scale / 1.2, 0.3))}
          className="w-10 h-10 bg-slate-800/95 rounded-lg text-slate-200 hover:bg-slate-700 border border-slate-700 font-bold"
        >
          −
        </button>
        <button
          onClick={() => {
            const newScale = Math.min(
              (dimensions.width - 40) / mapWidth,
              (dimensions.height - 40) / mapHeight,
              2
            );
            setScale(Math.max(newScale, 0.5));
            setPosition({
              x: (dimensions.width - mapWidth * newScale) / 2,
              y: (dimensions.height - mapHeight * newScale) / 2
            });
          }}
          className="px-3 h-10 bg-slate-800/95 rounded-lg text-slate-200 hover:bg-slate-700 border border-slate-700 text-sm font-medium"
        >
          Fit
        </button>
      </div>

      {/* Selected token controls (GM only) */}
      {selectedToken && game.isGM && (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 bg-slate-800/95 rounded-lg px-4 py-2 border border-slate-700 shadow-lg flex items-center gap-3">
          <span className="text-slate-200 font-medium">{selectedToken.name}</span>
          {selectedToken.hp && (
            <div className="flex items-center gap-2">
              <button
                onClick={() => handleTokenHPChange(-1)}
                className="w-7 h-7 bg-red-700 hover:bg-red-600 text-white rounded font-bold transition-colors"
                title="Damage (-1 HP)"
              >
                −
              </button>
              <span className={`text-sm font-medium min-w-[60px] text-center ${selectedToken.hp.current <= 0 ? 'text-red-400' : 'text-slate-200'}`}>
                {selectedToken.hp.current}/{selectedToken.hp.max}
              </span>
              <button
                onClick={() => handleTokenHPChange(1)}
                className="w-7 h-7 bg-green-700 hover:bg-green-600 text-white rounded font-bold transition-colors"
                title="Heal (+1 HP)"
              >
                +
              </button>
            </div>
          )}
          <button
            onClick={handleDeleteToken}
            className="px-3 py-1 bg-red-600 hover:bg-red-500 text-white rounded text-sm font-medium flex items-center gap-1 transition-colors"
            title="Delete token"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
            Delete
          </button>
        </div>
      )}
    </div>
  );
}

// Atmospheric dungeon floor with stone texture
function DungeonFloor({ width, height, isCircular, mapId }) {
  const tiles = [];
  const tileSize = GRID_SIZE;

  // Create pseudo-random but consistent stone pattern based on position
  const getStoneColor = (x, y) => {
    const hash = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
    const variation = (hash - Math.floor(hash)) * 0.12;
    const base = 0.48 + variation; // Much brighter base
    return `rgb(${Math.floor(base * 255 * 0.95)}, ${Math.floor(base * 255 * 0.9)}, ${Math.floor(base * 255 * 0.85)})`;
  };

  for (let y = 0; y < height; y += tileSize) {
    for (let x = 0; x < width; x += tileSize) {
      const gridX = x / tileSize;
      const gridY = y / tileSize;

      // Skip tiles outside circle for circular rooms
      if (isCircular) {
        const cx = width / 2;
        const cy = height / 2;
        const dx = x + tileSize/2 - cx;
        const dy = y + tileSize/2 - cy;
        if (Math.sqrt(dx*dx + dy*dy) > Math.min(width, height) / 2 - 5) {
          continue;
        }
      }

      tiles.push(
        <Group key={`tile-${gridX}-${gridY}`}>
          {/* Base stone tile */}
          <Rect
            x={x + 1}
            y={y + 1}
            width={tileSize - 2}
            height={tileSize - 2}
            fill={getStoneColor(gridX, gridY)}
            cornerRadius={2}
          />
          {/* Stone cracks/details */}
          {Math.random() > 0.7 && (
            <Line
              points={[
                x + tileSize * 0.2, y + tileSize * 0.3,
                x + tileSize * 0.5, y + tileSize * 0.5,
                x + tileSize * 0.7, y + tileSize * 0.4
              ]}
              stroke="rgba(0,0,0,0.2)"
              strokeWidth={1}
            />
          )}
        </Group>
      );
    }
  }

  // Add ambient dirt/debris
  const debris = [];
  const debrisCount = Math.floor((width * height) / 10000);
  for (let i = 0; i < debrisCount; i++) {
    const dx = Math.random() * width;
    const dy = Math.random() * height;
    debris.push(
      <Circle
        key={`debris-${i}`}
        x={dx}
        y={dy}
        radius={2 + Math.random() * 3}
        fill={`rgba(60, 50, 40, ${0.3 + Math.random() * 0.3})`}
      />
    );
  }

  return (
    <Group name="floor">
      {/* Dark background */}
      <Rect
        x={-50}
        y={-50}
        width={width + 100}
        height={height + 100}
        fill="#0a0a0f"
      />
      {tiles}
      {debris}
      {/* Vignette effect */}
      <Rect
        x={0}
        y={0}
        width={width}
        height={height}
        fillRadialGradientStartPoint={{ x: width/2, y: height/2 }}
        fillRadialGradientEndPoint={{ x: width/2, y: height/2 }}
        fillRadialGradientStartRadius={0}
        fillRadialGradientEndRadius={Math.max(width, height) * 0.7}
        fillRadialGradientColorStops={[0, 'transparent', 0.85, 'transparent', 1, 'rgba(0,0,0,0.1)']}
        listening={false}
      />
    </Group>
  );
}

// Enhanced stone wall rendering
function StoneWall({ wall }) {
  const x = wall.x * GRID_SIZE;
  const y = wall.y * GRID_SIZE;
  const width = wall.width * GRID_SIZE;
  const height = wall.height * GRID_SIZE;

  return (
    <Group>
      {/* Wall shadow */}
      <Rect
        x={x + 4}
        y={y + 4}
        width={width}
        height={height}
        fill="rgba(0,0,0,0.5)"
      />
      {/* Main wall */}
      <Rect
        x={x}
        y={y}
        width={width}
        height={height}
        fill="#1a1a1a"
      />
      {/* Wall highlight (top edge) */}
      <Line
        points={[x, y, x + width, y]}
        stroke="#2a2a2a"
        strokeWidth={2}
      />
      {/* Wall stones texture */}
      {width > 20 && height > 10 && (
        <>
          <Line
            points={[x + width * 0.3, y, x + width * 0.3, y + height]}
            stroke="#151515"
            strokeWidth={1}
          />
          <Line
            points={[x + width * 0.6, y, x + width * 0.6, y + height]}
            stroke="#151515"
            strokeWidth={1}
          />
        </>
      )}
    </Group>
  );
}

// Grid overlay component with subtle styling
function GridOverlay({ width, height, isCircular }) {
  const lines = [];
  const cx = width / 2;
  const cy = height / 2;
  const radius = Math.min(width, height) / 2 - 5;

  for (let x = 0; x <= width; x += GRID_SIZE) {
    lines.push(
      <Line
        key={`v-${x}`}
        points={[x, 0, x, height]}
        stroke="rgba(255,255,255,0.08)"
        strokeWidth={1}
      />
    );
  }

  for (let y = 0; y <= height; y += GRID_SIZE) {
    lines.push(
      <Line
        key={`h-${y}`}
        points={[0, y, width, y]}
        stroke="rgba(255,255,255,0.08)"
        strokeWidth={1}
      />
    );
  }

  return <Group listening={false}>{lines}</Group>;
}

// Enhanced map feature renderer with D&D flavor
function MapFeature({ feature, mapId }) {
  try {
    const x = feature.x * GRID_SIZE;
    const y = feature.y * GRID_SIZE;
    const width = (feature.width || 1) * GRID_SIZE;
    const height = (feature.height || 1) * GRID_SIZE;

    switch (feature.type) {
    case 'pillar':
      return (
        <Group x={x} y={y}>
          {/* Pillar shadow */}
          <Circle
            radius={feature.radius * GRID_SIZE + 3}
            fill="rgba(0,0,0,0.4)"
            x={3}
            y={3}
          />
          {/* Pillar base */}
          <Circle radius={feature.radius * GRID_SIZE} fill="#6b6b70" stroke="#505055" strokeWidth={2} />
          {/* Pillar highlight */}
          <Circle
            radius={feature.radius * GRID_SIZE * 0.7}
            fill="#858590"
            x={-2}
            y={-2}
          />
          {/* Pillar top highlight */}
          <Arc
            angle={180}
            innerRadius={0}
            outerRadius={feature.radius * GRID_SIZE * 0.5}
            fill="#a0a0a8"
            rotation={-90}
            x={-3}
            y={-3}
          />
        </Group>
      );

    case 'door':
      const isOpen = feature.state === 'open';
      return (
        <Group x={x} y={y}>
          {/* Door frame */}
          <Rect
            width={width}
            height={14}
            fill="#8b6914"
            stroke="#6b5010"
            strokeWidth={2}
          />
          {!isOpen && (
            <>
              {/* Closed door */}
              <Rect
                x={2}
                y={2}
                width={width - 4}
                height={10}
                fill="#a67c52"
              />
              {/* Door bands */}
              <Line points={[width * 0.25, 2, width * 0.25, 12]} stroke="#5a4030" strokeWidth={3} />
              <Line points={[width * 0.75, 2, width * 0.75, 12]} stroke="#5a4030" strokeWidth={3} />
              {/* Door handle */}
              <Circle x={width * 0.85} y={7} radius={3} fill="#ffd700" stroke="#c9a227" strokeWidth={1} />
            </>
          )}
        </Group>
      );

    case 'opening':
      return (
        <Group x={x} y={y}>
          <Rect width={width} height={10} fill="#1a1a20" />
          {/* Archway effect */}
          <Arc
            x={width / 2}
            y={5}
            angle={180}
            innerRadius={0}
            outerRadius={width / 2}
            fill="#1a1a20"
            rotation={180}
          />
        </Group>
      );

    case 'rubble':
      const rubble = [];
      const seed = feature.x * 100 + feature.y;
      for (let i = 0; i < 20; i++) {
        const rx = x + (Math.sin(seed + i * 0.7) * 0.5 + 0.5) * width;
        const ry = y + (Math.cos(seed + i * 1.3) * 0.5 + 0.5) * height;
        const rsize = 4 + (Math.sin(seed + i * 2.1) * 0.5 + 0.5) * 12;
        rubble.push(
          <Group key={i}>
            <Circle
              x={rx + 2}
              y={ry + 2}
              radius={rsize}
              fill="rgba(0,0,0,0.3)"
            />
            <Circle
              x={rx}
              y={ry}
              radius={rsize}
              fill={`rgb(${60 + Math.floor(Math.sin(seed + i) * 20)}, ${50 + Math.floor(Math.cos(seed + i) * 15)}, ${40 + Math.floor(Math.sin(seed + i * 2) * 10)})`}
            />
          </Group>
        );
      }
      return <Group>{rubble}</Group>;

    case 'chandelier':
      return (
        <Group x={x} y={y}>
          {/* Shadow */}
          <Rect x={3} y={3} width={width} height={height} fill="rgba(0,0,0,0.4)" cornerRadius={5} />
          {/* Fallen chandelier frame */}
          <Rect width={width} height={height} fill="#1a1a1a" cornerRadius={5} stroke="#2a2a2a" strokeWidth={2} />
          {/* Metal bars */}
          <Line
            points={[width * 0.1, height * 0.5, width * 0.9, height * 0.5]}
            stroke="#3a3a3a"
            strokeWidth={4}
          />
          <Line
            points={[width * 0.5, height * 0.1, width * 0.5, height * 0.9]}
            stroke="#3a3a3a"
            strokeWidth={4}
          />
          {/* Candle stubs */}
          <Circle x={width * 0.2} y={height * 0.5} radius={4} fill="#d4c4a0" />
          <Circle x={width * 0.8} y={height * 0.5} radius={4} fill="#d4c4a0" />
          <Circle x={width * 0.5} y={height * 0.3} radius={4} fill="#d4c4a0" />
        </Group>
      );

    case 'throne':
      return (
        <Group x={x - 20} y={y - 25}>
          {/* Shadow */}
          <Rect x={4} y={4} width={40} height={50} fill="rgba(0,0,0,0.4)" cornerRadius={3} />
          {/* Throne base */}
          <Rect width={40} height={50} fill="#6b4a2a" cornerRadius={3} stroke="#8b6914" strokeWidth={3} />
          {/* Throne back */}
          <Rect x={5} y={-20} width={30} height={25} fill="#8b5a3a" cornerRadius={3} stroke="#c9a227" strokeWidth={2} />
          {/* Throne ornament */}
          <Circle x={20} y={-12} radius={8} fill="#ffd700" stroke="#c9a227" strokeWidth={2} />
          {/* Armrests */}
          <Rect x={-5} y={15} width={10} height={25} fill="#6b4a2a" cornerRadius={2} stroke="#8b6914" strokeWidth={1} />
          <Rect x={35} y={15} width={10} height={25} fill="#6b4a2a" cornerRadius={2} stroke="#8b6914" strokeWidth={1} />
          {/* Cushion */}
          <Rect x={5} y={20} width={30} height={20} fill="#8b3a50" cornerRadius={3} />
          {feature.hasOccupant && (
            <Group x={20} y={18}>
              <Circle radius={12} fill={colors.bone} stroke="#a09080" strokeWidth={1} />
              <Circle x={-4} y={-3} radius={3} fill="#2a2a2a" />
              <Circle x={4} y={-3} radius={3} fill="#2a2a2a" />
              <Line points={[-4, 5, 4, 5]} stroke="#2a2a2a" strokeWidth={2} />
            </Group>
          )}
        </Group>
      );

    case 'bier':
      return (
        <Group x={x - width/2} y={y - height/2}>
          {/* Shadow */}
          <Rect x={4} y={4} width={width} height={height} fill="rgba(0,0,0,0.4)" cornerRadius={5} />
          {/* Stone bier */}
          <Rect width={width} height={height} fill="#707080" stroke="#8080a0" strokeWidth={3} cornerRadius={5} />
          {/* Carved details */}
          <Line points={[10, 5, width - 10, 5]} stroke="#9090a0" strokeWidth={2} />
          <Line points={[10, height - 5, width - 10, height - 5]} stroke="#9090a0" strokeWidth={2} />
          {/* Runes */}
          <Text text="᛭ ᚱ ᛭" x={width/2 - 15} y={height/2 - 6} fontSize={12} fill="#c9a227" />
        </Group>
      );

    case 'brazier':
      return (
        <Group x={x} y={y}>
          {/* Shadow */}
          <Circle x={3} y={3} radius={14} fill="rgba(0,0,0,0.4)" />
          {/* Brazier bowl */}
          <Circle radius={14} fill="#2a2a2a" stroke="#3a3a3a" strokeWidth={2} />
          <Circle radius={10} fill="#1a1a1a" />
          {feature.lit ? (
            <>
              {/* Fire glow */}
              <Circle radius={20} fill="rgba(255, 107, 53, 0.2)" />
              {/* Fire */}
              <Circle radius={6} fill="#ff6b35" />
              <Circle radius={4} fill="#ffaa00" y={-2} />
            </>
          ) : (
            /* Ashes */
            <Circle radius={6} fill="#2a2a2a" />
          )}
        </Group>
      );

    case 'platform':
      return (
        <Group x={x} y={y}>
          <Rect x={3} y={3} width={width} height={height} fill="rgba(0,0,0,0.3)" />
          <Rect width={width} height={height} fill="#606070" stroke="#808090" strokeWidth={3} />
          {/* Steps */}
          <Rect y={height - 10} width={width} height={10} fill="#707080" stroke="#909090" strokeWidth={1} />
          <Rect y={height - 5} width={width + 6} x={-3} height={5} fill="#808090" />
        </Group>
      );

    case 'display-case':
      return (
        <Group x={x} y={y}>
          {/* Case frame */}
          <Rect width={width} height={height} fill={feature.broken ? '#4a4a4a' : '#5080a0'} stroke={feature.broken ? '#606060' : '#70a0c0'} strokeWidth={2} cornerRadius={2} />
          {/* Glass effect */}
          {!feature.broken && (
            <Rect x={2} y={2} width={width - 4} height={height - 4} fill="rgba(150, 200, 255, 0.3)" cornerRadius={1} />
          )}
          {feature.broken && (
            <>
              <Line points={[0, 0, width, height]} stroke="#808080" strokeWidth={2} />
              <Line points={[width, 0, 0, height]} stroke="#808080" strokeWidth={2} />
              <Line points={[width/2, 0, width/3, height]} stroke="#707070" strokeWidth={1} />
            </>
          )}
          {/* Treasure glint */}
          {!feature.broken && (
            <>
              <Circle x={width/2} y={height/2} radius={4} fill="#ffd700" />
              <Circle x={width/2 - 1} y={height/2 - 1} radius={2} fill="#fff" />
            </>
          )}
        </Group>
      );

    case 'corpses':
      const corpses = [];
      for (let i = 0; i < (feature.count || 1); i++) {
        const cx = x + (i % 3) * 25 + Math.sin(i * 2.5) * 10;
        const cy = y + Math.floor(i / 3) * 25 + Math.cos(i * 1.7) * 10;
        const rotation = Math.sin(i * 3.14) * 45;
        corpses.push(
          <Group key={i} x={cx} y={cy} rotation={rotation}>
            {/* Body shape */}
            <Rect x={-8} y={-3} width={16} height={6} fill="#3a2a2a" cornerRadius={2} />
            {/* Head */}
            <Circle x={-10} y={0} radius={4} fill="#4a3a3a" />
            {/* Blood pool */}
            <Circle x={0} y={5} radius={8} fill="rgba(80, 20, 20, 0.4)" />
          </Group>
        );
      }
      return <Group>{corpses}</Group>;

    case 'corpse-special':
      return (
        <Group x={x} y={y}>
          {/* Blood pool */}
          <Circle radius={15} fill="rgba(80, 20, 20, 0.5)" />
          {/* Body */}
          <Rect x={-12} y={-5} width={24} height={10} fill="#3a3a4a" cornerRadius={3} />
          {/* Helmet/Head */}
          <Circle x={-14} y={0} radius={6} fill="#4a4a5a" />
          {/* Shield */}
          <Circle x={10} y={-5} radius={8} fill="#5a5a6a" stroke="#6a6a7a" strokeWidth={1} />
        </Group>
      );

    case 'shadow-area':
      return (
        <Group>
          <Rect
            x={x}
            y={y}
            width={width}
            height={height}
            fillRadialGradientStartPoint={{ x: width/2, y: height/2 }}
            fillRadialGradientEndPoint={{ x: width/2, y: height/2 }}
            fillRadialGradientStartRadius={0}
            fillRadialGradientEndRadius={Math.max(width, height) * 0.7}
            fillRadialGradientColorStops={[0, 'rgba(99, 102, 241, 0.3)', 1, 'transparent']}
            cornerRadius={10}
          />
          {/* Ghostly particles */}
          {[...Array(5)].map((_, i) => (
            <Circle
              key={i}
              x={x + width * (0.2 + Math.sin(i * 1.5) * 0.3)}
              y={y + height * (0.2 + Math.cos(i * 2.1) * 0.3)}
              radius={3}
              fill="rgba(99, 102, 241, 0.4)"
            />
          ))}
        </Group>
      );

    case 'ghost-area':
      return (
        <Rect
          x={x}
          y={y}
          width={width}
          height={height}
          fill="rgba(99, 102, 241, 0.08)"
          stroke="rgba(99, 102, 241, 0.25)"
          strokeWidth={2}
          dash={[15, 8]}
          cornerRadius={5}
        />
      );

    case 'sealed-door':
      return (
        <Group x={x} y={y}>
          {/* Door frame */}
          <Rect width={width} height={GRID_SIZE * 0.6} fill="#2a1a10" stroke="#c9a227" strokeWidth={3} cornerRadius={3} />
          {/* Metal reinforcement */}
          <Line points={[5, 5, 5, GRID_SIZE * 0.6 - 5]} stroke="#4a3a2a" strokeWidth={3} />
          <Line points={[width - 5, 5, width - 5, GRID_SIZE * 0.6 - 5]} stroke="#4a3a2a" strokeWidth={3} />
          {/* Symbol */}
          <Text
            text={feature.symbol === 'fist' ? '✊' : feature.symbol === 'dagger' ? '🗡️' : '🛡️'}
            fontSize={18}
            x={width / 2 - 9}
            y={4}
          />
          {/* Keyhole glow */}
          <Circle x={width/2} y={GRID_SIZE * 0.4} radius={4} fill="rgba(201, 162, 39, 0.5)" />
        </Group>
      );

    case 'bunk':
      return (
        <Group x={x} y={y}>
          {/* Bed frame */}
          <Rect
            width={width}
            height={height}
            fill={feature.broken ? '#5a4530' : '#8b6914'}
            stroke={feature.broken ? '#4a3520' : '#6b5010'}
            strokeWidth={2}
          />
          {!feature.broken && (
            <>
              {/* Mattress */}
              <Rect x={3} y={3} width={width - 6} height={height - 6} fill="#7a6a5a" cornerRadius={3} />
              {/* Blanket */}
              <Rect x={4} y={4} width={width - 8} height={height - 8} fill="#6b8a6b" cornerRadius={2} />
              {/* Pillow */}
              <Rect x={5} y={5} width={width * 0.25} height={height - 10} fill="#d4c4a0" cornerRadius={3} />
            </>
          )}
          {feature.broken && (
            <>
              <Line points={[0, height/2, width, height/2]} stroke="#3a2510" strokeWidth={3} />
              <Line points={[width * 0.3, 0, width * 0.4, height]} stroke="#3a2510" strokeWidth={2} />
            </>
          )}
        </Group>
      );

    case 'weapon-rack':
      return (
        <Group x={x} y={y}>
          {/* Wooden frame */}
          <Rect width={width} height={height} fill="#8b6914" stroke="#6b5010" strokeWidth={2} cornerRadius={3} />
          {/* Horizontal bar */}
          <Line points={[4, height/2, width - 4, height/2]} stroke="#a0a0a0" strokeWidth={4} />
          {/* Weapons - sword */}
          <Line points={[width * 0.25, 4, width * 0.25, height - 4]} stroke="#c0c0c0" strokeWidth={3} />
          <Circle x={width * 0.25} y={height - 6} radius={4} fill="#8b6914" stroke="#c9a227" strokeWidth={1} />
          {/* Weapons - axe */}
          <Line points={[width * 0.5, 4, width * 0.5, height - 4]} stroke="#a0a0a0" strokeWidth={3} />
          <Rect x={width * 0.5 - 6} y={4} width={12} height={8} fill="#707070" />
          {/* Weapons - spear */}
          <Line points={[width * 0.75, 4, width * 0.75, height - 4]} stroke="#8b6914" strokeWidth={2} />
          <Circle x={width * 0.75} y={6} radius={3} fill="#c0c0c0" />
        </Group>
      );

    case 'footlocker':
      return (
        <Group x={x} y={y}>
          {/* Shadow */}
          <Rect x={2} y={2} width={width} height={height} fill="rgba(0,0,0,0.3)" cornerRadius={3} />
          {/* Chest body */}
          <Rect width={width} height={height} fill="#8b5a2b" stroke={feature.locked ? '#ffd700' : '#6b4a2a'} strokeWidth={feature.locked ? 3 : 2} cornerRadius={3} />
          {/* Lid highlight */}
          <Rect x={2} y={2} width={width - 4} height={height * 0.3} fill="#a67c52" cornerRadius={2} />
          {/* Metal bands */}
          <Line points={[0, height * 0.35, width, height * 0.35]} stroke="#707070" strokeWidth={3} />
          <Line points={[0, height * 0.7, width, height * 0.7]} stroke="#707070" strokeWidth={3} />
          {/* Lock */}
          {feature.locked && (
            <>
              <Rect x={width/2 - 5} y={height - 10} width={10} height={8} fill="#ffd700" cornerRadius={2} />
              <Circle x={width/2} y={height - 4} radius={3} fill="#c9a227" />
            </>
          )}
        </Group>
      );

    case 'tapestry':
      return (
        <Group x={x} y={y}>
          {/* Tapestry fabric */}
          <Rect width={12} height={height} fill="#8b3a50" stroke="#6b2a40" strokeWidth={2} />
          {/* Gold trim */}
          <Line points={[0, 0, 12, 0]} stroke="#c9a227" strokeWidth={2} />
          <Line points={[0, height, 12, height]} stroke="#c9a227" strokeWidth={2} />
          {/* Faded imagery - heraldic design */}
          <Rect x={2} y={height * 0.15} width={8} height={height * 0.25} fill="#a64060" />
          <Circle x={6} y={height * 0.5} radius={4} fill="#c9a227" />
          <Rect x={3} y={height * 0.65} width={6} height={height * 0.2} fill="#6b2a40" />
        </Group>
      );

    case 'grand-door':
      return (
        <Group x={x - width/4} y={y}>
          {/* Door frame */}
          <Rect width={width * 1.5} height={height} fill="#1a1510" stroke="#c9a227" strokeWidth={4} cornerRadius={5} />
          {/* Door panels */}
          <Rect x={10} y={10} width={width * 1.5 - 20} height={height - 20} fill="#2a1a10" cornerRadius={3} />
          {/* Central ornament */}
          <Circle x={width * 0.75} y={height * 0.4} radius={15} fill="#3a2a1a" stroke="#c9a227" strokeWidth={2} />
          {/* Inscription area */}
          <Rect x={width * 0.25} y={5} width={width} height={15} fill="rgba(201, 162, 39, 0.1)" />
        </Group>
      );

    case 'keyhole':
      return (
        <Group x={x} y={y}>
          <Circle radius={8} fill="#1a1510" stroke="#c9a227" strokeWidth={2} />
          <Rect x={-3} y={2} width={6} height={10} fill="#1a1510" />
          <Text
            text={feature.symbol === 'fist' ? '✊' : feature.symbol === 'dagger' ? '🗡' : '🛡'}
            fontSize={10}
            x={-5}
            y={-20}
          />
        </Group>
      );

    case 'inscription':
      return (
        <Group x={x - 80} y={y}>
          <Text
            text={feature.text}
            fontSize={9}
            fill="#c9a227"
            fontStyle="italic"
            width={160}
            align="center"
          />
        </Group>
      );

    default:
      return null;
    }
  } catch (error) {
    console.error('Error rendering feature:', feature.type, error);
    return null;
  }
}
