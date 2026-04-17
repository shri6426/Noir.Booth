/**
 * Camera.jsx
 * Live webcam preview with face-api detection overlay, sticker layer,
 * flash effect, countdown, and scan line decoration.
 */
import React, { useEffect, useRef } from 'react';
import { useFaceApi } from '../hooks/useFaceApi';
import StickerLayer from './StickerLayer';
import Countdown from './Countdown';
import { FILTERS } from '../utils/canvasUtils';
import { STATES } from '../hooks/usePhotoBooth';

export default function Camera({
  videoRef,
  ready,
  error,
  state,
  countdown,
  flash,
  photos,
  filter,
  stickers,
  onStickerUpdate,
  activeSticker,
}) {
  const overlayRef = useRef(null);
  const { detections, modelsReady } = useFaceApi(videoRef, ready && state === STATES.IDLE);

  // Apply CSS filter to video element directly
  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.style.filter = FILTERS[filter] || '';
    }
  }, [filter, videoRef]);

  // Draw face detection overlay on canvas
  useEffect(() => {
    const canvas = overlayRef.current;
    const video = videoRef.current;
    if (!canvas || !video) return;

    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (!detections || !modelsReady) return;

    const { width: vw, height: vh } = video.getBoundingClientRect();
    canvas.width = vw;
    canvas.height = vh;

    const scaleX = vw / (video.videoWidth || vw);
    const scaleY = vh / (video.videoHeight || vh);

    const box = detections.detection.box;
    const landmarks = detections.landmarks.positions;

    // Mirror coordinates (video is CSS-mirrored)
    const mx = (x) => vw - x * scaleX;
    const my = (y) => y * scaleY;

    // Face bounding box — dashed gold
    ctx.strokeStyle = 'rgba(232,213,163,0.6)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([6, 4]);
    ctx.strokeRect(
      mx(box.x + box.width) , my(box.y),
      box.width * scaleX, box.height * scaleY
    );
    ctx.setLineDash([]);

    // Landmark dots
    ctx.fillStyle = 'rgba(232,213,163,0.8)';
    landmarks.forEach(pt => {
      ctx.beginPath();
      ctx.arc(mx(pt.x), my(pt.y), 2, 0, Math.PI * 2);
      ctx.fill();
    });
  }, [detections, modelsReady, videoRef]);

  const showFaceGuide = ready && !detections && state === STATES.IDLE;
  const isCounting = state === STATES.COUNTDOWN;
  const totalShots = 4;

  return (
    <div className="camera-wrapper">
      {/* Scan line decoration */}
      {ready && <div className="scan-line" />}

      {/* Live video feed */}
      <video
        ref={videoRef}
        className="camera-video"
        playsInline
        muted
        autoPlay
      />

      {/* Face detection canvas overlay */}
      <canvas ref={overlayRef} className="camera-canvas" />

      {/* Sticker Layer */}
      {ready && state === STATES.IDLE && (
        <StickerLayer
          stickers={stickers}
          onUpdate={onStickerUpdate}
          activeSticker={activeSticker}
          detections={detections}
          videoRef={videoRef}
        />
      )}

      {/* Face centering guide */}
      {showFaceGuide && (
        <div className="face-guide">
          <div className="face-guide-ring" />
        </div>
      )}

      {/* Corner decorations */}
      {['tl','tr','bl','br'].map(pos => (
        <div key={pos} className={`camera-corner camera-corner--${pos}`} />
      ))}

      {/* REC badge */}
      {ready && (
        <div className="rec-badge">
          <span className="rec-dot" />
          LIVE
        </div>
      )}

      {/* Loading state */}
      {!ready && !error && (
        <div className="camera-loading">
          <div className="spinner" />
          <p>Initializing Lens...</p>
        </div>
      )}

      {/* Shot indicators */}
      {(isCounting || state === STATES.CAPTURING) && (
        <div className="shot-indicators">
          {Array.from({ length: totalShots }).map((_, i) => (
            <div
              key={i}
              className={`shot-dot ${i < photos.length ? 'taken' : ''}`}
            />
          ))}
        </div>
      )}

      {/* Countdown overlay */}
      {isCounting && countdown !== null && (
        <Countdown key={countdown} count={countdown} />
      )}

      {/* Flash overlay */}
      {flash && <div className="flash-overlay" />}

      {/* Error state */}
      {error && (
        <div className="camera-error">
          <span className="camera-error-icon">📷</span>
          <h3>Camera Unavailable</h3>
          <p>{error}. Please allow camera access and refresh the page.</p>
        </div>
      )}
    </div>
  );
}
