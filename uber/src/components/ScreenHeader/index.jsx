import React from "react";
import { View, Text, Pressable } from "react-native";
import { useTheme } from "../../theme";
import MenuButton from "../MenuButton";
import { useTranslation } from "react-i18next";

export default function ScreenHeader({
  title,
  subtitle,
  onBack,
  menu = true,
  action,
}) {
  const { t } = useTranslation();

  const s = useTheme();
  return (
    <View
      style={{
        padding: 16,
        paddingTop: 56,
        backgroundColor: s.headerBg,
        borderBottomWidth: 3,
        borderBottomColor: s.primary,
      }}
    >
      {!!onBack && (
        <Pressable onPress={onBack}>
          <Text
            style={{
              color: s.primary,
              fontSize: 16,
              fontWeight: "600",
              marginBottom: 8,
            }}
          >
            {t("screenHeader.button.back")}
          </Text>
        </Pressable>
      )}
      <Text
        style={{
          color: s.headerText,
          fontSize: 22,
          fontWeight: "700",
          paddingRight: 56,
        }}
        numberOfLines={1}
      >
        {title}
      </Text>
      {!!subtitle && (
        <Text style={{ color: s.muted, marginTop: 2 }} numberOfLines={1}>
          {subtitle}
        </Text>
      )}
      {menu ? (
        <MenuButton style={{ position: "absolute", top: 56, right: 16 }} />
      ) : (
        !!action && (
          <View style={{ position: "absolute", top: 56, right: 16 }}>
            {action}
          </View>
        )
      )}
    </View>
  );
}
