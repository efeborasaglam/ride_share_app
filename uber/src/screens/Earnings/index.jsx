import React, { useCallback, useMemo, useState } from "react";
import {
  View,
  Text,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
} from "react-native";
import { generateClient } from "aws-amplify/api";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { useTranslation } from "react-i18next";
import { listRequestsForMyTrips } from "../../graphql/operations";
import { formatDateTime, formatPrice, splitPrice } from "../../utils/format";
import ScreenHeader from "../../components/ScreenHeader";
import { useTheme, useThemedStyles } from "../../theme";

const client = generateClient();

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];
const PERIODS = ["month", "last", "all"];

// Anteil, der beim Fahrer ankommt (nach 20 % Plattformgebühr)
const earnedCents = (r) => splitPrice(r.priceCents).driver;
// Verdient ist es, sobald bezahlt wurde
const dateOf = (r) => new Date(r.paidAt ?? r.departureAt);
const isCancelled = (r) =>
  r.status === "CANCELLED" || r.status === "CANCELLED_BY_DRIVER";

export default function Earnings() {
  const { t } = useTranslation();
  const s = useTheme();
  const styles = useThemedStyles(makeStyles);
  const navigation = useNavigation();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [period, setPeriod] = useState("month");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await client.graphql({ query: listRequestsForMyTrips });
      setRequests(res.data.listRequestsForMyTrips ?? []);
    } catch (e) {
      console.log("EARNINGS LOAD ERROR:", e.errors ?? e);
      setError(
        t("earnings.error", { defaultValue: "Could not load your earnings." }),
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const currency = requests.find((r) => r.currency)?.currency ?? "chf";

  // Bezahlte, nicht stornierte Fahrten = echtes Einkommen
  const earned = useMemo(
    () =>
      requests.filter(
        (r) =>
          r.paymentStatus === "PAID" &&
          r.status === "ACCEPTED" &&
          r.priceCents != null,
      ),
    [requests],
  );

  const now = new Date();
  const startThisMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const startLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);

  const inPeriod = (d) => {
    if (period === "month") return d >= startThisMonth;
    if (period === "last") return d >= startLastMonth && d < startThisMonth;
    return true;
  };

  const totals = useMemo(() => {
    let all = 0;
    let upcoming = 0;
    let upcomingCount = 0;
    let periodSum = 0;
    let periodCount = 0;
    const nowMs = Date.now();
    for (const r of earned) {
      const cents = earnedCents(r);
      all += cents;
      if (new Date(r.departureAt).getTime() > nowMs) {
        upcoming += cents;
        upcomingCount += 1;
      }
      if (inPeriod(dateOf(r))) {
        periodSum += cents;
        periodCount += 1;
      }
    }
    return { all, upcoming, upcomingCount, periodSum, periodCount };
  }, [earned, period]);

  // Die letzten 6 Monate für das Balkendiagramm
  const months = useMemo(() => {
    const base = new Date();
    const list = [];
    for (let i = 5; i >= 0; i -= 1) {
      const d = new Date(base.getFullYear(), base.getMonth() - i, 1);
      list.push({
        key: `${d.getFullYear()}-${d.getMonth()}`,
        label: MONTHS[d.getMonth()],
        cents: 0,
      });
    }
    for (const r of earned) {
      const d = dateOf(r);
      const m = list.find(
        (x) => x.key === `${d.getFullYear()}-${d.getMonth()}`,
      );
      if (m) m.cents += earnedCents(r);
    }
    return list;
  }, [earned]);
  const maxCents = Math.max(1, ...months.map((m) => m.cents));

  // Liste: verdient, Rückerstattung läuft, zurückerstattet
  const rows = useMemo(() => {
    const list = requests.filter(
      (r) =>
        r.priceCents != null &&
        (r.paymentStatus === "REFUNDED" ||
          (r.paymentStatus === "PAID" &&
            (r.status === "ACCEPTED" || isCancelled(r)))),
    );
    return list
      .filter((r) => inPeriod(dateOf(r)))
      .sort((a, b) => dateOf(b).getTime() - dateOf(a).getTime());
  }, [requests, period]);

  const periodLabel = {
    month: t("earnings.period.month", { defaultValue: "This month" }),
    last: t("earnings.period.last", { defaultValue: "Last month" }),
    all: t("earnings.period.all", { defaultValue: "All time" }),
  };

  const renderItem = ({ item }) => {
    const refunded = item.paymentStatus === "REFUNDED";
    const pendingRefund = item.paymentStatus === "PAID" && isCancelled(item);
    const upcoming =
      !refunded &&
      !pendingRefund &&
      new Date(item.departureAt).getTime() > Date.now();
    const muted = refunded || pendingRefund;

    let label = t("earnings.completed", { defaultValue: "Completed" });
    if (refunded) label = t("earnings.refunded", { defaultValue: "Refunded" });
    else if (pendingRefund)
      label = t("earnings.refundpending", {
        defaultValue: "Refund in progress",
      });
    else if (upcoming)
      label = t("earnings.upcomingrow", { defaultValue: "Upcoming" });

    return (
      <View style={styles.card}>
        <View style={{ flex: 1, marginRight: 10 }}>
          <Text style={styles.name} numberOfLines={1}>
            {item.passengerName ?? t("passenger")}
          </Text>
          <Text style={styles.meta} numberOfLines={1}>
            {item.tripOriginName} → {item.tripDestName}
          </Text>
          <Text style={styles.meta}>{formatDateTime(item.departureAt)}</Text>
        </View>
        <View style={{ alignItems: "flex-end" }}>
          <Text style={[styles.amount, muted && styles.amountMuted]}>
            {muted ? "" : "+ "}
            {formatPrice(earnedCents(item), item.currency ?? currency)}
          </Text>
          <Text style={[styles.badge, upcoming && { color: s.primary }]}>
            {label}
          </Text>
        </View>
      </View>
    );
  };

  const header = (
    <View>
      <View style={styles.hero}>
        <Text style={styles.heroLabel}>
          {t("earnings.total", { defaultValue: "Total earned" })}
        </Text>
        <Text style={styles.heroValue}>
          {formatPrice(totals.all, currency)}
        </Text>
        {totals.upcomingCount > 0 && (
          <Text style={styles.heroSub}>
            {t("earnings.upcoming", {
              defaultValue: "{{amount}} from {{count}} upcoming ride(s)",
              amount: formatPrice(totals.upcoming, currency),
              count: totals.upcomingCount,
            })}
          </Text>
        )}
      </View>

      <Text style={styles.sectionTitle}>
        {t("earnings.last6", { defaultValue: "Last 6 months" })}
      </Text>
      <View style={styles.chart}>
        {months.map((m) => (
          <View key={m.key} style={styles.barCol}>
            <Text style={styles.barValue}>
              {m.cents > 0 ? Math.round(m.cents / 100) : ""}
            </Text>
            <View
              style={[
                styles.bar,
                { height: Math.max(4, (m.cents / maxCents) * 80) },
                m.cents === 0 && { opacity: 0.25 },
              ]}
            />
            <Text style={styles.barLabel}>{m.label}</Text>
          </View>
        ))}
      </View>

      <View style={styles.chips}>
        {PERIODS.map((p) => (
          <Pressable
            key={p}
            onPress={() => setPeriod(p)}
            style={[styles.chip, period === p && styles.chipActive]}
          >
            <Text
              style={[styles.chipText, period === p && { color: s.onPrimary }]}
            >
              {periodLabel[p]}
            </Text>
          </Pressable>
        ))}
      </View>

      <View style={styles.periodRow}>
        <Text style={styles.periodValue}>
          {formatPrice(totals.periodSum, currency)}
        </Text>
        <Text style={styles.periodSub}>
          {t("earnings.rides", {
            defaultValue: "{{count}} paid ride(s)",
            count: totals.periodCount,
          })}
        </Text>
      </View>

      <Text style={styles.note}>
        {t("earnings.note", {
          defaultValue:
            "Amounts are shown after the 20% platform fee. Payouts to your bank account follow Stripe's schedule.",
        })}
      </Text>
    </View>
  );

  return (
    <View style={styles.screen}>
      <ScreenHeader
        title={t("earnings.title", { defaultValue: "Earnings" })}
        onBack={() => navigation.navigate("DriverHome")}
      />
      {!!error && <Text style={styles.error}>{error}</Text>}
      <FlatList
        data={rows}
        keyExtractor={(r) => r.id}
        renderItem={renderItem}
        ListHeaderComponent={header}
        refreshControl={
          <RefreshControl
            refreshing={loading}
            onRefresh={load}
            tintColor={s.primary}
          />
        }
        ListEmptyComponent={
          !loading && (
            <Text style={styles.empty}>
              {t("earnings.empty", {
                defaultValue: "No payments in this period yet.",
              })}
            </Text>
          )
        }
        contentContainerStyle={{ paddingBottom: 32 }}
      />
    </View>
  );
}

