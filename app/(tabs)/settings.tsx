import { Text, View } from "react-native";
import { colors } from "@/core/theme/colors";

export default function SettingsScreen() {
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
          style={{ color: colors.text, fontWeight: "800", marginBottom: 8 }}
        >
          Application locale
        </Text>
        <Text style={{ color: colors.muted, lineHeight: 20 }}>
          CotisPro fonctionne hors ligne. Les membres, versements et rapports
          restent enregistrés uniquement sur cet appareil.
        </Text>
      </View>
    </View>
  );
}
