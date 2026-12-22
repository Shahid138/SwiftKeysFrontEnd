import {
  createUserWithEmailAndPassword,
  EmailAuthProvider,
  GoogleAuthProvider,
  linkWithCredential,
  linkWithPopup,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInAnonymously,
  signInWithCredential,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut as firebaseSignOut,
  updateProfile,
  type User as FirebaseUser,
} from "firebase/auth";
import { FirebaseError } from "firebase/app";
import { auth, googleProvider } from "@/firebase/firebase";
import { setUser, type User } from "@/store/slice/userSlice";
import type { AppDispatch } from "@/store/store";

export { authErrorMessage, isPopupDismissed } from "./authErrors";

/** The same guest always gets the same name, because it comes from their id. */
export function guestName(uid: string): string {
  let hash = 0;
  for (const char of uid) hash = (hash * 31 + char.charCodeAt(0)) % 9000;
  return `Guest ${1000 + hash}`;
}

const toUser = (user: FirebaseUser): User => ({
  name: user.displayName || user.email?.split("@")[0] || "User",
  email: user.email ?? "",
  isGuest: user.isAnonymous,
  hasPassword: user.providerData.some((p) => p.providerId === "password"),
});

/**
 * Keeps the Redux user in sync with Firebase: sign-in, sign-up and sign-out
 * only talk to Firebase, and this listener reacts to the result.
 */
export function listenToAuthChanges(dispatch: AppDispatch) {
  return onAuthStateChanged(auth, (user) => {
    if (user) void showUser(user, dispatch);
    else dispatch(setUser(null));
  });
}

/** Saves a name with Firebase. The new token carries it, and that is what the race server reads. */
async function saveName(user: FirebaseUser, displayName: string) {
  await updateProfile(user, { displayName });
  await user.getIdToken(true);
}

/** Puts the user in the store. New guests get a name first, so they never race without one. */
async function showUser(user: FirebaseUser, dispatch: AppDispatch) {
  if (user.isAnonymous && !user.displayName) {
    await saveName(user, guestName(user.uid)).catch(() => {}); // the server has a fallback name
  }
  if (auth.currentUser === user) dispatch(setUser(toUser(user)));
}

/** The signed-in guest, if there is one. Linking an account to them keeps their races. */
const currentGuest = () => (auth.currentUser?.isAnonymous ? auth.currentUser : null);

export async function signInAsGuest(dispatch: AppDispatch) {
  const { user } = await signInAnonymously(auth);
  await showUser(user, dispatch);
}

export const signInWithEmail = (email: string, password: string) =>
  signInWithEmailAndPassword(auth, email, password);

export async function signUpWithEmail(email: string, password: string, dispatch: AppDispatch) {
  const guest = currentGuest();
  if (!guest) return void (await createUserWithEmailAndPassword(auth, email, password));
  await linkWithCredential(guest, EmailAuthProvider.credential(email, password));
  await finishLinking(guest, dispatch);
}

export async function signInWithGoogle(dispatch: AppDispatch) {
  const guest = currentGuest();
  if (!guest) return void (await signInWithPopup(auth, googleProvider));
  try {
    await linkWithPopup(guest, googleProvider);
  } catch (err) {
    // This Google account already plays here, so switch to it instead.
    const known = err instanceof FirebaseError && err.code === "auth/credential-already-in-use";
    const credential = known ? GoogleAuthProvider.credentialFromError(err) : null;
    if (!credential) throw err;
    await signInWithCredential(auth, credential);
    return;
  }
  await finishLinking(guest, dispatch);
}

/** The auth listener does not fire when a guest becomes an account, so update the store here. */
async function finishLinking(user: FirebaseUser, dispatch: AppDispatch) {
  const googleName = user.providerData.find((p) => p.displayName)?.displayName;
  if (googleName && user.displayName === guestName(user.uid)) await saveName(user, googleName);
  else await user.getIdToken(true);
  dispatch(setUser(toUser(user)));
}

export const sendPasswordReset = (email: string) => sendPasswordResetEmail(auth, email);

/** Renames the signed-in user. The auth listener does not fire for this, so update the store here. */
export async function renameUser(name: string, dispatch: AppDispatch) {
  const user = auth.currentUser;
  if (!user) throw new Error("Not signed in");
  await saveName(user, name);
  dispatch(setUser(toUser(user)));
}

export const signOut = () => firebaseSignOut(auth);
