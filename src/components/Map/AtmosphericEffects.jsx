import { useRef, useEffect, useState } from 'react';
import { Group, Circle, Rect, Line } from 'react-konva';

// Dynamic lighting from light sources
export function DynamicLighting({ features, gridSize, mapWidth, mapHeight }) {
  const [flickerPhase, setFlickerPhase] = useState(0);

  // Animate flicker
  useEffect(() => {
    const interval = setInterval(() => {
      setFlickerPhase(prev => (prev + 1) % 100);
    }, 100);
    return () => clearInterval(interval);
  }, []);

  const lightSources = features?.filter(f =>
    (f.type === 'brazier' && f.lit) || f.type === 'torch'
  ) || [];

  if (lightSources.length === 0) return null;

  return (
    <Group listening={false}>
      {lightSources.map((source, i) => {
        const x = source.x * gridSize;
        const y = source.y * gridSize;
        const baseRadius = (source.lightRadius || 3) * gridSize;

        // Create flicker effect
        const flicker = Math.sin((flickerPhase + i * 30) * 0.1) * 0.15 + 0.85;
        const radius = baseRadius * flicker;

        return (
          <Group key={`light-${i}`}>
            {/* Outer glow */}
            <Circle
              x={x}
              y={y}
              radius={radius * 1.5}
              fillRadialGradientStartPoint={{ x: 0, y: 0 }}
              fillRadialGradientEndPoint={{ x: 0, y: 0 }}
              fillRadialGradientStartRadius={0}
              fillRadialGradientEndRadius={radius * 1.5}
              fillRadialGradientColorStops={[
                0, 'rgba(255, 147, 41, 0.15)',
                0.4, 'rgba(255, 107, 53, 0.08)',
                1, 'transparent'
              ]}
            />
            {/* Inner glow */}
            <Circle
              x={x}
              y={y}
              radius={radius * 0.8}
              fillRadialGradientStartPoint={{ x: 0, y: 0 }}
              fillRadialGradientEndPoint={{ x: 0, y: 0 }}
              fillRadialGradientStartRadius={0}
              fillRadialGradientEndRadius={radius * 0.8}
              fillRadialGradientColorStops={[
                0, 'rgba(255, 200, 100, 0.25)',
                0.5, 'rgba(255, 147, 41, 0.1)',
                1, 'transparent'
              ]}
            />
          </Group>
        );
      })}
    </Group>
  );
}

// Floating dust particles
export function DustParticles({ mapWidth, mapHeight, gridSize, features }) {
  const [particles, setParticles] = useState([]);
  const frameRef = useRef(0);

  // Find lit areas for particle spawning
  const litAreas = features?.filter(f =>
    (f.type === 'brazier' && f.lit) || f.type === 'torch'
  ) || [];

  // Initialize and animate particles
  useEffect(() => {
    // Create initial particles
    const initialParticles = [];
    const particleCount = Math.min(30, Math.floor((mapWidth * mapHeight) / 15000));

    for (let i = 0; i < particleCount; i++) {
      initialParticles.push({
        id: i,
        x: Math.random() * mapWidth,
        y: Math.random() * mapHeight,
        vx: (Math.random() - 0.5) * 0.3,
        vy: -Math.random() * 0.2 - 0.1,
        size: 1 + Math.random() * 2,
        opacity: 0.2 + Math.random() * 0.3,
        phase: Math.random() * Math.PI * 2
      });
    }
    setParticles(initialParticles);

    // Animation loop
    const animate = () => {
      setParticles(prev => prev.map(p => {
        let newX = p.x + p.vx + Math.sin(frameRef.current * 0.02 + p.phase) * 0.2;
        let newY = p.y + p.vy;

        // Wrap around
        if (newY < 0) newY = mapHeight;
        if (newX < 0) newX = mapWidth;
        if (newX > mapWidth) newX = 0;

        // Vary opacity based on proximity to light sources
        let opacity = p.opacity * 0.5;
        for (const light of litAreas) {
          const lx = light.x * gridSize;
          const ly = light.y * gridSize;
          const dist = Math.sqrt((newX - lx) ** 2 + (newY - ly) ** 2);
          const lightRadius = (light.lightRadius || 3) * gridSize;
          if (dist < lightRadius) {
            opacity = Math.max(opacity, p.opacity * (1 - dist / lightRadius));
          }
        }

        return { ...p, x: newX, y: newY, currentOpacity: opacity };
      }));
      frameRef.current++;
    };

    const interval = setInterval(animate, 50);
    return () => clearInterval(interval);
  }, [mapWidth, mapHeight, gridSize, litAreas.length]);

  return (
    <Group listening={false}>
      {particles.map(p => (
        <Circle
          key={p.id}
          x={p.x}
          y={p.y}
          radius={p.size}
          fill={`rgba(255, 240, 220, ${p.currentOpacity || p.opacity * 0.3})`}
        />
      ))}
    </Group>
  );
}

// Corner fog wisps
export function FogWisps({ mapWidth, mapHeight }) {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setPhase(prev => (prev + 1) % 360);
    }, 100);
    return () => clearInterval(interval);
  }, []);

  const wisps = [
    { x: 0, y: 0, anchor: 'tl' },
    { x: mapWidth, y: 0, anchor: 'tr' },
    { x: 0, y: mapHeight, anchor: 'bl' },
    { x: mapWidth, y: mapHeight, anchor: 'br' },
  ];

  return (
    <Group listening={false}>
      {wisps.map((wisp, i) => {
        const offset = Math.sin((phase + i * 90) * 0.02) * 20;
        const opacity = 0.15 + Math.sin((phase + i * 45) * 0.015) * 0.05;

        return (
          <Circle
            key={i}
            x={wisp.x + (wisp.anchor.includes('l') ? offset : -offset)}
            y={wisp.y + (wisp.anchor.includes('t') ? offset : -offset)}
            radius={80}
            fillRadialGradientStartPoint={{ x: 0, y: 0 }}
            fillRadialGradientEndPoint={{ x: 0, y: 0 }}
            fillRadialGradientStartRadius={0}
            fillRadialGradientEndRadius={80}
            fillRadialGradientColorStops={[
              0, `rgba(100, 100, 120, ${opacity})`,
              0.5, `rgba(80, 80, 100, ${opacity * 0.5})`,
              1, 'transparent'
            ]}
          />
        );
      })}
    </Group>
  );
}

// Ambient shadow overlay for dungeon atmosphere
export function AmbientShadows({ mapWidth, mapHeight }) {
  return (
    <Group listening={false}>
      {/* Edge vignette */}
      <Rect
        x={0}
        y={0}
        width={mapWidth}
        height={mapHeight}
        fillRadialGradientStartPoint={{ x: mapWidth / 2, y: mapHeight / 2 }}
        fillRadialGradientEndPoint={{ x: mapWidth / 2, y: mapHeight / 2 }}
        fillRadialGradientStartRadius={0}
        fillRadialGradientEndRadius={Math.max(mapWidth, mapHeight) * 0.6}
        fillRadialGradientColorStops={[
          0, 'transparent',
          0.6, 'transparent',
          0.85, 'rgba(0, 0, 10, 0.3)',
          1, 'rgba(0, 0, 10, 0.5)'
        ]}
      />
    </Group>
  );
}
