import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth, signInWithPopup, GoogleAuthProvider } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getFirestore, doc, getDoc, setDoc, updateDoc, increment } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyDWEtwu2lbObPLJ9QbHHz_9iWTPzZm0hw0",
  authDomain: "arcade-146c7.firebaseapp.com",
  projectId: "arcade-146c7",
  storageBucket: "arcade-146c7.firebasestorage.app",
  messagingSenderId: "532784151052",
  appId: "1:532784151052:web:aa4f4b1125469f79238c29",
  measurementId: "G-8QZMSJGJMY"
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

import { onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { onSnapshot } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const loginBtn = document.getElementById("google-login-btn");
const ticketCountEl = document.getElementById("ticket-count");

// Handle button click for log in/out
if (loginBtn) {
  loginBtn.addEventListener("click", () => {
    if (auth.currentUser) {
      signOut(auth).catch(err => console.error("Sign-out error:", err));
    } else {
      signInPlayer();
    }
  });
}

// Global Auth listener to update button UI & track tickets
onAuthStateChanged(auth, (user) => {
  if (user) {
    loginBtn.textContent = `Log Out (${user.displayName})`;
    
    // Set up a real-time listener for this user's tickets
    const playerRef = doc(db, "users", user.uid);
    onSnapshot(playerRef, (docSnap) => {
      if (docSnap.exists()) {
        ticketCountEl.textContent = docSnap.data().tickets;
      }
    });
  } else {
    loginBtn.textContent = "Log In with Google";
    ticketCountEl.textContent = "0"; // Reset counter if logged out
  }
});