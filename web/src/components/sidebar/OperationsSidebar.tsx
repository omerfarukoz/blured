import React from 'react';
import type { Cargo, Task, Vehicle } from '../../types/fleet';
import { FleetStatusSection } from './FleetStatusSection';
import { TasksAndCargosSection } from './TasksAndCargosSection';

interface OperationsSidebarProps {
  vehicles: Vehicle[];
  cargos: Cargo[];
  tasks: Task[];
  selectedTaskId: string | null;
  onSelectTask: (taskId: string) => void;
}

export const OperationsSidebar: React.FC<OperationsSidebarProps> = ({
  vehicles,
  cargos,
  tasks,
  selectedTaskId,
  onSelectTask,
}) => {
  return (
    <aside className="flex h-full w-full flex-col gap-2.5 overflow-hidden">
      <FleetStatusSection vehicles={vehicles} />
      <TasksAndCargosSection
        vehicles={vehicles}
        cargos={cargos}
        tasks={tasks}
        selectedTaskId={selectedTaskId}
        onSelectTask={onSelectTask}
      />
    </aside>
  );
};
