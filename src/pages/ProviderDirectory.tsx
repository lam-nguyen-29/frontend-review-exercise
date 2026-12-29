import { useCallback, useEffect, useState } from 'react';
import { getProviders, type Provider } from '../api/providers';
import { ForestBreeze } from '../components/ForestBreeze';
import { ProviderCard } from '../components/ProviderCard';
import { SavedSelection } from '../components/SavedSelection';
import { FavoritesContext, useFavoriteState } from '../hooks/useFavorites';
import { reportError } from '../services/monitoring';
import './ProviderDirectory.scss';

type DirectoryState =
  | { status: 'loading' }
  | { status: 'ready'; providers: Provider[]; refreshing?: boolean }
  | { status: 'error' };

function useDirectory(samples?: Provider[]) {
  const [state, setState] = useState<DirectoryState>({ status: 'loading' });

  const loadProviders = useCallback(() => {
    getProviders(samples)
      .then((providers) => {
        setState({ status: 'ready', providers });
      })
      .catch((error) => {
        reportError('load_providers', error);
        setState((current) =>
          current.status === 'ready' ? { ...current, refreshing: false } : { status: 'error' },
        );
      });
  }, [samples]);

  useEffect(() => {
    loadProviders();
  }, [loadProviders]);

  function refresh() {
    setState((current) =>
      current.status === 'ready' ? { ...current, refreshing: true } : { status: 'loading' },
    );
    loadProviders();
  }

  return { state, refresh };
}

function ProviderList({ state, retry }: { state: DirectoryState; retry: () => void }) {
  if (state.status === 'loading') {
    return (
      <div role="status">
        <span className="sr-only">Loading providers…</span>
        <div className="provider-grid" aria-hidden="true">
          {Array.from({ length: 6 }, (_, index) => (
            <div className="skeleton" key={index}>
              <span />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (state.status === 'error') {
    return (
      <div className="notice">
        <p role="alert">We couldn’t load the provider list.</p>
        <button type="button" onClick={retry}>
          Try again
        </button>
      </div>
    );
  }

  if (state.providers.length === 0) {
    return (
      <p role="status" className="notice">
        No providers are available right now.
      </p>
    );
  }

  return (
    <ul className="provider-grid" aria-label="Providers" aria-busy={state.refreshing}>
      {state.providers.map((provider) => (
        <li key={provider.id}>
          <ProviderCard provider={provider} />
        </li>
      ))}
    </ul>
  );
}

export function ProviderDirectory({ samples }: { samples?: Provider[] }) {
  const selection = useFavoriteState();
  const directory = useDirectory(samples);
  const providers = directory.state.status === 'ready' ? directory.state.providers : [];
  return (
    <FavoritesContext.Provider value={selection}>
      <header>
        <div className="masthead">
          <ForestBreeze />
        </div>
        <SavedSelection providers={providers} onClear={directory.refresh} />
      </header>
      <main className="container">
        <h1 className="sr-only">Providers</h1>
        <ProviderList state={directory.state} retry={directory.refresh} />
      </main>
    </FavoritesContext.Provider>
  );
}
