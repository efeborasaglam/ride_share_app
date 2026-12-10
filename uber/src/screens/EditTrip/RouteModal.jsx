import React, { useState } from "react";
import { Modal, View, Text, Pressable, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTranslation } from "react-i18next";
import GooglePlacesAutocomplete from "../DestinationSearch/PlaceSearch";
import PlaceRow from "../DestinationSearch/PlaceRow";

export default function RouteModal({ visible, onClose, onPick }) {
  const { t } = useTranslation();
  const [origin, setOrigin] = useState(null);
  const [dest, setDest] = useState(null);

  const finish = (o, d) => {
    if (o && d) {
      setOrigin(null);
      setDest(null);
      onPick({ originPlace: o, destinationPlace: d });
    }
  };

  const close = () => {
    setOrigin(null);
    setDest(null);
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={close}>
      <SafeAreaView style={{ flex: 1, backgroundColor: "#fff" }}>
        <View style={styles.header}>
          <Text style={styles.title}>
            {t("edittrip.newroute", { defaultValue: "New route" })}
          </Text>
          <Pressable onPress={close} hitSlop={10}>
            <Text style={styles.cancel}>
              {t("edittrip.cancel", { defaultValue: "Cancel" })}
            </Text>
          </Pressable>
        </View>

        <View style={styles.container}>
          <GooglePlacesAutocomplete
            placeholder="Where From?"
            onPress={(data, details = null) => {
              const o = { data, details };
              setOrigin(o);
              finish(o, dest);
            }}
            suppressDefaultStyles
            currentLocation={true}
            currentLocationLabel={"Current location"}
            styles={{
              textInput: styles.textInput,
              container: { ...styles.autocompleteContainer, top: 15 },
              listView: styles.listView,
              separator: styles.separator,
            }}
            fetchDetails
            query={{
              key: process.env.EXPO_PUBLIC_GOOGLE_KEY,
              language: "en",
            }}
            renderRow={(data) => <PlaceRow data={data} />}
            renderDescription={(data) => data.description || data.vicinity}
          />
          <GooglePlacesAutocomplete
            placeholder="Where to?"
            onPress={(data, details = null) => {
              const d = { data, details };
              setDest(d);
              finish(origin, d);
            }}
            suppressDefaultStyles
            styles={{
              textInput: styles.textInput,
              container: styles.autocompleteContainer,
              listView: styles.listView,
              separator: styles.separator,
            }}
            fetchDetails
            query={{
              key: process.env.EXPO_PUBLIC_GOOGLE_KEY,
              language: "en",
            }}
            renderRow={(data) => <PlaceRow data={data} />}
          />
          <View style={styles.circle} />
          <View style={styles.line} />
          <View style={styles.square} />
        </View>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  title: { fontSize: 20, fontWeight: "700", color: "#0A2A3D" },
  cancel: { fontSize: 16, color: "#F97127", fontWeight: "600" },
  container: { padding: 10, marginTop: 20, flex: 1 },
  textInput: {
    padding: 10,
    backgroundColor: "#eee",
    marginVertical: 5,
    marginLeft: 20,
  },
  separator: { backgroundColor: "#efefef", height: 1 },
  listView: { position: "absolute", top: 100 },
  autocompleteContainer: { position: "absolute", top: 65, left: 10, right: 10 },
  circle: {
    width: 5,
    height: 5,
    backgroundColor: "black",
    position: "absolute",
    top: 36.5,
    left: 15,
    borderRadius: 5,
  },
  line: {
    width: 1,
    height: 42,
    backgroundColor: "#c4c4c4",
    position: "absolute",
    top: 43.5,
    left: 16.5,
  },
  square: {
    width: 5,
    height: 5,
    backgroundColor: "black",
    position: "absolute",
    top: 87,
    left: 15,
  },
});
