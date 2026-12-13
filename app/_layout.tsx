import { useEffect, useState } from "react";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { initializeDatabase } from "@/core/database/database";

export default function RootLayout() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    initializeDatabase();
    setReady(true);
  }, []);
  if (!ready) return null;
  return (
    <>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false }} />
    </>
  );
}
