/**
 * App.jsx — Retro Noir Photobooth
 * Root component orchestrating all hooks and components.
 */
import React, { useState, useRef, useCallback } from 'react';
import Camera from './components/Camera';
import Controls from './components/Controls';
import FilterSelector from './components/FilterSelector';
import FrameSelector from './components/FrameSelector';
import StickerPicker from './components/StickerPicker';
import PhotoStrip from './components/PhotoStrip';
import { useWebcam } from './hooks/useWebcam';
import { usePhotoBooth, STATES } from './hooks/usePhotoBooth';

let stickerIdCounter = 0;

export default function App() {
  const [filter, setFilter] = useState('none');
  const [frame, setFrame]   = useState('none');
  const [stickers, setStickers] = useState([]);
  const stickersRef = useRef([]);

  const { videoRef, ready, error } = useWebcam();

  // Keep stickersRef in sync for canvas capture
  const updateStickers = useCallback((next) => {
    stickersRef.current = next;
    setStickers(next);
  }, []);

  const { state, countdown, photos, flash, currentShot, startSession, retake } =
    usePhotoBooth(videoRef, filter, stickersRef);

  // Add a new sticker centered in the camera frame
  const handleAddSticker = useCallback((emoji) => {
    const id = ++stickerIdCounter;
    const nodeRef = React.createRef();
    const newS = {
      id,
      emoji,
      x: 60 + Math.random() * 80,
      y: 60 + Math.random() * 80,
      size: 48,
      rotation: Math.random() * 20 - 10,
      nodeRef,
    };
    updateStickers([...stickersRef.current, newS]);
  }, [updateStickers]);

  // Update or remove a sticker
  const handleStickerUpdate = useCallback((id, updates) => {
    if (updates === null) {
      // Remove
      updateStickers(stickersRef.current.filter(s => s.id !== id));
    } else {
      updateStickers(stickersRef.current.map(s => s.id === id ? { ...s, ...updates } : s));
    }
  }, [updateStickers]);

  const handleRetake = useCallback(() => {
    retake();
    updateStickers([]);
  }, [retake, updateStickers]);

  const isIdle = state === STATES.IDLE;

  return (
    <div className="app">
      {/* ── Header ── */}
      <header className="app-header">
        <h1 className="app-title">
          <span>✦</span> Noir<span>Booth</span>
        </h1>
        <p className="app-subtitle">Retro · Cinematic · Instant</p>
        <div className="title-divider" />
      </header>

      {/* ── Main booth layout ── */}
      <main className="booth-layout">

        {/* LEFT: Camera + Controls */}
        <div className="booth-left">
          <Camera
            videoRef={videoRef}
            ready={ready}
            error={error}
            state={state}
            countdown={countdown}
            flash={flash}
            photos={photos}
            filter={filter}
            stickers={stickers}
            onStickerUpdate={handleStickerUpdate}
          />

          <Controls
            state={state}
            photos={photos}
            filter={filter}
            frame={frame}
            onStart={startSession}
            onRetake={handleRetake}
          />
        </div>

        {/* RIGHT: Sidebar panels */}
        <aside className="booth-right" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <FilterSelector value={filter} onChange={setFilter} />
          <FrameSelector value={frame} onChange={setFrame} />
          <StickerPicker
            onAdd={handleAddSticker}
            disabled={!isIdle || !ready}
          />
          <PhotoStrip photos={photos} />
        </aside>
      </main>
    </div>
  );
}
