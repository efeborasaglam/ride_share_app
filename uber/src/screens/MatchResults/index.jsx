import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  View,
  Text,
  Pressable,
  FlatList,
  Alert,
  ActivityIndicator,
  StyleSheet,
} from "react-native";
import MapView, { Marker, Polyline } from "react-native-maps";
import { generateClient } from "aws-amplify/api";
import { useNavigation, useRoute } from "@react-navigation/native";
import { listActiveTrips, createRideRequest } from "../../graphql/operations";
import { matchTrip } from "../../utils/matching";
import { formatDateTime, formatPrice } from "../../utils/format";
import { useProfile } from "../../context/ProfileContext";
import ProfileBadge from "../../components/ProfileBadge";
import { useTheme, useThemedStyles } from "../../theme";
import { useTranslation } from "react-i18next";
import { ridePrice } from "../../utils/pricing";

const client = generateClient();
const RADIUS_OPTIONS = [5, 10, 20];

function priceLine(trip, match) {
  if (trip.priceCents == null) return "";
  const price = ridePrice(trip.priceCents, trip.distanceKm, match.rideKm);
  const full = formatPrice(trip.priceCents, trip.currency);
  return price < trip.priceCents
    ? `${formatPrice(price, trip.currency)} for your part (full route ${full})`
    : `${full} per seat`;
}

export default function MatchResults() {
  const { t } = useTranslation();
  const s = useTheme();
  const styles = useThemedStyles(makeStyles);
  const route = useRoute();
  const navigation = useNavigation();
  const { profile } = useProfile();
  const { originPlace, destinationPlace } = route.params;
  const mapRef = useRef(null);

  const pickup = useMemo(
    () => ({
      latitude: originPlace.details.geometry.location.lat,
      longitude: originPlace.details.geometry.location.lng,
    }),
    [
      originPlace.details.geometry.location.lat,
      originPlace.details.geometry.location.lng,
    ],
  );
  const dropoff = useMemo(
    () => ({
      latitude: destinationPlace.details.geometry.location.lat,
      longitude: destinationPlace.details.geometry.location.lng,
    }),
    [
      destinationPlace.details.geometry.location.lat,
      destinationPlace.details.geometry.location.lng,
    ],
  );

  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [radius, setRadius] = useState(5);
  const [selectedId, setSelectedId] = useState(null);
  const [requestingId, setRequestingId] = useState(null);
  const [mapReady, setMapReady] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await client.graphql({ query: listActiveTrips });
      setTrips(res.data.listActiveTrips ?? []);
    } catch (e) {
      console.log("LIST ACTIVE TRIPS ERROR:", e.errors ?? e);
      setError(t("matchResults.error.load"));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const matches = useMemo(() => {
    const list = [];
    for (const trip of trips) {
      const match = matchTrip(trip, pickup, dropoff, radius);
      if (match) list.push({ trip, match });
    }
    list.sort(
      (x, y) =>
        x.match.pickupOffKm +
        x.match.dropoffOffKm -
        (y.match.pickupOffKm + y.match.dropoffOffKm),
    );
    return list;
  }, [trips, pickup, dropoff, radius]);

  const selected = matches.find((m) => m.trip.id === selectedId);

  useEffect(() => {
    if (!mapReady) return;
    const points = [
      pickup,
      dropoff,
      ...(selected ? selected.match.coords : []),
    ];
    mapRef.current?.fitToCoordinates(points, {
      edgePadding: { top: 60, right: 40, bottom: 40, left: 40 },
      animated: true,
    });
  }, [mapReady, selectedId, pickup, dropoff]);

  const sendRequest = async (trip, match) => {
    setRequestingId(trip.id);
    try {
      const res = await client.graphql({
        query: createRideRequest,
        variables: {
          input: {
            tripId: trip.id,
            passengerName: profile.displayName,
            pickupName: originPlace.data?.description ?? "Pickup",
            pickupLatitude: pickup.latitude,
            pickupLongitude: pickup.longitude,
            dropoffName: destinationPlace.data?.description ?? "Drop-off",
            dropoffLatitude: dropoff.latitude,
            dropoffLongitude: dropoff.longitude,
            rideKm: Math.round(match.rideKm * 10) / 10,
          },
        },
      });
      if (!res.data.createRideRequest) {
        throw new Error("Server hat keinen Request erstellt.");
      }
      navigation.popToTop();
      navigation.navigate("MyRequests");
    } catch (e) {
      console.log("REQUEST ERROR:", e.errors ?? e);
      Alert.alert(
        t("matchResults.error.send_title"),
        e.errors?.[0]?.message ??
          e.message ??
          t("matchResults.error.try_again"),
      );
    } finally {
      setRequestingId(null);
    }
  };

  const onRequest = (trip, match) => {
    const price = ridePrice(trip.priceCents, trip.distanceKm, match.rideKm);
    Alert.alert(
      "Request this ride?",
      `${trip.driverName ?? "The driver"} will see your pickup location and can accept or decline.\n\nYour price: ${formatPrice(price, trip.currency)}`,
      [
        { text: "Cancel", style: "cancel" },
        { text: "Send request", onPress: () => sendRequest(trip, match) },
      ],
    );
  };

  return (
    <View style={styles.screen}>
      <View style={{ height: 260 }}>
        <MapView
          ref={mapRef}
          style={{ flex: 1 }}
          onMapReady={() => setMapReady(true)}
          initialRegion={{
            latitude: pickup.latitude,
            longitude: pickup.longitude,
            latitudeDelta: 1.5,
            longitudeDelta: 1.5,
          }}
        >
          {matches.map(({ trip, match }) => (
            <Polyline
              key={trip.id}
              coordinates={match.coords}
              strokeColor={trip.id === selectedId ? "#115C84" : "#9e9e9e"}
              strokeWidth={trip.id === selectedId ? 5 : 3}
            />
          ))}
          <Marker
            coordinate={pickup}
            title={t("matchResults.marker.pickup")}
            pinColor="green"
          />
          <Marker
            coordinate={dropoff}
            title={t("matchResults.marker.dropoff")}
          />
        </MapView>
        <Pressable style={styles.back} onPress={() => navigation.goBack()}>
          <Text style={styles.backText}>
            {t("matchResults.button.back")}
          </Text>{" "}
        </Pressable>
      </View>

      <View style={styles.radiusRow}>
        <Text style={styles.radiusLabel}>
          {t("matchResults.label.search_radius")}
        </Text>{" "}
        {RADIUS_OPTIONS.map((r) => (
          <Pressable
            key={r}
            onPress={() => setRadius(r)}
            style={[styles.chip, radius === r && styles.chipActive]}
          >
            <Text>{t("matchResults.label.kilometers", { value: r })}</Text>
          </Pressable>
        ))}
      </View>

      {loading ? (
        <ActivityIndicator style={{ marginTop: 32 }} color={s.primary} />
      ) : error ? (
        <View style={{ padding: 24, alignItems: "center" }}>
          <Text style={styles.error}>{error}</Text>
          <Pressable onPress={load}>
            <Text style={styles.link}>
              {t("matchResults.button.try_again")}
            </Text>{" "}
          </Pressable>
        </View>
      ) : (
        <FlatList
          data={matches}
          keyExtractor={(m) => m.trip.id}
          ListEmptyComponent={
            <Text style={styles.empty}>{t("matchResults.empty")}</Text>
          }
          renderItem={({ item: { trip, match } }) => (
            <Pressable
              onPress={() => setSelectedId(trip.id)}
              style={[styles.card, trip.id === selectedId && styles.cardActive]}
            >
              <ProfileBadge userId={trip.driverId} name={trip.driverName} />
              <Text style={styles.route} numberOfLines={2}>
                {trip.originName} → {trip.destName}
              </Text>
              <Text style={styles.meta}>
                {formatDateTime(trip.departureAt)} ·{" "}
                {t("matchResults.label.seats_left", {
                  remaining: trip.seatsLeft ?? trip.seats,
                  total: trip.seats,
                })}
              </Text>
              <Text style={styles.meta}>
                {priceLine(trip, match)}
                {t("matchResults.label.per_seat")}
              </Text>
              <Text style={styles.meta}>
                {t("matchResults.label.pickup_distance", {
                  distance: match.pickupOffKm.toFixed(1),
                })}{" "}
                ·{" "}
                {t("matchResults.label.ride_distance", {
                  distance: Math.round(match.rideKm),
                })}
              </Text>
              <Pressable
                style={[
                  styles.button,
                  (requestingId === trip.id ||
                    (trip.seatsLeft ?? trip.seats) < 1) && {
                    opacity: 0.4,
                  },
                ]}
                disabled={
                  requestingId === trip.id || (trip.seatsLeft ?? trip.seats) < 1
                }
                onPress={() => onRequest(trip, match)}
              >
                {requestingId === trip.id ? (
                  <ActivityIndicator color={s.onPrimary} />
                ) : (
                  <Text style={styles.buttonText}>
                    {(trip.seatsLeft ?? trip.seats) < 1
                      ? t("matchResults.button.full")
                      : t("matchResults.button.request_ride")}
                  </Text>
                )}
              </Pressable>
            </Pressable>
          )}
        />
      )}
    </View>
  );
}

