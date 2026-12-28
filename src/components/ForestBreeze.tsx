import { useState, type PointerEvent } from 'react';
import './ForestBreeze.scss';
import './ForestTrees.scss';

const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)');

export function ForestBreeze() {
  const [paused, setPaused] = useState(false);
  const action = paused ? 'Resume forest animation' : 'Pause forest animation';

  function moveForest(event: PointerEvent<HTMLDivElement>) {
    if (paused || event.pointerType !== 'mouse' || reducedMotion?.matches) return;
    const forest = event.currentTarget;
    const { left, width } = forest.getBoundingClientRect();
    const offset = ((event.clientX - left) / width - 0.5) * 2;
    forest.style.setProperty('--parallax', offset.toFixed(3));
  }

  return (
    <div
      className="forest-breeze"
      data-paused={paused}
      onPointerMove={moveForest}
      onPointerLeave={(event) => event.currentTarget.style.removeProperty('--parallax')}
    >
      <div className="forest-trees" aria-hidden="true">
        {Array.from({ length: 6 }, (_, index) => (
          <span key={index} />
        ))}
      </div>
      <div aria-hidden="true" className="leaves">
        {Array.from({ length: 6 }, (_, index) => (
          <span key={index} />
        ))}
      </div>
      <button
        type="button"
        aria-label={action}
        title={action}
        onClick={() => setPaused((value) => !value)}
      >
        <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
          <path d={paused ? 'M4 2L14 8L4 14Z' : 'M4 2H7V14H4ZM9 2H12V14H9Z'} />
        </svg>
      </button>
    </div>
  );
}
