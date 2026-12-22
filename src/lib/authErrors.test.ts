import { FirebaseError } from "firebase/app";
import { describe, expect, it } from "vitest";
import { authErrorMessage, isPopupDismissed } from "./authErrors";

const firebaseError = (code: string) => new FirebaseError(code, "raw firebase message");

describe("authErrorMessage", () => {
  it("gives the same message for wrong password and unknown user", () => {
    // Don't reveal which emails have accounts.
    expect(authErrorMessage(firebaseError("auth/wrong-password"))).toBe(
      authErrorMessage(firebaseError("auth/user-not-found"))
    );
  });

  it("maps known codes to friendly messages", () => {
    expect(authErrorMessage(firebaseError("auth/email-already-in-use"))).toMatch(/already exists/);
    expect(authErrorMessage(firebaseError("auth/weak-password"))).toMatch(/6 characters/);
  });

  it("falls back to a generic message without leaking raw errors", () => {
    expect(authErrorMessage(firebaseError("auth/something-new"))).toBe(
      "Something went wrong. Please try again."
    );
    expect(authErrorMessage(new Error("boom"))).toBe("Something went wrong. Please try again.");
  });
});

describe("isPopupDismissed", () => {
  it("is true only when the user closed the popup", () => {
    expect(isPopupDismissed(firebaseError("auth/popup-closed-by-user"))).toBe(true);
    expect(isPopupDismissed(firebaseError("auth/cancelled-popup-request"))).toBe(true);
    expect(isPopupDismissed(firebaseError("auth/popup-blocked"))).toBe(false);
    expect(isPopupDismissed(new Error("x"))).toBe(false);
  });
});
