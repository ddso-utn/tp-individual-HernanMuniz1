import { useCallback, useRef, useState } from "react";
import { View, Text, ScrollView, StyleSheet, Alert, Pressable, KeyboardAvoidingView, Platform } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { getOrder, deliverOrder, cancelOrder } from "../../api/orders.api";
import { listMessages, sendMessage } from "../../api/messages.api";
import { submitReview } from "../../api/reviews.api";
import { useAuth } from "../../context/AuthContext";
import { StatusBadge } from "../../components/StatusBadge";
import { LoadingView } from "../../components/LoadingView";
import { ErrorView } from "../../components/ErrorView";
import { TextField } from "../../components/TextField";
import { Button } from "../../components/Button";
import { RatingStars } from "../../components/RatingStars";
import { formatDaysRemaining } from "../../utils/dateUtils";
import { colors } from "../../theme/colors";

export function OrderDetailScreen({ route }) {
  const { orderId } = route.params;
  const { user } = useAuth();
  const scrollRef = useRef(null);
  const insets = useSafeAreaInsets();

  const [order, setOrder] = useState(null);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [expanded, setExpanded] = useState(true);

  const [messageText, setMessageText] = useState("");
  const [sending, setSending] = useState(false);

  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewSubmitted, setReviewSubmitted] = useState(false);

  const [actionLoading, setActionLoading] = useState(false);

  const load = useCallback(() => {
    setLoading(true);
    setError(null);
    Promise.all([getOrder(orderId), listMessages(orderId)])
      .then(([orderRes, messagesRes]) => {
        setOrder(orderRes.order);
        setMessages(messagesRes.messages);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [orderId]);

  useFocusEffect(load);

  async function handleSendMessage() {
    if (!messageText.trim()) return;
    setSending(true);
    try {
      await sendMessage(orderId, messageText.trim());
      setMessageText("");
      const res = await listMessages(orderId);
      setMessages(res.messages);
    } catch (err) {
      Alert.alert("Error", err.message);
    } finally {
      setSending(false);
    }
  }

  async function handleDeliver() {
    setActionLoading(true);
    try {
      const res = await deliverOrder(orderId);
      setOrder(res.order);
    } catch (err) {
      Alert.alert("Error", err.message);
    } finally {
      setActionLoading(false);
    }
  }

  function confirmCancel() {
    Alert.alert("Cancelar pedido", "¿Seguro que querés cancelar este pedido?", [
      { text: "No", style: "cancel" },
      { text: "Sí, cancelar", style: "destructive", onPress: handleCancel },
    ]);
  }

  async function handleCancel() {
    setActionLoading(true);
    try {
      const res = await cancelOrder(orderId);
      setOrder(res.order);
    } catch (err) {
      Alert.alert("Error", err.message);
    } finally {
      setActionLoading(false);
    }
  }

  async function handleSubmitReview() {
    setSubmittingReview(true);
    try {
      await submitReview(orderId, { rating, comment });
      setReviewSubmitted(true);
      const res = await getOrder(orderId);
      setOrder(res.order);
    } catch (err) {
      Alert.alert("Error", err.message);
    } finally {
      setSubmittingReview(false);
    }
  }

  if (loading) return <LoadingView />;
  if (error) return <ErrorView message={error} onRetry={load} />;
  if (!order) return null;

  const isClient = order.clientId === user?.id;
  const isFreelancer = order.freelancerId === user?.id;
  const canCancel = isClient && (order.status === "pending" || order.status === "confirmado");
  const canDeliver = isFreelancer && order.status === "confirmado";
  const canReview = isClient && order.status === "entregado" && !reviewSubmitted;

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <View style={styles.header}>
        <Pressable style={styles.headerRow} onPress={() => setExpanded((prev) => !prev)}>
          <View style={styles.headerRowLeft}>
            <StatusBadge status={order.status} />
            {order.daysRemaining != null ? (
              <Text style={styles.countdown}>{formatDaysRemaining(order.daysRemaining)}</Text>
            ) : null}
          </View>
          <Ionicons
            name={expanded ? "chevron-up" : "chevron-down"}
            size={20}
            color={colors.textSecondary}
          />
        </Pressable>

        {expanded ? (
          <>
            <Text style={styles.sectionTitle}>Requerimientos</Text>
            <Text style={styles.requirements}>{order.requirements || "Sin requerimientos especificados"}</Text>

            {canDeliver || canCancel ? (
              <View style={styles.actionsRow}>
                {canDeliver ? (
                  <Button title="Marcar como entregado" onPress={handleDeliver} loading={actionLoading} />
                ) : null}
                {canCancel ? (
                  <Pressable onPress={confirmCancel} disabled={actionLoading} hitSlop={8}>
                    <Text style={styles.cancelLink}>Cancelar pedido</Text>
                  </Pressable>
                ) : null}
              </View>
            ) : null}
          </>
        ) : null}
      </View>

      <ScrollView
        ref={scrollRef}
        style={styles.container}
        contentContainerStyle={styles.content}
        onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: false })}
      >
        {canReview ? (
          <View style={styles.reviewBox}>
            <Text style={styles.sectionTitle}>Calificá este pedido</Text>
            <RatingStars rating={rating} onChange={setRating} size={28} />
            <TextField
              label="Comentario"
              value={comment}
              onChangeText={setComment}
              placeholder="Contá tu experiencia..."
              multiline
            />
            <Button
              title="Enviar reseña"
              onPress={handleSubmitReview}
              loading={submittingReview}
              disabled={rating === 0}
            />
          </View>
        ) : null}

        {reviewSubmitted ? <Text style={styles.thanks}>¡Gracias por tu reseña!</Text> : null}

        <Text style={styles.sectionTitle}>Chat</Text>
        {messages.length === 0 ? (
          <Text style={styles.empty}>Todavía no hay mensajes.</Text>
        ) : (
          messages.map((message) => {
            const isMine = message.senderId === user?.id;
            return (
              <View key={message.id} style={[styles.bubble, isMine ? styles.bubbleMine : styles.bubbleTheirs]}>
                <Text style={[styles.bubbleText, isMine && styles.bubbleTextMine]}>{message.text}</Text>
              </View>
            );
          })
        )}
      </ScrollView>

      <View style={[styles.composer, { paddingBottom: 12 + insets.bottom }]}>
        <View style={styles.composerInput}>
          <TextField
            value={messageText}
            onChangeText={setMessageText}
            placeholder="Escribí un mensaje..."
            containerStyle={styles.composerFieldContainer}
          />
        </View>
        <Button title="Enviar" onPress={handleSendMessage} loading={sending} disabled={!messageText.trim()} />
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.background },
  header: {
    padding: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.background,
  },
  container: { flex: 1 },
  content: { padding: 16, paddingTop: 12, paddingBottom: 24 },
  headerRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  headerRowLeft: { flexDirection: "row", alignItems: "center", gap: 10 },
  countdown: { color: colors.textSecondary, fontWeight: "600", fontSize: 13 },
  sectionTitle: { fontSize: 15, fontWeight: "700", color: colors.heading, marginBottom: 8, marginTop: 16 },
  requirements: { color: colors.textPrimary, fontSize: 14, lineHeight: 20 },
  actionsRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 10, marginTop: 16 },
  cancelLink: { color: colors.danger, fontWeight: "600", fontSize: 14 },
  reviewBox: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: 14,
    marginBottom: 8,
  },
  thanks: { color: colors.primaryDark, fontWeight: "600", marginTop: 12 },
  empty: { color: colors.textSecondary },
  bubble: {
    maxWidth: "80%",
    borderRadius: 12,
    paddingVertical: 8,
    paddingHorizontal: 12,
    marginBottom: 8,
  },
  bubbleMine: { alignSelf: "flex-end", backgroundColor: colors.primary },
  bubbleTheirs: { alignSelf: "flex-start", backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  bubbleText: { color: colors.textPrimary, fontSize: 14 },
  bubbleTextMine: { color: colors.white },
  composer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 12,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.surface,
  },
  composerInput: { flex: 1 },
  composerFieldContainer: { marginBottom: 0 },
});
