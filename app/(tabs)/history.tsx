import { useCallback, useState } from "react";
import {
  Alert,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import DateTimePicker, {
  type DateTimePickerEvent,
} from "@react-native-community/datetimepicker";
import { useFocusEffect } from "expo-router";
import { colors } from "@/core/theme/colors";
import {
  cancelContribution,
  getContributions,
  monthBounds,
} from "@/core/database/database";
import { formatDate, formatFCFA } from "@/core/utils/format";
import type { Contribution } from "@/types";

export default function HistoryScreen() {
  const [month, setMonth] = useState("");
  const [items, setItems] = useState<Contribution[]>([]);
  const [selected, setSelected] = useState<Contribution | null>(null);
  const [reason, setReason] = useState("");
  const [dateValue, setDateValue] = useState(new Date());
  const [datePickerOpen, setDatePickerOpen] = useState(false);

  function changeDate(event: DateTimePickerEvent, selectedDate?: Date) {
    if (event.type === "dismissed") {
      setDatePickerOpen(false);
      return;
    }
    if (selectedDate) {
      setDateValue(selectedDate);
      setMonth(
        `${selectedDate.getFullYear()}-${String(selectedDate.getMonth() + 1).padStart(2, "0")}`,
      );
    }
    if (Platform.OS === "android") setDatePickerOpen(false);
  }

  const load = useCallback(() => {
    try {
      if (!month) setItems(getContributions());
      else {
        const bounds = monthBounds(month);
        setItems(getContributions(bounds.start, bounds.end));
      }
    } catch (error) {
      Alert.alert(
        "Période incorrecte",
        error instanceof Error ? error.message : "Format attendu : AAAA-MM",
      );
    }
  }, [month]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  function cancel() {
    if (!selected) return;
    try {
      cancelContribution(selected.id, reason);
      setSelected(null);
      setReason("");
      load();
      Alert.alert("Versement annulé", "Le montant est exclu des statistiques.");
    } catch (error) {
      Alert.alert(
        "Erreur",
        error instanceof Error ? error.message : "Annulation impossible",
      );
    }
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
          marginBottom: 14,
        }}
      >
        Historique
      </Text>
      <View style={{ marginBottom: 12 }}>
        <Text style={{ color: colors.muted, fontSize: 12, fontWeight: "700", marginBottom: 8 }}>
          FILTRER PAR MOIS
        </Text>
        <Pressable
          onPress={() => setDatePickerOpen(true)}
          style={{
            height: 46,
            backgroundColor: "#FFF",
            borderRadius: 8,
            borderWidth: 1,
            borderColor: colors.border,
            paddingHorizontal: 12,
            justifyContent: "center",
          }}
        >
          <Text style={{ color: colors.text }}>{month || "Choisir dans le calendrier"}</Text>
        </Pressable>
        {datePickerOpen && (
          <DateTimePicker
            value={dateValue}
            mode="date"
            display={Platform.OS === "ios" ? "spinner" : "default"}
            onChange={changeDate}
          />
        )}
        <View style={{ flexDirection: "row", gap: 8, marginTop: 8 }}>
          <Pressable
            onPress={() => {
              setMonth("");
              setItems(getContributions());
            }}
            style={{
              height: 40,
              borderRadius: 8,
              backgroundColor: colors.navy,
              alignItems: "center",
              justifyContent: "center",
              paddingHorizontal: 14,
            }}
          >
            <Text style={{ color: "#FFF", fontWeight: "800" }}>Tous</Text>
          </Pressable>
        <Pressable
          onPress={load}
          style={{
            height: 40,
            borderRadius: 8,
            backgroundColor: colors.primary,
            alignItems: "center",
            justifyContent: "center",
            paddingHorizontal: 14,
          }}
        >
          <Text style={{ color: "#FFF", fontWeight: "800" }}>Filtrer</Text>
        </Pressable>
        </View>
      </View>
      <ScrollView contentContainerStyle={{ paddingBottom: 30 }}>
        {items.length === 0 ? (
          <Text
            style={{
              backgroundColor: "#FFF",
              borderRadius: 8,
              padding: 16,
              color: colors.muted,
            }}
          >
            Aucun versement trouvé.
          </Text>
        ) : (
          items.map((item) => (
            <Pressable
              key={item.id}
              onPress={() => setSelected(item)}
              style={{
                backgroundColor: "#FFF",
                borderRadius: 8,
                padding: 14,
                marginBottom: 8,
              }}
            >
              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "space-between",
                }}
              >
                <Text style={{ color: colors.text, fontWeight: "800" }}>
                  {item.member_name}
                </Text>
                <Text style={{ color: colors.primary, fontWeight: "800" }}>
                  {formatFCFA(item.amount)}
                </Text>
              </View>
              <Text style={{ color: colors.muted, fontSize: 12, marginTop: 5 }}>
                {formatDate(item.payment_date)} - {item.reference}
              </Text>
              {item.note ? (
                <Text
                  style={{ color: colors.muted, fontSize: 12, marginTop: 5 }}
                >
                  {item.note}
                </Text>
              ) : null}
            </Pressable>
          ))
        )}
      </ScrollView>
      <Modal
        visible={Boolean(selected)}
        transparent
        animationType="fade"
        onRequestClose={() => setSelected(null)}
      >
        <View
          style={{
            flex: 1,
            justifyContent: "flex-end",
            backgroundColor: "rgba(16,43,63,0.35)",
          }}
        >
          <View
            style={{
              backgroundColor: "#FFF",
              borderTopLeftRadius: 16,
              borderTopRightRadius: 16,
              padding: 20,
              paddingBottom: 34,
            }}
          >
            <Text
              style={{ color: colors.text, fontSize: 18, fontWeight: "800" }}
            >
              Annuler ce versement ?
            </Text>
            <Text
              style={{ color: colors.muted, marginTop: 8, marginBottom: 12 }}
            >
              {selected?.reference}
            </Text>
            <TextInput
              value={reason}
              onChangeText={setReason}
              placeholder="Motif obligatoire"
              multiline
              style={{
                minHeight: 72,
                borderWidth: 1,
                borderColor: colors.border,
                borderRadius: 8,
                padding: 12,
                marginBottom: 12,
                textAlignVertical: "top",
              }}
            />
            <Pressable
              onPress={cancel}
              style={{
                height: 52,
                borderRadius: 8,
                backgroundColor: colors.danger,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Text style={{ color: "#FFF", fontWeight: "800" }}>
                Confirmer l’annulation
              </Text>
            </Pressable>
            <Pressable
              onPress={() => setSelected(null)}
              style={{
                height: 44,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Text style={{ color: colors.muted }}>Retour</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
}
