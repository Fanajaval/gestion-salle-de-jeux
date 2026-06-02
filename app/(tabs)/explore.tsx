import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  ScrollView,
} from "react-native";

import {
  useState,
  useCallback,
} from "react";

import DateTimePicker from "@react-native-community/datetimepicker";

import { useFocusEffect } from "expo-router";
import * as FileSystem from "expo-file-system";
import * as Print from "expo-print";
import * as Sharing from "expo-sharing";

import Ionicons from "@expo/vector-icons/Ionicons";

import {
  loadSessions,
  deleteSessionsByDate,
} from "../../storage/sessionStorage";

import {
  loadSettings,
} from "../../storage/settingsStorage";

export default function ExploreScreen() {
  const [sessions, setSessions] =
    useState<any[]>([]);

  const [currency, setCurrency] =
    useState("Ar");

  const [theme, setTheme] =
    useState("Clair");

  const isDark =
    theme === "Sombre";

  const today = new Date();

  const [selectedDate, setSelectedDate] =
    useState(today);

  const [showPicker, setShowPicker] =
    useState(false);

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

  const formattedDate =
    selectedDate
      .getDate()
      .toString()
      .padStart(2, "0") +
    "/" +
    (
      selectedDate.getMonth() + 1
    )
      .toString()
      .padStart(2, "0") +
    "/" +
    selectedDate.getFullYear();

  const filteredSessions =
    sessions.filter(
      (session) =>
        session.date ===
        formattedDate
    );

  const totalAmount =
    filteredSessions.reduce(
      (sum, session) =>
        sum +
        Number(session.amount),
      0
    );

  const totalPS3 =
    filteredSessions.filter(
      (session) =>
        session.gameType === "PS3"
    ).length;

  const totalPS4 =
    filteredSessions.filter(
      (session) =>
        session.gameType === "PS4"
    ).length;

  const handleDelete =
    () => {
      Alert.alert(
        "Confirmation",
        `Supprimer historique du ${formattedDate} ?`,
        [
          {
            text: "Annuler",
            style: "cancel",
          },

          {
            text: "Supprimer",

            style: "destructive",

            onPress:
              async () => {
                const updated =
                  await deleteSessionsByDate(
                    formattedDate
                  );

                setSessions(
                  updated
                );
              },
          },
        ]
      );
    };
    
    const generatePDF = async () => {
      try {
        const rows = filteredSessions
          .map(
            (item) => `
            <tr>
              <td>${item.gameType}</td>
              <td>${item.duration}</td>
              <td>${item.amount} ${currency}</td>
              <td>${item.time}</td>
            </tr>
          `
          )
          .join("");

        const html = `
          <html>
            <body style="font-family: Arial; padding:20px;">
              <h1>Historique Salle de Jeux</h1>

              <h3>Date : ${formattedDate}</h3>

              <table border="1" cellspacing="0" cellpadding="8" width="100%">
                <tr>
                  <th>Type</th>
                  <th>Durée</th>
                  <th>Montant</th>
                  <th>Heure</th>
                </tr>

                ${rows}
              </table>

              <br/>

              <h3>Total PS3 : ${totalPS3}</h3>
              <h3>Total PS4 : ${totalPS4}</h3>
              <h3>Total Montant : ${totalAmount} ${currency}</h3>
            </body>
          </html>
        `;

        const pdf =
          await Print.printToFileAsync({
            html,
          });

        await Sharing.shareAsync(
          pdf.uri
        );
      } catch {
        Alert.alert(
          "Erreur",
          "Impossible de générer le PDF"
        );
      }
    };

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
            Historique
          </Text>

          <Text
            style={[
              styles.subtitle,

              {
                color: isDark
                  ? "#94A3B8"
                  : "#64748B",
              },
            ]}
          >
            Rechercher les sessions par date
          </Text>
        </View>

        <TouchableOpacity
          style={styles.dateButton}
          onPress={() =>
            setShowPicker(true)
          }
        >
          <Ionicons
            name="calendar-outline"
            size={22}
            color="white"
          />

          <Text
            style={
              styles.dateButtonText
            }
          >
            Choisir une date
          </Text>
        </TouchableOpacity>

        {showPicker && (
          <DateTimePicker
            value={selectedDate}
            mode="date"
            display="default"
            onChange={(
              event,
              date
            ) => {
              setShowPicker(false);

              if (date) {
                setSelectedDate(
                  date
                );
              }
            }}
          />
        )}

        <View
          style={[
            styles.selectedDateCard,

            {
              backgroundColor:
                isDark
                  ? "#0F172A"
                  : "white",
            },
          ]}
        >
          <Ionicons
            name="time-outline"
            size={20}
            color="#2563EB"
          />

          <Text
            style={[
              styles.selectedDateText,

              {
                color: isDark
                  ? "white"
                  : "#0F172A",
              },
            ]}
          >
            {formattedDate}
          </Text>
        </View>

        <View style={styles.statsRow}>
          <View
            style={[
              styles.statCard,

              {
                backgroundColor:
                  isDark
                    ? "#0F172A"
                    : "white",
              },
            ]}
          >
            <Ionicons
              name="cash-outline"
              size={24}
              color="#16A34A"
            />

            <Text
              style={
                styles.statLabel
              }
            >
              Total
            </Text>

            <Text
              style={
                styles.totalAmount
              }
            >
              {totalAmount}
              {" "}
              {currency}
            </Text>
          </View>

          <View
            style={[
              styles.statCard,

              {
                backgroundColor:
                  isDark
                    ? "#0F172A"
                    : "white",
              },
            ]}
          >
            <Ionicons
              name="game-controller-outline"
              size={24}
              color="#2563EB"
            />

            <Text
              style={
                styles.statLabel
              }
            >
              Sessions
            </Text>

            <Text
              style={
                styles.sessionCount
              }
            >
              {
                filteredSessions.length
              }
            </Text>
          </View>
        </View>

        <View style={styles.consoleRow}>
          <View
            style={[
              styles.consoleCard,

              {
                backgroundColor:
                  isDark
                    ? "#0F172A"
                    : "white",
              },
            ]}
          >
            <Text
              style={
                styles.consoleTitle
              }
            >
              PS3
            </Text>

            <Text
              style={
                styles.consoleNumber
              }
            >
              {totalPS3}
            </Text>
          </View>

          <View
            style={[
              styles.consoleCard,

              {
                backgroundColor:
                  isDark
                    ? "#0F172A"
                    : "white",
              },
            ]}
          >
            <Text
              style={
                styles.consoleTitle
              }
            >
              PS4
            </Text>

            <Text
              style={
                styles.consoleNumber
              }
            >
              {totalPS4}
            </Text>
          </View>
        </View>
        <TouchableOpacity
          style={styles.pdfButton}
          onPress={generatePDF}
        >
          <Ionicons
            name="document-text-outline"
            size={20}
            color="white"
          />

          <Text
            style={styles.pdfButtonText}
          >
            Générer PDF
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={
            styles.deleteButton
          }
          onPress={handleDelete}
        >
          <Ionicons
            name="trash-outline"
            size={20}
            color="white"
          />

          <Text
            style={
              styles.deleteButtonText
            }
          >
            Supprimer historique
          </Text>
        </TouchableOpacity>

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
            Sessions trouvées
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
                filteredSessions.length
              }
            </Text>
          </View>
        </View>

        <FlatList
          data={filteredSessions}
          scrollEnabled={false}
          keyExtractor={(item) =>
            item.id
          }
          ListEmptyComponent={
            <View
              style={[
                styles.emptyCard,

                {
                  backgroundColor:
                    isDark
                      ? "#0F172A"
                      : "white",
                },
              ]}
            >
              <Ionicons
                name="document-text-outline"
                size={40}
                color="#64748B"
              />

              <Text
                style={
                  styles.emptyText
                }
              >
                Aucun historique trouvé
              </Text>
            </View>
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
              <View>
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

const styles =
  StyleSheet.create({
    container: {
      flex: 1,
    },

    headerContainer: {
      alignItems: "center",
      marginTop: 60,
      marginBottom: 25,
      paddingHorizontal: 20,
    },

    title: {
      fontSize: 36,
      fontWeight: "bold",
      textAlign: "center",
    },

    subtitle: {
      fontSize: 15,
      marginTop: 8,
      textAlign: "center",
    },

    dateButton: {
      backgroundColor: "#2563EB",
      marginHorizontal: 20,
      paddingVertical: 18,
      borderRadius: 22,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 10,
      marginBottom: 20,
    },

    dateButtonText: {
      color: "white",
      fontSize: 17,
      fontWeight: "bold",
    },

    selectedDateCard: {
      marginHorizontal: 20,
      borderRadius: 22,
      padding: 18,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 10,
      marginBottom: 20,
    },

    selectedDateText: {
      fontSize: 18,
      fontWeight: "bold",
    },

    statsRow: {
      flexDirection: "row",
      justifyContent:
        "space-between",
      marginHorizontal: 20,
      marginBottom: 15,
      gap: 15,
    },

    statCard: {
      flex: 1,
      borderRadius: 24,
      padding: 22,
      alignItems: "center",
    },

    statLabel: {
      fontSize: 15,
      color: "#64748B",
      marginTop: 10,
      marginBottom: 10,
    },

    totalAmount: {
      fontSize: 26,
      fontWeight: "bold",
      color: "#16A34A",
    },

    sessionCount: {
      fontSize: 28,
      fontWeight: "bold",
      color: "#2563EB",
    },

    consoleRow: {
      flexDirection: "row",
      marginHorizontal: 20,
      gap: 15,
      marginBottom: 20,
    },

    consoleCard: {
      flex: 1,
      borderRadius: 22,
      padding: 20,
      alignItems: "center",
    },

    consoleTitle: {
      fontSize: 16,
      color: "#64748B",
      marginBottom: 10,
    },

    consoleNumber: {
      fontSize: 30,
      fontWeight: "bold",
      color: "#2563EB",
    },

    deleteButton: {
      backgroundColor: "#DC2626",
      marginHorizontal: 20,
      paddingVertical: 18,
      borderRadius: 22,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 10,
      marginBottom: 28,
    },
    pdfButton: {
      backgroundColor: "#16A34A",
      marginHorizontal: 20,
      paddingVertical: 18,
      borderRadius: 22,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 10,
      marginBottom: 15,
    },

    pdfButtonText: {
      color: "white",
      fontSize: 17,
      fontWeight: "bold",
    },

    deleteButtonText: {
      color: "white",
      fontSize: 17,
      fontWeight: "bold",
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

    emptyCard: {
      marginHorizontal: 20,
      padding: 40,
      borderRadius: 24,
      alignItems: "center",
      marginTop: 10,
    },

    emptyText: {
      marginTop: 15,
      fontSize: 16,
      color: "#64748B",
      textAlign: "center",
    },
  });