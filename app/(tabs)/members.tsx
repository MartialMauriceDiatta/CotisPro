import { useCallback, useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Modal,
  Pressable,
  Platform,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { useFocusEffect } from "expo-router";
import { Plus, Search } from "lucide-react-native";
import { colors } from "@/core/theme/colors";
import {
  createMember,
  getMembers,
  updateMember,
} from "@/core/database/database";
import type { Member } from "@/types";

export default function MembersScreen() {
  const [members, setMembers] = useState<Member[]>([]);
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Member | null>(null);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phone, setPhone] = useState("");
  const [note, setNote] = useState("");

  const load = useCallback(() => setMembers(getMembers()), []);
  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  function reset(member?: Member) {
    setEditing(member ?? null);
    setFirstName(member?.first_name ?? "");
    setLastName(member?.last_name ?? "");
    setPhone(member?.phone ?? "");
    setNote(member?.note ?? "");
    setOpen(true);
  }

  function submit() {
    try {
      if (editing)
        updateMember(editing.id, {
          first_name: firstName,
          last_name: lastName,
          phone,
          note,
          status: editing.status,
          registered_at: editing.registered_at,
        });
      else
        createMember({
          first_name: firstName,
          last_name: lastName,
          phone,
          note,
          status: "active",
          registered_at: new Date().toISOString().slice(0, 10),
        });
      setOpen(false);
      load();
      Alert.alert(
        editing ? "Modification enregistrée" : "Membre ajouté",
        `${firstName.trim()} ${lastName.trim()} a été ${
          editing ? "modifié avec succès." : "ajouté avec succès."
        }`,
      );
    } catch (error) {
      Alert.alert(
        "Erreur",
        error instanceof Error ? error.message : "Impossible d’enregistrer",
      );
    }
  }

  function toggleStatus(member: Member) {
    try {
      updateMember(member.id, {
        status: member.status === "active" ? "inactive" : "active",
      });
      load();
    } catch (error) {
      Alert.alert(
        "Erreur",
        error instanceof Error ? error.message : "Modification impossible",
      );
    }
  }

  const filtered = members.filter((member) =>
    `${member.first_name} ${member.last_name}`
      .toLowerCase()
      .includes(search.toLowerCase()),
  );

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: colors.background,
        paddingTop: 54,
        paddingHorizontal: 16,
      }}
    >
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 14,
        }}
      >
        <Text style={{ color: colors.text, fontSize: 22, fontWeight: "800" }}>
          Membres
        </Text>
        <Pressable
          onPress={() => reset()}
          style={{
            width: 44,
            height: 44,
            borderRadius: 22,
            backgroundColor: colors.primary,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Plus color="#FFF" size={22} />
        </Pressable>
      </View>
      <View
        style={{
          height: 48,
          borderRadius: 8,
          backgroundColor: "#FFF",
          flexDirection: "row",
          alignItems: "center",
          paddingHorizontal: 12,
          marginBottom: 12,
        }}
      >
        <Search size={18} color={colors.muted} />
        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="Rechercher un membre"
          style={{ flex: 1, marginLeft: 8, color: colors.text }}
        />
      </View>
      <ScrollView contentContainerStyle={{ paddingBottom: 30 }}>
        {filtered.length === 0 ? (
          <Text
            style={{
              backgroundColor: "#FFF",
              borderRadius: 8,
              padding: 16,
              color: colors.muted,
            }}
          >
            Aucun membre enregistré.
          </Text>
        ) : (
          filtered.map((member) => (
            <Pressable
              key={member.id}
              onPress={() => reset(member)}
              style={{
                backgroundColor: "#FFF",
                borderRadius: 8,
                padding: 14,
                marginBottom: 8,
                flexDirection: "row",
                alignItems: "center",
              }}
            >
              <View
                style={{
                  width: 42,
                  height: 42,
                  borderRadius: 21,
                  backgroundColor: "#E8F3EF",
                  alignItems: "center",
                  justifyContent: "center",
                  marginRight: 12,
                }}
              >
                <Text style={{ color: colors.primary, fontWeight: "800" }}>
                  {member.first_name[0]}
                  {member.last_name[0]}
                </Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ color: colors.text, fontWeight: "800" }}>
                  {member.first_name} {member.last_name}
                </Text>
                <Text
                  style={{ color: colors.muted, fontSize: 12, marginTop: 3 }}
                >
                  {member.status === "active" ? "Actif" : "Inactif"}
                  {member.phone ? ` - ${member.phone}` : ""}
                </Text>
              </View>
              <Pressable onPress={() => toggleStatus(member)}>
                <Text
                  style={{
                    color:
                      member.status === "active"
                        ? colors.danger
                        : colors.primary,
                    fontWeight: "700",
                    fontSize: 12,
                  }}
                >
                  {member.status === "active" ? "Désactiver" : "Réactiver"}
                </Text>
              </Pressable>
            </Pressable>
          ))
        )}
      </ScrollView>
      <Modal
        visible={open}
        transparent
        animationType="slide"
        onRequestClose={() => setOpen(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={{
            flex: 1,
            justifyContent: "flex-end",
            backgroundColor: "rgba(16,43,63,0.35)",
          }}
        >
          <View style={{
            backgroundColor: "#FFF",
            borderTopLeftRadius: 16,
            borderTopRightRadius: 16,
            maxHeight: "88%",
          }}>
            <ScrollView
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={{ padding: 20, paddingBottom: 34 }}
            >
            <Text
              style={{
                color: colors.text,
                fontSize: 20,
                fontWeight: "800",
                marginBottom: 16,
              }}
            >
              {editing ? "Modifier le membre" : "Ajouter un membre"}
            </Text>
            {[
              { label: "Prénom", value: firstName, setter: setFirstName, keyboardType: "default" as const },
              { label: "Nom", value: lastName, setter: setLastName, keyboardType: "default" as const },
              { label: "Téléphone (facultatif)", value: phone, setter: setPhone, keyboardType: "phone-pad" as const },
              { label: "Observation (facultatif)", value: note, setter: setNote, keyboardType: "default" as const },
            ].map((field) => (
              <View key={field.label} style={{ marginBottom: 10 }}>
                <Text style={{ color: colors.muted, fontSize: 12, fontWeight: "700", marginBottom: 6 }}>
                  {field.label}
                </Text>
                <TextInput
                  value={field.value}
                  onChangeText={field.setter}
                  keyboardType={field.keyboardType}
                  placeholder={`Saisir ${field.label.toLowerCase()}`}
                  style={{
                    height: 52,
                    borderWidth: 1,
                    borderColor: colors.border,
                    borderRadius: 8,
                    paddingHorizontal: 12,
                    color: colors.text,
                  }}
                />
              </View>
            ))}
            <Pressable
              onPress={submit}
              style={{
                height: 52,
                borderRadius: 8,
                backgroundColor: colors.primary,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Text style={{ color: "#FFF", fontWeight: "800" }}>
                {editing ? "Enregistrer" : "Ajouter"}
              </Text>
            </Pressable>
            <Pressable
              onPress={() => setOpen(false)}
              style={{
                height: 44,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Text style={{ color: colors.muted }}>Annuler</Text>
            </Pressable>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}
