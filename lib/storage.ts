import AsyncStorage from "@react-native-async-storage/async-storage";

export type Playlist = { id: string; name: string; url: string };

const K_PLAYLISTS = "sb.playlists";
const K_ACTIVE = "sb.active";
const K_FAVORITES = "sb.favorites";

async function readJSON<T>(key: string, fallback: T): Promise<T> {
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

async function writeJSON(key: string, value: unknown): Promise<void> {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage is best-effort; the app keeps working from memory.
  }
}

export const loadPlaylists = () => readJSON<Playlist[]>(K_PLAYLISTS, []);
export const savePlaylists = (v: Playlist[]) => writeJSON(K_PLAYLISTS, v);
export const loadActiveId = () => readJSON<string | null>(K_ACTIVE, null);
export const saveActiveId = (v: string | null) => writeJSON(K_ACTIVE, v);
export const loadFavorites = () => readJSON<string[]>(K_FAVORITES, []);
export const saveFavorites = (v: string[]) => writeJSON(K_FAVORITES, v);
