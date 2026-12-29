import type { ComponentProps } from 'react';
import './HeartButton.scss';

export function HeartButton({ children, ...props }: ComponentProps<'button'>) {
  return (
    <button type="button" className="heart" {...props}>
      <svg aria-hidden="true" viewBox="0 0 24 24" width="23" height="23">
        <path d="M12 20.5C10 19 2 13.4 2 8.5a5.5 5.5 0 0 1 10-3.1 5.5 5.5 0 0 1 10 3.1c0 4.9-8 10.5-10 12Z" />
      </svg>
      {children}
    </button>
  );
}
