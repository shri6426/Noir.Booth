/**
 * Controls.jsx
 * Start button, retake, download, and share controls.
 */
import React, { useState } from 'react';
import { STATES } from '../hooks/usePhotoBooth';
import { mergeStrip } from '../utils/canvasUtils';

export default function Controls({
  state,
  photos,
  filter,
  frame,
  onStart,
  onRetake,
}) {
  const [downloading, setDownloading] = useState(false);
  const [sharing, setSharing] = useState(false);

  const isIdle = state === STATES.IDLE;
  const isStrip = state === STATES.STRIP;
  const isBusy = state === STATES.COUNTDOWN || state === STATES.CAPTURING;

  const handleDownload = async () => {
    setDownloading(true);
    try {
      const dataUrl = await mergeStrip(photos, filter, frame);
      const a = document.createElement('a');
      a.href = dataUrl;
      a.download = `photobooth-strip-${Date.now()}.png`;
      a.click();
    } catch (e) {
      console.error('Download failed:', e);
    }
    setDownloading(false);
  };

  const handleShare = async () => {
    setSharing(true);
    try {
      const dataUrl = await mergeStrip(photos, filter, frame);
      const blob = await (await fetch(dataUrl)).blob();
      const file = new File([blob], 'photobooth.png', { type: 'image/png' });

      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: 'My Photobooth Strip',
          text: '📸 Check out my photobooth strip!',
        });
      } else {
        // Fallback: download
        await handleDownload();
      }
    } catch (e) {
      if (e.name !== 'AbortError') console.error('Share failed:', e);
    }
    setSharing(false);
  };

  return (
    <div className="controls-area">
      {isIdle && (
        <button
          id="btn-start-photobooth"
          className="btn-start"
          onClick={onStart}
        >
          <span className="btn-start-icon">📷</span>
          Start<br />Photobooth
        </button>
      )}

      {isBusy && (
        <div style={{
          textAlign: 'center',
          color: 'var(--text-muted)',
          fontFamily: 'Space Mono, monospace',
          fontSize: '0.75rem',
          letterSpacing: '0.1em',
          padding: '20px 0',
        }}>
          <div style={{
            width: 60, height: 60,
            margin: '0 auto 12px',
            border: '2px solid var(--border)',
            borderTop: '2px solid var(--accent)',
            borderRadius: '50%',
            animation: 'spin 0.8s linear infinite',
          }} />
          CAPTURING…
        </div>
      )}

      {isStrip && (
        <div style={{ textAlign: 'center', marginBottom: '8px' }}>
          <div style={{
            fontFamily: 'Playfair Display, serif',
            fontSize: '1.1rem',
            color: 'var(--accent)',
            marginBottom: '16px',
          }}>
            ✦ Strip Ready ✦
          </div>
          <div className="controls-row">
            <button
              id="btn-download-strip"
              className="btn-secondary btn-download"
              onClick={handleDownload}
              disabled={downloading}
            >
              {downloading ? '⏳' : '⬇'}&nbsp; {downloading ? 'Saving…' : 'Download'}
            </button>

            <button
              id="btn-share-strip"
              className="btn-secondary"
              onClick={handleShare}
              disabled={sharing}
            >
              {sharing ? '⏳' : '↗'}&nbsp; {sharing ? 'Sharing…' : 'Share'}
            </button>
          </div>
        </div>
      )}

      {(isStrip || isBusy) && (
        <button
          id="btn-retake"
          className="btn-secondary"
          onClick={onRetake}
        >
          ↺&nbsp; Retake
        </button>
      )}

      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
