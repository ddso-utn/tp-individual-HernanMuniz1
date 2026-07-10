import { useEffect, useState } from "react";
import { View, Text, Image, ScrollView, StyleSheet, Pressable, Alert } from "react-native";
import * as ImagePicker from "expo-image-picker";
import { Ionicons } from "@expo/vector-icons";
import { TextField } from "../../components/TextField";
import { Button } from "../../components/Button";
import { listCategories } from "../../api/categories.api";
import { createGig } from "../../api/gigs.api";
import { colors } from "../../theme/colors";

const emptyPackage = () => ({ name: "", description: "", price: "", deliveryDays: "" });

export function CreateGigScreen({ navigation }) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [categories, setCategories] = useState([]);
  const [categoryId, setCategoryId] = useState(null);
  const [packages, setPackages] = useState([emptyPackage()]);
  const [photoUri, setPhotoUri] = useState(null);
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    listCategories().then((res) => {
      setCategories(res.categories);
      if (res.categories.length) setCategoryId(res.categories[0].id);
    });
  }, []);

  async function handlePickPhoto() {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert("Permiso necesario", "Necesitamos acceso a tu galería para elegir una foto.");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.7,
    });

    if (!result.canceled) {
      setPhotoUri(result.assets[0].uri);
    }
  }

  function updatePackage(index, field, value) {
    setPackages((prev) => prev.map((pkg, i) => (i === index ? { ...pkg, [field]: value } : pkg)));
  }

  function addPackageRow() {
    setPackages((prev) => [...prev, emptyPackage()]);
  }

  function removePackageRow(index) {
    setPackages((prev) => prev.filter((_, i) => i !== index));
  }

  async function handleSubmit() {
    setError(null);
    setSaving(true);
    try {
      const payload = {
        title,
        description,
        categoryId,
        images: photoUri ? [photoUri] : [],
        packages: packages.map((pkg) => ({
          name: pkg.name,
          description: pkg.description,
          price: Number(pkg.price),
          deliveryDays: Number(pkg.deliveryDays),
        })),
      };
      const { gig } = await createGig(payload);
      navigation.replace("GigDetail", { gigId: gig.id });
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  const canSubmit =
    title && description && categoryId &&
    packages.every((pkg) => pkg.name && pkg.price && pkg.deliveryDays);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.label}>Foto de portada (opcional)</Text>
      <Pressable style={styles.photoPicker} onPress={handlePickPhoto}>
        {photoUri ? (
          <Image source={{ uri: photoUri }} style={styles.photoPreview} />
        ) : (
          <View style={styles.photoPlaceholder}>
            <Ionicons name="camera-outline" size={28} color={colors.textSecondary} />
            <Text style={styles.photoPlaceholderText}>Elegir foto</Text>
          </View>
        )}
      </Pressable>
      {photoUri ? (
        <Pressable onPress={() => setPhotoUri(null)} style={styles.removePhoto}>
          <Text style={styles.removePhotoText}>Quitar foto</Text>
        </Pressable>
      ) : null}

      <TextField label="Título" value={title} onChangeText={setTitle} placeholder="Diseño de logo profesional" />
      <TextField
        label="Descripción"
        value={description}
        onChangeText={setDescription}
        placeholder="Contá qué ofrecés..."
        multiline
      />

      <Text style={styles.label}>Categoría</Text>
      <View style={styles.chipsRow}>
        {categories.map((cat) => (
          <Pressable
            key={cat.id}
            onPress={() => setCategoryId(cat.id)}
            style={[styles.chip, categoryId === cat.id && styles.chipActive]}
          >
            <Text style={[styles.chipText, categoryId === cat.id && styles.chipTextActive]}>{cat.name}</Text>
          </Pressable>
        ))}
      </View>

      <Text style={styles.sectionTitle}>Paquetes</Text>
      {packages.map((pkg, index) => (
        <View key={index} style={styles.packageBlock}>
          <TextField label="Nombre" value={pkg.name} onChangeText={(v) => updatePackage(index, "name", v)} placeholder="Básico" />
          <TextField
            label="Descripción"
            value={pkg.description}
            onChangeText={(v) => updatePackage(index, "description", v)}
            placeholder="Qué incluye este paquete"
          />
          <View style={styles.row}>
            <View style={styles.half}>
              <TextField
                label="Precio (USD)"
                value={pkg.price}
                onChangeText={(v) => updatePackage(index, "price", v)}
                placeholder="50"
                keyboardType="numeric"
              />
            </View>
            <View style={styles.half}>
              <TextField
                label="Entrega (días)"
                value={pkg.deliveryDays}
                onChangeText={(v) => updatePackage(index, "deliveryDays", v)}
                placeholder="3"
                keyboardType="numeric"
              />
            </View>
          </View>
          {packages.length > 1 ? (
            <Button title="Quitar paquete" variant="outline" onPress={() => removePackageRow(index)} />
          ) : null}
        </View>
      ))}
      <View style={styles.addPackage}>
        <Button title="+ Agregar paquete" variant="outline" onPress={addPackageRow} />
      </View>

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <Button title="Publicar Gig" onPress={handleSubmit} loading={saving} disabled={!canSubmit} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: 16, paddingBottom: 48 },
  label: { fontSize: 13, fontWeight: "600", color: colors.textPrimary, marginBottom: 8 },
  chipsRow: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 20 },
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
  photoPicker: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    overflow: "hidden",
    marginBottom: 8,
  },
  photoPreview: { width: "100%", height: 160 },
  photoPlaceholder: {
    height: 120,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.surface,
    gap: 6,
  },
  photoPlaceholderText: { color: colors.textSecondary, fontSize: 13 },
  removePhoto: { alignSelf: "flex-start", marginBottom: 20 },
  removePhotoText: { color: colors.danger, fontSize: 13, fontWeight: "600" },
  sectionTitle: { fontSize: 16, fontWeight: "700", color: colors.heading, marginBottom: 10 },
  packageBlock: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: 14,
    marginBottom: 14,
    backgroundColor: colors.surface,
  },
  row: { flexDirection: "row", gap: 12 },
  half: { flex: 1 },
  addPackage: { marginBottom: 20 },
  error: { color: colors.danger, marginBottom: 12, textAlign: "center" },
});
