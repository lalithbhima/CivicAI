import { useRef, useState } from "react";
import { Trash2 } from "lucide-react";
import type { QRResource } from "@/lib/qrCode";

const DELETE_WIDTH = 80;

interface SwipeableQRCardProps {
  resource: QRResource;
  active: boolean;
  onSelect: (resource: QRResource) => void;
  onDelete: (slug: string) => void;
}

export default function SwipeableQRCard({ resource, active, onSelect, onDelete }: SwipeableQRCardProps) {
  const [offset, setOffset] = useState(0);
  const startX = useRef(0);
  const startOffset = useRef(0);
  const dragging = useRef(false);
  const moved = useRef(false);

  const clamp = (value: number) => Math.min(0, Math.max(-DELETE_WIDTH, value));

  const onPointerDown = (clientX: number) => {
    dragging.current = true;
    moved.current = false;
    startX.current = clientX;
    startOffset.current = offset;
  };

  const onPointerMove = (clientX: number) => {
    if (!dragging.current) return;
    const dx = clientX - startX.current;
    if (Math.abs(dx) > 8) moved.current = true;
    setOffset(clamp(startOffset.current + dx));
  };

  const onPointerUp = () => {
    if (!dragging.current) return;
    dragging.current = false;
    setOffset(offset < -DELETE_WIDTH / 2 ? -DELETE_WIDTH : 0);
  };

  const handleDelete = () => {
    setOffset(0);
    onDelete(resource.slug);
  };

  return (
    <div className="relative overflow-hidden rounded-xl">
      <div
        className="absolute inset-y-0 right-0 flex items-center justify-center bg-red-500"
        style={{ width: DELETE_WIDTH }}
      >
        <button
          type="button"
          onClick={handleDelete}
          className="flex h-full w-full items-center justify-center text-white"
          aria-label="Delete QR code"
        >
          <Trash2 size={20} />
        </button>
      </div>

      <div
        className={`civic-card cursor-pointer transition-transform duration-200 ease-out touch-pan-y ${
          active ? "ring-2 ring-primary" : ""
        }`}
        style={{ transform: `translateX(${offset}px)` }}
        onTouchStart={(e) => onPointerDown(e.touches[0].clientX)}
        onTouchMove={(e) => onPointerMove(e.touches[0].clientX)}
        onTouchEnd={onPointerUp}
        onMouseDown={(e) => onPointerDown(e.clientX)}
        onMouseMove={(e) => dragging.current && onPointerMove(e.clientX)}
        onMouseUp={onPointerUp}
        onMouseLeave={() => dragging.current && onPointerUp()}
        onClick={() => {
          if (offset !== 0 || moved.current) return;
          onSelect(resource);
        }}
      >
        <p className="font-medium text-sm">{resource.title}</p>
        <p className="text-xs text-muted-foreground line-clamp-1">{resource.description || resource.prompt}</p>
      </div>
    </div>
  );
}
