import { useCallback, useState } from "react";
import { View, FlatList, Text, StyleSheet } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { listMyGigs } from "../../api/gigs.api";
import { GigCard } from "../../components/GigCard";
import { LoadingView } from "../../components/LoadingView";
import { ErrorView } from "../../components/ErrorView";
import { Button } from "../../components/Button";
import { colors } from "../../theme/colors";

export function MyGigsScreen({ navigation }) {
  const [gigs, setGigs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(() => {
    setLoading(true);
    setError(null);
    listMyGigs()
      .then((res) => setGigs(res.gigs))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  useFocusEffect(load);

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
          <GigCard gig={item} onPress={() => navigation.navigate("GigOrders", { gigId: item.id, gigTitle: item.title })} />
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
