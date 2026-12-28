import { useCallback, useState } from "react";
import {
  Alert,
  Modal,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { useFocusEffect } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors } from "@/core/theme/colors";
import {
  cancelContribution,
  getContributions,
  monthBounds,
} from "@/core/database/database";
import { formatDate, formatFCFA } from "@/core/utils/format";
import type { Contribution } from "@/types";

export default function HistoryScreen() {
  const insets = useSafeAreaInsets();
  const [month, setMonth] = useState("");
  const [monthInput, setMonthInput] = useState("");
  const [yearInput, setYearInput] = useState("");
  const [items, setItems] = useState<Contribution[]>([]);
  const [selected, setSelected] = useState<Contribution | null>(null);
  const [reason, setReason] = useState("");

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
        paddingTop: insets.top + 16,
        paddingHorizontal: 16,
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
        Historique
      </Text>
      <Text style={{ color: colors.muted, fontSize: 13, marginBottom: 16 }}>
        Consulter et filtrer les versements
      </Text>
      <View
        style={{
          backgroundColor: "#FFF",
          borderRadius: 12,
          borderWidth: 1,
          borderColor: colors.border,
          padding: 12,
          marginBottom: 14,
        }}
      >
        <Text
          style={{
            color: colors.muted,
            fontSize: 12,
            fontWeight: "700",
            marginBottom: 8,
          }}
        >
          FILTRER PAR MOIS ET ANNÉE
        </Text>
        <View style={{ flexDirection: "row", gap: 8 }}>
          <TextInput
            value={monthInput}
            onChangeText={setMonthInput}
            keyboardType="number-pad"
            maxLength={2}
            placeholder="Mois (1-12)"
            style={{
              flex: 1,
              height: 46,
              backgroundColor: "#FFF",
              borderRadius: 8,
              borderWidth: 1,
              borderColor: colors.border,
              paddingHorizontal: 12,
              color: colors.text,
            }}
          />
          <TextInput
            value={yearInput}
            onChangeText={setYearInput}
            keyboardType="number-pad"
            maxLength={4}
            placeholder="Année"
            style={{
              flex: 1.2,
              height: 46,
              backgroundColor: "#FFF",
              borderRadius: 8,
              borderWidth: 1,
              borderColor: colors.border,
              paddingHorizontal: 12,
              color: colors.text,
            }}
          />
        </View>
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
            onPress={() => {
              const monthNumber = Number(monthInput);
              const yearNumber = Number(yearInput);
              if (monthNumber >= 1 && monthNumber <= 12 && yearNumber >= 2000) {
                const selectedMonth = `${yearNumber}-${String(monthNumber).padStart(2, "0")}`;
                setMonth(selectedMonth);
                const bounds = monthBounds(selectedMonth);
                setItems(getContributions(bounds.start, bounds.end));
              }
            }}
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
