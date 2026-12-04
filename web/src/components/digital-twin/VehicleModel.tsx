import React from 'react';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { PALETTE } from '../../constants/arena';
import type { Vehicle } from '../../types/fleet';

interface VehicleModelProps {
  vehicle: Vehicle;
  showLabels: boolean;
}

export const VehicleModel: React.FC<VehicleModelProps> = ({
  vehicle,
  showLabels,
}) => {
  const isAttention = vehicle.status === 'error';
  const accent = isAttention ? PALETTE.attention : PALETTE.paper;

  return (
    <group
      position={[vehicle.position[0], 0.22, vehicle.position[2]]}
      rotation={[0, vehicle.rotation, 0]}
    >
      {/* Main matte charcoal chassis */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[0.92, 0.34, 0.72]} />
        <meshStandardMaterial
          color={PALETTE.charcoal}
          roughness={0.55}
          metalness={0.35}
        />
      </mesh>

      {/* Upper deck */}
      <mesh position={[0, 0.24, 0]} castShadow>
        <boxGeometry args={[0.66, 0.16, 0.54]} />
        <meshStandardMaterial
          color={PALETTE.graphite}
          roughness={0.5}
          metalness={0.3}
        />
      </mesh>

      {/* LiDAR dome */}
      <mesh position={[0.1, 0.38, 0]} castShadow>
        <cylinderGeometry args={[0.13, 0.15, 0.12, 20]} />
        <meshStandardMaterial
          color={PALETTE.obsidian}
          emissive={accent}
          emissiveIntensity={0.28}
          roughness={0.35}
        />
      </mesh>

      {/* Front warm light bar */}
      <mesh position={[0.47, 0.02, 0]}>
        <boxGeometry args={[0.04, 0.08, 0.5]} />
        <meshStandardMaterial
          color={accent}
          emissive={accent}
          emissiveIntensity={1.15}
        />
      </mesh>

      {/* 4 Wheels */}
      {(
        [
          [-0.28, -0.11, 0.38],
          [0.28, -0.11, 0.38],
          [-0.28, -0.11, -0.38],
          [0.28, -0.11, -0.38],
        ] as [number, number, number][]
      ).map((pos, idx) => (
        <mesh key={idx} position={pos} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.13, 0.13, 0.1, 16]} />
          <meshStandardMaterial color={PALETTE.obsidian} roughness={0.92} />
        </mesh>
      ))}

      {/* Subtle floor ring */}
      <mesh position={[0, -0.205, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.56, 0.61, 32]} />
        <meshBasicMaterial
          color={accent}
          transparent
          opacity={0.42}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Quiet editorial label */}
      {showLabels && (
        <Html
          position={[0, 0.82, 0]}
          center
          distanceFactor={11}
          style={{ pointerEvents: 'none' }}
        >
          <div className="flex flex-col items-center gap-1 select-none">
            <div
              className={`border px-2 py-0.5 text-[11px] font-medium whitespace-nowrap shadow-md ${
                isAttention
                  ? 'border-[var(--status-attention-border)] bg-[var(--status-attention-bg)] text-[var(--status-attention)]'
                  : 'border-[var(--border-strong)] bg-[var(--surface-canvas)]/95 text-[var(--ink-primary)]'
              }`}
            >
              {vehicle.name}
              {isAttention && ' · Uyarı'}
            </div>
          </div>
        </Html>
      )}
    </group>
  );
};
