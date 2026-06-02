import AsyncStorage from "@react-native-async-storage/async-storage";

const SETTINGS_KEY = "app_settings";

export const saveSettings = async (
  settings: any
) => {
  try {
    await AsyncStorage.setItem(
      SETTINGS_KEY,
      JSON.stringify(settings)
    );
  } catch (error) {
    console.log(error);
  }
};

export const loadSettings = async () => {
  try {
    const data =
      await AsyncStorage.getItem(
        SETTINGS_KEY
      );

    return data
      ? JSON.parse(data)
      : {
          roomName: "Game Room",
          currency: "Ar",
          theme: "Clair",
        };
  } catch (error) {
    console.log(error);

    return {
      roomName: "Game Room",
      currency: "Ar",
      theme: "Clair",
    };
  }
};