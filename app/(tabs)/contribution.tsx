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
import { ChevronDown } from "lucide-react-native";
import { colors } from "@/core/theme/colors";
import { createContribution, getMembers } from "@/core/database/database";
import type { Member } from "@/types";

export default function ContributionScreen() {
  const [members, setMembers] = useState<Member[]>([]);
  const [member, setMember] = useState<Member | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [note, setNote] = useState("");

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
      `${member.first_name} ${member.last_name}\n${parsed.toLocaleString("fr-FR")} FCFA`,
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
                `Référence : ${result.reference}`,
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
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={{
        paddingHorizontal: 16,
        paddingTop: 54,
        paddingBottom: 30,
      }}
    >
      <Text
        style={{
          color: colors.text,
          fontSize: 22,
          fontWeight: "800",
          marginBottom: 18,
        }}
      >
        Nouveau versement
      </Text>
      <View style={{ backgroundColor: "#FFF", borderRadius: 12, padding: 16 }}>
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
        <TextInput
          value={date}
          onChangeText={setDate}
          placeholder="AAAA-MM-JJ"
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
            {members.length === 0 ? (
              <Text style={{ padding: 16, color: colors.muted }}>
                Aucun membre actif.
              </Text>
            ) : (
              members.map((item) => (
                <Pressable
                  key={item.id}
                  onPress={() => {
                    setMember(item);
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
          </View>
        </Pressable>
      </Modal>
    </ScrollView>
  );
}
