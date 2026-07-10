import { useCallback, useState } from "react";
import { View, Text, Image, ScrollView, StyleSheet, Alert } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { getGig, deleteGig } from "../../api/gigs.api";
import { placeOrder } from "../../api/orders.api";
import { useAuth } from "../../context/AuthContext";
import { LoadingView } from "../../components/LoadingView";
import { ErrorView } from "../../components/ErrorView";
import { PackageCard } from "../../components/PackageCard";
import { TextField } from "../../components/TextField";
import { Button } from "../../components/Button";
import { RatingStars } from "../../components/RatingStars";
import { colors } from "../../theme/colors";

export function GigDetailScreen({ route, navigation }) {
  const { gigId } = route.params;
  const { user } = useAuth();
  const [gig, setGig] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedPackageId, setSelectedPackageId] = useState(null);
  const [requirements, setRequirements] = useState("");
  const [placing, setPlacing] = useState(false);
  const [orderError, setOrderError] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(() => {
    setLoading(true);
    setError(null);
    getGig(gigId)
      .then((res) => setGig(res.gig))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [gigId]);

  useFocusEffect(load);

  async function handlePlaceOrder() {
    setOrderError(null);
    setPlacing(true);
    try {
      const { order } = await placeOrder({ gigId, packageId: selectedPackageId, requirements });
      navigation.navigate("OrderDetail", { orderId: order.id });
    } catch (err) {
      setOrderError(err.message);
    } finally {
      setPlacing(false);
    }
  }

  function confirmDelete() {
    Alert.alert("Eliminar Gig", "¿Seguro que querés eliminar este Gig? Esta acción no se puede deshacer.", [
      { text: "Cancelar", style: "cancel" },
      { text: "Eliminar", style: "destructive", onPress: handleDelete },
    ]);
  }

  async function handleDelete() {
    setDeleting(true);
    try {
      await deleteGig(gigId);
      navigation.goBack();
    } catch (err) {
      Alert.alert("Error", err.message);
      setDeleting(false);
    }
  }

  if (loading) return <LoadingView />;
  if (error) return <ErrorView message={error} onRetry={load} />;
  if (!gig) return null;

  const isOwnGig = gig.freelancerId === user?.id;
  const coverImage = gig.images && gig.images[0];

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {coverImage ? <Image source={{ uri: coverImage }} style={styles.cover} /> : null}
      <View style={styles.body}>
        <Text style={styles.title}>{gig.title}</Text>
        <View style={styles.ratingRow}>
          <RatingStars rating={gig.avgRating} />
          <Text style={styles.ratingText}>
            {gig.avgRating ? gig.avgRating.toFixed(1) : "Sin calificaciones"} ({gig.ratingCount || 0})
          </Text>
        </View>
        <Text style={styles.description}>{gig.description}</Text>

        {isOwnGig ? (
          <View style={styles.ownerActionsRow}>
            <View style={styles.ownerActionButton}>
              <Button
                title="Editar"
                variant="outline"
                onPress={() => navigation.navigate("EditGig", { gigId })}
              />
            </View>
            <View style={styles.ownerActionButton}>
              <Button title="Eliminar" variant="danger" onPress={confirmDelete} loading={deleting} />
            </View>
          </View>
        ) : null}

        <Text style={styles.sectionTitle}>Paquetes</Text>
        {gig.packages.map((pkg) => (
          <PackageCard
            key={pkg.id}
            pkg={pkg}
            selected={selectedPackageId === pkg.id}
            onPress={() => setSelectedPackageId(pkg.id)}
          />
        ))}

        {!isOwnGig && selectedPackageId ? (
          <View style={styles.orderForm}>
            <TextField
              label="Requerimientos para el freelancer"
              value={requirements}
              onChangeText={setRequirements}
              placeholder="Contanos qué necesitás..."
              multiline
            />
            {orderError ? <Text style={styles.error}>{orderError}</Text> : null}
            <Button title="Contratar" onPress={handlePlaceOrder} loading={placing} />
          </View>
        ) : null}

        <Text style={styles.sectionTitle}>Reseñas ({gig.reviews.length})</Text>
        {gig.reviews.length === 0 ? (
          <Text style={styles.empty}>Todavía no hay reseñas.</Text>
        ) : (
          gig.reviews.map((review) => (
            <View key={review.id} style={styles.review}>
              <RatingStars rating={review.rating} size={14} />
              {review.comment ? <Text style={styles.reviewComment}>{review.comment}</Text> : null}
            </View>
          ))
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { paddingBottom: 40 },
  cover: { width: "100%", height: 200 },
  body: { padding: 16 },
  title: { fontSize: 22, fontWeight: "800", color: colors.heading, marginBottom: 6 },
  ratingRow: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 12 },
  ratingText: { color: colors.textSecondary, fontSize: 13 },
  description: { fontSize: 14, color: colors.textPrimary, lineHeight: 20, marginBottom: 20 },
  ownerActionsRow: { flexDirection: "row", gap: 10, marginBottom: 20 },
  ownerActionButton: { flex: 1 },
  sectionTitle: { fontSize: 16, fontWeight: "700", color: colors.heading, marginBottom: 10, marginTop: 8 },
  orderForm: { marginTop: 12, marginBottom: 8 },
  error: { color: colors.danger, marginBottom: 10 },
  empty: { color: colors.textSecondary },
  review: {
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    paddingVertical: 10,
  },
  reviewComment: { color: colors.textPrimary, marginTop: 6, fontSize: 13 },
});
