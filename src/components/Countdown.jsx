/**
 * Countdown.jsx
 * Large animated countdown number overlay (3 → 2 → 1).
 * Each number gets its own mount/unmount animation via key prop.
 */
import React from 'react';

export default function Countdown({ count }) {
  if (count === null) return null;

  return (
    <div className="countdown-overlay">
      <span key={count} className="countdown-number">
        {count}
      </span>
    </div>
  );
}
