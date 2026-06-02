import { useCallback, useState } from "react";

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  ScrollView,
} from "react-native";

import { Picker } from "@react-native-picker/picker";

import { useFocusEffect } from "expo-router";

import Ionicons from "@expo/vector-icons/Ionicons";

import {
  saveSessions,
  loadSessions,
} from "../../storage/sessionStorage";

import {
  loadSettings,
} from "../../storage/settingsStorage";

export default function HomeScreen() {
  const [gameType, setGameType] =
    useState("");

  const [duration, setDuration] =
    useState("");

  const [amount, setAmount] =
    useState("");

  const [sessions, setSessions] =
    useState<any[]>([]);

  const [roomName, setRoomName] =
    useState("Game Room");

  const [currency, setCurrency] =
    useState("Ar");

  const [theme, setTheme] =
    useState("Clair");

  const isDark =
    theme === "Sombre";

  const now = new Date();

  const todayDate =
    now.getDate().toString().padStart(2, "0") +
    "/" +
    (now.getMonth() + 1)
      .toString()
      .padStart(2, "0") +
    "/" +
    now.getFullYear();

  useFocusEffect(
    useCallback(() => {
      const fetchData =
        async () => {
          const storedSessions =
            await loadSessions();

          setSessions(
            storedSessions
          );

          const settings =
            await loadSettings();

          setRoomName(
            settings.roomName
          );

          setCurrency(
            settings.currency
          );

          setTheme(
            settings.theme
          );
        };

      fetchData();
    }, [])
  );

  const addSession =
    async () => {
      if (
        !gameType ||
        !duration ||
        !amount
      ) {
        return;
      }

      const currentTime =
        new Date();

      const formattedTime =
        currentTime
          .getHours()
          .toString()
          .padStart(2, "0") +
        ":" +
        currentTime
          .getMinutes()
          .toString()
          .padStart(2, "0");

      const newSession = {
        id: Date.now().toString(),
        gameType,
        duration,
        amount,
        date: todayDate,
        time: formattedTime,
      };

      const updatedSessions = [
        ...sessions,
        newSession,
      ];

      setSessions(updatedSessions);

      await saveSessions(
        updatedSessions
      );

      setGameType("");
      setDuration("");
      setAmount("");
    };

  const todaySessions =
    sessions.filter(
      (session) =>
        session.date === todayDate
    );

  const totalAmount =
    todaySessions.reduce(
      (sum, session) =>
        sum +
        Number(session.amount),
      0
    );

  return (
    <View
      style={[
        styles.container,

        {
          backgroundColor:
            isDark
              ? "#020617"
              : "#F8FAFC",
        },
      ]}
    >
      <ScrollView
        showsVerticalScrollIndicator={
          false
        }
        contentContainerStyle={{
          paddingBottom: 120,
        }}
      >
        <View style={styles.headerContainer}>
          <Text
            style={[
              styles.title,

              {
                color: isDark
                  ? "white"
                  : "#0F172A",
              },
            ]}
          >
            {roomName}
          </Text>

          <Text
            style={[
              styles.dateText,

              {
                color: isDark
                  ? "#94A3B8"
                  : "#64748B",
              },
            ]}
          >
            {todayDate}
          </Text>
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
          <View style={styles.inputGroup}>
            <Text
              style={[
                styles.label,

                {
                  color: isDark
                    ? "white"
                    : "#0F172A",
                },
              ]}
            >
              Type de jeu
            </Text>

            <View
              style={[
                styles.pickerContainer,

                {
                  backgroundColor:
                    isDark
                      ? "#1E293B"
                      : "#F1F5F9",
                },
              ]}
            >
              <Picker
                selectedValue={
                  gameType
                }
                onValueChange={(
                  itemValue
                ) =>
                  setGameType(
                    itemValue
                  )
                }
                dropdownIconColor={
                  isDark
                    ? "white"
                    : "black"
                }
                style={{
                  color: isDark
                    ? "white"
                    : "#0F172A",
                }}
              >
                <Picker.Item
                  label="Choisir"
                  value=""
                />

                <Picker.Item
                  label="PS3"
                  value="PS3"
                />

                <Picker.Item
                  label="PS4"
                  value="PS4"
                />
              </Picker>
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text
              style={[
                styles.label,

                {
                  color: isDark
                    ? "white"
                    : "#0F172A",
                },
              ]}
            >
              Durée
            </Text>

            <View
              style={[
                styles.pickerContainer,

                {
                  backgroundColor:
                    isDark
                      ? "#1E293B"
                      : "#F1F5F9",
                },
              ]}
            >
              <Picker
                selectedValue={
                  duration
                }
                onValueChange={(
                  itemValue
                ) =>
                  setDuration(
                    itemValue
                  )
                }
                dropdownIconColor={
                  isDark
                    ? "white"
                    : "black"
                }
                style={{
                  color: isDark
                    ? "white"
                    : "#0F172A",
                }}
              >
                <Picker.Item
                  label="Choisir"
                  value=""
                />

                <Picker.Item
                  label="10 min"
                  value="10 min"
                />

                <Picker.Item
                  label="15 min"
                  value="15 min"
                />

                <Picker.Item
                  label="30 min"
                  value="30 min"
                />

                <Picker.Item
                  label="45 min"
                  value="45 min"
                />

                <Picker.Item
                  label="60 min"
                  value="60 min"
                />

                <Picker.Item
                  label="1h"
                  value="1h"
                />
              </Picker>
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text
              style={[
                styles.label,

                {
                  color: isDark
                    ? "white"
                    : "#0F172A",
                },
              ]}
            >
              Montant
            </Text>

            <TextInput
              placeholder="Entrer montant"
              placeholderTextColor={
                isDark
                  ? "#94A3B8"
                  : "#64748B"
              }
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
              keyboardType="numeric"
              value={amount}
              onChangeText={setAmount}
            />
          </View>

          <TouchableOpacity
            style={styles.addButton}
            onPress={addSession}
          >
            <Ionicons
              name="add"
              size={24}
              color="white"
            />

            <Text
              style={
                styles.addButtonText
              }
            >
              Ajouter une session
            </Text>
          </TouchableOpacity>
        </View>

        <View
          style={[
            styles.totalCard,

            {
              backgroundColor:
                isDark
                  ? "#0F172A"
                  : "white",
            },
          ]}
        >
          <Text
            style={[
              styles.totalLabel,

              {
                color: isDark
                  ? "#94A3B8"
                  : "#64748B",
              },
            ]}
          >
            Total du jour
          </Text>

          <Text style={styles.totalAmount}>
            {totalAmount}
            {" "}
            {currency}
          </Text>
        </View>

        <View
          style={
            styles.sectionHeader
          }
        >
          <Text
            style={[
              styles.sectionTitle,

              {
                color: isDark
                  ? "white"
                  : "#0F172A",
              },
            ]}
          >
            Sessions du jour
          </Text>

          <View
            style={
              styles.badge
            }
          >
            <Text
              style={
                styles.badgeText
              }
            >
              {
                todaySessions.length
              }
            </Text>
          </View>
        </View>

        <FlatList
          data={todaySessions}
          scrollEnabled={false}
          keyExtractor={(item) =>
            item.id
          }
          renderItem={({
            item,
          }) => (
            <View
              style={[
                styles.sessionCard,

                {
                  backgroundColor:
                    isDark
                      ? "#0F172A"
                      : "white",
                },
              ]}
            >
              <View
                style={
                  styles.leftContent
                }
              >
                <View
                  style={
                    styles.gameBadge
                  }
                >
                  <Text
                    style={
                      styles.gameBadgeText
                    }
                  >
                    {
                      item.gameType
                    }
                  </Text>
                </View>

                <Text
                  style={
                    styles.sessionDuration
                  }
                >
                  {
                    item.duration
                  }
                </Text>
              </View>

              <View
                style={
                  styles.sessionRight
                }
              >
                <Text
                  style={
                    styles.sessionAmount
                  }
                >
                  {item.amount}
                  {" "}
                  {currency}
                </Text>

                <View
                  style={
                    styles.timeContainer
                  }
                >
                  <Ionicons
                    name="time-outline"
                    size={14}
                    color="#64748B"
                  />

                  <Text
                    style={
                      styles.sessionTime
                    }
                  >
                    {item.time}
                  </Text>
                </View>
              </View>
            </View>
          )}
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  headerContainer: {
    alignItems: "center",
    marginBottom: 28,
    marginTop: 60,
  },

  title: {
    fontSize: 36,
    fontWeight: "bold",
    textAlign: "center",
  },

  dateText: {
    fontSize: 16,
    marginTop: 8,
    textAlign: "center",
  },

  card: {
    borderRadius: 28,
    padding: 22,
    marginHorizontal: 20,
    marginBottom: 22,
  },

  inputGroup: {
    marginBottom: 18,
  },

  label: {
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 10,
  },

  pickerContainer: {
    borderRadius: 18,
    overflow: "hidden",
  },

  input: {
    borderRadius: 18,
    padding: 18,
    fontSize: 16,
  },

  addButton: {
    backgroundColor: "#2563EB",
    paddingVertical: 18,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 10,
    marginTop: 10,
  },

  addButtonText: {
    color: "white",
    fontSize: 17,
    fontWeight: "bold",
  },

  totalCard: {
    borderRadius: 28,
    padding: 28,
    marginHorizontal: 20,
    marginBottom: 25,
    alignItems: "center",
  },

  totalLabel: {
    fontSize: 15,
    marginBottom: 8,
  },

  totalAmount: {
    fontSize: 40,
    fontWeight: "bold",
    color: "#16A34A",
  },

  sectionHeader: {
    marginHorizontal: 20,
    marginBottom: 18,
    flexDirection: "row",
    justifyContent:
      "space-between",
    alignItems: "center",
  },

  sectionTitle: {
    fontSize: 24,
    fontWeight: "bold",
  },

  badge: {
    backgroundColor: "#2563EB",
    minWidth: 34,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 10,
  },

  badgeText: {
    color: "white",
    fontWeight: "bold",
    fontSize: 15,
  },

  sessionCard: {
    borderRadius: 24,
    padding: 18,
    marginHorizontal: 20,
    marginBottom: 15,
    flexDirection: "row",
    justifyContent:
      "space-between",
    alignItems: "center",
  },

  leftContent: {
    flexDirection: "column",
  },

  gameBadge: {
    backgroundColor: "#2563EB",
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 14,
    alignSelf: "flex-start",
    marginBottom: 10,
  },

  gameBadgeText: {
    color: "white",
    fontWeight: "bold",
    fontSize: 14,
  },

  sessionDuration: {
    fontSize: 15,
    color: "#64748B",
  },

  sessionRight: {
    alignItems: "flex-end",
  },

  sessionAmount: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#16A34A",
  },

  timeContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 8,
    gap: 4,
  },

  sessionTime: {
    fontSize: 14,
    color: "#64748B",
  },
});