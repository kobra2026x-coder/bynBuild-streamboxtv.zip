import { Platform } from "react-native";

export const colors = {
  bg: "#0B0F1A",
  card: "#151B2B",
  cardAlt: "#1D2640",
  accent: "#4F8CFF",
  text: "#F2F5FA",
  muted: "#8A94A8",
  danger: "#FF5C6C",
  focus: "#FFFFFF",
};

// Everything is drawn a bit larger on TV (10-foot UI).
export const isTV = Platform.isTV;
const scale = isTV ? 1.35 : 1;
export const sz = (n: number) => Math.round(n * scale);
