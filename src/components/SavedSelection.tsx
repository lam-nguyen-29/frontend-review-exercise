import { useCallback, useEffect, useRef, useState } from 'react';
import type { Provider } from '../api/providers';
import { useFavorites, type Favorites, type SavedProvider } from '../hooks/useFavorites';
import { HeartButton } from './HeartButton';
import { ProviderPortrait } from './ProviderPortrait';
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

type RowProps = {
  saved: SavedProvider;
  profile?: Provider;
  onVisit: () => void;
  onRemove: () => void;
};

function SavedRow({ saved, profile, onVisit, onRemove }: RowProps) {
  const [confirming, setConfirming] = useState(false);
  const label = profile?.name ?? saved.name;

  function confirmRemoval() {
    setConfirming(false);
    onRemove();
  }

  return (
    <li>
      <ProviderPortrait name={label} avatar={profile?.avatar ?? null} />
      <div>
        {label}
        {confirming ? (
          <span className="selection__question">Remove?</span>
        ) : (
          profile && (
            <a href={`#provider-${encodeURIComponent(saved.id)}`} onClick={onVisit}>
              To the profile
            </a>
          )
        )}
      </div>
      {confirming ? (
        <div className="selection__actions">
          <button type="button" aria-label={`Yes, remove ${label}`} onClick={confirmRemoval}>
            Yes
          </button>
          <button type="button" onClick={() => setConfirming(false)}>
            No
          </button>
        </div>
      ) : (
        <button type="button" aria-label={`Remove ${label}`} onClick={() => setConfirming(true)}>
          <svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none">
            <path
              stroke="currentColor"
              strokeWidth="2"
              d="M3 6h18M9 6V3h6v3M5 6v15h14V6M10 10v7m4-7v7"
            />
          </svg>
        </button>
      )}
    </li>
  );
}

type Props = { providers: Provider[]; onClear: () => void };

export function SavedSelection({ providers, onClear }: Props) {
  const { favorites, storageError, update, removeFavorite } = useFavorites();
  const [previous, setPrevious] = useState<Favorites | null>(null);
  const dismiss = useCallback(() => setPrevious(null), []);
  const [open, setOpen] = useState(false);
  const menu = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    function closeOutside(event: Event) {
      if (event.target instanceof Node && !menu.current?.contains(event.target)) setOpen(false);
    }
    document.addEventListener('pointerdown', closeOutside);
    document.addEventListener('focusin', closeOutside);
    return () => {
      document.removeEventListener('pointerdown', closeOutside);
      document.removeEventListener('focusin', closeOutside);
    };
  }, [open]);

  function close() {
    setOpen(false);
    trigger.current?.focus();
  }

  function remove(id: string) {
    if (!removeFavorite(id)) return;
    if (favorites.size === 1) setOpen(false);
    trigger.current?.focus();
  }

  function deleteSelection() {
    if (!update(new Map())) return;
    setPrevious(favorites);
    close();
    onClear();
  }

  function undo() {
    if (!previous) return;

    const restored = new Map([...previous, ...favorites]);
    if (!update(restored)) return;

    dismiss();
    close();
  }

  const rows = open
    ? [...favorites.values()].sort((a, b) => (b.savedAt ?? 0) - (a.savedAt ?? 0))
    : [];

  return (
    <div
      className="selection"
      ref={menu}
      onKeyDown={(event) => {
        if (event.key === 'Escape') close();
      }}
    >
      <HeartButton
        ref={trigger}
        aria-label={`Saved for later (${favorites.size})`}
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        {favorites.size > 0 && <span>{favorites.size}</span>}
      </HeartButton>
      {open && (
        <section className="selection__panel" aria-label="Saved providers">
          {favorites.size === 0 ? (
            <p>Select a heart to save a provider.</p>
          ) : (
            <>
              <ul>
                {rows.map((saved) => (
                  <SavedRow
                    key={saved.savedAt ?? saved.id}
                    saved={saved}
                    profile={providers.find((p) => p.id === saved.id)}
                    onVisit={() => setOpen(false)}
                    onRemove={() => remove(saved.id)}
                  />
                ))}
              </ul>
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
            onUndo={undo}
            onDismiss={dismiss}
          />
        )
      )}
    </div>
  );
}
