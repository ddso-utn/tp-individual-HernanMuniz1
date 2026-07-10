import { useCallback, useState } from "react";
import { View, FlatList, Text, StyleSheet, Alert } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { listMyGigs, deleteGig } from "../../api/gigs.api";
import { GigCard } from "../../components/GigCard";
import { LoadingView } from "../../components/LoadingView";
import { ErrorView } from "../../components/ErrorView";
import { Button } from "../../components/Button";
import { colors } from "../../theme/colors";

export function MyGigsScreen({ navigation }) {
  const [gigs, setGigs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const load = useCallback(() => {
    setLoading(true);
    setError(null);
    listMyGigs()
      .then((res) => setGigs(res.gigs))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  useFocusEffect(load);

  function confirmDelete(gig) {
    Alert.alert("Eliminar Gig", `¿Seguro que querés eliminar "${gig.title}"? Esta acción no se puede deshacer.`, [
      { text: "Cancelar", style: "cancel" },
      { text: "Eliminar", style: "destructive", onPress: () => handleDelete(gig.id) },
    ]);
  }

  async function handleDelete(gigId) {
    setDeletingId(gigId);
    try {
      await deleteGig(gigId);
      setGigs((prev) => prev.filter((g) => g.id !== gigId));
    } catch (err) {
      Alert.alert("Error", err.message);
    } finally {
      setDeletingId(null);
    }
  }

  if (loading) return <LoadingView />;
  if (error) return <ErrorView message={error} onRetry={load} />;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Button title="+ Publicar nuevo Gig" onPress={() => navigation.navigate("CreateGig")} />
      </View>
      <FlatList
        contentContainerStyle={styles.list}
        data={gigs}
        keyExtractor={(item) => item.id}
        ListEmptyComponent={<Text style={styles.empty}>Todavía no publicaste ningún Gig.</Text>}
        renderItem={({ item }) => (
          <GigCard
            gig={item}
            onPress={() => navigation.navigate("GigOrders", { gigId: item.id, gigTitle: item.title })}
            onEdit={() => navigation.navigate("EditGig", { gigId: item.id })}
            onDelete={() => confirmDelete(item)}
            deleting={deletingId === item.id}
          />
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: { padding: 16, paddingBottom: 0 },
  list: { padding: 16 },
  empty: { textAlign: "center", color: colors.textSecondary, marginTop: 40 },
});
