import React, { useEffect, useState } from 'react';
import { Maximize2, Minimize2, RotateCcw } from 'lucide-react';
import { PanelFrame } from '../ui/PanelFrame';

interface OverheadCameraPanelProps {
  streamUrl: string | null;
  isExpanded: boolean;
  onToggleExpand: () => void;
}

/**
 * Single Overhead Camera feed panel.
 * Displays the live MJPEG / HTTP camera stream configured via VITE_CAMERA_STREAM_URL.
 */
export const OverheadCameraPanel: React.FC<OverheadCameraPanelProps> = ({
  streamUrl,
  isExpanded,
  onToggleExpand,
}) => {
  const [streamFailed, setStreamFailed] = useState(false);
  const [retryKey, setRetryKey] = useState(0);
  const [clock, setClock] = useState(() =>
    new Date().toLocaleTimeString('tr-TR', { hour12: false }),
  );

  useEffect(() => {
    const timer = window.setInterval(() => {
      setClock(new Date().toLocaleTimeString('tr-TR', { hour12: false }));
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    setStreamFailed(false);
  }, [streamUrl]);

  const handleRetry = () => {
    setStreamFailed(false);
    setRetryKey((k) => k + 1);
  };

  const showStream = Boolean(streamUrl) && !streamFailed;

  return (
    <PanelFrame
      title="Üst Kamera"
      subtitle={showStream ? 'Canlı yayın' : 'Yayın bekleniyor'}
      headerRight={
        <div className="flex items-center gap-2.5">
          <span className="font-mono-num text-[11px] text-[var(--ink-dim)]">
            {clock}
          </span>

          <button
            type="button"
            onClick={onToggleExpand}
            title={isExpanded ? 'Küçült' : 'Büyüt'}
            className="cursor-pointer p-1 text-[var(--ink-muted)] transition hover:text-[var(--ink-primary)]"
          >
            {isExpanded ? (
              <Minimize2 className="h-3.5 w-3.5" />
            ) : (
              <Maximize2 className="h-3.5 w-3.5" />
            )}
          </button>
        </div>
      }
    >
      <div className="relative flex flex-1 items-center justify-center overflow-hidden bg-[var(--surface-canvas)] p-2.5">
        {showStream && streamUrl ? (
          <img
            key={retryKey}
            src={streamUrl}
            alt="Üst kamera canlı yayını"
            onError={() => setStreamFailed(true)}
            className="h-full max-h-full w-full border border-[var(--border-subtle)] object-contain"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2.5 border border-[var(--border-subtle)] text-center">
            <p className="text-[14px] text-[var(--ink-muted)]">
              {streamUrl
                ? 'Kamera yayınına bağlanılamadı.'
                : 'Kamera yayın adresi (VITE_CAMERA_STREAM_URL) tanımlanmadı.'}
            </p>
            {streamUrl && (
              <button
                type="button"
                onClick={handleRetry}
                className="flex cursor-pointer items-center gap-1.5 border border-[var(--border-default)] px-3 py-1 text-[12px] tracking-[0.06em] text-[var(--ink-secondary)] uppercase transition hover:border-[var(--palette-paper)] hover:text-[var(--ink-primary)]"
              >
                <RotateCcw className="h-3 w-3" />
                Tekrar Dene
              </button>
            )}
          </div>
        )}
      </div>
    </PanelFrame>
  );
};
