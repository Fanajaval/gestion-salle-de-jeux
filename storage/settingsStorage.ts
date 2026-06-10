import AsyncStorage from "@react-native-async-storage/async-storage";
import { doc, getDoc, onSnapshot, setDoc } from "firebase/firestore";
import { db } from "../firebaseConfig";

const SETTINGS_KEY = "app_settings";
const FIRESTORE_DOC_ID = "app_settings_data";
const FIRESTORE_COLLECTION = "data";
const SYNC_PENDING_KEY = "sync_pending_settings";

// Check if we need to sync and do it
const trySyncToFirebase = async (settings: any) => {
  try {
    await setDoc(doc(db, FIRESTORE_COLLECTION, FIRESTORE_DOC_ID), {
      settings,
      updatedAt: new Date(),
    });
    // Clear pending flag if sync succeeds
    await AsyncStorage.removeItem(SYNC_PENDING_KEY);
    return true;
  } catch (error) {
    console.log("Firebase sync failed, will retry later:", error);
    // Mark that we need to sync later
    await AsyncStorage.setItem(SYNC_PENDING_KEY, "true");
    return false;
  }
};

// Save settings - ALWAYS saves locally first, then tries Firebase
export const saveSettings = async (settings: any) => {
  try {
    // Save locally FIRST - this always works offline
    await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    
    // Try to sync to Firebase (will fail gracefully if offline)
    trySyncToFirebase(settings);
    
  } catch (error) {
    console.log("Error saving settings locally:", error);
  }
};

// Try to sync any pending changes when app starts
export const trySyncPendingSettings = async () => {
  try {
    const isPending = await AsyncStorage.getItem(SYNC_PENDING_KEY);
    if (isPending === "true") {
      const settings = await loadSettings(false); // Load from local
      await trySyncToFirebase(settings);
    }
  } catch (error) {
    console.log("Error syncing pending settings:", error);
  }
};

// Load settings - tries Firebase first, then falls back to local
export const loadSettings = async (loadFromFirebase: boolean = true) => {
  try {
    if (loadFromFirebase) {
      const docSnap = await getDoc(
        doc(db, FIRESTORE_COLLECTION, FIRESTORE_DOC_ID),
      );
      if (docSnap.exists()) {
        const data = docSnap.data();
        const settings = data.settings || {
          roomName: "Game Room",
          currency: "Ar",
          theme: "Clair",
        };
        // Also save locally for offline use
        await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
        return settings;
      }
    }

    // Fall back to local storage
    const data = await AsyncStorage.getItem(SETTINGS_KEY);

    return data
      ? JSON.parse(data)
      : {
          roomName: "Game Room",
          currency: "Ar",
          theme: "Clair",
        };
  } catch (error) {
    console.log("Error loading settings:", error);
    // Fall back to local storage
    const data = await AsyncStorage.getItem(SETTINGS_KEY);
    return data
      ? JSON.parse(data)
      : {
          roomName: "Game Room",
          currency: "Ar",
          theme: "Clair",
        };
  }
};

// Real-time listener for settings - auto-updates when data changes on Firebase
export const listenToSettings = (onUpdate: (settings: any) => void) => {
  const docRef = doc(db, FIRESTORE_COLLECTION, FIRESTORE_DOC_ID);
  return onSnapshot(
    docRef,
    async (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        const settings = data.settings || {
          roomName: "Game Room",
          currency: "Ar",
          theme: "Clair",
        };
        // Save locally
        await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
        onUpdate(settings);
      }
    },
    (error) => {
      console.log("Error listening to settings:", error);
    },
  );
};
