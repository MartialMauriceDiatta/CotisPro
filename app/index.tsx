import React, { useEffect, useState } from "react";
import { Redirect } from "expo-router";
import { hasManager, isLocked } from "@/features/auth/services/authService";

export default function Index() {
  return <AuthRedirect />;
}

function AuthRedirect() {
  const [target, setTarget] = useState("/(auth)/login");
  useEffect(() => {
    let mounted = true;
    Promise.all([hasManager(), isLocked()]).then(([manager, locked]) => {
      if (!mounted) return;
      setTarget(manager && !locked ? "/(tabs)" : "/(auth)/login");
    });
    return () => {
      mounted = false;
    };
  }, []);
  return <Redirect href={target as never} />;
}