const makeStyles = (t) =>
  StyleSheet.create({
    screen: { flex: 1, backgroundColor: t.bg },
    back: {
      position: "absolute",
      top: 56,
      left: 16,
      backgroundColor: t.surface,
      paddingVertical: 8,
      paddingHorizontal: 14,
      borderRadius: 20,
    },
    backText: { fontSize: 16, fontWeight: "600", color: t.text },
    radiusRow: { flexDirection: "row", alignItems: "center", padding: 12 },
    radiusLabel: { fontSize: 15, marginRight: 12, color: t.text },
    chip: {
      paddingVertical: 6,
      paddingHorizontal: 12,
      borderRadius: 16,
      backgroundColor: t.chip,
      marginRight: 8,
    },
    chipActive: { backgroundColor: t.primary },
    chipText: { fontWeight: "600", color: t.chipText },
    card: {
      marginHorizontal: 12,
      marginBottom: 10,
      padding: 14,
      borderRadius: 12,
      borderWidth: 1.5,
      borderColor: t.border,
      backgroundColor: t.surface,
    },
    cardActive: { borderColor: t.primary },
    route: { marginTop: 4, fontSize: 15, color: t.text },
    meta: { color: t.muted, marginTop: 4 },
    button: {
      backgroundColor: t.primary,
      padding: 12,
      borderRadius: 10,
      alignItems: "center",
      marginTop: 12,
    },
    buttonText: { color: t.onPrimary, fontSize: 15, fontWeight: "600" },
    empty: { textAlign: "center", marginTop: 32, color: t.muted, padding: 24 },
    error: { color: t.danger, marginBottom: 12 },
    link: { color: t.primary, fontSize: 16 },
  });
