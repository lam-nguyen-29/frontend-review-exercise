import type { Provider } from '../api/providers';
import { ProviderPortrait } from './ProviderPortrait';
import './ProviderCard.scss';

export function ProviderCard({ provider }: { provider: Provider }) {
  const { name, avatar, languages } = provider;

  return (
    <article className="provider-card">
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
    </article>
  );
}
