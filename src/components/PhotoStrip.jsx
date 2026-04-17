/**
 * PhotoStrip.jsx
 * Vertical strip of captured photos with placeholders for pending shots.
 */
import React from 'react';

const TOTAL = 4;

export default function PhotoStrip({ photos }) {
  const slots = Array.from({ length: TOTAL }, (_, i) => photos[i] || null);

  return (
    <div className="strip-panel">
      <div className="selector-label" style={{ marginBottom: '12px' }}>Strip Preview</div>
      <div className="strip-container">
        {slots.map((photo, i) => (
          photo
            ? (
              <img
                key={i}
                src={photo}
                alt={`Shot ${i + 1}`}
                className="strip-photo"
                style={{ animationDelay: `${i * 0.1}s` }}
              />
            )
            : (
              <div key={i} className="strip-placeholder">
                {i + 1}
              </div>
            )
        ))}
      </div>
      <div className="strip-label">
        {photos.length}/{TOTAL} captured
      </div>
    </div>
  );
}
