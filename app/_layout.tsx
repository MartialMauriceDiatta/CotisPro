import { useCallback, useEffect, useState } from "react";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { Pressable, Text, View } from "react-native";
import { initializeDatabase } from "@/core/database/database";
import { colors } from "@/core/theme/colors";

export default function RootLayout() {
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const startDatabase = useCallback(() => {
    try {
      setError(null);
      initializeDatabase();
      setReady(true);
    } catch (caughtError) {
      setReady(false);
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : "Impossible d'ouvrir la base locale.",
      );
    }
  }, []);

  useEffect(() => {
    startDatabase();
  }, [startDatabase]);

  if (!ready) {
    return (
      <View
        style={{
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: colors.background,
          padding: 24,
        }}
      >
        <StatusBar style="dark" />
        {error ? (
          <>
            <Text style={{ fontSize: 18, fontWeight: "700", marginBottom: 8 }}>
              Base locale indisponible
            </Text>
            <Text style={{ textAlign: "center", color: colors.muted, marginBottom: 20 }}>
              {error}
            </Text>
            <Pressable
              onPress={startDatabase}
              style={{
                backgroundColor: colors.primary,
                borderRadius: 12,
                paddingHorizontal: 20,
                paddingVertical: 12,
              }}
            >
              <Text style={{ color: "white", fontWeight: "700" }}>Réessayer</Text>
            </Pressable>
          </>
        ) : null}
      </View>
    );
  }

  return (
    <>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false }} />
    </>
  );
}
