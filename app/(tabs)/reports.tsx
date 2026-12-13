import { useState } from "react";
import {
  Alert,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { Download, Printer, Share2 } from "lucide-react-native";
import { colors } from "@/core/theme/colors";
import {
  generateReport,
  printReport,
  shareReport,
} from "@/features/reports/reportService";
import { monthBounds, validateDate } from "@/core/database/database";

export default function ReportsScreen() {
  const [mode, setMode] = useState<"month" | "period">("month");
  const [month, setMonth] = useState(new Date().toISOString().slice(0, 7));
  const [start, setStart] = useState(new Date().toISOString().slice(0, 10));
  const [end, setEnd] = useState(new Date().toISOString().slice(0, 10));
  const [uri, setUri] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function generate() {
    try {
      setLoading(true);
      let bounds = { start, end };
      if (mode === "month") bounds = monthBounds(month);
      if (
        !validateDate(bounds.start) ||
        !validateDate(bounds.end) ||
        bounds.start > bounds.end
      )
        throw new Error("Période incorrecte");
      setUri(await generateReport(bounds.start, bounds.end));
      Alert.alert("Rapport prêt", "Le PDF a été généré sur cet appareil.");
    } catch (error) {
      Alert.alert(
        "Erreur",
        error instanceof Error ? error.message : "Génération impossible",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={{
        paddingTop: 54,
        paddingHorizontal: 16,
        paddingBottom: 30,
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
        Rapports PDF
      </Text>
      <View style={{ backgroundColor: "#FFF", borderRadius: 12, padding: 14 }}>
        <View
          style={{
            flexDirection: "row",
            backgroundColor: colors.background,
            borderRadius: 8,
            padding: 4,
            marginBottom: 16,
          }}
        >
          <Pressable
            onPress={() => setMode("month")}
            style={{
              flex: 1,
              height: 40,
              borderRadius: 6,
              backgroundColor: mode === "month" ? "#FFF" : "transparent",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Text
              style={{
                color: mode === "month" ? colors.primary : colors.muted,
                fontWeight: "800",
              }}
            >
              Mois précis
            </Text>
          </Pressable>
          <Pressable
            onPress={() => setMode("period")}
            style={{
              flex: 1,
              height: 40,
              borderRadius: 6,
              backgroundColor: mode === "period" ? "#FFF" : "transparent",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Text
              style={{
                color: mode === "period" ? colors.primary : colors.muted,
                fontWeight: "800",
              }}
            >
              Période
            </Text>
          </Pressable>
        </View>
        {mode === "month" ? (
          <TextInput
            value={month}
            onChangeText={setMonth}
            placeholder="AAAA-MM"
            style={{
              height: 52,
              borderWidth: 1,
              borderColor: colors.border,
              borderRadius: 8,
              paddingHorizontal: 12,
              marginBottom: 12,
            }}
          />
        ) : (
          <>
            <TextInput
              value={start}
              onChangeText={setStart}
              placeholder="Date début AAAA-MM-JJ"
              style={{
                height: 52,
                borderWidth: 1,
                borderColor: colors.border,
                borderRadius: 8,
                paddingHorizontal: 12,
                marginBottom: 12,
              }}
            />
            <TextInput
              value={end}
              onChangeText={setEnd}
              placeholder="Date fin AAAA-MM-JJ"
              style={{
                height: 52,
                borderWidth: 1,
                borderColor: colors.border,
                borderRadius: 8,
                paddingHorizontal: 12,
                marginBottom: 12,
              }}
            />
          </>
        )}
        <Pressable
          onPress={generate}
          disabled={loading}
          style={{
            height: 54,
            borderRadius: 8,
            backgroundColor: colors.primary,
            alignItems: "center",
            justifyContent: "center",
            flexDirection: "row",
            gap: 8,
          }}
        >
          <Download size={18} color="#FFF" />
          <Text style={{ color: "#FFF", fontWeight: "800" }}>
            {loading ? "Génération..." : "Générer le rapport"}
          </Text>
        </Pressable>
      </View>
      {uri ? (
        <View
          style={{
            backgroundColor: "#FFF",
            borderRadius: 12,
            padding: 14,
            marginTop: 12,
          }}
        >
          <Text
            style={{ color: colors.text, fontWeight: "800", marginBottom: 12 }}
          >
            Actions du document
          </Text>
          <View style={{ flexDirection: "row", gap: 8 }}>
            <Pressable
              onPress={() =>
                shareReport(uri).catch((error) =>
                  Alert.alert("Erreur", error.message),
                )
              }
              style={{
                flex: 1,
                height: 48,
                borderRadius: 8,
                borderWidth: 1,
                borderColor: colors.border,
                alignItems: "center",
                justifyContent: "center",
                flexDirection: "row",
                gap: 6,
              }}
            >
              <Share2 size={16} color={colors.primary} />
              <Text style={{ color: colors.primary, fontWeight: "800" }}>
                Partager
              </Text>
            </Pressable>
            <Pressable
              onPress={() =>
                printReport(uri).catch((error) =>
                  Alert.alert("Erreur", error.message),
                )
              }
              style={{
                flex: 1,
                height: 48,
                borderRadius: 8,
                borderWidth: 1,
                borderColor: colors.border,
                alignItems: "center",
                justifyContent: "center",
                flexDirection: "row",
                gap: 6,
              }}
            >
              <Printer size={16} color={colors.primary} />
              <Text style={{ color: colors.primary, fontWeight: "800" }}>
                Imprimer
              </Text>
            </Pressable>
          </View>
        </View>
      ) : null}
    </ScrollView>
  );
}
