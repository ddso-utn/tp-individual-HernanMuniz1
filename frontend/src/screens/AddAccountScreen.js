import { useState } from "react";
import { View, Text, StyleSheet, KeyboardAvoidingView, Platform, ScrollView, Pressable } from "react-native";
import { useAuth } from "../context/AuthContext";
import { TextField } from "../components/TextField";
import { Button } from "../components/Button";
import { colors } from "../theme/colors";

export function AddAccountScreen({ navigation }) {
  const { login, register } = useAuth();
  const [mode, setMode] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const isLogin = mode === "login";

  async function handleSubmit() {
    setError(null);
    setLoading(true);
    try {
      if (isLogin) {
        await login({ email, password });
      } else {
        await register({ name, email, password });
      }
      navigation.navigate("MainTabs");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  const canSubmit = isLogin ? email && password : name && email && password;

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>{isLogin ? "Agregar cuenta" : "Crear nueva cuenta"}</Text>
        <Text style={styles.subtitle}>
          Tu sesión actual sigue activa, solo se suma otra para poder cambiar entre ambas.
        </Text>

        {!isLogin ? (
          <TextField label="Nombre" value={name} onChangeText={setName} placeholder="Tu nombre" />
        ) : null}
        <TextField
          label="Email"
          value={email}
          onChangeText={setEmail}
          placeholder="tu@email.com"
          autoCapitalize="none"
          keyboardType="email-address"
        />
        <TextField label="Contraseña" value={password} onChangeText={setPassword} placeholder="••••••••" secureTextEntry />

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <Button
          title={isLogin ? "Ingresar" : "Crear cuenta"}
          onPress={handleSubmit}
          loading={loading}
          disabled={!canSubmit}
        />

        <Pressable style={styles.switchMode} onPress={() => setMode(isLogin ? "register" : "login")}>
          <Text style={styles.switchModeText}>
            {isLogin ? "¿Es una cuenta nueva? Crear cuenta" : "¿Ya existe? Iniciar sesión"}
          </Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.background },
  container: { flexGrow: 1, justifyContent: "center", padding: 24 },
  title: { fontSize: 24, fontWeight: "800", color: colors.heading, textAlign: "center", marginBottom: 8 },
  subtitle: { fontSize: 13, color: colors.textSecondary, textAlign: "center", marginBottom: 24 },
  error: { color: colors.danger, marginBottom: 12, textAlign: "center" },
  switchMode: { marginTop: 16, alignItems: "center" },
  switchModeText: { color: colors.primaryDark, fontWeight: "600" },
});
