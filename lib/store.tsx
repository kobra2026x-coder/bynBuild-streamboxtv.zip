import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { parseM3U, type Channel } from "./m3u";
import {
  loadActiveId,
  loadFavorites,
  loadPlaylists,
  saveActiveId,
  saveFavorites,
  savePlaylists,
  type Playlist,
} from "./storage";
import { S } from "./strings";

type AppState = {
  ready: boolean;
  playlists: Playlist[];
  activeId: string | null;
  channels: Channel[];
  loading: boolean;
  error: string | null;
  favorites: Set<string>;
  queue: Channel[];
  addPlaylist: (name: string, url: string) => Promise<string | null>;
  removePlaylist: (id: string) => void;
  selectPlaylist: (id: string) => void;
  reload: () => void;
  toggleFavorite: (id: string) => void;
  setQueue: (list: Channel[]) => void;
};

const Ctx = createContext<AppState | null>(null);

async function fetchText(url: string, timeoutMs = 25000): Promise<string> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: ctrl.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.text();
  } finally {
    clearTimeout(timer);
  }
}

const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [channels, setChannels] = useState<Channel[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [favorites, setFavorites] = useState<Set<string>>(new Set());
  const [queue, setQueue] = useState<Channel[]>([]);
  const [tick, setTick] = useState(0);

  // Initial load from storage (+ optional default playlist baked in at build time).
  useEffect(() => {
    (async () => {
      let list = await loadPlaylists();
      let active = await loadActiveId();
      const fav = await loadFavorites();

      const defaultUrl = process.env.EXPO_PUBLIC_DEFAULT_PLAYLIST_URL;
      if (list.length === 0 && defaultUrl && /^https?:\/\//i.test(defaultUrl)) {
        const p: Playlist = { id: newId(), name: "Default", url: defaultUrl };
        list = [p];
        active = p.id;
        savePlaylists(list);
        saveActiveId(active);
      }
      if (!active && list.length > 0) active = list[0].id;

      setPlaylists(list);
      setActiveId(active);
      setFavorites(new Set(fav));
      setReady(true);
    })();
  }, []);

  const active = useMemo(
    () => playlists.find((p) => p.id === activeId) ?? null,
    [playlists, activeId],
  );

  // (Re)load channels whenever the active playlist changes or reload() is called.
  useEffect(() => {
    if (!ready) return;
    if (!active) {
      setChannels([]);
      setError(null);
      return;
    }
    let cancelled = false;
    setLoading(true);
    setError(null);
    fetchText(active.url)
      .then((text) => {
        if (cancelled) return;
        const list = parseM3U(text);
        if (list.length === 0) throw new Error(S.noChannels);
        setChannels(list);
      })
      .catch((e: unknown) => {
        if (cancelled) return;
        const err = e as { name?: string; message?: string };
        setChannels([]);
        setError(
          err?.name === "AbortError"
            ? S.timeout
            : `${S.loadError}: ${err?.message ?? String(e)}`,
        );
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [ready, active?.url, tick]);

  const addPlaylist = useCallback(
    async (name: string, url: string) => {
      const cleanUrl = url.trim();
      if (!/^https?:\/\//i.test(cleanUrl)) return S.invalidUrl;
      const p: Playlist = {
        id: newId(),
        name: name.trim() || `${S.playlists} ${playlists.length + 1}`,
        url: cleanUrl,
      };
      const next = [...playlists, p];
      setPlaylists(next);
      setActiveId(p.id);
      await savePlaylists(next);
      await saveActiveId(p.id);
      return null;
    },
    [playlists],
  );

  const removePlaylist = useCallback(
    (id: string) => {
      const next = playlists.filter((p) => p.id !== id);
      setPlaylists(next);
      savePlaylists(next);
      if (activeId === id) {
        const nextActive = next[0]?.id ?? null;
        setActiveId(nextActive);
        saveActiveId(nextActive);
      }
    },
    [playlists, activeId],
  );

  const selectPlaylist = useCallback((id: string) => {
    setActiveId(id);
    saveActiveId(id);
  }, []);

  const reload = useCallback(() => setTick((t) => t + 1), []);

  const toggleFavorite = useCallback((id: string) => {
    setFavorites((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      saveFavorites([...next]);
      return next;
    });
  }, []);

  const value: AppState = {
    ready,
    playlists,
    activeId,
    channels,
    loading,
    error,
    favorites,
    queue,
    addPlaylist,
    removePlaylist,
    selectPlaylist,
    reload,
    toggleFavorite,
    setQueue,
  };

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useApp(): AppState {
  const v = useContext(Ctx);
  if (!v) throw new Error("useApp must be used inside <AppProvider>");
  return v;
}
