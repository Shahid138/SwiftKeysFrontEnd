import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut as firebaseSignOut,
  updateProfile,
  type User as FirebaseUser,
} from "firebase/auth";
import { auth, googleProvider } from "@/firebase/firebase";
import { setUser, type User } from "@/store/slice/userSlice";
import type { AppDispatch } from "@/store/store";

export { authErrorMessage, isPopupDismissed } from "./authErrors";

const toUser = (user: FirebaseUser): User => ({
  name: user.displayName || user.email?.split("@")[0] || "User",
  email: user.email ?? "",
  hasPassword: user.providerData.some((p) => p.providerId === "password"),
});

/**
 * Keeps the Redux user in sync with Firebase: sign-in, sign-up and sign-out
 * only talk to Firebase, and this listener reacts to the result.
 */
export function listenToAuthChanges(dispatch: AppDispatch) {
  return onAuthStateChanged(auth, (user) => dispatch(setUser(user ? toUser(user) : null)));
}

export const signInWithEmail = (email: string, password: string) =>
  signInWithEmailAndPassword(auth, email, password);

export const signUpWithEmail = (email: string, password: string) =>
  createUserWithEmailAndPassword(auth, email, password);

export const signInWithGoogle = () => signInWithPopup(auth, googleProvider);

export const sendPasswordReset = (email: string) => sendPasswordResetEmail(auth, email);

/** Renames the signed-in user. The auth listener does not fire for this, so update the store here. */
export async function renameUser(name: string, dispatch: AppDispatch) {
  const user = auth.currentUser;
  if (!user) throw new Error("Not signed in");
  await updateProfile(user, { displayName: name });
  dispatch(setUser(toUser(user)));
}

export const signOut = () => firebaseSignOut(auth);
