import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  TextInput,
  ScrollView,
} from "react-native";

import { useEffect, useState } from "react";

import Ionicons from "@expo/vector-icons/Ionicons";

import {
  clearAllSessions,
} from "../../storage/sessionStorage";

import {
  saveSettings,
  loadSettings,
  listenToSettings,
} from "../../storage/settingsStorage";

export default function SettingsScreen() {
  const [roomName, setRoomName] =
    useState("");

  const [currency, setCurrency] =
    useState("Ar");

  const [theme, setTheme] =
    useState("Clair");

  const isDark =
    theme === "Sombre";

  // Real-time listener for settings
  useEffect(() => {
    const unsubscribeSettings = listenToSettings((updatedSettings) => {
      setRoomName(updatedSettings.roomName);
      setCurrency(updatedSettings.currency);
      setTheme(updatedSettings.theme);
    });

    return () => unsubscribeSettings();
  }, []);

  // Initial load
  useEffect(() => {
    const fetchSettings =
      async () => {
        const settings =
          await loadSettings(false); // Load local first

        setRoomName(
          settings.roomName
        );

        setCurrency(
          settings.currency
        );

        setTheme(settings.theme);
      };

    fetchSettings();
  }, []);

  const handleSaveSettings =
    async () => {
      await saveSettings({
        roomName,
        currency,
        theme,
      });

      Alert.alert(
        "Succès",
        "Paramètres sauvegardés."
      );
    };

  const handleReset = () => {
    Alert.alert(
      "Confirmation",
      "Supprimer toutes les données ?",
      [
        {
          text: "Annuler",
          style: "cancel",
        },

        {
          text: "Supprimer",
          style: "destructive",

          onPress: async () => {
            await clearAllSessions();

            Alert.alert(
              "Succès",
              "Toutes les données ont été supprimées."
            );
          },
        },
      ]
    );
  };

  return (
    <ScrollView
      style={[
        styles.container,

        {
          backgroundColor:
            isDark
              ? "#020617"
              : "#F8FAFC",
        },
      ]}
      showsVerticalScrollIndicator={
        false
      }
    >
      <Text
        style={[
          styles.header,

          {
            color: isDark
              ? "white"
              : "#0F172A",
          },
        ]}
      >
        Paramètres
      </Text>

      <View
        style={[
          styles.card,

          {
            backgroundColor:
              isDark
                ? "#0F172A"
                : "white",
          },
        ]}
      >
        <View style={styles.cardHeader}>
          <Ionicons
            name="game-controller"
            size={22}
            color="#2563EB"
          />

          <Text
            style={[
              styles.cardTitle,

              {
                color: isDark
                  ? "white"
                  : "#0F172A",
              },
            ]}
          >
            Salle de jeux
          </Text>
        </View>

        <TextInput
          style={[
            styles.input,

            {
              backgroundColor:
                isDark
                  ? "#1E293B"
                  : "#F1F5F9",

              color: isDark
                ? "white"
                : "#0F172A",
            },
          ]}
          value={roomName}
          onChangeText={setRoomName}
          placeholder="Nom salle"
          placeholderTextColor={
            isDark
              ? "#94A3B8"
              : "#64748B"
          }
        />
      </View>

      <View
        style={[
          styles.card,

          {
            backgroundColor:
              isDark
                ? "#0F172A"
                : "white",
          },
        ]}
      >
        <View style={styles.cardHeader}>
          <Ionicons
            name="cash"
            size={22}
            color="#16A34A"
          />

          <Text
            style={[
              styles.cardTitle,

              {
                color: isDark
                  ? "white"
                  : "#0F172A",
              },
            ]}
          >
            Devise
          </Text>
        </View>

        <View style={styles.optionsRow}>
          {["Ar", "$", "€"].map(
            (item) => (
              <TouchableOpacity
                key={item}
                style={[
                  styles.optionButton,

                  {
                    backgroundColor:
                      currency ===
                      item
                        ? "#2563EB"
                        : isDark
                          ? "#1E293B"
                          : "#F1F5F9",
                  },
                ]}
                onPress={() =>
                  setCurrency(
                    item
                  )
                }
              >
                <Text
                  style={[
                    styles.optionText,

                    {
                      color:
                        currency ===
                        item
                          ? "white"
                          : isDark
                            ? "white"
                            : "#0F172A",
                    },
                  ]}
                >
                  {item}
                </Text>
              </TouchableOpacity>
            )
          )}
        </View>
      </View>

      <View
        style={[
          styles.card,

          {
            backgroundColor:
              isDark
                ? "#0F172A"
                : "white",
          },
        ]}
      >
        <View style={styles.cardHeader}>
          <Ionicons
            name="moon"
            size={22}
            color="#7C3AED"
          />

          <Text
            style={[
              styles.cardTitle,

              {
                color: isDark
                  ? "white"
                  : "#0F172A",
              },
            ]}
          >
            Thème
          </Text>
        </View>

        <View style={styles.optionsRow}>
          {[
            "Clair",
            "Sombre",
          ].map((item) => (
            <TouchableOpacity
              key={item}
              style={[
                styles.optionButton,

                {
                  backgroundColor:
                    theme === item
                      ? "#2563EB"
                      : isDark
                        ? "#1E293B"
                        : "#F1F5F9",
                },
              ]}
              onPress={() =>
                setTheme(item)
              }
            >
              <Text
                style={[
                  styles.optionText,

                  {
                    color:
                      theme === item
                        ? "white"
                        : isDark
                          ? "white"
                          : "#0F172A",
                  },
                ]}
              >
                {item}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <TouchableOpacity
        style={styles.saveButton}
        onPress={
          handleSaveSettings
        }
      >
        <Ionicons
          name="save"
          size={20}
          color="white"
        />

        <Text style={styles.saveText}>
          Sauvegarder
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.deleteButton}
        onPress={handleReset}
      >
        <Ionicons
          name="trash"
          size={20}
          color="white"
        />

        <Text style={styles.deleteText}>
          Supprimer les données
        </Text>
      </TouchableOpacity>

      <Text
        style={[
          styles.footer,

          {
            color: isDark
              ? "#64748B"
              : "#94A3B8",
          },
        ]}
      >
        Game Room Manager v1.0
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    paddingTop: 55,
  },

  header: {
    fontSize: 34,
    fontWeight: "bold",
    marginBottom: 25,
  },

  card: {
    borderRadius: 24,
    padding: 20,
    marginBottom: 20,
  },

  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 18,
  },

  cardTitle: {
    fontSize: 19,
    fontWeight: "700",
    marginLeft: 10,
  },

  input: {
    borderRadius: 16,
    padding: 16,
    fontSize: 16,
  },

  optionsRow: {
    flexDirection: "row",
    gap: 12,
  },

  optionButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 16,
    alignItems: "center",
  },

  optionText: {
    fontSize: 16,
    fontWeight: "700",
  },

  saveButton: {
    backgroundColor: "#2563EB",
    padding: 18,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 10,
    marginTop: 10,
  },

  saveText: {
    color: "white",
    fontSize: 17,
    fontWeight: "bold",
  },

  deleteButton: {
    backgroundColor: "#DC2626",
    padding: 18,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 10,
    marginTop: 15,
  },

  deleteText: {
    color: "white",
    fontSize: 17,
    fontWeight: "bold",
  },

  footer: {
    textAlign: "center",
    marginTop: 35,
    marginBottom: 20,
    fontSize: 14,
  },
});
