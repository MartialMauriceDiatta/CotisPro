import { useState } from "react";
import {
  Alert,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import DateTimePicker, {
  type DateTimePickerEvent,
} from "@react-native-community/datetimepicker";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Download, Printer, Share2 } from "lucide-react-native";
import { colors } from "@/core/theme/colors";
import {
  generateReport,
  printReport,
  shareReport,
} from "@/features/reports/reportService";
import { monthBounds, validateDate } from "@/core/database/database";

export default function ReportsScreen() {
  const insets = useSafeAreaInsets();
  const [mode, setMode] = useState<"month" | "period">("month");
  const [month, setMonth] = useState(new Date().toISOString().slice(0, 7));
  const [start, setStart] = useState(new Date().toISOString().slice(0, 10));
  const [end, setEnd] = useState(new Date().toISOString().slice(0, 10));
  const [uri, setUri] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [monthPickerOpen, setMonthPickerOpen] = useState(false);
  const [startPickerOpen, setStartPickerOpen] = useState(false);
  const [endPickerOpen, setEndPickerOpen] = useState(false);
  const [monthDate, setMonthDate] = useState(new Date());
  const [startDate, setStartDate] = useState(new Date());
  const [endDate, setEndDate] = useState(new Date());

  function dateString(date: Date) {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
  }

  function changeMonth(event: DateTimePickerEvent, date?: Date) {
    if (event.type === "dismissed") {
      setMonthPickerOpen(false);
      return;
    }
    if (date) {
      setMonthDate(date);
      setMonth(
        `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`,
      );
    }
    if (Platform.OS === "android") setMonthPickerOpen(false);
  }

  function changeStart(event: DateTimePickerEvent, date?: Date) {
    if (event.type === "dismissed") {
      setStartPickerOpen(false);
      return;
    }
    if (date) {
      setStartDate(date);
      setStart(dateString(date));
    }
    if (Platform.OS === "android") setStartPickerOpen(false);
  }

  function changeEnd(event: DateTimePickerEvent, date?: Date) {
    if (event.type === "dismissed") {
      setEndPickerOpen(false);
      return;
    }
    if (date) {
      setEndDate(date);
      setEnd(dateString(date));
    }
    if (Platform.OS === "android") setEndPickerOpen(false);
  }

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
        paddingTop: insets.top + 16,
        paddingHorizontal: 16,
        paddingBottom: Math.max(insets.bottom + 16, 30),
      }}
    >
      <Text
        style={{
          color: colors.text,
          fontSize: 24,
          fontWeight: "800",
          marginBottom: 4,
        }}
      >
        Rapports PDF
      </Text>
      <Text style={{ color: colors.muted, fontSize: 13, marginBottom: 16 }}>
        Préparer une synthèse exportable
      </Text>
      <View
        style={{
          backgroundColor: "#FFF",
          borderRadius: 12,
          borderWidth: 1,
          borderColor: colors.border,
          padding: 14,
        }}
      >
        <View
          style={{
            flexDirection: "row",
            backgroundColor: colors.background,
            borderRadius: 10,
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
          <>
            <Text
              style={{
                color: colors.muted,
                fontSize: 12,
                fontWeight: "700",
                marginBottom: 8,
              }}
            >
              MOIS
            </Text>
            <Pressable
              onPress={() => setMonthPickerOpen(true)}
              style={{
                height: 52,
                borderWidth: 1,
                borderColor: colors.border,
                borderRadius: 8,
                paddingHorizontal: 12,
                marginBottom: 12,
                justifyContent: "center",
              }}
            >
              <Text style={{ color: colors.text }}>{month}</Text>
            </Pressable>
            {monthPickerOpen && (
              <DateTimePicker
                value={monthDate}
                mode="date"
                display={Platform.OS === "ios" ? "spinner" : "default"}
                onChange={changeMonth}
              />
            )}
          </>
        ) : (
          <>
            <Text
              style={{
                color: colors.muted,
                fontSize: 12,
                fontWeight: "700",
                marginBottom: 8,
              }}
            >
              DATE DÉBUT
            </Text>
            <Pressable
              onPress={() => setStartPickerOpen(true)}
              style={{
                height: 52,
                borderWidth: 1,
                borderColor: colors.border,
                borderRadius: 8,
                paddingHorizontal: 12,
                marginBottom: 12,
                justifyContent: "center",
              }}
            >
              <Text style={{ color: colors.text }}>{start}</Text>
            </Pressable>
            {startPickerOpen && (
              <DateTimePicker
                value={startDate}
                mode="date"
                display={Platform.OS === "ios" ? "spinner" : "default"}
                onChange={changeStart}
              />
            )}
            <Text
              style={{
                color: colors.muted,
                fontSize: 12,
                fontWeight: "700",
                marginBottom: 8,
              }}
            >
              DATE FIN
            </Text>
            <Pressable
              onPress={() => setEndPickerOpen(true)}
              style={{
                height: 52,
                borderWidth: 1,
                borderColor: colors.border,
                borderRadius: 8,
                paddingHorizontal: 12,
                marginBottom: 12,
                justifyContent: "center",
              }}
            >
              <Text style={{ color: colors.text }}>{end}</Text>
            </Pressable>
            {endPickerOpen && (
              <DateTimePicker
                value={endDate}
                mode="date"
                display={Platform.OS === "ios" ? "spinner" : "default"}
                onChange={changeEnd}
              />
            )}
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
