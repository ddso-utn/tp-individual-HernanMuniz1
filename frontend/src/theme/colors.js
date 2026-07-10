export const colors = {
  primary: "#68d337",
  primaryDark: "#8fe066",
  white: "#ffffff",
  background: "#121212",
  surface: "#1c1c1c",
  border: "#303030",
  textPrimary: "#ececec",
  textSecondary: "#9a9a9a",
  heading: "#ffffff",
  selectedBackground: "#1e2b19",
  slate: "#565f6e",
  danger: "#ff6b6b",
  warning: "#e8bf5a",
};

// Dedicated (not reused) so each badge keeps solid contrast behind white text,
// independent of the brighter accent tones used for text/icons elsewhere.
export const statusColors = {
  confirmado: "#4a9c2a",
  entregado: "#2f7a1c",
  completado: colors.slate,
  cancelado: "#b8433f",
  pending: "#b8862e",
};
