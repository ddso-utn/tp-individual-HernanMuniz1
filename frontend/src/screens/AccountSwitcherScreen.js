import { View, Text, FlatList, Pressable, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "../context/AuthContext";
import { colors } from "../theme/colors";

export function AccountSwitcherScreen({ navigation }) {
  const { accounts, user, switchAccount } = useAuth();

  async function handleSelect(accountUserId) {
    if (accountUserId === user?.id) {
      navigation.goBack();
      return;
    }
    await switchAccount(accountUserId);
    navigation.navigate("MainTabs");
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={accounts}
        keyExtractor={(item) => item.user.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => {
          const isActive = item.user.id === user?.id;
          return (
            <Pressable style={styles.row} onPress={() => handleSelect(item.user.id)}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>{item.user.name?.[0]?.toUpperCase() || "?"}</Text>
              </View>
              <View style={styles.info}>
                <Text style={styles.name}>{item.user.name}</Text>
                <Text style={styles.email}>{item.user.email}</Text>
              </View>
              {isActive ? <Ionicons name="checkmark-circle" size={22} color={colors.primary} /> : null}
            </Pressable>
          );
        }}
      />

      <Pressable style={styles.addRow} onPress={() => navigation.navigate("AddAccount")}>
        <Ionicons name="add-circle-outline" size={22} color={colors.primary} />
        <Text style={styles.addText}>Agregar otra cuenta</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  list: { padding: 16 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  avatarText: { color: colors.white, fontSize: 18, fontWeight: "800" },
  info: { flex: 1 },
  name: { color: colors.heading, fontWeight: "700", fontSize: 15 },
  email: { color: colors.textSecondary, fontSize: 12, marginTop: 2 },
  addRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  addText: { color: colors.primary, fontWeight: "600", fontSize: 15 },
});
