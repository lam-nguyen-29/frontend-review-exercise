import { useState } from 'react';
import type { Provider } from '../api/providers';
import './ProviderCard.scss';

export function ProviderCard({ provider }: { provider: Provider }) {
  const { name, avatar, languages } = provider;
  const [failedAvatar, setFailedAvatar] = useState<string | null>(null);
  const initials = name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();

  return (
    <article className="provider-card">
      <div className="provider-card__portrait" aria-hidden="true">
        {avatar && avatar !== failedAvatar ? (
          <img
            src={avatar}
            alt=""
            width="96"
            height="96"
            referrerPolicy="no-referrer"
            onError={() => setFailedAvatar(avatar)}
          />
        ) : (
          initials
        )}
      </div>
      <div className="provider-card__details">
        <h2>{name}</h2>
        {languages.length > 0 && (
          <p>
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              width="17"
              height="17"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
            >
              <circle cx="12" cy="12" r="9" />
              <ellipse cx="12" cy="12" rx="4" ry="9" />
              <path d="M3 12h18" />
            </svg>
            <span>{languages.join(', ')}</span>
          </p>
        )}
      </div>
    </article>
  );
}
