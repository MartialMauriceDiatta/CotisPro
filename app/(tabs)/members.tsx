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
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Plus, Search } from "lucide-react-native";
import { colors } from "@/core/theme/colors";
import {
  createMember,
  getMemberContributions,
  getMembers,
  updateMember,
} from "@/core/database/database";
import { formatDate, formatFCFA } from "@/core/utils/format";
import type { Contribution, Member } from "@/types";

export default function MembersScreen() {
  const insets = useSafeAreaInsets();
  const [members, setMembers] = useState<Member[]>([]);
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Member | null>(null);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phone, setPhone] = useState("");
  const [note, setNote] = useState("");
  const [detailMember, setDetailMember] = useState<Member | null>(null);
  const [detailContributions, setDetailContributions] = useState<
    Contribution[]
  >([]);

  function openDetails(member: Member) {
    setDetailMember(member);
    setDetailContributions(getMemberContributions(member.id));
  }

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
        paddingTop: insets.top + 16,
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
        <View>
          <Text style={{ color: colors.text, fontSize: 24, letterSpacing: 0, fontWeight: "800" }}>
            Membres
          </Text>
          <Text style={{ color: colors.muted, fontSize: 13, marginTop: 3 }}>
            Annuaire et suivi des cotisations
          </Text>
        </View>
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
          height: 52,
          borderRadius: 10,
          backgroundColor: "#FFF",
          borderWidth: 1,
          borderColor: colors.border,
          flexDirection: "row",
          alignItems: "center",
          paddingHorizontal: 14,
          marginBottom: 14,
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
            <View
              key={member.id}
              style={{
                backgroundColor: "#FFF",
                borderRadius: 12,
                borderWidth: 1,
                borderColor: colors.border,
                padding: 14,
                marginBottom: 10,
                flexDirection: "row",
                alignItems: "center",
              }}
            >
              <Pressable
                onPress={() => openDetails(member)}
                style={{ flex: 1, flexDirection: "row", alignItems: "center" }}
              >
                <View
                  style={{
                    width: 42,
                    height: 42,
                    borderRadius: 21,
                    backgroundColor: colors.primarySoft,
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
              </Pressable>
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 10,
                  marginLeft: 8,
                }}
              >
                <Pressable onPress={() => reset(member)}>
                  <Text
                    style={{
                      color: colors.primary,
                      fontWeight: "700",
                      fontSize: 12,
                    }}
                  >
                    Modifier
                  </Text>
                </Pressable>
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
              </View>
            </View>
          ))
        )}
      </ScrollView>
      <Modal
        visible={Boolean(detailMember)}
        transparent
        animationType="slide"
        onRequestClose={() => setDetailMember(null)}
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
              maxHeight: "82%",
              paddingHorizontal: 20,
              paddingTop: 20,
              paddingBottom: Math.max(insets.bottom, 20),
            }}
          >
            <Text
              style={{
                color: colors.text,
                fontSize: 20,
                fontWeight: "800",
                marginBottom: 4,
              }}
            >
              {detailMember?.first_name} {detailMember?.last_name}
            </Text>
            <Text
              style={{ color: colors.muted, fontSize: 12, marginBottom: 14 }}
            >
              Versements enregistrés
            </Text>
            <ScrollView>
              {detailContributions.length === 0 ? (
                <Text style={{ color: colors.muted, paddingVertical: 12 }}>
                  Aucun versement enregistré.
                </Text>
              ) : (
                detailContributions.map((item) => (
                  <View
                    key={item.id}
                    style={{
                      borderBottomWidth: 1,
                      borderBottomColor: colors.border,
                      paddingVertical: 12,
                      flexDirection: "row",
                      justifyContent: "space-between",
                    }}
                  >
                    <View>
                      <Text style={{ color: colors.text, fontWeight: "700" }}>
                        {formatDate(item.payment_date)}
                      </Text>
                      <Text
                        style={{
                          color: colors.muted,
                          fontSize: 12,
                          marginTop: 3,
                        }}
                      >
                        {item.reference}
                      </Text>
                    </View>
                    <Text style={{ color: colors.primary, fontWeight: "800" }}>
                      {formatFCFA(item.amount)}
                    </Text>
                  </View>
                ))
              )}
            </ScrollView>
            <Pressable
              onPress={() => setDetailMember(null)}
              style={{
                height: 44,
                alignItems: "center",
                justifyContent: "center",
                marginTop: 8,
              }}
            >
              <Text style={{ color: colors.primary, fontWeight: "800" }}>
                Fermer
              </Text>
            </Pressable>
          </View>
        </View>
      </Modal>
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
          <View
            style={{
              backgroundColor: "#FFF",
              borderTopLeftRadius: 16,
              borderTopRightRadius: 16,
              maxHeight: "88%",
            }}
          >
            <ScrollView
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={{
                padding: 20,
                paddingBottom: Math.max(insets.bottom + 16, 34),
              }}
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
                {
                  label: "Prénom",
                  value: firstName,
                  setter: setFirstName,
                  keyboardType: "default" as const,
                },
                {
                  label: "Nom",
                  value: lastName,
                  setter: setLastName,
                  keyboardType: "default" as const,
                },
                {
                  label: "Téléphone (facultatif)",
                  value: phone,
                  setter: setPhone,
                  keyboardType: "phone-pad" as const,
                },
                {
                  label: "Observation (facultatif)",
                  value: note,
                  setter: setNote,
                  keyboardType: "default" as const,
                },
              ].map((field) => (
                <View key={field.label} style={{ marginBottom: 10 }}>
                  <Text
                    style={{
                      color: colors.muted,
                      fontSize: 12,
                      fontWeight: "700",
                      marginBottom: 6,
                    }}
                  >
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
