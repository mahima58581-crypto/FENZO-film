const FAVORITES_KEY = 'fenzo_cast_favorites_v1';
const FOLLOWS_KEY_PREFIX = 'fenzo_cast_follows_v1_';

function readJson<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

export const castPersistenceService = {
  getFavoritePersonIds(): string[] {
    const list = readJson<string[]>(FAVORITES_KEY, ['christopher-nolan', 'asghar-farhadi', 'timothee-chalamet']);
    return Array.isArray(list) ? list : [];
  },

  toggleFavoritePerson(personId: string): { ids: string[]; isFavorite: boolean } {
    const current = this.getFavoritePersonIds();
    const exists = current.includes(personId);
    const next = exists ? current.filter((id) => id !== personId) : [personId, ...current];
    writeJson(FAVORITES_KEY, next);
    return { ids: next, isFavorite: !exists };
  },

  getFollowedPersonIds(userId: string): string[] {
    const safeUser = userId.trim().toLowerCase() || 'guest-viewer';
    const list = readJson<string[]>(`${FOLLOWS_KEY_PREFIX}${safeUser}`, []);
    return Array.isArray(list) ? list : [];
  },

  toggleFollowPerson(userId: string, personId: string): { ids: string[]; isFollowing: boolean } {
    const safeUser = userId.trim().toLowerCase() || 'guest-viewer';
    const key = `${FOLLOWS_KEY_PREFIX}${safeUser}`;
    const current = this.getFollowedPersonIds(safeUser);
    const exists = current.includes(personId);
    const next = exists ? current.filter((id) => id !== personId) : [personId, ...current];
    writeJson(key, next);
    return { ids: next, isFollowing: !exists };
  },
};
