import { useCallback, useState } from "react";
import {
  Pressable,
  RefreshControl,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { useFocusEffect } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  ReceiptText,
  Users,
  WalletCards,
  UserCheck,
} from "lucide-react-native";
import { colors } from "@/core/theme/colors";
import { currentMonth, formatFCFA, formatDate } from "@/core/utils/format";
import {
  getAllTimeCollected,
  getDashboardStats,
  getLatestContributions,
} from "@/core/database/database";

export default function DashboardScreen() {
  const insets = useSafeAreaInsets();
  const today = new Date();
  const [month, setMonth] = useState(currentMonth());
  const [monthInput, setMonthInput] = useState(
    String(today.getMonth() + 1).padStart(2, "0"),
  );
  const [yearInput, setYearInput] = useState(String(today.getFullYear()));
  const [stats, setStats] = useState(getDashboardStats(currentMonth()));
  const [allTimeTotal, setAllTimeTotal] = useState(getAllTimeCollected());
  const [currentMonthTotal, setCurrentMonthTotal] = useState(
    getDashboardStats(currentMonth()).total,
  );
  const [latest, setLatest] = useState(getLatestContributions(5));
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(() => {
    try {
      setStats(getDashboardStats(month));
      setAllTimeTotal(getAllTimeCollected());
      setCurrentMonthTotal(getDashboardStats(currentMonth()).total);
      setLatest(getLatestContributions(5));
    } catch {}
  }, [month]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  function refresh() {
    setRefreshing(true);
    load();
    setRefreshing(false);
  }

  const cards = [
    { label: "Membres actifs", value: stats.activeMembers, icon: Users },
    {
      label: "Contributeurs du mois",
      value: stats.contributors,
      icon: UserCheck,
    },
    {
      label: "Versements du mois",
      value: stats.contributionCount,
      icon: ReceiptText,
    },
    {
      label: "Contribution du mois en cours",
      value: formatFCFA(currentMonthTotal),
      icon: WalletCards,
    },
  ];

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={{ paddingBottom: 28 }}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={refresh} />
      }
    >
      <View
        style={{
          backgroundColor: colors.navy,
          paddingHorizontal: 16,
          paddingTop: insets.top + 12,
          paddingBottom: 16,
        }}
      >
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <View>
            <Text style={{ color: "#FFFFFF", fontSize: 22, fontWeight: "800" }}>
              BIENVENUE
            </Text>
            <Text
              style={{
                color: "#7FE0C1",
                marginTop: 4,
                fontSize: 12,
                fontWeight: "700",
              }}
            >
              COLLECTE DE FONDS
            </Text>
          </View>
        </View>
      </View>
      <View style={{ paddingHorizontal: 16 }}>
        <Text
          style={{
            color: colors.muted,
            fontSize: 12,
            fontWeight: "700",
            marginBottom: 8,
          }}
        >
          MOIS EN COURS - {month}
        </Text>
        <View
          style={{
            backgroundColor: colors.navy,
            borderRadius: 16,
            padding: 16,
            marginBottom: 14,
          }}
        >
          <Text style={{ color: "#C7D7E4", fontSize: 12, fontWeight: "700" }}>
            TOTAL COLLECTÉ
          </Text>
          <Text
            style={{
              color: "#FFF",
              fontSize: 32,
              fontWeight: "900",
              marginTop: 8,
            }}
          >
            {formatFCFA(allTimeTotal)}
          </Text>
          <Text style={{ color: "#7FE0C1", marginTop: 10 }}>
            Total de tous les mois
          </Text>
        </View>
        {/* <View style={{ flexDirection: "row", gap: 8, marginBottom: 12 }}>
          <TextInput
            value={monthInput}
            onChangeText={setMonthInput}
            keyboardType="number-pad"
            maxLength={2}
            placeholder="Mois"
            style={{
              flex: 1,
              height: 44,
              backgroundColor: "#FFF",
              borderWidth: 1,
              borderColor: colors.border,
              borderRadius: 8,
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
              flex: 1.4,
              height: 44,
              backgroundColor: "#FFF",
              borderWidth: 1,
              borderColor: colors.border,
              borderRadius: 8,
              paddingHorizontal: 12,
              color: colors.text,
            }}
          />
          <Pressable
            onPress={() => {
              const monthNumber = Number(monthInput);
              const yearNumber = Number(yearInput);
              if (monthNumber >= 1 && monthNumber <= 12 && yearNumber >= 2000) {
                setMonth(
                  `${yearNumber}-${String(monthNumber).padStart(2, "0")}`,
                );
              }
            }}
            style={{
              height: 44,
              borderRadius: 8,
              backgroundColor: colors.primary,
              paddingHorizontal: 14,
              justifyContent: "center",
            }}
          >
            <Text style={{ color: "#FFF", fontWeight: "800" }}>Voir</Text>
          </Pressable>
        </View> */}
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
          {cards.map((card) => {
            const Icon = card.icon;
            return (
              <View
                key={card.label}
                style={{
                  width: "48.5%",
                  backgroundColor: "#FFF",
                  borderRadius: 12,
                  padding: 14,
                  minHeight: 110,
                }}
              >
                <Icon color={colors.primary} size={20} />
                <Text
                  style={{
                    color: colors.text,
                    fontSize: card.label.includes("Contribution") ? 17 : 22,
                    fontWeight: "800",
                    marginTop: 10,
                  }}
                >
                  {card.value}
                </Text>
                <Text
                  style={{ color: colors.primary, fontSize: 12, marginTop: 6 }}
                >
                  {card.label}
                </Text>
              </View>
            );
          })}
        </View>
        <Text
          style={{
            color: colors.text,
            fontSize: 17,
            fontWeight: "800",
            marginTop: 22,
            marginBottom: 8,
          }}
        >
          Derniers versements
        </Text>
        {latest.length === 0 ? (
          <Text
            style={{
              color: colors.muted,
              backgroundColor: "#FFF",
              padding: 16,
              borderRadius: 8,
            }}
          >
            Aucun versement pour le moment.
          </Text>
        ) : (
          latest.map((item) => (
            <View
              key={item.id}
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
                  width: 38,
                  height: 38,
                  borderRadius: 19,
                  backgroundColor: "#EEF1F5",
                  alignItems: "center",
                  justifyContent: "center",
                  marginRight: 12,
                }}
              >
                <Text style={{ color: "#3443A0", fontWeight: "800" }}>
                  {item.member_name
                    ?.split(" ")
                    .map((part) => part[0])
                    .join("")
                    .slice(0, 2)}
                </Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ color: colors.text, fontWeight: "800" }}>
                  {item.member_name}
                </Text>
                <Text
                  style={{ color: colors.muted, fontSize: 12, marginTop: 3 }}
                >
                  {formatDate(item.payment_date)}
                </Text>
              </View>
              <Text style={{ color: colors.primary, fontWeight: "800" }}>
                {formatFCFA(item.amount)}
              </Text>
            </View>
          ))
        )}
      </View>
    </ScrollView>
  );
}
