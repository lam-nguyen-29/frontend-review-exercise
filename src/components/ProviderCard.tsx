import { memo, useState } from 'react';
import type { Provider } from '../api/providers';
import { useFavorites } from '../hooks/useFavorites';
import './ProviderCard.scss';

export function ProviderPortrait({
  provider,
  className,
}: {
  provider: Provider;
  className: string;
}) {
  const { name, avatar } = provider;
  const [failedAvatar, setFailedAvatar] = useState<string | null>(null);
  const initials = name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();

  return (
    <div className={className} aria-hidden="true">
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
  );
}

export const ProviderCard = memo(function ProviderCard({ provider }: { provider: Provider }) {
  const { favorites, toggleFavorite } = useFavorites();
  const saved = favorites.has(provider.id);
  const { name, languages } = provider;
  return (
    <article className="provider-card" id={`provider-${provider.id}`} tabIndex={-1}>
      <ProviderPortrait provider={provider} className="provider-card__portrait" />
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
      <button
        type="button"
        className="provider-card__heart"
        aria-label={`Save ${name} for later`}
        aria-pressed={saved}
        title={saved ? 'Remove from saved providers' : 'Save for later'}
        onClick={() => toggleFavorite(provider.id)}
      >
        <svg aria-hidden="true" width="23" height="23" viewBox="0 0 24 24">
          <path d="M12 20.5C10 19 2 13.4 2 8.5a5.5 5.5 0 0 1 10-3.1 5.5 5.5 0 0 1 10 3.1c0 4.9-8 10.5-10 12Z" />
        </svg>
      </button>
    </article>
  );
});
