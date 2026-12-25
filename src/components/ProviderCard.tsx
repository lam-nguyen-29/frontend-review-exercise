import { memo } from 'react';
import type { Provider } from '../api/providers';
import { useFavorites } from '../hooks/useFavorites';
import { HeartButton } from './HeartButton';
import { ProviderPortrait } from './ProviderPortrait';
import './ProviderCard.scss';

export const ProviderCard = memo(function ProviderCard({ provider }: { provider: Provider }) {
  const { favorites, toggleFavorite } = useFavorites();
  const { id, name, avatar, languages } = provider;
  const saved = favorites.has(id);

  return (
    <article className="provider-card" id={`provider-${id}`} tabIndex={-1}>
      <ProviderPortrait name={name} avatar={avatar} />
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
      <HeartButton
        aria-label={`Save ${name} for later`}
        aria-pressed={saved}
        title={saved ? 'Remove from saved providers' : 'Save for later'}
        onClick={() => toggleFavorite(provider)}
      />
    </article>
  );
});
