import React, { memo, useState } from "react";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import type { Channel } from "../lib/m3u";
import { colors, sz } from "../lib/theme";

type Props = {
  channel: Channel;
  favorite: boolean;
  width: number;
  onPress: (c: Channel) => void;
  onLongPress: (c: Channel) => void;
};

export const ChannelCard = memo(function ChannelCard({
  channel,
  favorite,
  width,
  onPress,
  onLongPress,
}: Props) {
  const [focused, setFocused] = useState(false);
  const [badLogo, setBadLogo] = useState(false);

  return (
    <Pressable
      onPress={() => onPress(channel)}
      onLongPress={() => onLongPress(channel)}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      style={[styles.card, { width }, focused && styles.focused]}
    >
      <View style={styles.logoBox}>
        {channel.logo && !badLogo ? (
          <Image
            source={{ uri: channel.logo }}
            style={styles.logo}
            resizeMode="contain"
            onError={() => setBadLogo(true)}
          />
        ) : (
          <Text style={styles.initials}>{channel.name.slice(0, 2).toUpperCase()}</Text>
        )}
        {favorite && <Text style={styles.star}>★</Text>}
      </View>
      <Text numberOfLines={2} style={styles.name}>
        {channel.name}
      </Text>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: sz(12),
    padding: sz(8),
    borderWidth: 2,
    borderColor: "transparent",
  },
  focused: {
    borderColor: colors.focus,
    backgroundColor: colors.cardAlt,
    transform: [{ scale: 1.06 }],
  },
  logoBox: {
    height: sz(80),
    borderRadius: sz(8),
    backgroundColor: "#0E1424",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  logo: { width: "80%", height: "80%" },
  initials: { color: colors.accent, fontSize: sz(26), fontWeight: "700" },
  star: {
    position: "absolute",
    top: 4,
    right: 8,
    color: "#FFC93C",
    fontSize: sz(16),
  },
  name: {
    color: colors.text,
    fontSize: sz(13),
    marginTop: sz(8),
    minHeight: sz(34),
    textAlign: "center",
  },
});
