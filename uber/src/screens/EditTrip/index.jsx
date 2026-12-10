import React, { useState } from "react";
import {
  View,
  Text,
  Pressable,
  ActivityIndicator,
  Alert,
  Platform,
  ScrollView,
  TextInput,
  Keyboard,
  InputAccessoryView,
  StyleSheet,
} from "react-native";
import DateTimePicker, {
  DateTimePickerAndroid,
} from "@react-native-community/datetimepicker";
import polyline from "@mapbox/polyline";
import { generateClient } from "aws-amplify/api";
import { useNavigation, useRoute } from "@react-navigation/native";
import { useTranslation } from "react-i18next";
import { updateTrip } from "../../graphql/operations";
import { useProfile } from "../../context/ProfileContext";
import { fetchRoute } from "../../utils/routes";
import { pathLengthKm } from "../../utils/pricing";
import {
  formatDateTime,
  formatDuration,
  formatPrice,
  splitPrice,
} from "../../utils/format";
import ScreenHeader from "../../components/ScreenHeader";
import RouteModal from "./RouteModal";
import { useTheme, useThemedStyles } from "../../theme";

const client = generateClient();

export default function EditTrip() {
  const { t } = useTranslation();
  const s = useTheme();
  const styles = useThemedStyles(makeStyles);
  const navigation = useNavigation();
  const route = useRoute();
  const { profile } = useProfile();
  const { trip, locked = false, acceptedCount = 0 } = route.params;

  const minSeats = Math.max(1, acceptedCount);
  const maxSeats = Math.max(profile.carSeats ?? 8, trip.seats);

  const [date, setDate] = useState(new Date(trip.departureAt));
  const [seats, setSeats] = useState(trip.seats);
  const [priceText, setPriceText] = useState(
    trip.priceCents != null ? (trip.priceCents / 100).toFixed(2) : "5.00",
  );
  const [saving, setSaving] = useState(false);
  const [routeOpen, setRouteOpen] = useState(false);
  const [routeBusy, setRouteBusy] = useState(false);
  const [newRoute, setNewRoute] = useState(null);

  const priceCents = Math.round(parseFloat(priceText.replace(",", ".")) * 100);
  const priceValid =
    Number.isFinite(priceCents) && priceCents >= 100 && priceCents <= 10000;
  const split = priceValid ? splitPrice(priceCents) : null;

  const dateChanged = date.getTime() !== new Date(trip.departureAt).getTime();
  const seatsChanged = seats !== trip.seats;
  const priceChanged = priceValid && priceCents !== trip.priceCents;
  const hasChanges = dateChanged || seatsChanged || priceChanged || !!newRoute;
  const canSave = hasChanges && priceValid && !saving && !routeBusy;

  const openAndroidPicker = () => {
    DateTimePickerAndroid.open({
      value: date,
      mode: "date",
      minimumDate: new Date(),
      onChange: (event, picked) => {
        if (event.type !== "set" || !picked) return;
        DateTimePickerAndroid.open({
          value: picked,
          mode: "time",
          is24Hour: true,
          onChange: (ev, time) => {
            if (ev.type !== "set" || !time) return;
            const merged = new Date(picked);
            merged.setHours(time.getHours(), time.getMinutes(), 0, 0);
            setDate(merged);
          },
        });
      },
    });
  };

  const onPickRoute = async ({ originPlace, destinationPlace }) => {
    setRouteOpen(false);
    setRouteBusy(true);
    try {
      const origin = {
        latitude: originPlace.details.geometry.location.lat,
        longitude: originPlace.details.geometry.location.lng,
      };
      const destination = {
        latitude: destinationPlace.details.geometry.location.lat,
        longitude: destinationPlace.details.geometry.location.lng,
      };
      const r = await fetchRoute(origin, destination);
      const coords = polyline
        .decode(r.encoded)
        .map(([latitude, longitude]) => ({ latitude, longitude }));
      setNewRoute({
        originName: originPlace.data?.description ?? "Start",
        originLatitude: origin.latitude,
        originLongitude: origin.longitude,
        destName: destinationPlace.data?.description ?? "Destination",
        destLatitude: destination.latitude,
        destLongitude: destination.longitude,
        routePolyline: r.encoded,
        distanceKm: Math.round(pathLengthKm(coords) * 10) / 10,
        durationSeconds: r.durationSeconds,
      });
    } catch (e) {
      console.log("EDIT ROUTE ERROR:", e);
      Alert.alert(
        t("edittrip.routeerror", { defaultValue: "Could not load the route" }),
        e.message ?? t("myrequests.tryagain"),
      );
    } finally {
      setRouteBusy(false);
    }
  };

  const onSave = async () => {
    if (dateChanged && date.getTime() < Date.now() + 5 * 60 * 1000) {
      Alert.alert(
        t("edittrip.departure", { defaultValue: "Departure" }),
        t("edittrip.future", {
          defaultValue: "Please choose a time in the future.",
        }),
      );
      return;
    }
    const input = {};
    if (dateChanged) input.departureAt = date.toISOString();
    if (seatsChanged) input.seats = seats;
    if (priceChanged) input.priceCents = priceCents;
    if (newRoute) {
      const { durationSeconds, ...routeInput } = newRoute;
      Object.assign(input, routeInput);
    }

    setSaving(true);
    try {
      await client.graphql({
        query: updateTrip,
        variables: { id: trip.id, input },
      });
      navigation.goBack();
    } catch (e) {
      console.log("UPDATE TRIP ERROR:", e.errors ?? e);
      Alert.alert(
        t("edittrip.error", { defaultValue: "Could not save" }),
        e.errors?.[0]?.message ?? t("myrequests.tryagain"),
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={styles.screen}>
      <ScreenHeader
        title={t("edittrip.title", { defaultValue: "Edit trip" })}
        onBack={() => navigation.goBack()}
      />
      <ScrollView
        contentContainerStyle={{ padding: 16 }}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.route} numberOfLines={3}>
          {newRoute?.originName ?? trip.originName} →{" "}
          {newRoute?.destName ?? trip.destName}
        </Text>
        {!!newRoute && (
          <Text style={styles.changed}>
            {t("edittrip.newrouteinfo", {
              defaultValue: "New route: {{km}} km · {{time}}",
              km: Math.round(newRoute.distanceKm),
              time: formatDuration(newRoute.durationSeconds),
            })}
          </Text>
        )}

        {locked ? (
          <Text style={styles.warn}>
            {t("edittrip.locked", {
              defaultValue:
                "Route, price and time cannot be changed while passengers have open or accepted requests. Decline the open requests first, or cancel the trip and create a new one.",
            })}
          </Text>
        ) : (
          <View style={styles.routeButtons}>
            <Pressable
              style={[styles.routeBtn, routeBusy && { opacity: 0.4 }]}
              disabled={routeBusy}
              onPress={() => setRouteOpen(true)}
            >
              {routeBusy ? (
                <ActivityIndicator color={s.primary} />
              ) : (
                <Text style={styles.routeBtnText}>
                  {t("edittrip.changeroute", { defaultValue: "Change route" })}
                </Text>
              )}
            </Pressable>
            {!!newRoute && (
              <Pressable onPress={() => setNewRoute(null)}>
                <Text style={styles.undo}>
                  {t("edittrip.undo", { defaultValue: "Undo" })}
                </Text>
              </Pressable>
            )}
          </View>
        )}

        <View
          style={[styles.row, locked && { opacity: 0.4 }]}
          pointerEvents={locked ? "none" : "auto"}
        >
          <Text style={styles.label}>
            {t("edittrip.departure", { defaultValue: "Departure" })}
          </Text>
          {Platform.OS === "ios" ? (
            <DateTimePicker
              value={date}
              mode="datetime"
              display="compact"
              minimumDate={new Date()}
              themeVariant={s.mode}
              onChange={(_, d) => d && setDate(d)}
            />
          ) : (
            <Pressable onPress={openAndroidPicker} style={styles.dateButton}>
              <Text style={{ color: s.text }}>{formatDateTime(date)}</Text>
            </Pressable>
          )}
        </View>

        <View style={styles.row}>
          <Text style={styles.label}>
            {t("edittrip.seats", { defaultValue: "Seats" })}
          </Text>
          <View style={styles.stepper}>
            <Pressable
              style={styles.stepBtn}
              onPress={() => setSeats((n) => Math.max(minSeats, n - 1))}
            >
              <Text style={styles.stepText}>−</Text>
            </Pressable>
            <Text style={styles.seats}>{seats}</Text>
            <Pressable
              style={styles.stepBtn}
              onPress={() => setSeats((n) => Math.min(maxSeats, n + 1))}
            >
              <Text style={styles.stepText}>+</Text>
            </Pressable>
          </View>
        </View>

        <View
          style={[styles.row, locked && { opacity: 0.4 }]}
          pointerEvents={locked ? "none" : "auto"}
        >
          <Text style={styles.label}>
            {t("edittrip.price", { defaultValue: "Price (full route)" })}
          </Text>
          <View style={styles.priceBox}>
            <TextInput
              style={styles.priceInput}
              value={priceText}
              onChangeText={setPriceText}
              onEndEditing={() => {
                if (priceValid) setPriceText((priceCents / 100).toFixed(2));
              }}
              keyboardType="decimal-pad"
              inputAccessoryViewID="editPriceDone"
              maxLength={6}
              selectTextOnFocus
            />
            <Text style={styles.currency}>CHF</Text>
          </View>
        </View>

        {split ? (
          <Text style={styles.hint}>
            {t("edittrip.receive", {
              defaultValue:
                "You receive up to {{earn}} · platform fee {{fee}} (20%)",
              earn: formatPrice(split.driver),
              fee: formatPrice(split.fee),
            })}
          </Text>
        ) : (
          <Text style={styles.warn}>
            {t("edittrip.pricerange", {
              defaultValue: "Enter a price between 1.00 and 100.00",
            })}
          </Text>
        )}

        <Pressable
          style={[styles.button, !canSave && { opacity: 0.4 }]}
          disabled={!canSave}
          onPress={onSave}
        >
          {saving ? (
            <ActivityIndicator color={s.onPrimary} />
          ) : (
            <Text style={styles.buttonText}>
              {t("edittrip.save", { defaultValue: "Save changes" })}
            </Text>
          )}
        </Pressable>
      </ScrollView>

      <RouteModal
        visible={routeOpen}
        onClose={() => setRouteOpen(false)}
        onPick={onPickRoute}
      />

      {Platform.OS === "ios" && (
        <InputAccessoryView nativeID="editPriceDone">
          <View style={styles.accessory}>
            <Pressable onPress={Keyboard.dismiss}>
              <Text style={styles.accessoryText}>Done</Text>
            </Pressable>
          </View>
        </InputAccessoryView>
      )}
    </View>
  );
}

const makeStyles = (t) =>
  StyleSheet.create({
    screen: { flex: 1, backgroundColor: t.bg },
    route: { fontSize: 18, fontWeight: "700", color: t.text },
    changed: { color: t.accent, fontWeight: "600", marginTop: 6 },
    hint: { color: t.muted, marginTop: 6, marginBottom: 8 },
    warn: { color: t.danger, marginVertical: 8 },
    routeButtons: {
      flexDirection: "row",
      alignItems: "center",
      marginTop: 10,
      marginBottom: 4,
    },
    routeBtn: {
      paddingVertical: 10,
      paddingHorizontal: 16,
      borderRadius: 10,
      backgroundColor: t.chip,
      marginRight: 16,
    },
    routeBtnText: { fontWeight: "600", color: t.chipText },
    undo: { color: t.primary, fontWeight: "600" },
    row: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginVertical: 10,
    },
    label: { fontSize: 16, color: t.text },
    dateButton: { backgroundColor: t.chip, padding: 10, borderRadius: 8 },
    stepper: { flexDirection: "row", alignItems: "center" },
    stepBtn: {
      width: 36,
      height: 36,
      borderRadius: 18,
      backgroundColor: t.chip,
      alignItems: "center",
      justifyContent: "center",
    },
    stepText: { fontSize: 20, fontWeight: "700", color: t.text },
    seats: {
      fontSize: 18,
      fontWeight: "700",
      marginHorizontal: 16,
      color: t.text,
    },
    priceBox: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: t.chip,
      borderRadius: 8,
      paddingHorizontal: 12,
    },
    priceInput: {
      minWidth: 64,
      textAlign: "right",
      fontSize: 18,
      fontWeight: "700",
      paddingVertical: 10,
      color: t.text,
    },
    currency: { marginLeft: 6, color: t.muted, fontWeight: "600" },
    button: {
      backgroundColor: t.primary,
      padding: 14,
      borderRadius: 10,
      alignItems: "center",
      marginTop: 20,
    },
    buttonText: { color: t.onPrimary, fontSize: 16, fontWeight: "600" },
    accessory: {
      backgroundColor: t.surface,
      borderTopWidth: 1,
      borderTopColor: t.border,
      padding: 12,
      alignItems: "flex-end",
    },
    accessoryText: { color: t.primary, fontSize: 17, fontWeight: "600" },
  });
