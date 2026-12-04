import { useState } from 'react';
import { OverheadCameraPanel } from './components/camera/OverheadCameraPanel';
import { DigitalTwinPanel } from './components/digital-twin/DigitalTwinPanel';
import { TopBar } from './components/layout/TopBar';
import { OperationsSidebar } from './components/sidebar/OperationsSidebar';
import { ToastBanner } from './components/ui/ToastBanner';
import { useFleetData } from './hooks/useFleetData';

export function App() {
  const {
    vehicles,
    cargos,
    unknownObjects,
    tasks,
    selectedTaskId,
    connectionStatus,
    isLoading,
    toastMessage,
    cameraStreamUrl,
    toggleTaskSelection,
    clearTaskSelection,
    registerUnknownObject,
    refetch,
  } = useFleetData();

  const [isCameraExpanded, setIsCameraExpanded] = useState(false);

  return (
    <div className="analog-grain flex h-screen w-screen flex-col overflow-hidden bg-[var(--surface-canvas)] text-[var(--ink-primary)]">
      <TopBar
        connectionStatus={connectionStatus}
        isLoading={isLoading}
        vehicleCount={vehicles.length}
        unknownCount={unknownObjects.length}
        onRefetch={refetch}
      />

      {/* 2-Part Split Workspace */}
      <main className="grid min-h-0 flex-1 grid-cols-1 gap-3 p-3 lg:grid-cols-12">
        {/* PART 1 (LEFT): 3D Digital Twin + Single Overhead Camera */}
        <div className="flex min-h-0 flex-col gap-3 lg:col-span-8 xl:col-span-9">
          {!isCameraExpanded && (
            <div className="min-h-0 flex-[1.75]">
              <DigitalTwinPanel
                vehicles={vehicles}
                cargos={cargos}
                unknownObjects={unknownObjects}
                tasks={tasks}
                selectedTaskId={selectedTaskId}
                onClearTaskSelection={clearTaskSelection}
                onRegisterUnknownObject={registerUnknownObject}
              />
            </div>
          )}

          <div className="min-h-0 flex-1">
            <OverheadCameraPanel
              streamUrl={cameraStreamUrl}
              isExpanded={isCameraExpanded}
              onToggleExpand={() => setIsCameraExpanded((prev) => !prev)}
            />
          </div>
        </div>

        {/* PART 2 (RIGHT): Fleet Status + Tasks & Cargos */}
        <div className="min-h-0 lg:col-span-4 xl:col-span-3">
          <OperationsSidebar
            vehicles={vehicles}
            cargos={cargos}
            tasks={tasks}
            selectedTaskId={selectedTaskId}
            onSelectTask={toggleTaskSelection}
          />
        </div>
      </main>

      <ToastBanner message={toastMessage} />
    </div>
  );
}

export default App;
