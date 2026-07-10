import { View, Text, StyleSheet } from "react-native";
import { Button } from "./Button";
import { colors } from "../theme/colors";

export function ErrorView({ message, onRetry }) {
  return (
    <View style={styles.container}>
      <Text style={styles.message}>{message || "Algo salió mal."}</Text>
      {onRetry ? (
        <View style={styles.button}>
          <Button title="Reintentar" onPress={onRetry} variant="outline" />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.background,
    padding: 24,
  },
  message: {
    color: colors.textSecondary,
    fontSize: 15,
    textAlign: "center",
    marginBottom: 16,
  },
  button: {
    minWidth: 140,
  },
});
