
import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { SNOWFLAKE_COUNT, COLORS } from '../constants';

const Snow: React.FC = () => {
  const meshRef = useRef<THREE.Points>(null);
  
  // Spatial boundary for the expansive background
  const RANGE = 140; // Slightly larger range for more depth
  const HALF_RANGE = RANGE / 2;

  // Create a procedural circular glow texture for "glowing particles"
  const glowTexture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
      gradient.addColorStop(0, 'rgba(255, 255, 255, 1)');
      gradient.addColorStop(0.2, 'rgba(255, 255, 255, 0.8)');
      gradient.addColorStop(0.5, 'rgba(255, 255, 255, 0.3)');
      gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, 64, 64);
    }
    const texture = new THREE.CanvasTexture(canvas);
    return texture;
  }, []);

  const particles = useMemo(() => {
    const positions = new Float32Array(SNOWFLAKE_COUNT * 3);
    const colors = new Float32Array(SNOWFLAKE_COUNT * 3);
    const velocities = new Float32Array(SNOWFLAKE_COUNT);

    const palette = [
      new THREE.Color(COLORS.blue), 
      new THREE.Color(COLORS.pink),
      new THREE.Color(COLORS.green),
      new THREE.Color(COLORS.gold)
    ];

    for (let i = 0; i < SNOWFLAKE_COUNT; i++) {
      positions[i * 3] = (Math.random() - 0.5) * RANGE;
      positions[i * 3 + 1] = (Math.random() - 0.5) * RANGE;
      positions[i * 3 + 2] = (Math.random() - 0.5) * RANGE;

      const color = palette[Math.floor(Math.random() * palette.length)];
      colors[i * 3] = color.r;
      colors[i * 3 + 1] = color.g;
      colors[i * 3 + 2] = color.b;

      velocities[i] = 0.01 + Math.random() * 0.05;
    }
    return { positions, colors, velocities };
  }, []);

  useFrame((state) => {
    if (!meshRef.current) return;
    const pos = meshRef.current.geometry.attributes.position.array as Float32Array;

    for (let i = 0; i < SNOWFLAKE_COUNT; i++) {
      // Gentle downward motion
      pos[i * 3 + 1] -= particles.velocities[i];
      // Subtle wind sway
      pos[i * 3] += Math.sin(state.clock.elapsedTime * 0.15 + i) * 0.012;

      // Wrap around logic with expanded bounds
      if (pos[i * 3 + 1] < -HALF_RANGE) {
        pos[i * 3 + 1] = HALF_RANGE;
      }
      if (pos[i * 3] < -HALF_RANGE) pos[i * 3] = HALF_RANGE;
      if (pos[i * 3] > HALF_RANGE) pos[i * 3] = -HALF_RANGE;
    }
    meshRef.current.geometry.attributes.position.needsUpdate = true;
  });

  return (
    <points ref={meshRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={SNOWFLAKE_COUNT}
          array={particles.positions}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-color"
          count={SNOWFLAKE_COUNT}
          array={particles.colors}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={1.5} // Reduced size by half (from 3.0 back to 1.5)
        vertexColors
        transparent
        map={glowTexture}
        alphaTest={0.001}
        opacity={0.5}
        sizeAttenuation
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  );
};

export default Snow;
