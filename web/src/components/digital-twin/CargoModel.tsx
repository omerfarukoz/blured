import React, { useMemo } from 'react';
import { Html } from '@react-three/drei';
import type { Cargo } from '../../types/fleet';
import { getArucoCrateTexture } from '../../utils/arucoTexture';

interface CargoModelProps {
  cargo: Cargo;
  showLabels: boolean;
}

export const CargoModel: React.FC<CargoModelProps> = ({
  cargo,
  showLabels,
}) => {
  const texture = useMemo(
    () => getArucoCrateTexture(cargo.arucoId),
    [cargo.arucoId],
  );

  return (
    <group position={[cargo.position[0], 0.42, cargo.position[2]]}>
      <mesh castShadow receiveShadow>
        <boxGeometry args={[0.84, 0.84, 0.84]} />
        <meshStandardMaterial map={texture} roughness={0.68} metalness={0.04} />
      </mesh>

      {showLabels && (
        <Html
          position={[0, 0.72, 0]}
          center
          distanceFactor={12}
          style={{ pointerEvents: 'none' }}
        >
          <div className="border border-[var(--border-default)] bg-[var(--surface-canvas)]/90 px-2 py-0.5 text-[10px] whitespace-nowrap text-[var(--ink-secondary)]">
            {cargo.name} · <span className="font-mono-num">{cargo.weightKg} kg</span>
          </div>
        </Html>
      )}
    </group>
  );
};
