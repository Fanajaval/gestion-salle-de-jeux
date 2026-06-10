import AsyncStorage from "@react-native-async-storage/async-storage";
import { doc, getDoc, onSnapshot, setDoc } from "firebase/firestore";
import { db } from "../firebaseConfig";

const STORAGE_KEY = "game_sessions";
const FIRESTORE_DOC_ID = "game_sessions_data";
const FIRESTORE_COLLECTION = "data";
const SYNC_PENDING_KEY = "sync_pending_sessions";

// Check if we need to sync and do it
const trySyncToFirebase = async (sessions: any[]) => {
  try {
    await setDoc(doc(db, FIRESTORE_COLLECTION, FIRESTORE_DOC_ID), {
      sessions,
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

// Save sessions - ALWAYS saves locally first, then tries Firebase
export const saveSessions = async (sessions: any[]) => {
  try {
    // Save locally FIRST - this always works offline
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(sessions));
    
    // Try to sync to Firebase (will fail gracefully if offline)
    trySyncToFirebase(sessions);
    
  } catch (error) {
    console.log("Error saving sessions locally:", error);
  }
};

// Try to sync any pending changes when app starts
export const trySyncPendingChanges = async () => {
  try {
    const isPending = await AsyncStorage.getItem(SYNC_PENDING_KEY);
    if (isPending === "true") {
      const sessions = await loadSessions(false); // Load from local
      await trySyncToFirebase(sessions);
    }
  } catch (error) {
    console.log("Error syncing pending changes:", error);
  }
};

// Load sessions - tries Firebase first, then falls back to local
export const loadSessions = async (loadFromFirebase: boolean = true) => {
  try {
    if (loadFromFirebase) {
      const docSnap = await getDoc(
        doc(db, FIRESTORE_COLLECTION, FIRESTORE_DOC_ID),
      );
      if (docSnap.exists()) {
        const data = docSnap.data();
        const sessions = data.sessions || [];
        // Also save locally for offline use
        await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(sessions));
        return sessions;
      }
    }

    // Fall back to local storage
    const data = await AsyncStorage.getItem(STORAGE_KEY);

    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.log("Error loading sessions:", error);
    // Fall back to local storage
    const data = await AsyncStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  }
};

// Real-time listener for sessions - auto-updates when data changes on Firebase
export const listenToSessions = (onUpdate: (sessions: any[]) => void) => {
  const docRef = doc(db, FIRESTORE_COLLECTION, FIRESTORE_DOC_ID);
  return onSnapshot(
    docRef,
    async (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        const sessions = data.sessions || [];
        // Save locally
        await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(sessions));
        onUpdate(sessions);
      }
    },
    (error) => {
      console.log("Error listening to sessions:", error);
    },
  );
};

export const deleteSessionsByDate = async (date: string) => {
  const sessions = await loadSessions(false); // Load from local

  const updated = sessions.filter((session: any) => session.date !== date);

  await saveSessions(updated);

  return updated;
};

export const clearAllSessions = async () => {
  await AsyncStorage.removeItem(STORAGE_KEY);
  // Also try to clear Firebase
  try {
    await setDoc(doc(db, FIRESTORE_COLLECTION, FIRESTORE_DOC_ID), {
      sessions: [],
      updatedAt: new Date(),
    });
    await AsyncStorage.removeItem(SYNC_PENDING_KEY);
  } catch (error) {
    console.log("Error clearing Firebase sessions:", error);
    await AsyncStorage.setItem(SYNC_PENDING_KEY, "true");
  }
};
