import React from 'react';
import { Line } from '@react-three/drei';
import { ARENA_DIMENSIONS, PALETTE } from '../../constants/arena';

export const ArenaPlatform: React.FC = () => {
  const { width, depth } = ARENA_DIMENSIONS;
  const halfW = width / 2;
  const halfD = depth / 2;

  return (
    <group>
      {/* Matte warm-espresso tabletop slab */}
      <mesh position={[0, -0.14, 0]} receiveShadow>
        <boxGeometry args={[width + 0.5, 0.28, depth + 0.5]} />
        <meshStandardMaterial
          color="#181416"
          roughness={0.85}
          metalness={0.12}
        />
      </mesh>

      {/* Quiet warm-silver hairline perimeter */}
      <Line
        points={[
          [-halfW, 0.012, -halfD],
          [halfW, 0.012, -halfD],
          [halfW, 0.012, halfD],
          [-halfW, 0.012, halfD],
          [-halfW, 0.012, -halfD],
        ]}
        color={PALETTE.silver}
        lineWidth={1.2}
        transparent
        opacity={0.55}
      />

      {/* Subtle architectural grid */}
      <gridHelper
        args={[width, 14, '#2f292c', '#211d1f']}
        position={[0, 0.005, 0]}
        scale={[1, 1, depth / width]}
      />

      {/* Minimalist matte legs */}
      {(
        [
          [-halfW + 0.2, -1.35, -halfD + 0.2],
          [halfW - 0.2, -1.35, -halfD + 0.2],
          [-halfW + 0.2, -1.35, halfD - 0.2],
          [halfW - 0.2, -1.35, halfD - 0.2],
        ] as [number, number, number][]
      ).map((pos, idx) => (
        <mesh key={idx} position={pos}>
          <boxGeometry args={[0.24, 2.2, 0.24]} />
          <meshStandardMaterial
            color="#1c181a"
            roughness={0.88}
            metalness={0.15}
          />
        </mesh>
      ))}
    </group>
  );
};
