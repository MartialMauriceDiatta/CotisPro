import { useCallback, useState } from "react";
import { RefreshControl, ScrollView, Text, View } from "react-native";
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
  const [month] = useState(currentMonth());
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
      <View style={{ backgroundColor: colors.navy, height: insets.top + 6 }} />
      <View
        style={{
          backgroundColor: "#FFFFFF",
          paddingHorizontal: 20,
          paddingTop: 18,
          paddingBottom: 16,
        }}
      >
        <Text
          style={{
            color: colors.text,
            fontSize: 24,
            letterSpacing: 0,
            fontWeight: "800",
          }}
        >
          Bienvenue sur CotisPro
        </Text>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            marginTop: 6,
          }}
        >
          <Text
            style={{ color: colors.muted, fontSize: 13, fontWeight: "600" }}
          >
            Gestion des cotisations
          </Text>
          <View
            style={{
              backgroundColor: "#EDF7F4",
              borderRadius: 6,
              paddingHorizontal: 9,
              paddingVertical: 5,
            }}
          >
            <Text
              style={{ color: colors.primary, fontSize: 11, fontWeight: "800" }}
            >
              {month}
            </Text>
          </View>
        </View>
      </View>
      <View style={{ paddingHorizontal: 16, paddingTop: 16 }}>
        <View
          style={{
            backgroundColor: colors.navy,
            borderRadius: 12,
            padding: 18,
            marginBottom: 14,
            borderLeftWidth: 4,
            borderLeftColor: "#39B58A",
          }}
        >
          <Text style={{ color: "#AFC4D2", fontSize: 12, fontWeight: "700" }}>
            TOTAL COLLECTÉ
          </Text>
          <Text
            style={{
              color: "#FFFFFF",
              fontSize: 34,
              letterSpacing: 0,
              fontWeight: "900",
              marginTop: 7,
            }}
          >
            {formatFCFA(allTimeTotal)}
          </Text>
          <Text style={{ color: "#7FE0C1", fontSize: 12, marginTop: 8 }}>
            Cumul sur tous les mois
          </Text>
        </View>
        <View
          style={{
            backgroundColor: "#FFFFFF",
            borderRadius: 12,
            borderWidth: 1,
            borderColor: colors.border,
            overflow: "hidden",
          }}
        >
          {cards.map((card, index) => {
            const Icon = card.icon;
            return (
              <View
                key={card.label}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  paddingHorizontal: 14,
                  paddingVertical: 13,
                  borderBottomWidth: index < cards.length - 1 ? 1 : 0,
                  borderBottomColor: colors.border,
                }}
              >
                <View
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: 8,
                    backgroundColor: "#EDF7F4",
                    alignItems: "center",
                    justifyContent: "center",
                    marginRight: 12,
                  }}
                >
                  <Icon color={colors.primary} size={19} />
                </View>
                <Text
                  style={{
                    flex: 1,
                    color: colors.muted,
                    fontSize: 13,
                    fontWeight: "600",
                  }}
                >
                  {card.label}
                </Text>
                <Text
                  style={{
                    color: colors.text,
                    fontSize: card.label.includes("Contribution") ? 14 : 17,
                    fontWeight: "800",
                    marginLeft: 8,
                    textAlign: "right",
                  }}
                >
                  {card.value}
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
            marginTop: 24,
            marginBottom: 10,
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
                borderBottomWidth: 1,
                borderBottomColor: colors.border,
                paddingVertical: 12,
                paddingHorizontal: 2,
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
