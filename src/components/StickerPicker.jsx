/**
 * StickerPicker.jsx
 * Emoji sticker grid panel. User clicks to add stickers to the camera preview.
 */
import React from 'react';

const STICKERS = [
  { emoji: '😎', label: 'Sunglasses' },
  { emoji: '🎩', label: 'Top Hat' },
  { emoji: '🥳', label: 'Party' },
  { emoji: '⭐', label: 'Star' },
  { emoji: '🌈', label: 'Rainbow' },
  { emoji: '💫', label: 'Sparkle' },
  { emoji: '🤍', label: 'Heart' },
  { emoji: '🔥', label: 'Fire' },
  { emoji: '🦋', label: 'Butterfly' },
  { emoji: '🌸', label: 'Blossom' },
  { emoji: '👑', label: 'Crown' },
  { emoji: '🕶️', label: 'Cool' },
];

export default function StickerPicker({ onAdd, disabled }) {
  return (
    <div className="selector-panel">
      <div className="selector-label">Stickers</div>
      <div className="sticker-grid">
        {STICKERS.map(s => (
          <button
            key={s.emoji}
            id={`sticker-${s.label.toLowerCase()}`}
            className="sticker-btn"
            onClick={() => !disabled && onAdd(s.emoji)}
            title={s.label}
            disabled={disabled}
          >
            {s.emoji}
          </button>
        ))}
      </div>
      {!disabled && (
        <p style={{
          fontSize: '0.62rem',
          color: 'var(--text-muted)',
          marginTop: '10px',
          fontFamily: 'var(--font-mono, monospace)',
          letterSpacing: '0.05em',
        }}>
          Click to add · Drag to position · Hover to resize
        </p>
      )}
    </div>
  );
}