const makeStyles = (t) =>
  StyleSheet.create({
    screen: { flex: 1, backgroundColor: t.bg },
    hero: {
      margin: 12,
      padding: 18,
      borderRadius: 14,
      backgroundColor: t.surface,
      borderWidth: 1,
      borderColor: t.border,
    },
    heroLabel: { color: t.muted, fontSize: 14 },
    heroValue: {
      color: t.accent,
      fontSize: 34,
      fontWeight: "800",
      marginTop: 4,
    },
    heroSub: { color: t.primary, marginTop: 6, fontWeight: "600" },
    sectionTitle: {
      marginHorizontal: 16,
      marginTop: 4,
      fontWeight: "700",
      color: t.text,
    },
    chart: {
      flexDirection: "row",
      alignItems: "flex-end",
      justifyContent: "space-between",
      marginHorizontal: 16,
      marginTop: 10,
      height: 130,
    },
    barCol: { flex: 1, alignItems: "center", justifyContent: "flex-end" },
    barValue: { fontSize: 11, color: t.muted, marginBottom: 2 },
    bar: { width: 22, borderRadius: 6, backgroundColor: t.primary },
    barLabel: { fontSize: 12, color: t.muted, marginTop: 4 },
    chips: { flexDirection: "row", paddingHorizontal: 12, marginTop: 14 },
    chip: {
      paddingVertical: 6,
      paddingHorizontal: 12,
      borderRadius: 16,
      backgroundColor: t.chip,
      marginRight: 8,
    },
    chipActive: { backgroundColor: t.primary },
    chipText: { fontWeight: "600", color: t.chipText },
    periodRow: {
      flexDirection: "row",
      alignItems: "baseline",
      justifyContent: "space-between",
      paddingHorizontal: 16,
      marginTop: 14,
    },
    periodValue: { fontSize: 22, fontWeight: "700", color: t.text },
    periodSub: { color: t.muted },
    note: {
      color: t.muted,
      fontSize: 12,
      marginHorizontal: 16,
      marginVertical: 10,
    },
    card: {
      flexDirection: "row",
      alignItems: "center",
      marginHorizontal: 12,
      marginBottom: 8,
      padding: 14,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: t.border,
      backgroundColor: t.surface,
    },
    name: { fontSize: 16, fontWeight: "700", color: t.text },
    meta: { color: t.muted, marginTop: 2 },
    amount: { fontSize: 17, fontWeight: "800", color: t.accent },
    amountMuted: { color: t.muted, textDecorationLine: "line-through" },
    badge: { fontSize: 12, color: t.muted, marginTop: 2 },
    empty: { textAlign: "center", marginTop: 24, color: t.muted, padding: 24 },
    error: { color: t.danger, padding: 16 },
  });
