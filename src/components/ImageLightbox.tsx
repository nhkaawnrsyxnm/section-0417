import React, { useEffect, useRef, useState } from 'react';

interface ImageLightboxProps {
  src: string;
  alt: string;
  onClose: () => void;
}

/**
 * 原生贴吧看图灯箱：绑定非被动 wheel 监听杜绝浏览器警告，支持 Pointer Events（鼠标/触控板/触屏）拖拽与键盘 +/- 缩放。
 */
export const ImageLightbox: React.FC<ImageLightboxProps> = ({ src, alt, onClose }) => {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [scale, setScale] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const dragOriginRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === '+' || e.key === '=') {
        setScale((s) => Math.min(5, Number((s + 0.3).toFixed(2))));
      }
      if (e.key === '-') {
        setScale((s) => Math.max(0.75, Number((s - 0.3).toFixed(2))));
      }
      if (e.key === '0') {
        setScale(1);
        setOffset({ x: 0, y: 0 });
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const delta = e.deltaY < 0 ? 0.25 : -0.25;
      setScale((prev) => Math.min(5, Math.max(0.75, Number((prev + delta).toFixed(2)))));
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLImageElement>) => {
    e.preventDefault();
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
    dragOriginRef.current = {
      x: e.clientX - offset.x,
      y: e.clientY - offset.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLImageElement>) => {
    if (!dragging) return;
    setOffset({
      x: e.clientX - dragOriginRef.current.x,
      y: e.clientY - dragOriginRef.current.y,
    });
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLImageElement>) => {
    if (dragging) {
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // ignore
      }
      setDragging(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={alt}
      className="fixed inset-0 z-50 bg-black/90 flex flex-col select-none font-tieba"
    >
      <div className="min-h-[40px] py-1.5 bg-[#1B1B1B] border-b border-[#333333] px-4 flex flex-wrap items-center justify-between gap-2 text-[12px] text-[#CCCCCC] shrink-0">
        <div>
          <span>{alt}</span>
          <span className="ml-2 text-[#888888]">（滚轮或 +/- 键放大至 500%，按住画面拖动查验细节）</span>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setScale((s) => Math.max(0.75, Number((s - 0.3).toFixed(2))))}
            className="px-2 py-0.5 bg-[#2C2C2C] border border-[#444444] hover:bg-[#3A3A3A] text-white"
          >
            -
          </button>
          <span className="w-12 text-center font-mono tabular-nums">
            {Math.round(scale * 100)}%
          </span>
          <button
            type="button"
            onClick={() => setScale((s) => Math.min(5, Number((s + 0.3).toFixed(2))))}
            className="px-2 py-0.5 bg-[#2C2C2C] border border-[#444444] hover:bg-[#3A3A3A] text-white"
          >
            +
          </button>
          <button
            type="button"
            onClick={() => {
              setScale(1);
              setOffset({ x: 0, y: 0 });
            }}
            className="px-2 py-0.5 bg-[#2C2C2C] border border-[#444444] hover:bg-[#3A3A3A]"
          >
            1:1
          </button>
          <button
            type="button"
            onClick={onClose}
            className="ml-1 px-2.5 py-0.5 bg-[#B8332A] hover:bg-[#D13B31] text-white"
          >
            关闭 [Esc]
          </button>
        </div>
      </div>

      <div
        ref={stageRef}
        onClick={onClose}
        className="flex-1 overflow-hidden flex items-center justify-center relative"
      >
        <img
          src={src}
          alt={alt}
          onClick={(e) => e.stopPropagation()}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          draggable={false}
          style={{
            transform: `translate(${offset.x}px, ${offset.y}px) scale(${scale})`,
            cursor: dragging ? 'grabbing' : 'grab',
            touchAction: 'none',
          }}
          className="max-w-[88vw] max-h-[85vh] object-contain"
        />
      </div>
    </div>
  );
};
