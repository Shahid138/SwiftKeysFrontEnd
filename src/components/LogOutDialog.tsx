import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/sk/Button";
import Dialog from "@/components/sk/Dialog";
import { authErrorMessage, signOut } from "@/lib/auth";

export default function LogOutDialog({ onClose }: { onClose: () => void }) {
  const navigate = useNavigate();
  const [error, setError] = useState("");

  const logOut = async () => {
    try {
      await signOut(); // the auth listener clears the store
      onClose();
      navigate("/logged-out", { replace: true });
    } catch (err) {
      setError(authErrorMessage(err));
    }
  };

  return (
    <Dialog
      role="alertdialog"
      labelledBy="log-out-title"
      describedBy="log-out-text"
      onClose={onClose}
    >
      <h2 id="log-out-title" className="text-sk-heading font-semibold">
        Log out of SwiftKeys?
      </h2>
      <p id="log-out-text" className="mt-2.5 mb-6 text-sk-ink-muted">
        Your test results stay saved on this device. You need to sign in again to race friends.
      </p>
      {error && (
        <p role="alert" className="mb-4 text-sk-ink-error">
          {error}
        </p>
      )}
      <div className="flex flex-wrap justify-end gap-sk-sm">
        <Button data-autofocus onClick={onClose}>
          Stay signed in
        </Button>
        <Button variant="danger" onClick={() => void logOut()}>
          Log out
        </Button>
      </div>
    </Dialog>
  );
}
