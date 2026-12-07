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

export interface WorldReportViewportHandle {
  zoomIn: () => void;
  zoomOut: () => void;
  resetView: () => void;
  focusPoint: (mapX: number, mapY: number, nextScale?: number) => void;
}

interface WorldReportViewportProps {
  mapWidth: number;
  mapHeight: number;
  onCameraChange?: (
    camera: CameraTransform,
    viewportSize: { width: number; height: number }
  ) => void;
  overlayChildren?: ReactNode;
  children: ReactNode;
}

const MIN_SCALE = 0.72;
const MAX_SCALE = 2.4;

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}

export const WorldReportViewport = forwardRef<
  WorldReportViewportHandle,
  WorldReportViewportProps
>(function WorldReportViewport(
  { mapWidth, mapHeight, onCameraChange, overlayChildren, children },
  ref
) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [viewportSize, setViewportSize] = useState({ width: 880, height: 460 });
  const [camera, setCamera] = useState<CameraTransform>({
    tx: 0,
    ty: 0,
    scale: 0.9,
  });
  const cameraRef = useRef(camera);
  cameraRef.current = camera;

  const prevDimensionsRef = useRef<{ w: number; h: number } | null>(null);
  const pointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const panDragRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    startTx: number;
    startTy: number;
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
      const margin = 80;

      const tx =
        scaledW <= vw
          ? (vw - scaledW) / 2
          : clamp(next.tx, vw - scaledW - margin, margin);
      const ty =
        scaledH <= vh
          ? (vh - scaledH) / 2
          : clamp(next.ty, vh - scaledH - margin, margin);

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

      const dimsChanged =
        !prevDimensionsRef.current ||
        prevDimensionsRef.current.w !== mapWidth ||
        prevDimensionsRef.current.h !== mapHeight;

      if (dimsChanged) {
        prevDimensionsRef.current = { w: mapWidth, h: mapHeight };
        setCamera(fitToViewport(rect.width, rect.height));
      } else {
        setCamera((prev) => clampCamera(prev, rect.width, rect.height));
      }
    };

    updateSize();
    const observer = new ResizeObserver(updateSize);
    observer.observe(el);
    return () => observer.disconnect();
  }, [clampCamera, fitToViewport, mapHeight, mapWidth]);

  useEffect(() => {
    onCameraChange?.(camera, viewportSize);
  }, [camera, viewportSize, onCameraChange]);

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
        return clampCamera(
          {
            scale: nextScale,
            tx: pivotX - (pivotX - prev.tx) * ratio,
            ty: pivotY - (pivotY - prev.ty) * ratio,
          },
          rect.width,
          rect.height
        );
      });
    },
    [clampCamera]
  );

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const onWheel = (e: globalThis.WheelEvent) => {
      e.preventDefault();
      zoomAtPoint(e.deltaY < 0 ? 1.12 : 0.89, e.clientX, e.clientY);
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [zoomAtPoint]);

  const focusPoint = useCallback(
    (mapX: number, mapY: number, nextScale?: number) => {
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      setCamera((prev) => {
        const targetScale = clamp(
          nextScale ?? Math.max(prev.scale, 1.04),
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
    if ((e.target as HTMLElement).closest('[data-report-control="true"]')) {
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
      };
      pinchRef.current = null;
    } else if (pointersRef.current.size === 2) {
      const pts = Array.from(pointersRef.current.values());
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      const rect = e.currentTarget.getBoundingClientRect();
      pinchRef.current = {
        dist: Math.max(10, dist),
        midX: (pts[0].x + pts[1].x) / 2 - rect.left,
        midY: (pts[0].y + pts[1].y) / 2 - rect.top,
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
      const nextScale = clamp(
        pinchRef.current.startScale * (dist / pinchRef.current.dist),
        MIN_SCALE,
        MAX_SCALE
      );
      const ratio = nextScale / pinchRef.current.startScale;
      const midX = (pts[0].x + pts[1].x) / 2 - rect.left;
      const midY = (pts[0].y + pts[1].y) / 2 - rect.top;

      setCamera(
        clampCamera(
          {
            scale: nextScale,
            tx: midX - (pinchRef.current.midX - pinchRef.current.startTx) * ratio,
            ty: midY - (pinchRef.current.midY - pinchRef.current.startTy) * ratio,
          },
          rect.width,
          rect.height
        )
      );
      return;
    }

    if (panDragRef.current && panDragRef.current.pointerId === e.pointerId) {
      const dx = e.clientX - panDragRef.current.startX;
      const dy = e.clientY - panDragRef.current.startY;
      if (Math.hypot(dx, dy) > 6) {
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
      className="relative w-full h-[460px] md:h-[440px] lg:h-[490px] overflow-hidden cursor-grab active:cursor-grabbing select-none bg-[#3B6D73]"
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

      {overlayChildren}

      {/* Bottom-Right Dedicated Zoom & Reset Controls */}
      <div
        data-report-control="true"
        role="group"
        aria-label="World map zoom and reset controls"
        className="absolute bottom-3 right-3 z-20 inline-flex items-center gap-1 rounded-[10px] border border-[rgba(112,66,20,0.34)] bg-[#F5F2E9]/95 p-1 shadow-[0_6px_16px_rgba(3,0,1,0.18)]"
      >
        <button
          type="button"
          onClick={() => zoomAtPoint(0.84)}
          aria-label="Zoom out map"
          title="Zoom out"
          className="w-8 h-8 inline-flex items-center justify-center rounded-[7px] bg-[#FAF8F2] text-[#030001] border border-[rgba(112,66,20,0.16)] hover:bg-[#E2DFD2] cursor-pointer"
        >
          <ZoomOut className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => zoomAtPoint(1.2)}
          aria-label="Zoom in map"
          title="Zoom in"
          className="w-8 h-8 inline-flex items-center justify-center rounded-[7px] bg-[#FAF8F2] text-[#030001] border border-[rgba(112,66,20,0.16)] hover:bg-[#E2DFD2] cursor-pointer"
        >
          <ZoomIn className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={resetView}
          aria-label="Reset map view"
          title="Reset view"
          className="h-8 px-2.5 inline-flex items-center gap-1 rounded-[7px] bg-[#01411C] text-[11px] font-semibold text-[#F5F2E9] hover:bg-[#2E8B57] cursor-pointer"
        >
          <RotateCcw className="w-3 h-3" aria-hidden="true" />
          <span>Reset</span>
        </button>
      </div>
    </div>
  );
});
