import { useEffect, useState } from "react";
import { View, Text, TextInput, StyleSheet, Alert, ScrollView, KeyboardAvoidingView, Platform, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "../context/AuthContext";
import { Button } from "../components/Button";
import { colors } from "../theme/colors";

export function ProfileScreen({ navigation }) {
  const { user, accounts, logout, updateProfile } = useAuth();
  const [isEditingName, setIsEditingName] = useState(false);
  const [draftName, setDraftName] = useState(user?.name || "");
  const [savingName, setSavingName] = useState(false);

  useEffect(() => {
    setDraftName(user?.name || "");
    setIsEditingName(false);
  }, [user?.id]);

  function startEditing() {
    setDraftName(user?.name || "");
    setIsEditingName(true);
  }

  function cancelEditing() {
    setDraftName(user?.name || "");
    setIsEditingName(false);
  }

  async function handleSaveName() {
    const trimmed = draftName.trim();
    if (!trimmed || trimmed === user?.name) {
      setIsEditingName(false);
      return;
    }
    setSavingName(true);
    try {
      await updateProfile({ name: trimmed });
      setIsEditingName(false);
    } catch (err) {
      Alert.alert("Error", err.message);
    } finally {
      setSavingName(false);
    }
  }

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{user?.name?.[0]?.toUpperCase() || "?"}</Text>
        </View>

        {isEditingName ? (
          <View style={styles.nameEditRow}>
            <TextInput
              value={draftName}
              onChangeText={setDraftName}
              placeholder="Tu nombre"
              placeholderTextColor={colors.textSecondary}
              style={styles.nameInput}
              autoFocus
              onSubmitEditing={handleSaveName}
              editable={!savingName}
            />
            <Pressable onPress={handleSaveName} disabled={savingName} hitSlop={8} style={styles.nameIconButton}>
              <Ionicons name="checkmark" size={20} color={colors.primary} />
            </Pressable>
            <Pressable onPress={cancelEditing} disabled={savingName} hitSlop={8} style={styles.nameIconButton}>
              <Ionicons name="close" size={20} color={colors.textSecondary} />
            </Pressable>
          </View>
        ) : (
          <View style={styles.nameRow}>
            <Pressable
              style={styles.nameSwitchTarget}
              onPress={() => navigation.navigate("AccountSwitcher")}
            >
              <Text style={styles.nameRowText}>{user?.name}</Text>
              <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
            </Pressable>
            <Pressable onPress={startEditing} hitSlop={8} style={styles.nameIconButton}>
              <Ionicons name="pencil" size={16} color={colors.textSecondary} />
            </Pressable>
          </View>
        )}

        {accounts.length > 1 ? (
          <Text style={styles.accountsHint}>{accounts.length} cuentas en este dispositivo</Text>
        ) : null}
        <Text style={styles.email}>{user?.email}</Text>

        <View style={styles.footer}>
          <Button title="Cerrar sesión" variant="outline" onPress={logout} />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.background },
  container: { alignItems: "center", padding: 24, paddingTop: 40, paddingBottom: 60 },
  avatar: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  avatarText: { color: colors.white, fontSize: 34, fontWeight: "800" },
  nameRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  nameSwitchTarget: { flexDirection: "row", alignItems: "center", gap: 4 },
  nameRowText: { fontSize: 20, fontWeight: "700", color: colors.heading },
  nameIconButton: { padding: 4 },
  nameEditRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    width: "100%",
  },
  nameInput: {
    flex: 1,
    fontSize: 20,
    fontWeight: "700",
    color: colors.heading,
    borderBottomWidth: 1,
    borderBottomColor: colors.primary,
    paddingVertical: 4,
  },
  accountsHint: { fontSize: 12, color: colors.primaryDark, marginTop: 2 },
  email: { fontSize: 14, color: colors.textSecondary, marginTop: 4, marginBottom: 32 },
  footer: { width: "100%", marginTop: 8 },
});
