import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth, signInWithPopup, GoogleAuthProvider } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getFirestore, doc, getDoc, setDoc, updateDoc, increment } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "arcade-146c7.firebaseapp.com",
  projectId: "arcade-146c7",
  storageBucket: "arcade-146c7.firebasestorage.app",
  messagingSenderId: "532784151052",
  appId: "YOUR_APP_ID"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);

export async function signInPlayer() {
  const provider = new GoogleAuthProvider();
  try {
    const result = await signInWithPopup(auth, provider);
    const user = result.user;

    const playerRef = doc(db, "users", user.uid);
    const playerDoc = await getDoc(playerRef);

    if (!playerDoc.exists()) {
      await setDoc(playerRef, { tickets: 50 });
    }
    console.log("Logged in:", user.displayName);
  } catch (error) {
    console.error("Sign-in failed", error);
  }
}

// Award tickets after a finished game
export async function finishGameAndAwardTickets(ticketsWon) {
  const user = auth.currentUser;
  if (!user) return;

  const playerRef = doc(db, "users", user.uid);
  try {
    await updateDoc(playerRef, {
      tickets: increment(ticketsWon)
    });
  } catch (error) {
    console.error("Error awarding tickets", error);
  }
}
