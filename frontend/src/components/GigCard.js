import { Pressable, View, Text, Image, ActivityIndicator, StyleSheet } from "react-native";
import { colors } from "../theme/colors";
import { formatPublishedDate } from "../utils/dateUtils";

export function GigCard({ gig, onPress, onEdit, onDelete, deleting }) {
  const minPrice = gig.packages && gig.packages.length
    ? Math.min(...gig.packages.map((p) => p.price))
    : null;
  const coverImage = gig.images && gig.images[0];
  const showActions = onEdit || onDelete;

  return (
    <View style={styles.card}>
      <Pressable onPress={onPress} style={({ pressed }) => pressed && styles.pressed}>
        {coverImage ? (
          <Image source={{ uri: coverImage }} style={styles.cover} />
        ) : (
          <View style={styles.coverPlaceholder} />
        )}
        <View style={styles.body}>
          <Text style={styles.title} numberOfLines={1}>{gig.title}</Text>
          <Text style={styles.description} numberOfLines={2}>{gig.description}</Text>
          <View style={styles.footer}>
            <Text style={styles.rating}>★ {gig.avgRating ? gig.avgRating.toFixed(1) : "Nuevo"}</Text>
            {minPrice != null ? <Text style={styles.price}>Desde ${minPrice}</Text> : null}
          </View>
          <Text style={styles.publishedDate}>{formatPublishedDate(gig.createdAt)}</Text>
        </View>
      </Pressable>

      {showActions ? (
        <View style={styles.actionsRow}>
          {onEdit ? (
            <Pressable onPress={onEdit} style={styles.actionItem}>
              <Text style={styles.actionTextNormal}>Editar</Text>
            </Pressable>
          ) : null}
          {onEdit && onDelete ? <View style={styles.actionDivider} /> : null}
          {onDelete ? (
            <Pressable onPress={onDelete} style={styles.actionItem} disabled={deleting}>
              {deleting ? (
                <ActivityIndicator size="small" color={colors.danger} />
              ) : (
                <Text style={styles.actionTextDanger}>Eliminar</Text>
              )}
            </Pressable>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: "hidden",
  },
  pressed: {
    opacity: 0.8,
  },
  cover: {
    width: "100%",
    height: 130,
  },
  coverPlaceholder: {
    width: "100%",
    height: 60,
    backgroundColor: colors.background,
  },
  body: {
    padding: 16,
  },
  title: {
    fontSize: 16,
    fontWeight: "700",
    color: colors.heading,
    marginBottom: 4,
  },
  description: {
    fontSize: 13,
    color: colors.textSecondary,
    marginBottom: 10,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  rating: {
    color: colors.primaryDark,
    fontWeight: "600",
    fontSize: 13,
  },
  price: {
    color: colors.heading,
    fontWeight: "700",
    fontSize: 14,
  },
  publishedDate: {
    color: colors.textSecondary,
    fontSize: 11,
    marginTop: 6,
  },
  actionsRow: {
    flexDirection: "row",
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  actionItem: {
    flex: 1,
    paddingVertical: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  actionDivider: {
    width: 1,
    backgroundColor: colors.border,
  },
  actionTextNormal: {
    color: colors.textPrimary,
    fontWeight: "600",
    fontSize: 13,
  },
  actionTextDanger: {
    color: colors.danger,
    fontWeight: "600",
    fontSize: 13,
  },
});
