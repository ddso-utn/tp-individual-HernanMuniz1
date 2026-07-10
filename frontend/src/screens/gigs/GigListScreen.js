import { useCallback, useEffect, useState } from "react";
import { View, Text, FlatList, StyleSheet, Pressable, ScrollView } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { TextField } from "../../components/TextField";
import { GigCard } from "../../components/GigCard";
import { LoadingView } from "../../components/LoadingView";
import { ErrorView } from "../../components/ErrorView";
import { listGigs } from "../../api/gigs.api";
import { listCategories } from "../../api/categories.api";
import { colors } from "../../theme/colors";

const SORT_OPTIONS = [
  { key: null, label: "Relevancia", order: undefined },
  { key: "price", label: "Precio", order: "asc" },
  { key: "rating", label: "Puntaje", order: "desc" },
  { key: "createdAt", label: "Fecha", order: "desc" },
];

export function GigListScreen({ navigation }) {
  const [query, setQuery] = useState("");
  const [categories, setCategories] = useState([]);
  const [categoryId, setCategoryId] = useState(null);
  const [sort, setSort] = useState(SORT_OPTIONS[0]);
  const [gigs, setGigs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    listCategories().then((res) => setCategories(res.categories)).catch(() => {});
  }, []);

  const loadGigs = useCallback(() => {
    setLoading(true);
    setError(null);
    listGigs({ q: query || undefined, categoryId: categoryId || undefined, sortBy: sort.key || undefined, order: sort.order })
      .then((res) => setGigs(res.gigs))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [query, categoryId, sort]);

  useFocusEffect(
    useCallback(() => {
      loadGigs();
    }, [loadGigs])
  );

  return (
    <View style={styles.container}>
      <TextField
        placeholder="Buscar servicios..."
        value={query}
        onChangeText={setQuery}
        autoCapitalize="none"
      />

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.categoryScroll}
        contentContainerStyle={styles.categoryScrollRow}
      >
        <Pressable
          onPress={() => setCategoryId(null)}
          style={[styles.chip, categoryId === null && styles.chipActive]}
        >
          <Text style={[styles.chipText, categoryId === null && styles.chipTextActive]}>Todas</Text>
        </Pressable>
        {categories.map((cat) => (
          <Pressable
            key={cat.id}
            onPress={() => setCategoryId(cat.id)}
            style={[styles.chip, categoryId === cat.id && styles.chipActive]}
          >
            <Text style={[styles.chipText, categoryId === cat.id && styles.chipTextActive]}>{cat.name}</Text>
          </Pressable>
        ))}
      </ScrollView>

      <View style={styles.chipsRow}>
        {SORT_OPTIONS.map((option) => (
          <Pressable
            key={option.label}
            onPress={() => setSort(option)}
            style={[styles.sortChip, sort.key === option.key && styles.sortChipActive]}
          >
            <Text style={[styles.sortChipText, sort.key === option.key && styles.sortChipTextActive]}>
              {option.label}
            </Text>
          </Pressable>
        ))}
      </View>

      {loading ? (
        <LoadingView />
      ) : error ? (
        <ErrorView message={error} onRetry={loadGigs} />
      ) : (
        <FlatList
          data={gigs}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          ListEmptyComponent={<Text style={styles.empty}>No se encontraron servicios.</Text>}
          renderItem={({ item }) => (
            <GigCard gig={item} onPress={() => navigation.navigate("GigDetail", { gigId: item.id })} />
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, padding: 16 },
  categoryScroll: { flexGrow: 0, height: 44, marginBottom: 10 },
  categoryScrollRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  chipsRow: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 10 },
  chip: {
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { color: colors.textSecondary, fontSize: 13, fontWeight: "600" },
  chipTextActive: { color: colors.white },
  sortChip: {
    paddingVertical: 5,
    paddingHorizontal: 12,
    borderRadius: 999,
  },
  sortChipActive: { backgroundColor: colors.slate },
  sortChipText: { color: colors.textSecondary, fontSize: 12 },
  sortChipTextActive: { color: colors.white, fontWeight: "700" },
  list: { paddingTop: 8, paddingBottom: 24 },
  empty: { textAlign: "center", color: colors.textSecondary, marginTop: 40 },
});
