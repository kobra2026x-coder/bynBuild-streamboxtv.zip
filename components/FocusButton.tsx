import React, { useState } from "react";
import { Pressable, StyleSheet, Text, type StyleProp, type ViewStyle } from "react-native";
import { colors, sz } from "../lib/theme";

type Props = {
  label: string;
  onPress: () => void;
  active?: boolean;
  danger?: boolean;
  preferred?: boolean;
  style?: StyleProp<ViewStyle>;
};

/** A button that shows a clear highlight when focused with the TV remote (D-pad). */
export function FocusButton({ label, onPress, active, danger, preferred, style }: Props) {
  const [focused, setFocused] = useState(false);
  return (
    <Pressable
      onPress={onPress}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      hasTVPreferredFocus={preferred}
      style={[
        styles.btn,
        active && styles.active,
        danger && styles.danger,
        focused && styles.focused,
        style,
      ]}
    >
      <Text style={[styles.label, focused && styles.labelFocused]} numberOfLines={1}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: {
    backgroundColor: colors.card,
    paddingHorizontal: sz(16),
    paddingVertical: sz(10),
    borderRadius: sz(10),
    borderWidth: 2,
    borderColor: "transparent",
    justifyContent: "center",
    alignItems: "center",
  },
  active: { backgroundColor: colors.cardAlt, borderColor: colors.accent },
  danger: { backgroundColor: "#3A1620" },
  focused: {
    backgroundColor: colors.accent,
    borderColor: colors.focus,
    transform: [{ scale: 1.06 }],
  },
  label: { color: colors.text, fontSize: sz(15), fontWeight: "600" },
  labelFocused: { color: "#fff" },
});
