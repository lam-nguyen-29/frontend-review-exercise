import { useState } from 'react';
import type { Provider } from '../api/providers';
import './ProviderPortrait.scss';

export function ProviderPortrait({ name, avatar }: Pick<Provider, 'name' | 'avatar'>) {
  const [failedAvatar, setFailedAvatar] = useState<string | null>(null);
  const initials = name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();

  return (
    <div className="provider-portrait" aria-hidden="true">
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
