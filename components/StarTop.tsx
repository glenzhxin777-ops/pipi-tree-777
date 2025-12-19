
import React, { useMemo } from 'react';
import { Float, Sparkles } from '@react-three/drei';
import { COLORS, TREE_HEIGHT } from '../constants';
import * as THREE from 'three';

const StarTop: React.FC<{ visible: boolean }> = ({ visible }) => {
  if (!visible) return null;

  // Create a 5-pointed star shape
  const starShape = useMemo(() => {
    const shape = new THREE.Shape();
    const points = 5;
    const outerRadius = 0.5;
    const innerRadius = 0.22;
    
    for (let i = 0; i < points * 2; i++) {
      const radius = i % 2 === 0 ? outerRadius : innerRadius;
      const angle = (i / (points * 2)) * Math.PI * 2 - Math.PI / 2;
      const x = Math.cos(angle) * radius;
      const y = Math.sin(angle) * radius;
      if (i === 0) shape.moveTo(x, y);
      else shape.lineTo(x, y);
    }
    shape.closePath();
    return shape;
  }, []);

  return (
    <group position={[0, TREE_HEIGHT / 2 + 0.5, 0]}>
      <Float speed={2.5} rotationIntensity={0.8} floatIntensity={0.4}>
        {/* Main Pink Star */}
        <mesh>
          <shapeGeometry args={[starShape]} />
          <meshStandardMaterial 
            color={COLORS.pink} 
            emissive={COLORS.pink} 
            emissiveIntensity={8} 
            side={THREE.DoubleSide}
          />
        </mesh>
        
        {/* Glowing aura for the star */}
        <mesh scale={1.2}>
          <shapeGeometry args={[starShape]} />
          <meshBasicMaterial 
            color={COLORS.pink} 
            transparent 
            opacity={0.3} 
            side={THREE.DoubleSide}
          />
        </mesh>

        {/* Cinematic Lens Flare cross effect */}
        {[0, Math.PI / 2].map((rotation, i) => (
          <mesh key={i} rotation={[0, 0, rotation]}>
            <planeGeometry args={[2.5, 0.03]} />
            <meshBasicMaterial color={COLORS.pink} transparent opacity={0.5} side={THREE.DoubleSide} />
          </mesh>
        ))}

        {/* Outer Soft Glow Halo */}
        <mesh>
          <sphereGeometry args={[0.6, 32, 32]} />
          <meshBasicMaterial color={COLORS.pink} transparent opacity={0.1} />
        </mesh>

        <pointLight intensity={8} distance={15} color={COLORS.pink} />
        <Sparkles count={30} scale={1.5} size={3} speed={0.6} color={COLORS.pink} />
      </Float>
    </group>
  );
};

export default StarTop;
