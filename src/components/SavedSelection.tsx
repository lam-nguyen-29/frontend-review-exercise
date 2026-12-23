import { useCallback, useEffect, useRef, useState } from 'react';
import type { DirectoryState } from '../pages/ProviderDirectory';
import { useFavorites } from '../hooks/useFavorites';
import { ProviderPortrait } from './ProviderCard';
import './SavedSelection.scss';

type NoticeProps = { count: number; onUndo: () => void; onDismiss: () => void };

function ClearNotice({ count, onUndo, onDismiss }: NoticeProps) {
  useEffect(() => {
    const timer = window.setTimeout(onDismiss, 10000);
    return () => window.clearTimeout(timer);
  }, [onDismiss]);

  return (
    <div className="selection__notice">
      <span role="status">
        {count} {count === 1 ? 'provider' : 'providers'} removed.
      </span>
      <button type="button" onClick={onUndo}>
        Undo
      </button>
    </div>
  );
}

type Props = { directory: DirectoryState; onClear: () => void };

export function SavedSelection({ directory, onClear }: Props) {
  const { favorites, removeFavorite, clearFavorites, restoreFavorites, storageError } =
    useFavorites();
  const [previous, setPrevious] = useState<ReadonlySet<string> | null>(null);
  const dismissNotice = useCallback(() => setPrevious(null), []);
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState('');
  const container = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const ids = [...favorites];

  function mockSendSelection(providerIds: string[]) {
    const count = providerIds.length;
    return `${count} ${count === 1 ? 'provider' : 'providers'} selected.`;
  }

  useEffect(() => {
    if (!open) return;
    function dismiss(event: Event) {
      if (event.target instanceof Node && !container.current?.contains(event.target)) {
        setOpen(false);
      }
    }
    document.addEventListener('pointerdown', dismiss);
    document.addEventListener('focusin', dismiss);
    return () => {
      document.removeEventListener('pointerdown', dismiss);
      document.removeEventListener('focusin', dismiss);
    };
  }, [open]);

  function close() {
    setOpen(false);
    trigger.current?.focus();
  }

  function remove(id: string) {
    setMessage('');
    if (!removeFavorite(id)) return;
    if (ids.length === 1) setOpen(false);
    trigger.current?.focus();
  }

  function undo() {
    if (previous && restoreFavorites(previous)) {
      dismissNotice();
      close();
    }
  }

  function deleteSelection() {
    if (!clearFavorites()) return;
    setPrevious(favorites);
    close();
    onClear();
  }

  return (
    <div
      ref={container}
      className="selection"
      onKeyDown={(event) => {
        if (event.key === 'Escape') close();
      }}
    >
      <button
        ref={trigger}
        className="selection__trigger"
        type="button"
        aria-label={`Saved for later (${ids.length})`}
        aria-expanded={open}
        onClick={() => {
          setMessage('');
          setOpen(!open);
        }}
      >
        <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24">
          <path d="M12 20.5C10 19 2 13.4 2 8.5a5.5 5.5 0 0 1 10-3.1 5.5 5.5 0 0 1 10 3.1c0 4.9-8 10.5-10 12Z" />
        </svg>
        {ids.length > 0 && <span>{ids.length}</span>}
      </button>
      {open && (
        <section className="selection__panel" aria-label="Saved providers">
          {ids.length === 0 ? (
            <p>Select a heart to save a provider for later.</p>
          ) : directory.status !== 'ready' ? (
            <p>
              {directory.status === 'loading' ? 'Loading profiles…' : 'Couldn’t load profiles.'}
            </p>
          ) : (
            <>
              <ul>
                {ids.map((id) => {
                  const provider = directory.providers.find((item) => item.id === id);
                  return (
                    <li key={id}>
                      {provider ? (
                        <a
                          href={`#provider-${encodeURIComponent(id)}`}
                          onClick={() => setOpen(false)}
                        >
                          <ProviderPortrait provider={provider} className="selection__portrait" />
                          <span>
                            {provider.name}
                            <small>To the profile</small>
                          </span>
                        </a>
                      ) : (
                        <span>Not in current results</span>
                      )}
                      <button
                        type="button"
                        aria-label={`Remove ${provider?.name ?? 'unavailable provider'}`}
                        onClick={() => remove(id)}
                      >
                        <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24">
                          <path d="M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7" />
                        </svg>
                      </button>
                    </li>
                  );
                })}
              </ul>
              <button
                type="button"
                className="selection__send"
                onClick={() => setMessage(mockSendSelection(ids))}
              >
                <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24">
                  <path d="M22 2 9 15m13-13-8 20-5-7-7-5Z" />
                </svg>
                Send selection
              </button>
              {message && <p role="status">{message}</p>}
              <button type="button" onClick={deleteSelection}>
                Delete selection
              </button>
            </>
          )}
        </section>
      )}
      {storageError ? (
        <p role="alert" className="selection__notice">
          Couldn’t save changes in this browser. Please try again.
        </p>
      ) : (
        previous && (
          <ClearNotice
            key={previous.size}
            count={previous.size}
            onDismiss={dismissNotice}
            onUndo={undo}
          />
        )
      )}
    </div>
  );
}
