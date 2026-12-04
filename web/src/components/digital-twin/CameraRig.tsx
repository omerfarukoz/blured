import React, { useEffect, useRef } from 'react';
import { useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';

interface CameraRigProps {
  viewMode: '3d' | '2d';
  zoomPercent: number;
  resetSignal: number;
}

export const CameraRig: React.FC<CameraRigProps> = ({
  viewMode,
  zoomPercent,
  resetSignal,
}) => {
  const { camera } = useThree();
  const controlsRef = useRef<OrbitControlsImpl | null>(null);

  useEffect(() => {
    const distanceFactor = 1.6 - (zoomPercent / 100) * 0.9;
    if (viewMode === '2d') {
      camera.position.set(0, 12 * distanceFactor, 0.01);
    } else {
      camera.position.set(
        -7.2 * distanceFactor,
        7.5 * distanceFactor,
        7.8 * distanceFactor,
      );
    }
    camera.lookAt(0, 0, 0);
    if (controlsRef.current) {
      controlsRef.current.target.set(0, 0, 0);
      controlsRef.current.update();
    }
  }, [viewMode, zoomPercent, resetSignal, camera]);

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.08}
      enableRotate={viewMode === '3d'}
      minDistance={4}
      maxDistance={22}
      maxPolarAngle={Math.PI / 2 - 0.08}
    />
  );
};
