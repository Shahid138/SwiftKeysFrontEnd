import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut as firebaseSignOut,
} from "firebase/auth";
import { auth, googleProvider } from "@/firebase/firebase";
import { setActiveUser, setUserLogOutState } from "@/store/slice/userSlice";
import type { AppDispatch } from "@/store/store";

export { authErrorMessage, isPopupDismissed } from "./authErrors";

/**
 * Keeps the Redux user in sync with Firebase. This is the single place that
 * writes the user to the store: sign-in, sign-up and sign-out only talk to
 * Firebase, and this listener reacts to the result.
 */
export function listenToAuthChanges(dispatch: AppDispatch) {
  return onAuthStateChanged(auth, (user) => {
    if (user) {
      dispatch(
        setActiveUser({
          userName: user.displayName || user.email?.split("@")[0] || "User",
          userEmail: user.email,
        })
      );
    } else {
      dispatch(setUserLogOutState());
    }
  });
}

export const signInWithEmail = (email: string, password: string) =>
  signInWithEmailAndPassword(auth, email, password);

export const signUpWithEmail = (email: string, password: string) =>
  createUserWithEmailAndPassword(auth, email, password);

export const signInWithGoogle = () => signInWithPopup(auth, googleProvider);

export const signOut = () => firebaseSignOut(auth);
