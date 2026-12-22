import { useState, type FormEvent, type ReactNode } from "react";
import { CircleAlert, Lock, Mail } from "lucide-react";
import googleIcon from "@/assets/google.svg";
import {
  authErrorMessage,
  isPopupDismissed,
  signInWithEmail,
  signInWithGoogle,
  signUpWithEmail,
} from "@/lib/auth";

export type AuthMode = "signin" | "signup";

const COPY = {
  signin: { submit: "Sign In", busy: "Signing in…", emailPlaceholder: "you@example.com" },
  signup: {
    submit: "Create account",
    busy: "Creating account…",
    emailPlaceholder: "you@example.com",
  },
} as const;

const inputClass =
  "w-full rounded bg-gray-800 py-2 pl-10 pr-4 text-white placeholder-gray-500 outline-hidden focus:ring-2 focus:ring-emerald-500";

function Field({
  id,
  label,
  icon,
  children,
}: {
  id: string;
  label: string;
  icon: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="space-y-2">
      <label htmlFor={id} className="block text-sm text-gray-400">
        {label}
      </label>
      <div className="relative">
        <div className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-gray-500">
          {icon}
        </div>
        {children}
      </div>
    </div>
  );
}

/**
 * Email/password + Google sign-in. On success Firebase's auth listener
 * (see lib/auth.ts) updates the store, so this form only reports errors.
 */
export default function AuthForm({ mode }: { mode: AuthMode }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const copy = COPY[mode];

  const run = async (action: () => Promise<unknown>) => {
    setError(null);
    setBusy(true);
    try {
      await action();
    } catch (err) {
      if (!isPopupDismissed(err)) setError(authErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    void run(() =>
      mode === "signin" ? signInWithEmail(email, password) : signUpWithEmail(email, password)
    );
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Field id={`${mode}-email`} label="Email" icon={<Mail className="h-5 w-5" />}>
        <input
          id={`${mode}-email`}
          type="email"
          required
          autoComplete="email"
          placeholder={copy.emailPlaceholder}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className={inputClass}
        />
      </Field>

      <Field id={`${mode}-password`} label="Password" icon={<Lock className="h-5 w-5" />}>
        <input
          id={`${mode}-password`}
          type="password"
          required
          minLength={mode === "signup" ? 6 : undefined}
          autoComplete={mode === "signin" ? "current-password" : "new-password"}
          placeholder="••••••••"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className={inputClass}
        />
      </Field>

      {error && (
        <p role="alert" className="flex items-center gap-2 text-sm text-red-400">
          <CircleAlert size={16} className="shrink-0" /> {error}
        </p>
      )}

      <button
        type="submit"
        disabled={busy}
        className="group flex w-full items-center justify-center gap-2 rounded bg-emerald-500 px-4 py-2 text-white transition-colors hover:bg-emerald-600 disabled:opacity-60"
      >
        <span>{busy ? copy.busy : copy.submit}</span>
        {!busy && <span className="transition-transform group-hover:translate-x-1">→</span>}
      </button>

      <button
        type="button"
        disabled={busy}
        onClick={() => void run(signInWithGoogle)}
        className="mt-4 flex w-full items-center justify-center gap-2 rounded bg-white px-4 py-2 text-gray-800 hover:bg-gray-100 disabled:opacity-60"
      >
        <img src={googleIcon} alt="" className="h-5 w-5" />
        <span>Continue with Google</span>
      </button>
    </form>
  );
}
