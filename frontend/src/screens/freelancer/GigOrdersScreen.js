import { useCallback, useState } from "react";
import { View, Text, FlatList, Pressable, StyleSheet } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { listOrdersForGig } from "../../api/orders.api";
import { StatusBadge } from "../../components/StatusBadge";
import { LoadingView } from "../../components/LoadingView";
import { ErrorView } from "../../components/ErrorView";
import { formatDaysRemaining } from "../../utils/dateUtils";
import { colors } from "../../theme/colors";

export function GigOrdersScreen({ route, navigation }) {
  const { gigId } = route.params;
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(() => {
    setLoading(true);
    setError(null);
    listOrdersForGig(gigId)
      .then((res) => setOrders(res.orders))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [gigId]);

  useFocusEffect(load);

  if (loading) return <LoadingView />;
  if (error) return <ErrorView message={error} onRetry={load} />;

  return (
    <FlatList
      style={styles.container}
      contentContainerStyle={styles.list}
      data={orders}
      keyExtractor={(item) => item.id}
      ListEmptyComponent={<Text style={styles.empty}>Todavía no hay pedidos para este Gig.</Text>}
      renderItem={({ item }) => (
        <Pressable style={styles.card} onPress={() => navigation.navigate("OrderDetail", { orderId: item.id })}>
          <View style={styles.row}>
            <StatusBadge status={item.status} />
            {item.daysRemaining != null ? (
              <Text style={styles.countdown}>{formatDaysRemaining(item.daysRemaining)}</Text>
            ) : null}
          </View>
          <Text style={styles.requirements} numberOfLines={2}>
            {item.requirements || "Sin requerimientos especificados"}
          </Text>
        </Pressable>
      )}
    />
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  list: { padding: 16 },
  empty: { textAlign: "center", color: colors.textSecondary, marginTop: 40 },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  row: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 8 },
  countdown: { color: colors.textSecondary, fontSize: 12, fontWeight: "600" },
  requirements: { color: colors.textPrimary, fontSize: 13 },
});
