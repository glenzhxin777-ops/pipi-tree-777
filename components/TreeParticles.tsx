
import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { TreeMorphState } from '../types';
import { 
  PARTICLE_COUNT, 
  COLORS, 
  TREE_HEIGHT, 
  TREE_RADIUS, 
  SCATTER_RADIUS 
} from '../constants';

interface TreeParticlesProps {
  state: TreeMorphState;
}

const TreeParticles: React.FC<TreeParticlesProps> = ({ state }) => {
  const meshRef = useRef<THREE.Points>(null);
  const transitionRef = useRef(0);

  const { positions, colors, opacities, scatterPos, treePos } = useMemo(() => {
    const currentPos = new Float32Array(PARTICLE_COUNT * 3);
    const scatterPositions = new Float32Array(PARTICLE_COUNT * 3);
    const treePositions = new Float32Array(PARTICLE_COUNT * 3);
    const particleColors = new Float32Array(PARTICLE_COUNT * 3);
    const initialOpacities = new Float32Array(PARTICLE_COUNT);

    // Updated palette to White, Blue, and Green
    const palette = [
      new THREE.Color(COLORS.white),
      new THREE.Color(COLORS.blue),
      new THREE.Color(COLORS.green),
      new THREE.Color('#f0f9ff'), // Very light icy white/blue
      new THREE.Color('#dcfce7'), // Very light mint green
    ];

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      // Scatter Logic
      const rS = Math.pow(Math.random(), 0.5) * SCATTER_RADIUS;
      const thetaS = Math.random() * Math.PI * 2;
      const phiS = Math.acos(2 * Math.random() - 1);
      scatterPositions[i * 3] = rS * Math.sin(phiS) * Math.cos(thetaS);
      scatterPositions[i * 3 + 1] = rS * Math.sin(phiS) * Math.sin(thetaS);
      scatterPositions[i * 3 + 2] = rS * Math.cos(phiS);

      // Tree Shape Logic (Layered Spiral Mist)
      const verticalProgression = Math.pow(Math.random(), 1.5); // Density towards top
      const y = verticalProgression * TREE_HEIGHT - TREE_HEIGHT / 2;
      const normalizedY = 1 - (y + TREE_HEIGHT / 2) / TREE_HEIGHT;
      
      // Add spiraling and radial variation
      const spiralTurn = verticalProgression * Math.PI * 10;
      const angle = Math.random() * Math.PI * 2 + spiralTurn;
      const rT = normalizedY * TREE_RADIUS * (0.3 + 0.7 * Math.pow(Math.random(), 2));

      treePositions[i * 3] = rT * Math.cos(angle);
      treePositions[i * 3 + 1] = y;
      treePositions[i * 3 + 2] = rT * Math.sin(angle);

      // Color selection
      const color = palette[Math.floor(Math.random() * palette.length)].clone();
      
      // Gradually make the top whiter
      if (normalizedY < 0.25) {
        color.lerp(new THREE.Color(COLORS.white), 0.6);
      }
      
      particleColors[i * 3] = color.r;
      particleColors[i * 3 + 1] = color.g;
      particleColors[i * 3 + 2] = color.b;
      initialOpacities[i] = Math.random();
    }

    return { 
      positions: currentPos, 
      colors: particleColors, 
      opacities: initialOpacities,
      scatterPos: scatterPositions, 
      treePos: treePositions 
    };
  }, []);

  useFrame((sceneState, delta) => {
    if (!meshRef.current) return;
    
    const targetValue = state === TreeMorphState.TREE_SHAPE ? 1 : 0;
    transitionRef.current = THREE.MathUtils.lerp(transitionRef.current, targetValue, delta * 1.8);

    const posAttr = meshRef.current.geometry.attributes.position.array as Float32Array;
    const t = transitionRef.current;

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const idx = i * 3;
      // Morphing
      posAttr[idx] = THREE.MathUtils.lerp(scatterPos[idx], treePos[idx], t);
      posAttr[idx + 1] = THREE.MathUtils.lerp(scatterPos[idx + 1], treePos[idx + 1], t);
      posAttr[idx + 2] = THREE.MathUtils.lerp(scatterPos[idx + 2], treePos[idx + 2], t);

      // Add a drift/shimmer
      const time = sceneState.clock.elapsedTime;
      const shimmerFactor = Math.sin(time * 2 + i) * 0.02;
      posAttr[idx] += shimmerFactor;
      posAttr[idx + 2] += shimmerFactor;
    }
    
    meshRef.current.geometry.attributes.position.needsUpdate = true;
    meshRef.current.rotation.y += delta * 0.12;
  });

  return (
    <points ref={meshRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={PARTICLE_COUNT}
          array={positions}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-color"
          count={PARTICLE_COUNT}
          array={colors}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.08}
        vertexColors
        transparent
        opacity={0.85}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
        sizeAttenuation={true}
      />
    </points>
  );
};

export default TreeParticles;
