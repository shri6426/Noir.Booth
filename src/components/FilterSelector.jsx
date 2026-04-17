/**
 * FilterSelector.jsx
 * Pill-style filter picker with live preview using mini video clones.
 */
import React from 'react';
import { FILTERS } from '../utils/canvasUtils';

const FILTER_OPTIONS = [
  { id: 'none',       label: 'Normal',   icon: '◎' },
  { id: 'grayscale',  label: 'B&W',      icon: '◑' },
  { id: 'sepia',      label: 'Sepia',    icon: '◐' },
  { id: 'hicontrast', label: 'Vivid',    icon: '●' },
];

export default function FilterSelector({ value, onChange }) {
  return (
    <div className="selector-panel">
      <div className="selector-label">Filter</div>
      <div className="filter-pills">
        {FILTER_OPTIONS.map(opt => (
          <button
            key={opt.id}
            id={`filter-${opt.id}`}
            className={`filter-pill ${value === opt.id ? 'active' : ''}`}
            onClick={() => onChange(opt.id)}
            title={opt.label}
          >
            <span style={{ display: 'block', fontSize: '1rem', marginBottom: '2px' }}>{opt.icon}</span>
            {opt.label}
          </button>
        ))}
      </div>
    </div>
  );
}
