import { useCallback, useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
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
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ChevronDown } from "lucide-react-native";
import { colors } from "@/core/theme/colors";
import { createContribution, getMembers } from "@/core/database/database";
import type { Member } from "@/types";

export default function ContributionScreen() {
  const insets = useSafeAreaInsets();
  const [members, setMembers] = useState<Member[]>([]);
  const [member, setMember] = useState<Member | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [memberSearch, setMemberSearch] = useState("");
  const [amount, setAmount] = useState("");
  const today = new Date();
  const [date, setDate] = useState(
    `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`,
  );
  const [dateValue, setDateValue] = useState(today);
  const [datePickerOpen, setDatePickerOpen] = useState(false);
  const [note, setNote] = useState("");

  function changeDate(event: DateTimePickerEvent, selected?: Date) {
    if (event.type === "dismissed") {
      setDatePickerOpen(false);
      return;
    }
    if (selected) {
      setDateValue(selected);
      setDate(
        `${selected.getFullYear()}-${String(selected.getMonth() + 1).padStart(2, "0")}-${String(selected.getDate()).padStart(2, "0")}`,
      );
    }
    if (Platform.OS === "android") setDatePickerOpen(false);
  }

  const load = useCallback(
    () => setMembers(getMembers().filter((item) => item.status === "active")),
    [],
  );
  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  function submit() {
    if (!member) return Alert.alert("Erreur", "Sélectionnez un membre");
    const parsed = Number(amount);
    if (!Number.isInteger(parsed) || parsed <= 0)
      return Alert.alert(
        "Erreur",
        "Le montant doit être un entier strictement positif",
      );
    Alert.alert(
      "Confirmer le versement",
      `Membre : ${member.first_name} ${member.last_name}\nMontant : ${parsed.toLocaleString("fr-FR")} FCFA\nDate : ${date}${note.trim() ? `\nObservation : ${note.trim()}` : ""}`,
      [
        { text: "Modifier", style: "cancel" },
        {
          text: "Valider",
          onPress: () => {
            try {
              const result = createContribution(member.id, parsed, date, note);
              setAmount("");
              setNote("");
              Alert.alert(
                "Versement enregistré",
                `Membre : ${member.first_name} ${member.last_name}\nMontant : ${parsed.toLocaleString("fr-FR")} FCFA\nDate : ${date}\nRéférence : ${result.reference}`,
              );
            } catch (error) {
              Alert.alert(
                "Erreur",
                error instanceof Error
                  ? error.message
                  : "Enregistrement impossible",
              );
            }
          },
        },
      ],
    );
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={{ flex: 1, backgroundColor: colors.background }}
    >
      <ScrollView
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        style={{ flex: 1 }}
        contentContainerStyle={{
          paddingHorizontal: 16,
          paddingTop: insets.top + 16,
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
          Nouveau versement
        </Text>
        <Text style={{ color: colors.muted, fontSize: 13, marginBottom: 16 }}>
          Enregistrer une cotisation
        </Text>
        <View
          style={{
            backgroundColor: "#FFF",
            borderRadius: 12,
            borderWidth: 1,
            borderColor: colors.border,
            padding: 16,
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
            MEMBRE
          </Text>
          <Pressable
            onPress={() => setPickerOpen(true)}
            style={{
              height: 52,
              borderWidth: 1,
              borderColor: colors.border,
              borderRadius: 8,
              paddingHorizontal: 12,
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              marginBottom: 16,
            }}
          >
            <Text style={{ color: member ? colors.text : colors.muted }}>
              {member
                ? `${member.first_name} ${member.last_name}`
                : "Sélectionner un membre"}
            </Text>
            <ChevronDown size={18} color={colors.muted} />
          </Pressable>
          <Text
            style={{
              color: colors.muted,
              fontSize: 12,
              fontWeight: "700",
              marginBottom: 8,
            }}
          >
            MONTANT EN FCFA
          </Text>
          <TextInput
            value={amount}
            onChangeText={setAmount}
            keyboardType="numeric"
            placeholder="Ex. 25000"
            style={{
              height: 52,
              borderWidth: 1,
              borderColor: colors.border,
              borderRadius: 8,
              paddingHorizontal: 12,
              marginBottom: 16,
              color: colors.text,
            }}
          />
          <Text
            style={{
              color: colors.muted,
              fontSize: 12,
              fontWeight: "700",
              marginBottom: 8,
            }}
          >
            DATE DU VERSEMENT
          </Text>
          <Pressable
            onPress={() => setDatePickerOpen(true)}
            style={{
              height: 52,
              borderWidth: 1,
              borderColor: colors.border,
              borderRadius: 8,
              paddingHorizontal: 12,
              marginBottom: 16,
              justifyContent: "center",
            }}
          >
            <Text style={{ color: colors.text }}>{date}</Text>
          </Pressable>
          {datePickerOpen && (
            <>
              <DateTimePicker
                value={dateValue}
                mode="date"
                display={Platform.OS === "ios" ? "spinner" : "default"}
                onChange={changeDate}
                maximumDate={new Date()}
              />
              {Platform.OS === "ios" && (
                <Pressable
                  onPress={() => setDatePickerOpen(false)}
                  style={{
                    alignSelf: "flex-end",
                    marginBottom: 16,
                    padding: 8,
                  }}
                >
                  <Text style={{ color: colors.primary, fontWeight: "700" }}>
                    OK
                  </Text>
                </Pressable>
              )}
            </>
          )}
          <Text
            style={{
              color: colors.muted,
              fontSize: 12,
              fontWeight: "700",
              marginBottom: 8,
            }}
          >
            OBSERVATION
          </Text>
          <TextInput
            value={note}
            onChangeText={setNote}
            multiline
            placeholder="Facultatif"
            style={{
              minHeight: 72,
              borderWidth: 1,
              borderColor: colors.border,
              borderRadius: 8,
              padding: 12,
              marginBottom: 16,
              color: colors.text,
              textAlignVertical: "top",
            }}
          />
          <Pressable
            onPress={submit}
            style={{
              height: 54,
              borderRadius: 8,
              backgroundColor: colors.primary,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Text style={{ color: "#FFF", fontWeight: "800" }}>
              Confirmer le versement
            </Text>
          </Pressable>
        </View>
        <Modal
          visible={pickerOpen}
          transparent
          animationType="fade"
          onRequestClose={() => setPickerOpen(false)}
        >
          <Pressable
            onPress={() => setPickerOpen(false)}
            style={{
              flex: 1,
              backgroundColor: "rgba(16,43,63,0.35)",
              justifyContent: "center",
              padding: 20,
            }}
          >
            <View
              style={{
                backgroundColor: "#FFF",
                borderRadius: 12,
                maxHeight: 420,
                padding: 10,
              }}
            >
              <TextInput
                value={memberSearch}
                onChangeText={setMemberSearch}
                placeholder="Rechercher un membre"
                style={{
                  height: 46,
                  borderWidth: 1,
                  borderColor: colors.border,
                  borderRadius: 8,
                  paddingHorizontal: 12,
                  marginBottom: 8,
                  color: colors.text,
                }}
              />
              {members.length === 0 ? (
                <Text style={{ padding: 16, color: colors.muted }}>
                  Aucun membre actif.
                </Text>
              ) : (
                members
                  .filter((item) =>
                    `${item.first_name} ${item.last_name}`
                      .toLowerCase()
                      .includes(memberSearch.toLowerCase()),
                  )
                  .map((item) => (
                    <Pressable
                      key={item.id}
                      onPress={() => {
                        setMember(item);
                        setMemberSearch("");
                        setPickerOpen(false);
                      }}
                      style={{
                        padding: 14,
                        borderBottomWidth: 1,
                        borderBottomColor: colors.border,
                      }}
                    >
                      <Text style={{ color: colors.text, fontWeight: "700" }}>
                        {item.first_name} {item.last_name}
                      </Text>
                    </Pressable>
                  ))
              )}
              {members.some((item) =>
                `${item.first_name} ${item.last_name}`
                  .toLowerCase()
                  .includes(memberSearch.toLowerCase()),
              ) === false && members.length > 0 ? (
                <Text style={{ padding: 16, color: colors.muted }}>
                  Aucun membre trouvé.
                </Text>
              ) : null}
            </View>
          </Pressable>
        </Modal>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
