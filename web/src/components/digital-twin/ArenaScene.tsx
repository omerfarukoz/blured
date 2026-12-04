import React from 'react';
import { Line } from '@react-three/drei';
import { PALETTE } from '../../constants/arena';
import type {
  Cargo,
  RegisterObjectPayload,
  Task,
  UnknownObject,
  Vehicle,
} from '../../types/fleet';
import { ArenaPlatform } from './ArenaPlatform';
import { CameraRig } from './CameraRig';
import { CargoModel } from './CargoModel';
import { UnknownObjectModel } from './UnknownObjectModel';
import { VehicleModel } from './VehicleModel';

interface ArenaSceneProps {
  vehicles: Vehicle[];
  cargos: Cargo[];
  unknownObjects: UnknownObject[];
  tasks: Task[];
  selectedTaskId: string | null;
  showLabels: boolean;
  viewMode: '3d' | '2d';
  zoomPercent: number;
  resetSignal: number;
  activeUnknownId: string | null;
  onOpenUnknownPopover: (id: string) => void;
  onCloseUnknownPopover: () => void;
  onRegisterUnknownObject: (
    unknownId: string,
    payload: RegisterObjectPayload,
  ) => Promise<void> | void;
}

export const ArenaScene: React.FC<ArenaSceneProps> = ({
  vehicles,
  cargos,
  unknownObjects,
  tasks,
  selectedTaskId,
  showLabels,
  viewMode,
  zoomPercent,
  resetSignal,
  activeUnknownId,
  onOpenUnknownPopover,
  onCloseUnknownPopover,
  onRegisterUnknownObject,
}) => {
  return (
    <>
      <color attach="background" args={[PALETTE.obsidian]} />
      <fog attach="fog" args={[PALETTE.obsidian, 16, 32]} />

      {/* Clean neutral studio lighting with subtle plum fill */}
      <ambientLight intensity={0.8} color="#fafafa" />
      <directionalLight
        position={[7, 12, 6]}
        intensity={1.25}
        color="#ffffff"
        castShadow
        shadow-mapSize={[1024, 1024]}
      />
      <pointLight position={[-5, 6, -4]} intensity={0.6} color={PALETTE.mauve} />

      <ArenaPlatform />

      {/* Routes — guard against empty/single-point routes from backend */}
      {tasks
        .filter((task) => Array.isArray(task.route) && task.route.length >= 2)
        .map((task) => (
          <Line
            key={task.id}
            points={task.route}
            color={task.color}
            lineWidth={selectedTaskId === task.id ? 3.2 : 1.8}
            transparent
            opacity={selectedTaskId === task.id ? 0.98 : 0.72}
          />
        ))}

      {/* Vehicles */}
      {vehicles.map((vehicle) => (
        <VehicleModel
          key={vehicle.id}
          vehicle={vehicle}
          showLabels={showLabels}
        />
      ))}

      {/* Cargos */}
      {cargos.map((cargo) => (
        <CargoModel key={cargo.id} cargo={cargo} showLabels={showLabels} />
      ))}

      {/* Unknown Objects */}
      {unknownObjects.map((obj) => (
        <UnknownObjectModel
          key={obj.id}
          obj={obj}
          isPopoverOpen={activeUnknownId === obj.id}
          onOpenPopover={() => onOpenUnknownPopover(obj.id)}
          onClosePopover={onCloseUnknownPopover}
          onRegister={(payload) => onRegisterUnknownObject(obj.id, payload)}
        />
      ))}

      <CameraRig
        viewMode={viewMode}
        zoomPercent={zoomPercent}
        resetSignal={resetSignal}
      />
    </>
  );
};
