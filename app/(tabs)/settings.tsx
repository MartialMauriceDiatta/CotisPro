import { useState } from "react";
import { Alert, Pressable, Text, TextInput, View } from "react-native";
import { router } from "expo-router";
import { colors } from "@/core/theme/colors";
import {
  changePassword,
  lockApp,
  logout,
} from "@/features/auth/services/authService";

export default function SettingsScreen() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");

  async function updatePassword() {
    try {
      await changePassword(currentPassword, newPassword);
      setCurrentPassword("");
      setNewPassword("");
      Alert.alert("Succès", "Mot de passe modifié.");
    } catch (error) {
      Alert.alert(
        "Erreur",
        error instanceof Error ? error.message : "Modification impossible",
      );
    }
  }

  async function exit() {
    await logout();
    router.replace("/(auth)/login" as never);
  }
  async function lock() {
    await lockApp();
    router.replace("/(auth)/login" as never);
  }

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: colors.background,
        paddingTop: 54,
        paddingHorizontal: 16,
      }}
    >
      <Text
        style={{
          color: colors.text,
          fontSize: 22,
          fontWeight: "800",
          marginBottom: 16,
        }}
      >
        Paramètres
      </Text>
      <View style={{ backgroundColor: "#FFF", borderRadius: 12, padding: 14 }}>
        <Text
          style={{ color: colors.text, fontWeight: "800", marginBottom: 12 }}
        >
          Modifier le mot de passe
        </Text>
        <TextInput
          value={currentPassword}
          onChangeText={setCurrentPassword}
          placeholder="Mot de passe actuel"
          secureTextEntry
          style={{
            height: 52,
            borderWidth: 1,
            borderColor: colors.border,
            borderRadius: 8,
            paddingHorizontal: 12,
            marginBottom: 10,
          }}
        />
        <TextInput
          value={newPassword}
          onChangeText={setNewPassword}
          placeholder="Nouveau mot de passe"
          secureTextEntry
          style={{
            height: 52,
            borderWidth: 1,
            borderColor: colors.border,
            borderRadius: 8,
            paddingHorizontal: 12,
            marginBottom: 12,
          }}
        />
        <Pressable
          onPress={updatePassword}
          style={{
            height: 52,
            borderRadius: 8,
            backgroundColor: colors.primary,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Text style={{ color: "#FFF", fontWeight: "800" }}>
            Mettre à jour
          </Text>
        </Pressable>
      </View>
      <Pressable
        onPress={lock}
        style={{
          height: 52,
          borderRadius: 8,
          backgroundColor: colors.navy,
          alignItems: "center",
          justifyContent: "center",
          marginTop: 12,
        }}
      >
        <Text style={{ color: "#FFF", fontWeight: "800" }}>
          Verrouiller l’application
        </Text>
      </Pressable>
      <Pressable
        onPress={exit}
        style={{
          height: 52,
          borderRadius: 8,
          borderWidth: 1,
          borderColor: colors.danger,
          alignItems: "center",
          justifyContent: "center",
          marginTop: 8,
        }}
      >
        <Text style={{ color: colors.danger, fontWeight: "800" }}>
          Se déconnecter
        </Text>
      </Pressable>
      <Text style={{ color: colors.muted, fontSize: 12, marginTop: 18 }}>
        CotisPro conserve les informations uniquement sur cet appareil. Cette
        authentification locale ne remplace pas un système sécurisé côté
        serveur.
      </Text>
    </View>
  );
}
