import { useCallback, useState } from "react";
import {
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  Text,
  View,
} from "react-native";
import DateTimePicker, {
  type DateTimePickerEvent,
} from "@react-native-community/datetimepicker";
import { useFocusEffect } from "expo-router";
import {
  ReceiptText,
  Users,
  WalletCards,
  UserCheck,
} from "lucide-react-native";
import { colors } from "@/core/theme/colors";
import { currentMonth, formatFCFA, formatDate } from "@/core/utils/format";
import {
  getDashboardStats,
  getLatestContributions,
} from "@/core/database/database";

export default function DashboardScreen() {
  const [month, setMonth] = useState(currentMonth());
  const [stats, setStats] = useState(getDashboardStats(currentMonth()));
  const [latest, setLatest] = useState(getLatestContributions());
  const [refreshing, setRefreshing] = useState(false);
  const [monthDate, setMonthDate] = useState(new Date());
  const [monthPickerOpen, setMonthPickerOpen] = useState(false);

  function changeMonth(event: DateTimePickerEvent, date?: Date) {
    if (event.type === "dismissed") {
      setMonthPickerOpen(false);
      return;
    }
    if (date) {
      setMonthDate(date);
      setMonth(`${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`);
    }
    if (Platform.OS === "android") setMonthPickerOpen(false);
  }

  const load = useCallback(() => {
    try {
      setStats(getDashboardStats(month));
      setLatest(getLatestContributions());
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
      label: "Moyenne / contributeur",
      value: formatFCFA(stats.averagePerContributor),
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
        style={{ paddingHorizontal: 16, paddingTop: 54, paddingBottom: 16 }}
      >
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <View>
            <Text
              style={{ color: colors.text, fontSize: 22, fontWeight: "800" }}
            >
              Vue d’ensemble
            </Text>
            <Text
              style={{
                color: colors.primary,
                marginTop: 4,
                fontSize: 12,
                fontWeight: "700",
              }}
            >
              APERÇU UX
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
            {formatFCFA(stats.total)}
          </Text>
          <Text style={{ color: "#7FE0C1", marginTop: 10 }}>
            Versements enregistrés ce mois
          </Text>
        </View>
        <Pressable
          onPress={() => setMonthPickerOpen(true)}
          style={{
            backgroundColor: "#FFF",
            borderWidth: 1,
            borderColor: colors.border,
            borderRadius: 8,
            height: 44,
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
                    fontSize: card.label.includes("Moyenne") ? 19 : 22,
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
