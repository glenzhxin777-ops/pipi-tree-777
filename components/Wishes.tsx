
import React, { useMemo } from 'react';
import { Wish } from '../types';
import { COLORS } from '../constants';
import { Float, Text } from '@react-three/drei';
import * as THREE from 'three';

interface WishesProps {
  wishes: Wish[];
}

const Wishes: React.FC<WishesProps> = ({ wishes }) => {
  // Create a simple star shape
  const starShape = useMemo(() => {
    const shape = new THREE.Shape();
    const points = 5;
    const outerRadius = 0.2;
    const innerRadius = 0.08;
    
    for (let i = 0; i < points * 2; i++) {
      const radius = i % 2 === 0 ? outerRadius : innerRadius;
      const angle = (i / (points * 2)) * Math.PI * 2;
      const x = Math.cos(angle) * radius;
      const y = Math.sin(angle) * radius;
      if (i === 0) shape.moveTo(x, y);
      else shape.lineTo(x, y);
    }
    shape.closePath();
    return shape;
  }, []);

  return (
    <group>
      {wishes.map((wish) => (
        <group key={wish.id} position={wish.position}>
          <Float speed={3} rotationIntensity={1} floatIntensity={0.5}>
            {/* The Star Marker */}
            <mesh>
              <shapeGeometry args={[starShape]} />
              <meshStandardMaterial 
                color={COLORS.pink} 
                emissive={COLORS.pink} 
                emissiveIntensity={6} 
                side={THREE.DoubleSide}
              />
            </mesh>
            {/* Wish Text */}
            <Text
              position={[0, 0.4, 0]}
              fontSize={0.12}
              color="white"
              anchorX="center"
              anchorY="middle"
              maxWidth={1.5}
              outlineWidth={0.01}
              outlineColor="#000000"
            >
              {wish.text}
            </Text>
          </Float>
        </group>
      ))}
    </group>
  );
};

export default Wishes;
