import { useEffect, useState } from "react";
import { View, Text, Image, ScrollView, StyleSheet, Pressable, Alert } from "react-native";
import * as ImagePicker from "expo-image-picker";
import { Ionicons } from "@expo/vector-icons";
import { TextField } from "../../components/TextField";
import { Button } from "../../components/Button";
import { LoadingView } from "../../components/LoadingView";
import { ErrorView } from "../../components/ErrorView";
import { listCategories } from "../../api/categories.api";
import { getGig, updateGig, addPackage, updatePackage, deletePackage } from "../../api/gigs.api";
import { colors } from "../../theme/colors";

let tempKeySeq = 0;
const emptyPackage = () => ({ key: `new-${tempKeySeq++}`, id: null, name: "", description: "", price: "", deliveryDays: "" });

export function EditGigScreen({ route, navigation }) {
  const { gigId } = route.params;

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [categories, setCategories] = useState([]);
  const [categoryId, setCategoryId] = useState(null);
  const [photoUri, setPhotoUri] = useState(null);
  const [packages, setPackages] = useState([]);
  const [originalPackageIds, setOriginalPackageIds] = useState([]);
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    Promise.all([getGig(gigId), listCategories()])
      .then(([gigRes, categoriesRes]) => {
        setCategories(categoriesRes.categories);
        setTitle(gigRes.gig.title);
        setDescription(gigRes.gig.description);
        setCategoryId(gigRes.gig.categoryId);
        setPhotoUri(gigRes.gig.images?.[0] || null);
        const loadedPackages = gigRes.gig.packages.map((pkg) => ({
          key: pkg.id,
          id: pkg.id,
          name: pkg.name,
          description: pkg.description || "",
          price: String(pkg.price),
          deliveryDays: String(pkg.deliveryDays),
        }));
        setPackages(loadedPackages);
        setOriginalPackageIds(loadedPackages.map((p) => p.id));
      })
      .catch((err) => setLoadError(err.message))
      .finally(() => setLoading(false));
  }, [gigId]);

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

  function updatePackageField(key, field, value) {
    setPackages((prev) => prev.map((pkg) => (pkg.key === key ? { ...pkg, [field]: value } : pkg)));
  }

  function addPackageRow() {
    setPackages((prev) => [...prev, emptyPackage()]);
  }

  function removePackageRow(key) {
    if (packages.length <= 1) {
      Alert.alert("No se puede quitar", "Un Gig debe tener al menos un paquete.");
      return;
    }
    setPackages((prev) => prev.filter((pkg) => pkg.key !== key));
  }

  async function handleSubmit() {
    setError(null);
    setSaving(true);
    try {
      await updateGig(gigId, {
        title,
        description,
        categoryId,
        images: photoUri ? [photoUri] : [],
      });

      const currentIds = packages.map((p) => p.id).filter(Boolean);
      const removedIds = originalPackageIds.filter((id) => !currentIds.includes(id));

      for (const id of removedIds) {
        await deletePackage(gigId, id);
      }
      for (const pkg of packages) {
        const payload = {
          name: pkg.name,
          description: pkg.description,
          price: Number(pkg.price),
          deliveryDays: Number(pkg.deliveryDays),
        };
        if (pkg.id) {
          await updatePackage(gigId, pkg.id, payload);
        } else {
          await addPackage(gigId, payload);
        }
      }

      navigation.goBack();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <LoadingView />;
  if (loadError) return <ErrorView message={loadError} />;

  const canSubmit =
    title && description && categoryId &&
    packages.length > 0 &&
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
      {packages.map((pkg) => (
        <View key={pkg.key} style={styles.packageBlock}>
          <TextField
            label="Nombre"
            value={pkg.name}
            onChangeText={(v) => updatePackageField(pkg.key, "name", v)}
            placeholder="Básico"
          />
          <TextField
            label="Descripción"
            value={pkg.description}
            onChangeText={(v) => updatePackageField(pkg.key, "description", v)}
            placeholder="Qué incluye este paquete"
          />
          <View style={styles.row}>
            <View style={styles.half}>
              <TextField
                label="Precio (USD)"
                value={pkg.price}
                onChangeText={(v) => updatePackageField(pkg.key, "price", v)}
                placeholder="50"
                keyboardType="numeric"
              />
            </View>
            <View style={styles.half}>
              <TextField
                label="Entrega (días)"
                value={pkg.deliveryDays}
                onChangeText={(v) => updatePackageField(pkg.key, "deliveryDays", v)}
                placeholder="3"
                keyboardType="numeric"
              />
            </View>
          </View>
          <Button title="Quitar paquete" variant="outline" onPress={() => removePackageRow(pkg.key)} />
        </View>
      ))}
      <View style={styles.addPackage}>
        <Button title="+ Agregar paquete" variant="outline" onPress={addPackageRow} />
      </View>

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <Button title="Guardar cambios" onPress={handleSubmit} loading={saving} disabled={!canSubmit} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: 16, paddingBottom: 48 },
  label: { fontSize: 13, fontWeight: "600", color: colors.textPrimary, marginBottom: 8 },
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
