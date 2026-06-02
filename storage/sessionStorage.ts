import AsyncStorage from "@react-native-async-storage/async-storage";

const STORAGE_KEY = "game_sessions";

export const saveSessions = async (
  sessions: any[]
) => {
  try {
    await AsyncStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(sessions)
    );
  } catch (error) {
    console.log(error);
  }
};

export const loadSessions = async () => {
  try {
    const data =
      await AsyncStorage.getItem(
        STORAGE_KEY
      );

    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.log(error);
    return [];
  }
};

export const deleteSessionsByDate =
  async (date: string) => {
    const sessions =
      await loadSessions();

    const updated =
      sessions.filter(
        (session: any) =>
          session.date !== date
      );

    await saveSessions(updated);

    return updated;
  };

export const clearAllSessions =
  async () => {
    await AsyncStorage.removeItem(
      STORAGE_KEY
    );
  };