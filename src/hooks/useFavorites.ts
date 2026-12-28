import { createContext, useCallback, useContext, useRef, useState } from 'react';
import { z } from 'zod';
import type { Provider } from '../api/providers';
import { reportError } from '../services/monitoring';

export type SavedProvider = Pick<Provider, 'id' | 'name' | 'languages'> & { savedAt?: number };
export type Favorites = ReadonlyMap<string, SavedProvider>;

const key = 'directory.savedProviders';
const schema = z.array(
  z.object({
    id: z.string().min(1),
    name: z.string(),
    languages: z.array(z.string()),
    savedAt: z.number().optional(),
  }),
);

function readFavorites() {
  try {
    const data = schema.parse(JSON.parse(localStorage.getItem(key) ?? '[]'));
    return new Map(data.map((item) => [item.id, item]));
  } catch {
    return new Map<string, SavedProvider>();
  }
}

export function useFavoriteState() {
  const [favorites, setFavorites] = useState<Favorites>(readFavorites);
  const [storageError, setStorageError] = useState(false);
  const latest = useRef(favorites);

  const update = useCallback((data: Favorites) => {
    try {
      if (data.size) localStorage.setItem(key, JSON.stringify([...data.values()]));
      else localStorage.removeItem(key);
      latest.current = data;
      setFavorites(data);
      setStorageError(false);
      return true;
    } catch (error) {
      reportError('update_favorites', error);
      setStorageError(true);
      return false;
    }
  }, []);

  const toggleFavorite = useCallback(
    (provider: SavedProvider) => {
      const next = new Map(latest.current);
      if (next.has(provider.id)) next.delete(provider.id);
      else next.set(provider.id, { ...provider, savedAt: Date.now() });
      return update(next);
    },
    [update],
  );

  function removeFavorite(id: string) {
    const data = new Map(favorites);
    data.delete(id);
    return update(data);
  }

  return { favorites, storageError, update, toggleFavorite, removeFavorite };
}

export const FavoritesContext = createContext<ReturnType<typeof useFavoriteState> | null>(null);

export function useFavorites() {
  const value = useContext(FavoritesContext);
  if (!value) throw new Error('FavoritesContext is missing');
  return value;
}
