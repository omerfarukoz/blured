import React, { useEffect, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { Plus, X } from 'lucide-react';
import { PALETTE } from '../../constants/arena';
import type { RegisterObjectPayload, UnknownObject } from '../../types/fleet';

interface UnknownObjectModelProps {
  obj: UnknownObject;
  isPopoverOpen: boolean;
  onOpenPopover: () => void;
  onClosePopover: () => void;
  onRegister: (payload: RegisterObjectPayload) => Promise<void> | void;
}

export const UnknownObjectModel: React.FC<UnknownObjectModelProps> = ({
  obj,
  isPopoverOpen,
  onOpenPopover,
  onClosePopover,
  onRegister,
}) => {
  const [hovered, setHovered] = useState(false);
  const [entityType, setEntityType] = useState<'vehicle' | 'cargo'>('cargo');
  const [name, setName] = useState('');
  const [weightKg, setWeightKg] = useState('4.5');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const meshRef = useRef<THREE.Mesh>(null);

  // Reset cursor if this unknown object unmounts while hovered (e.g. right after registration)
  useEffect(() => {
    return () => {
      document.body.style.cursor = 'auto';
    };
  }, []);

  useFrame((state) => {
    if (meshRef.current) {
      const breath = 1 + Math.sin(state.clock.elapsedTime * 2.2) * 0.025;
      meshRef.current.scale.set(breath, breath, breath);
    }
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed || isSubmitting) return;

    setIsSubmitting(true);
    try {
      if (entityType === 'vehicle') {
        await onRegister({ type: 'vehicle', name: trimmed });
      } else {
        const parsed = parseFloat(weightKg);
        await onRegister({
          type: 'cargo',
          name: trimmed,
          weightKg: Number.isFinite(parsed) && parsed > 0 ? parsed : 1.0,
        });
      }
      onClosePopover();
    } catch {
      // Error toast is surfaced by the data hook; keep form open for retry
    } finally {
      setIsSubmitting(false);
    }
  };

  const [sx, sy, sz] = obj.estimatedSize;

  return (
    <group position={[obj.position[0], sy / 2 + 0.02, obj.position[2]]}>
      {/* Velvety plum translucent unknown volume */}
      <mesh
        ref={meshRef}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={(e) => {
          e.stopPropagation();
          setHovered(false);
          document.body.style.cursor = 'auto';
        }}
        onClick={(e) => {
          e.stopPropagation();
          onOpenPopover();
        }}
      >
        <boxGeometry args={[sx, sy, sz]} />
        <meshStandardMaterial
          color={hovered || isPopoverOpen ? PALETTE.mauve : PALETTE.plum}
          emissive={PALETTE.plum}
          emissiveIntensity={hovered || isPopoverOpen ? 0.9 : 0.45}
          transparent
          opacity={0.58}
          roughness={0.45}
        />
      </mesh>

      {/* Delicate wireframe cage */}
      <mesh>
        <boxGeometry args={[sx + 0.03, sy + 0.03, sz + 0.03]} />
        <meshBasicMaterial
          color={PALETTE.unknown}
          wireframe
          transparent
          opacity={0.75}
        />
      </mesh>

      {/* Floor ring */}
      <mesh position={[0, -sy / 2 + 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.55, 0.6, 28]} />
        <meshBasicMaterial
          color={PALETTE.unknown}
          transparent
          opacity={0.5}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Idle label */}
      {!isPopoverOpen && !hovered && (
        <Html
          position={[0, sy / 2 + 0.44, 0]}
          center
          distanceFactor={12}
          style={{ pointerEvents: 'none' }}
        >
          <div className="border border-[var(--border-accent)] bg-[var(--surface-accent)]/95 px-2 py-0.5 text-[10px] whitespace-nowrap text-[var(--palette-silver)]">
            Tanımsız · <span className="font-mono-num">{obj.id}</span>
          </div>
        </Html>
      )}

      {/* Hover '+' trigger */}
      {!isPopoverOpen && hovered && (
        <Html position={[0, sy / 2 + 0.54, 0]} center>
          <button
            type="button"
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
            onClick={(e) => {
              e.stopPropagation();
              onOpenPopover();
            }}
            title="Cismi sisteme kaydet"
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[var(--palette-paper)] bg-[var(--palette-paper)] text-[var(--ink-inverted)] shadow-xl transition-transform hover:scale-105"
          >
            <Plus className="h-4 w-4 stroke-[2.2]" />
          </button>
        </Html>
      )}

      {/* Tactile Editorial Registration Popover */}
      {isPopoverOpen && (
        <Html position={[0, sy / 2 + 0.35, 0]} center zIndexRange={[100, 0]}>
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-64 border border-[var(--border-strong)] bg-[var(--surface-panel)] p-4 text-[var(--ink-primary)] shadow-2xl"
          >
            <div className="mb-3 flex items-start justify-between border-b border-[var(--border-subtle)] pb-2.5">
              <div>
                <p className="font-editorial text-[15px] leading-tight text-[var(--ink-primary)]">
                  Cismi kaydet
                </p>
                <p className="font-mono-num mt-0.5 text-[10px] text-[var(--ink-dim)]">
                  {obj.id} · {obj.detectedAt}
                </p>
              </div>
              <button
                type="button"
                onClick={onClosePopover}
                className="cursor-pointer p-0.5 text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
                aria-label="Kapat"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Type Selector */}
            <div className="mb-3.5 grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => setEntityType('vehicle')}
                className={`cursor-pointer border px-2 py-1.5 text-xs font-medium transition ${
                  entityType === 'vehicle'
                    ? 'border-[var(--palette-paper)] bg-[var(--palette-paper)] text-[var(--ink-inverted)]'
                    : 'border-[var(--border-default)] bg-transparent text-[var(--ink-muted)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]'
                }`}
              >
                Araç
              </button>
              <button
                type="button"
                onClick={() => setEntityType('cargo')}
                className={`cursor-pointer border px-2 py-1.5 text-xs font-medium transition ${
                  entityType === 'cargo'
                    ? 'border-[var(--palette-paper)] bg-[var(--palette-paper)] text-[var(--ink-inverted)]'
                    : 'border-[var(--border-default)] bg-transparent text-[var(--ink-muted)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]'
                }`}
              >
                Yük
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3">
              <div>
                <label className="mb-1 block text-[11px] text-[var(--ink-secondary)]">
                  {entityType === 'vehicle' ? 'Araç adı' : 'Yük adı'}
                </label>
                <input
                  type="text"
                  required
                  autoFocus
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={
                    entityType === 'vehicle' ? 'Örn. Kartal 03' : 'Örn. Medikal Kutu'
                  }
                  className="w-full border border-[var(--border-default)] bg-[var(--surface-canvas)] px-2.5 py-1.5 text-xs text-[var(--ink-primary)] placeholder-[var(--ink-dim)] outline-none focus:border-[var(--palette-paper)]"
                />
              </div>

              {entityType === 'cargo' && (
                <div>
                  <label className="mb-1 block text-[11px] text-[var(--ink-secondary)]">
                    Ağırlık (kg)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    min="0.1"
                    required
                    value={weightKg}
                    onChange={(e) => setWeightKg(e.target.value)}
                    placeholder="4.2"
                    className="font-mono-num w-full border border-[var(--border-default)] bg-[var(--surface-canvas)] px-2.5 py-1.5 text-xs text-[var(--ink-primary)] placeholder-[var(--ink-dim)] outline-none focus:border-[var(--palette-paper)]"
                  />
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={onClosePopover}
                  className="cursor-pointer px-2.5 py-1.5 text-xs text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
                >
                  Vazgeç
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="cursor-pointer border border-[var(--border-accent)] bg-[var(--surface-accent-strong)] px-3.5 py-1.5 text-xs font-medium text-[var(--ink-primary)] transition hover:bg-[var(--palette-mauve)] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isSubmitting ? 'Kaydediliyor...' : 'Kaydet'}
                </button>
              </div>
            </form>
          </div>
        </Html>
      )}
    </group>
  );
};
