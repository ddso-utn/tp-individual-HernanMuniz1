import { View, Text, StyleSheet } from "react-native";
import { colors, statusColors } from "../theme/colors";

const LABELS = {
  pending: "Pendiente",
  confirmado: "Confirmado",
  entregado: "Entregado",
  completado: "Completado",
  cancelado: "Cancelado",
};

export function StatusBadge({ status }) {
  const backgroundColor = statusColors[status] || colors.textSecondary;
  return (
    <View style={[styles.badge, { backgroundColor }]}>
      <Text style={styles.text}>{LABELS[status] || status}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    alignSelf: "flex-start",
  },
  text: {
    color: colors.white,
    fontSize: 12,
    fontWeight: "700",
  },
});
