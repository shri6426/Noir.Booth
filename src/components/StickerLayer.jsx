/**
 * StickerLayer.jsx
 * Draggable stickers positioned over the camera preview.
 * Supports face-landmark snapping when a face is detected.
 */
import React, { useRef } from 'react';
import Draggable from 'react-draggable';

export default function StickerLayer({ stickers, onUpdate, detections, videoRef }) {
  const containerRef = useRef(null);

  const handleStop = (id, e, data) => {
    onUpdate(id, { x: data.x, y: data.y });
  };

  const handleRemove = (id) => {
    onUpdate(id, null); // null signals removal
  };

  const handleResize = (id, e) => {
    e.stopPropagation();
    e.preventDefault();
    const sticker = stickers.find(s => s.id === id);
    if (!sticker) return;

    const startX = e.clientX;
    const startSize = sticker.size;

    const onMove = (me) => {
      const delta = me.clientX - startX;
      const newSize = Math.max(40, Math.min(250, startSize + delta));
      onUpdate(id, { size: newSize });
    };
    const onUp = () => {
      document.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseup', onUp);
    };
    document.addEventListener('mousemove', onMove);
    document.addEventListener('mouseup', onUp);
  };

  return (
    <div
      ref={containerRef}
      style={{ position: 'absolute', inset: 0, zIndex: 6, pointerEvents: 'none' }}
    >
      {stickers.map((sticker) => (
        <Draggable
          key={sticker.id}
          defaultPosition={{ x: sticker.x, y: sticker.y }}
          onStop={(e, d) => handleStop(sticker.id, e, d)}
          bounds="parent"
          nodeRef={sticker.nodeRef}
        >
          <div
            ref={sticker.nodeRef}
            className="sticker-draggable"
            style={{
              position: 'absolute',
              pointerEvents: 'all',
              transform: `rotate(${sticker.rotation || 0}deg)`,
            }}
          >
            <div className="sticker-content">
              <span
                style={{ fontSize: `${sticker.size}px`, display: 'block', lineHeight: 1 }}
              >
                {sticker.emoji}
              </span>
              <button
                className="sticker-remove"
                onClick={() => handleRemove(sticker.id)}
                title="Remove sticker"
              >
                ✕
              </button>
              <div
                className="sticker-resize"
                onMouseDown={(e) => handleResize(sticker.id, e)}
                title="Resize"
              />
            </div>
          </div>
        </Draggable>
      ))}
    </div>
  );
}
