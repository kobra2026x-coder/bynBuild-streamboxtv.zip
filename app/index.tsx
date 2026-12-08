import React, { useCallback, useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from "react-native";
import { useRouter } from "expo-router";
import { ChannelCard } from "../components/ChannelCard";
import { FocusButton } from "../components/FocusButton";
import type { Channel } from "../lib/m3u";
import { useApp } from "../lib/store";
import { S } from "../lib/strings";
import { colors, isTV, sz } from "../lib/theme";

const FAV = "__favorites__";
const ALL = "__all__";
const GAP = 12;

export default function HomeScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const { ready, playlists, channels, loading, error, favorites, toggleFavorite, setQueue, reload } =
    useApp();

  const [group, setGroup] = useState<string>(ALL);
  const [query, setQuery] = useState("");

  const groups = useMemo(() => {
    const set = new Set<string>();
    for (const c of channels) set.add(c.group);
    return [...set].sort((a, b) => a.localeCompare(b));
  }, [channels]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return channels.filter((c) => {
      if (group === FAV && !favorites.has(c.id)) return false;
      if (group !== ALL && group !== FAV && c.group !== group) return false;
      if (q && !c.name.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [channels, group, query, favorites]);

  const cardW = sz(160);
  const columns = Math.max(2, Math.floor((width - 2 * sz(24) + GAP) / (cardW + GAP)));

  const open = useCallback(
    (c: Channel) => {
      setQueue(filtered);
      router.push({ pathname: "/player", params: { id: c.id } });
    },
    [filtered, router, setQueue],
  );

  const renderItem = useCallback(
    ({ item }: { item: Channel }) => (
      <ChannelCard
        channel={item}
        favorite={favorites.has(item.id)}
        width={cardW}
        onPress={open}
        onLongPress={(c) => toggleFavorite(c.id)}
      />
    ),
    [favorites, cardW, open, toggleFavorite],
  );

  const chips = useMemo(() => [ALL, FAV, ...groups], [groups]);

  if (!ready) {
    return (
      <View style={[styles.root, styles.center]}>
        <ActivityIndicator size="large" color={colors.accent} />
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <View style={styles.header}>
        <Text style={styles.title}>{S.appName}</Text>
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder={S.searchPlaceholder}
          placeholderTextColor={colors.muted}
          style={styles.search}
          autoCorrect={false}
          autoCapitalize="none"
          returnKeyType="search"
        />
        <FocusButton label={S.reload} onPress={reload} />
        <FocusButton label={S.settings} onPress={() => router.push("/settings")} />
      </View>

      {playlists.length === 0 ? (
        <View style={styles.center}>
          <Text style={styles.big}>{S.noPlaylistTitle}</Text>
          <Text style={styles.muted}>{S.noPlaylistBody}</Text>
          <FocusButton
            preferred
            label={S.addPlaylist}
            onPress={() => router.push("/settings")}
            style={{ marginTop: sz(16) }}
          />
          <Text style={[styles.muted, styles.legal]}>{S.legal}</Text>
        </View>
      ) : (
        <>
          <FlatList
            horizontal
            data={chips}
            keyExtractor={(g) => g}
            showsHorizontalScrollIndicator={false}
            style={styles.chips}
            contentContainerStyle={{ gap: 8, paddingHorizontal: sz(24) }}
            renderItem={({ item }) => (
              <FocusButton
                label={item === ALL ? S.all : item === FAV ? `★ ${S.favorites}` : item}
                active={group === item}
                onPress={() => setGroup(item)}
              />
            )}
          />

          {loading ? (
            <View style={styles.center}>
              <ActivityIndicator size="large" color={colors.accent} />
              <Text style={styles.muted}>{S.loading}</Text>
            </View>
          ) : error ? (
            <View style={styles.center}>
              <Text style={[styles.big, { color: colors.danger }]}>{error}</Text>
              <FocusButton preferred label={S.retry} onPress={reload} style={{ marginTop: sz(16) }} />
            </View>
          ) : filtered.length === 0 ? (
            <View style={styles.center}>
              <Text style={styles.muted}>{group === FAV ? S.noFavorites : S.noResults}</Text>
            </View>
          ) : (
            <FlatList
              key={columns}
              data={filtered}
              numColumns={columns}
              keyExtractor={(c) => c.id}
              renderItem={renderItem}
              columnWrapperStyle={{ gap: GAP }}
              contentContainerStyle={{ gap: GAP, padding: sz(24) }}
              initialNumToRender={columns * 4}
              maxToRenderPerBatch={columns * 4}
              windowSize={7}
              removeClippedSubviews={!isTV}
            />
          )}
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  center: { flex: 1, alignItems: "center", justifyContent: "center", padding: sz(24) },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: sz(24),
    paddingTop: sz(20),
    paddingBottom: sz(12),
  },
  title: { color: colors.text, fontSize: sz(22), fontWeight: "800" },
  search: {
    flex: 1,
    backgroundColor: colors.card,
    color: colors.text,
    borderRadius: sz(10),
    paddingHorizontal: sz(14),
    paddingVertical: sz(8),
    fontSize: sz(15),
    textAlign: "right",
  },
  chips: { flexGrow: 0, paddingVertical: sz(8) },
  big: { color: colors.text, fontSize: sz(20), fontWeight: "700", textAlign: "center" },
  muted: { color: colors.muted, fontSize: sz(15), marginTop: sz(8), textAlign: "center" },
  legal: { marginTop: sz(32), maxWidth: 520 },
});
