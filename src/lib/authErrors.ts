import { FirebaseError } from "firebase/app";

const MESSAGES: Record<string, string> = {
  "auth/invalid-credential": "Incorrect email or password.",
  "auth/wrong-password": "Incorrect email or password.",
  "auth/user-not-found": "Incorrect email or password.",
  "auth/invalid-email": "That email address doesn't look right.",
  "auth/email-already-in-use": "An account with this email already exists. Try signing in.",
  "auth/weak-password": "Password must be at least 6 characters.",
  "auth/too-many-requests": "Too many attempts. Please wait a moment and try again.",
  "auth/network-request-failed": "Network error. Check your connection and try again.",
  "auth/operation-not-allowed": "This way of signing in is switched off right now.",
  "auth/admin-restricted-operation": "This way of signing in is switched off right now.",
  "auth/popup-blocked": "Your browser blocked the sign-in popup. Allow popups and try again.",
};

/** Popup closures are the user's choice, not an error worth showing. */
export const isPopupDismissed = (error: unknown) =>
  error instanceof FirebaseError &&
  (error.code === "auth/popup-closed-by-user" || error.code === "auth/cancelled-popup-request");

/** A friendly message for a Firebase auth error. */
export function authErrorMessage(error: unknown): string {
  if (error instanceof FirebaseError && MESSAGES[error.code]) return MESSAGES[error.code];
  return "Something went wrong. Please try again.";
}
