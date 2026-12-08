import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Platform,
  StyleSheet,
  Text,
  View,
  useTVEventHandler,
} from "react-native";
import { useEvent } from "expo";
import { useKeepAwake } from "expo-keep-awake";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useVideoPlayer, VideoView } from "expo-video";
import { FocusButton } from "../components/FocusButton";
import { useApp } from "../lib/store";
import { S } from "../lib/strings";
import { colors, sz } from "../lib/theme";

/** One stream. Re-mounted (via `key`) when the channel changes or on retry. */
function Stream({ url, onRetry }: { url: string; onRetry: () => void }) {
  const player = useVideoPlayer({ uri: url }, (p) => {
    p.play();
  });
  const { status } = useEvent(player, "statusChange", { status: player.status });

  return (
    <View style={StyleSheet.absoluteFill}>
      <VideoView
        player={player}
        style={StyleSheet.absoluteFill}
        contentFit="contain"
        nativeControls={!Platform.isTV}
        allowsPictureInPicture
      />
      {status === "loading" && (
        <View style={styles.centerOverlay} pointerEvents="none">
          <ActivityIndicator size="large" color={colors.accent} />
        </View>
      )}
      {status === "error" && (
        <View style={styles.centerOverlay}>
          <Text style={styles.errorText}>{S.streamError}</Text>
          <FocusButton preferred label={S.retry} onPress={onRetry} style={{ marginTop: sz(16) }} />
        </View>
      )}
    </View>
  );
}

export default function PlayerScreen() {
  useKeepAwake();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { queue } = useApp();

  const [index, setIndex] = useState(() => Math.max(0, queue.findIndex((c) => c.id === id)));
  const [retry, setRetry] = useState(0);
  const [showInfo, setShowInfo] = useState(true);

  const channel = queue[index];
  const count = queue.length;

  const next = useCallback(() => {
    if (count > 0) setIndex((i) => (i + 1) % count);
  }, [count]);
  const prev = useCallback(() => {
    if (count > 0) setIndex((i) => (i - 1 + count) % count);
  }, [count]);

  // Show the channel banner for a few seconds after every change / tap.
  useEffect(() => {
    setShowInfo(true);
    const t = setTimeout(() => setShowInfo(false), 4000);
    return () => clearTimeout(t);
  }, [index]);

  // TV remote: Up = next channel, Down = previous, OK = show info.
  useTVEventHandler((evt) => {
    if (!Platform.isTV) return;
    // On Android TV key events arrive for both press (0) and release (1).
    if (evt.eventKeyAction !== undefined && evt.eventKeyAction !== 0) return;
    if (evt.eventType === "up") next();
    else if (evt.eventType === "down") prev();
    else if (evt.eventType === "select") setShowInfo(true);
  });

  if (!channel) {
    return (
      <View style={[styles.root, styles.centerOverlay]}>
        <Text style={styles.errorText}>{S.noQueue}</Text>
        <FocusButton preferred label={S.back} onPress={() => router.back()} style={{ marginTop: sz(16) }} />
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <Stream
        key={`${channel.id}:${retry}`}
        url={channel.url}
        onRetry={() => setRetry((r) => r + 1)}
      />

      {showInfo && (
        <View style={styles.banner} pointerEvents="box-none">
          <Text style={styles.bannerTitle} numberOfLines={1}>
            {index + 1} / {count} · {channel.name}
          </Text>
          {!Platform.isTV && (
            <View style={styles.row}>
              <FocusButton label={S.back} onPress={() => router.back()} />
              <FocusButton label={S.previous} onPress={prev} />
              <FocusButton label={S.next} onPress={next} />
            </View>
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#000" },
  centerOverlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: "center",
    justifyContent: "center",
  },
  errorText: { color: colors.text, fontSize: sz(20), fontWeight: "700" },
  banner: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    padding: sz(20),
    backgroundColor: "rgba(0,0,0,0.55)",
  },
  bannerTitle: { color: "#fff", fontSize: sz(20), fontWeight: "700" },
  row: { flexDirection: "row", gap: 10, marginTop: 10 },
});
