import { RotateCcw, ZoomIn, ZoomOut } from 'lucide-react';
import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type PointerEvent,
  type ReactNode,
} from 'react';
import type { CameraTransform } from '../../engine';
import { AtlasMiniMap } from './AtlasMiniMap';

export interface AtlasViewportHandle {
  zoomIn: () => void;
  zoomOut: () => void;
  resetView: () => void;
  focusPoint: (mapX: number, mapY: number, nextScale?: number) => void;
}

interface AtlasViewportProps {
  mapWidth: number;
  mapHeight: number;
  selectedIslandId: string;
  onZoomChange?: (scale: number) => void;
  onCameraChange?: (
    camera: CameraTransform,
    viewportSize: { width: number; height: number }
  ) => void;
  overlayChildren?: ReactNode;
  children: ReactNode;
}

const MIN_SCALE = 0.72;
const MAX_SCALE = 2.35;

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}

export const AtlasViewport = forwardRef<AtlasViewportHandle, AtlasViewportProps>(
  function AtlasViewport(
    {
      mapWidth,
      mapHeight,
      selectedIslandId,
      onZoomChange,
      onCameraChange,
      overlayChildren,
      children,
    },
    ref
  ) {
    const containerRef = useRef<HTMLDivElement>(null);
    const [viewportSize, setViewportSize] = useState({ width: 960, height: 470 });
    const [camera, setCamera] = useState<CameraTransform>({
      tx: 0,
      ty: 0,
      scale: 0.9,
    });
    const cameraRef = useRef(camera);
    cameraRef.current = camera;

    const initializedRef = useRef(false);
    const pointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
    const panDragRef = useRef<{
      pointerId: number;
      startX: number;
      startY: number;
      startTx: number;
      startTy: number;
      moved: boolean;
    } | null>(null);
    const pinchRef = useRef<{
      dist: number;
      midX: number;
      midY: number;
      startScale: number;
      startTx: number;
      startTy: number;
    } | null>(null);
    const suppressNextClickRef = useRef(false);

    const clampCamera = useCallback(
      (next: CameraTransform, vw: number, vh: number): CameraTransform => {
        const s = clamp(next.scale, MIN_SCALE, MAX_SCALE);
        const scaledW = mapWidth * s;
        const scaledH = mapHeight * s;
        const margin = 96;

        let tx = next.tx;
        let ty = next.ty;

        if (scaledW <= vw) {
          tx = (vw - scaledW) / 2;
        } else {
          tx = clamp(tx, vw - scaledW - margin, margin);
        }

        if (scaledH <= vh) {
          ty = (vh - scaledH) / 2;
        } else {
          ty = clamp(ty, vh - scaledH - margin, margin);
        }

        return { tx, ty, scale: s };
      },
      [mapHeight, mapWidth]
    );

    const fitToViewport = useCallback(
      (vw: number, vh: number): CameraTransform => {
        if (vw <= 0 || vh <= 0) return { tx: 0, ty: 0, scale: 0.9 };
        const fitScale = clamp(
          Math.min(vw / mapWidth, vh / mapHeight) * 0.96,
          MIN_SCALE,
          1.25
        );
        return {
          scale: fitScale,
          tx: (vw - mapWidth * fitScale) / 2,
          ty: (vh - mapHeight * fitScale) / 2,
        };
      },
      [mapHeight, mapWidth]
    );

    useEffect(() => {
      const el = containerRef.current;
      if (!el) return;

      const updateSize = () => {
        const rect = el.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) return;
        setViewportSize({ width: rect.width, height: rect.height });
        if (!initializedRef.current) {
          initializedRef.current = true;
          const initial = fitToViewport(rect.width, rect.height);
          setCamera(initial);
          onZoomChange?.(initial.scale);
        } else {
          setCamera((prev) => clampCamera(prev, rect.width, rect.height));
        }
      };

      updateSize();
      const observer = new ResizeObserver(updateSize);
      observer.observe(el);
      return () => observer.disconnect();
    }, [clampCamera, fitToViewport, onZoomChange]);

    useEffect(() => {
      onZoomChange?.(camera.scale);
      onCameraChange?.(camera, viewportSize);
    }, [camera, viewportSize, onZoomChange, onCameraChange]);

    const zoomAtPoint = useCallback(
      (factor: number, clientX?: number, clientY?: number) => {
        const el = containerRef.current;
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const pivotX = clientX !== undefined ? clientX - rect.left : rect.width / 2;
        const pivotY = clientY !== undefined ? clientY - rect.top : rect.height / 2;

        setCamera((prev) => {
          const nextScale = clamp(prev.scale * factor, MIN_SCALE, MAX_SCALE);
          const ratio = nextScale / prev.scale;
          const nextTx = pivotX - (pivotX - prev.tx) * ratio;
          const nextTy = pivotY - (pivotY - prev.ty) * ratio;
          return clampCamera(
            { tx: nextTx, ty: nextTy, scale: nextScale },
            rect.width,
            rect.height
          );
        });
      },
      [clampCamera]
    );

    // Attach non-passive wheel listener so wheel zooming never scrolls the page
    useEffect(() => {
      const el = containerRef.current;
      if (!el) return;

      const handleWheelNative = (e: globalThis.WheelEvent) => {
        e.preventDefault();
        const factor = e.deltaY < 0 ? 1.12 : 0.89;
        zoomAtPoint(factor, e.clientX, e.clientY);
      };

      el.addEventListener('wheel', handleWheelNative, { passive: false });
      return () => {
        el.removeEventListener('wheel', handleWheelNative);
      };
    }, [zoomAtPoint]);

    const focusPoint = useCallback(
      (mapX: number, mapY: number, nextScale?: number) => {
        const el = containerRef.current;
        if (!el) return;
        const rect = el.getBoundingClientRect();
        setCamera((prev) => {
          const targetScale = clamp(
            nextScale ?? Math.max(prev.scale, 1.05),
            MIN_SCALE,
            MAX_SCALE
          );
          return clampCamera(
            {
              scale: targetScale,
              tx: rect.width / 2 - mapX * targetScale,
              ty: rect.height / 2 - mapY * targetScale,
            },
            rect.width,
            rect.height
          );
        });
      },
      [clampCamera]
    );

    const resetView = useCallback(() => {
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      setCamera(fitToViewport(rect.width, rect.height));
    }, [fitToViewport]);

    useImperativeHandle(
      ref,
      () => ({
        zoomIn: () => zoomAtPoint(1.2),
        zoomOut: () => zoomAtPoint(0.84),
        resetView,
        focusPoint,
      }),
      [focusPoint, resetView, zoomAtPoint]
    );

    const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
      if ((e.target as HTMLElement).closest('[data-atlas-control="true"]')) {
        return;
      }

      pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
      (e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId);

      if (pointersRef.current.size === 1) {
        suppressNextClickRef.current = false;
        panDragRef.current = {
          pointerId: e.pointerId,
          startX: e.clientX,
          startY: e.clientY,
          startTx: cameraRef.current.tx,
          startTy: cameraRef.current.ty,
          moved: false,
        };
        pinchRef.current = null;
      } else if (pointersRef.current.size === 2) {
        const pts = Array.from(pointersRef.current.values());
        const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
        const rect = e.currentTarget.getBoundingClientRect();
        const midX = (pts[0].x + pts[1].x) / 2 - rect.left;
        const midY = (pts[0].y + pts[1].y) / 2 - rect.top;
        pinchRef.current = {
          dist: Math.max(10, dist),
          midX,
          midY,
          startScale: cameraRef.current.scale,
          startTx: cameraRef.current.tx,
          startTy: cameraRef.current.ty,
        };
        panDragRef.current = null;
        suppressNextClickRef.current = true;
      }
    };

    const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
      if (!pointersRef.current.has(e.pointerId)) return;
      pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

      if (pointersRef.current.size === 2 && pinchRef.current) {
        const pts = Array.from(pointersRef.current.values());
        const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
        const rect = e.currentTarget.getBoundingClientRect();
        const factor = dist / pinchRef.current.dist;
        const nextScale = clamp(pinchRef.current.startScale * factor, MIN_SCALE, MAX_SCALE);
        const ratio = nextScale / pinchRef.current.startScale;
        const midX = (pts[0].x + pts[1].x) / 2 - rect.left;
        const midY = (pts[0].y + pts[1].y) / 2 - rect.top;
        const tx =
          midX - (pinchRef.current.midX - pinchRef.current.startTx) * ratio;
        const ty =
          midY - (pinchRef.current.midY - pinchRef.current.startTy) * ratio;

        setCamera(clampCamera({ tx, ty, scale: nextScale }, rect.width, rect.height));
        return;
      }

      if (panDragRef.current && panDragRef.current.pointerId === e.pointerId) {
        const dx = e.clientX - panDragRef.current.startX;
        const dy = e.clientY - panDragRef.current.startY;
        if (Math.hypot(dx, dy) > 6) {
          panDragRef.current.moved = true;
          suppressNextClickRef.current = true;
        }
        setCamera(
          clampCamera(
            {
              tx: panDragRef.current.startTx + dx,
              ty: panDragRef.current.startTy + dy,
              scale: cameraRef.current.scale,
            },
            viewportSize.width,
            viewportSize.height
          )
        );
      }
    };

    const handlePointerUpOrCancel = (e: PointerEvent<HTMLDivElement>) => {
      pointersRef.current.delete(e.pointerId);
      if (panDragRef.current?.pointerId === e.pointerId) {
        panDragRef.current = null;
      }
      if (pointersRef.current.size < 2) {
        pinchRef.current = null;
      }
    };

    return (
      <div
        ref={containerRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUpOrCancel}
        onPointerCancel={handlePointerUpOrCancel}
        onClickCapture={(e) => {
          if (suppressNextClickRef.current) {
            e.stopPropagation();
            e.preventDefault();
            suppressNextClickRef.current = false;
          }
        }}
        style={{ touchAction: 'none' }}
        className="relative w-full h-[390px] sm:h-[465px] lg:h-[520px] overflow-hidden cursor-grab active:cursor-grabbing select-none bg-[#2D5A62]"
      >
        <div
          style={{
            width: mapWidth,
            height: mapHeight,
            transform: `translate3d(${camera.tx}px, ${camera.ty}px, 0) scale(${camera.scale})`,
            transformOrigin: '0 0',
          }}
          className="will-change-transform"
        >
          {children}
        </div>

        {/* Viewport-Space Smart Labels & Top-Left HUD */}
        {overlayChildren}

        {/* Dedicated Bottom-Right Control Stack: Mini-Map Above Zoom/Reset Bar */}
        <div
          data-atlas-control="true"
          className="absolute bottom-3 right-3 z-20 flex flex-col items-end gap-2 pointer-events-none"
        >
          <div className="pointer-events-auto">
            <AtlasMiniMap
              mapWidth={mapWidth}
              mapHeight={mapHeight}
              viewportRect={{
                x: Math.max(0, -camera.tx / camera.scale),
                y: Math.max(0, -camera.ty / camera.scale),
                width: Math.min(mapWidth, viewportSize.width / camera.scale),
                height: Math.min(mapHeight, viewportSize.height / camera.scale),
              }}
              selectedIslandId={selectedIslandId}
              onJumpToMapPoint={(mx, my) => focusPoint(mx, my)}
            />
          </div>

          <div
            role="group"
            aria-label="Atlas zoom and reset controls"
            className="pointer-events-auto inline-flex items-center gap-1 rounded-[10px] border border-[rgba(112,66,20,0.34)] bg-[#F5F2E9]/95 p-1 shadow-[0_6px_16px_rgba(3,0,1,0.18)]"
          >
            <button
              type="button"
              onClick={() => zoomAtPoint(0.84)}
              aria-label="Zoom out atlas"
              title="Zoom out"
              className="w-8 h-8 inline-flex items-center justify-center rounded-[7px] bg-[#FAF8F2] text-[#030001] border border-[rgba(112,66,20,0.16)] hover:bg-[#E2DFD2] cursor-pointer"
            >
              <ZoomOut className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => zoomAtPoint(1.2)}
              aria-label="Zoom in atlas"
              title="Zoom in"
              className="w-8 h-8 inline-flex items-center justify-center rounded-[7px] bg-[#FAF8F2] text-[#030001] border border-[rgba(112,66,20,0.16)] hover:bg-[#E2DFD2] cursor-pointer"
            >
              <ZoomIn className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={resetView}
              aria-label="Reset atlas view"
              title="Reset view"
              className="h-8 px-2.5 inline-flex items-center gap-1 rounded-[7px] bg-[#01411C] text-[11px] font-semibold text-[#F5F2E9] hover:bg-[#2E8B57] cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" aria-hidden="true" />
              <span>Reset</span>
            </button>
          </div>
        </div>
      </div>
    );
  }
);
