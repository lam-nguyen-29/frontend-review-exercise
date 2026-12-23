import { createContext, useCallback, useContext, useRef, useState } from 'react';
import { z } from 'zod';

const storageKey = 'mindspace.favoriteProviders';

function readFavorites() {
  try {
    const raw = localStorage.getItem(storageKey) ?? '[]';
    return new Set(z.array(z.string()).parse(JSON.parse(raw)));
  } catch {
    return new Set<string>();
  }
}

export function useFavoriteState() {
  const [favorites, setFavorites] = useState(readFavorites);
  const [storageError, setStorageError] = useState(false);

  const latest = useRef(favorites);

  const update = useCallback((ids: Set<string>) => {
    try {
      if (ids.size) localStorage.setItem(storageKey, JSON.stringify([...ids]));
      else localStorage.removeItem(storageKey);
      setStorageError(false);
      latest.current = ids;
      setFavorites(ids);
      return true;
    } catch {
      setStorageError(true);
      return false;
    }
  }, []);

  function removeFavorite(id: string) {
    const data = new Set(favorites);
    data.delete(id);
    return update(data);
  }

  const toggleFavorite = useCallback(
    (id: string) => {
      const next = new Set(latest.current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return update(next);
    },
    [update],
  );

  function clearFavorites() {
    return update(new Set());
  }

  function restoreFavorites(previous: ReadonlySet<string>) {
    return update(new Set([...previous, ...favorites]));
  }

  return {
    favorites,
    toggleFavorite,
    removeFavorite,
    clearFavorites,
    restoreFavorites,
    storageError,
  };
}

export const FavoritesContext = createContext<ReturnType<typeof useFavoriteState> | null>(null);

export function useFavorites() {
  const selection = useContext(FavoritesContext);
  if (!selection) throw new Error('FavoritesContext is missing');
  return selection;
}
