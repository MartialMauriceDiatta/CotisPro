import { useEffect, useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  Text,
  TextInput,
  View,
} from "react-native";
import { router } from "expo-router";
import { LockKeyhole, ShieldCheck } from "lucide-react-native";
import { colors } from "@/core/theme/colors";
import {
  hasManager,
  initializeManager,
  login,
} from "@/features/auth/services/authService";

export default function LoginScreen() {
  const [firstRun, setFirstRun] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    hasManager().then((exists) => setFirstRun(!exists));
  }, []);

  async function submit() {
    try {
      setLoading(true);
      if (firstRun) await initializeManager(username, password);
      else await login(username, password);
      router.replace("/(tabs)" as never);
    } catch (error) {
      Alert.alert(
        "Impossible de continuer",
        error instanceof Error ? error.message : "Erreur inconnue",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      style={{ flex: 1, backgroundColor: colors.background }}
    >
      <View style={{ flex: 1, justifyContent: "center", padding: 24 }}>
        <View
          style={{
            width: 64,
            height: 64,
            borderRadius: 16,
            backgroundColor: colors.navy,
            alignItems: "center",
            justifyContent: "center",
            marginBottom: 24,
          }}
        >
          <LockKeyhole color="#FFFFFF" size={30} />
        </View>
        <Text style={{ color: colors.navy, fontSize: 30, fontWeight: "800" }}>
          CotisPro
        </Text>
        <Text style={{ color: colors.muted, marginTop: 8, marginBottom: 28 }}>
          {firstRun
            ? "Créer le compte du responsable"
            : "Accès réservé au responsable"}
        </Text>
        <View style={{ gap: 12 }}>
          <TextInput
            value={username}
            onChangeText={setUsername}
            placeholder="Identifiant"
            autoCapitalize="none"
            style={{
              backgroundColor: "#FFF",
              borderWidth: 1,
              borderColor: colors.border,
              borderRadius: 8,
              height: 54,
              paddingHorizontal: 16,
              color: colors.text,
            }}
          />
          <TextInput
            value={password}
            onChangeText={setPassword}
            placeholder="Mot de passe"
            secureTextEntry
            style={{
              backgroundColor: "#FFF",
              borderWidth: 1,
              borderColor: colors.border,
              borderRadius: 8,
              height: 54,
              paddingHorizontal: 16,
              color: colors.text,
            }}
          />
          <Pressable
            onPress={submit}
            disabled={loading}
            style={{
              height: 54,
              borderRadius: 8,
              backgroundColor: colors.primary,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Text style={{ color: "#FFF", fontWeight: "800" }}>
              {loading
                ? "Chargement..."
                : firstRun
                  ? "Créer mon accès"
                  : "Se connecter"}
            </Text>
          </Pressable>
        </View>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 8,
            marginTop: 24,
          }}
        >
          <ShieldCheck size={16} color={colors.muted} />
          <Text style={{ color: colors.muted, fontSize: 12, flex: 1 }}>
            Authentification locale. Les données restent sur cet appareil.
          </Text>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}
