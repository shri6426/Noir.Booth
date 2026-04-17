/**
 * FrameSelector.jsx
 * Card-based frame picker: None, Birthday, Aesthetic, Vintage.
 */
import React from 'react';

const FRAMES = [
  {
    id: 'none',
    icon: '⬛',
    name: 'Noir',
    desc: 'Dark, minimal',
  },
  {
    id: 'birthday',
    icon: '🎂',
    name: 'Birthday',
    desc: 'Colorful & festive',
  },
  {
    id: 'aesthetic',
    icon: '◻',
    name: 'Aesthetic',
    desc: 'Clean & elegant',
  },
  {
    id: 'vintage',
    icon: '📽',
    name: 'Vintage Film',
    desc: 'Grain & date stamp',
  },
];

export default function FrameSelector({ value, onChange }) {
  return (
    <div className="selector-panel">
      <div className="selector-label">Frame</div>
      <div className="frame-cards">
        {FRAMES.map(frame => (
          <button
            key={frame.id}
            id={`frame-${frame.id}`}
            className={`frame-card ${value === frame.id ? 'active' : ''}`}
            onClick={() => onChange(frame.id)}
          >
            <span className="frame-card-icon">{frame.icon}</span>
            <div className="frame-card-info">
              <div className="frame-card-name">{frame.name}</div>
              <div className="frame-card-desc">{frame.desc}</div>
            </div>
            <div className="frame-card-check">
              {value === frame.id && '✓'}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
