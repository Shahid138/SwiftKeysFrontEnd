import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/sk/Button";
import Dialog from "@/components/sk/Dialog";
import { authErrorMessage, signOut } from "@/lib/auth";
import { useAppSelector } from "@/store/hooks";
import { selectUser } from "@/store/slice/userSlice";

export default function LogOutDialog({ onClose }: { onClose: () => void }) {
  const navigate = useNavigate();
  const isGuest = useAppSelector(selectUser)?.isGuest;
  const [error, setError] = useState("");

  const [busy, setBusy] = useState(false);

  const logOut = async () => {
    setBusy(true);
    setError("");
    try {
      await signOut(); // the auth listener clears the store
      onClose();
      navigate("/logged-out", { replace: true });
    } catch (err) {
      setError(authErrorMessage(err));
      setBusy(false);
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
        {isGuest
          ? "You can't get back into a guest profile, so your list of races will be lost. Create an account first to keep it. Your test results stay saved on this device."
          : "Your test results stay saved on this device. You need to sign in again to race friends."}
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
        <Button variant="danger" busy={busy} onClick={() => void logOut()}>
          Log out
        </Button>
      </div>
    </Dialog>
  );
}
