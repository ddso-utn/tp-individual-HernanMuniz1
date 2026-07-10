import { Pressable, View, Text, StyleSheet } from "react-native";
import { colors } from "../theme/colors";

export function PackageCard({ pkg, selected, onPress }) {
  return (
    <Pressable
      onPress={onPress}
      style={[styles.card, selected && styles.cardSelected]}
    >
      <View style={styles.headerRow}>
        <Text style={styles.name}>{pkg.name}</Text>
        <Text style={styles.price}>${pkg.price}</Text>
      </View>
      {pkg.description ? <Text style={styles.description}>{pkg.description}</Text> : null}
      <Text style={styles.delivery}>Entrega en {pkg.deliveryDays} día(s)</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
  },
  cardSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.selectedBackground,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 4,
  },
  name: {
    fontWeight: "700",
    fontSize: 15,
    color: colors.heading,
  },
  price: {
    fontWeight: "700",
    fontSize: 15,
    color: colors.primaryDark,
  },
  description: {
    fontSize: 13,
    color: colors.textSecondary,
    marginBottom: 6,
  },
  delivery: {
    fontSize: 12,
    color: colors.textSecondary,
  },
});
