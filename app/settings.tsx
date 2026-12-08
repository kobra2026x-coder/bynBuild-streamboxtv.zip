import React, { useState } from "react";
import { ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { useRouter } from "expo-router";
import { FocusButton } from "../components/FocusButton";
import { useApp } from "../lib/store";
import { S } from "../lib/strings";
import { colors, isTV, sz } from "../lib/theme";

export default function SettingsScreen() {
  const router = useRouter();
  const { playlists, activeId, selectPlaylist, removePlaylist, addPlaylist, reload } = useApp();
  const [name, setName] = useState("");
  const [url, setUrl] = useState("");
  const [formError, setFormError] = useState<string | null>(null);

  const submit = async () => {
    const err = await addPlaylist(name, url);
    setFormError(err);
    if (!err) {
      setName("");
      setUrl("");
      router.back();
    }
  };

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.content}>
      <View style={styles.headerRow}>
        <FocusButton preferred label={S.back} onPress={() => router.back()} />
        <Text style={styles.title}>{S.settings}</Text>
      </View>

      <Text style={styles.section}>{S.playlists}</Text>
      {playlists.length === 0 && <Text style={styles.muted}>{S.noPlaylistTitle}</Text>}
      {playlists.map((p) => (
        <View key={p.id} style={styles.item}>
          <View style={{ flex: 1 }}>
            <Text style={styles.itemName}>
              {p.name}
              {p.id === activeId ? `  ·  ${S.active}` : ""}
            </Text>
            <Text style={styles.muted} numberOfLines={1}>
              {p.url}
            </Text>
          </View>
          {p.id !== activeId && <FocusButton label={S.use} onPress={() => selectPlaylist(p.id)} />}
          {p.id === activeId && <FocusButton label={S.reload} onPress={reload} />}
          <FocusButton danger label={S.remove} onPress={() => removePlaylist(p.id)} />
        </View>
      ))}

      <Text style={styles.section}>{S.addPlaylist}</Text>
      <TextInput
        value={name}
        onChangeText={setName}
        placeholder={S.playlistName}
        placeholderTextColor={colors.muted}
        style={styles.input}
      />
      <TextInput
        value={url}
        onChangeText={setUrl}
        placeholder={S.playlistUrl}
        placeholderTextColor={colors.muted}
        style={styles.input}
        autoCapitalize="none"
        autoCorrect={false}
        keyboardType="url"
      />
      {formError && <Text style={styles.error}>{formError}</Text>}
      <FocusButton label={S.add} onPress={submit} style={{ alignSelf: "flex-start" }} />

      {isTV && <Text style={[styles.muted, { marginTop: sz(16) }]}>{S.tvTypingHint}</Text>}
      <Text style={[styles.muted, { marginTop: sz(24) }]}>{S.legal}</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  content: { padding: sz(24), gap: 10 },
  headerRow: { flexDirection: "row", alignItems: "center", gap: 16, marginBottom: sz(8) },
  title: { color: colors.text, fontSize: sz(24), fontWeight: "800" },
  section: { color: colors.accent, fontSize: sz(16), fontWeight: "700", marginTop: sz(16) },
  item: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: colors.card,
    borderRadius: sz(10),
    padding: sz(12),
  },
  itemName: { color: colors.text, fontSize: sz(16), fontWeight: "700" },
  muted: { color: colors.muted, fontSize: sz(13) },
  input: {
    backgroundColor: colors.card,
    color: colors.text,
    borderRadius: sz(10),
    paddingHorizontal: sz(14),
    paddingVertical: sz(10),
    fontSize: sz(15),
  },
  error: { color: colors.danger, fontSize: sz(14) },
});
