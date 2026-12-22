import { useState, type FormEvent, type KeyboardEvent } from "react";
import { Link, Navigate, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { Button } from "@/components/sk/Button";
import { PageSkeleton } from "@/components/sk/Skeleton";
import PageTitle from "@/components/sk/PageTitle";
import TextField from "@/components/sk/TextField";
import Keyboard from "@/features/keyboard/Keyboard";
import { usePressedKey } from "@/features/keyboard/usePressedKey";
import {
  authErrorMessage,
  isPopupDismissed,
  sendPasswordReset,
  signInAsGuest,
  signInWithEmail,
  signInWithGoogle,
  signUpWithEmail,
} from "@/lib/auth";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { selectUser, selectUserLoading } from "@/store/slice/userSlice";

const COPY = {
  signin: {
    title: "Welcome back",
    text: "Sign in to race friends, or continue as a guest.",
    submit: "Sign in",
    busy: "Signing in…",
  },
  signup: {
    title: "Create your account",
    text: "All you need is an email and a password of 6 characters or more.",
    submit: "Create account",
    busy: "Creating account…",
  },
  reset: {
    title: "Reset your password",
    text: "Enter your email and we will send you a link to set a new one.",
    submit: "Send link",
    busy: "Sending…",
  },
} as const;

type Mode = keyof typeof COPY;

const toMode = (value: string | null): Mode =>
  value === "signup" || value === "reset" ? value : "signin";

const linkClass = "sk-link flex min-h-sk-size-option items-center";

/**
 * /signin holds sign in, create account and reset password (?mode=).
 * Once someone with an account is in the store, this page sends them on, so the
 * form only reports errors. Guests can stay, to turn into an account.
 */
const SignIn = () => {
  const user = useAppSelector(selectUser);
  const loading = useAppSelector(selectUserLoading);
  const location = useLocation();
  const [params] = useSearchParams();
  const mode = toMode(params.get("mode"));

  if (loading) return <PageSkeleton />;
  const next = (location.state as { from?: string } | null)?.from ?? "/type";
  if (user && !user.isGuest) return <Navigate to={next} replace />;
  return <AuthForm mode={mode} next={next} linkState={location.state} isGuest={!!user} />;
};

function AuthForm({
  mode,
  next,
  linkState,
  isGuest,
}: {
  mode: Mode;
  /** Where to go after signing in. */
  next: string;
  linkState: unknown;
  isGuest: boolean;
}) {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState<"form" | "google" | "guest" | null>(null);
  const busy = pending !== null;
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [inPassword, setInPassword] = useState(false);
  const { pressed, press, release } = usePressedKey();

  const copy = COPY[mode];
  const needsPassword = mode !== "reset";

  const run = async (action: () => Promise<unknown>, from: typeof pending = "form") => {
    setError("");
    setPending(from);
    try {
      await action();
    } catch (err) {
      if (!isPopupDismissed(err)) setError(authErrorMessage(err));
    } finally {
      setPending(null);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      setError("That email address doesn't look right.");
    } else if (mode === "signin") {
      if (password) void run(() => signInWithEmail(email, password));
      else setError("Enter your password.");
    } else if (mode === "signup") {
      if (password.length >= 6) void run(() => signUpWithEmail(email, password, dispatch));
      else setError("Password must be at least 6 characters.");
    } else {
      void run(async () => {
        await sendPasswordReset(email);
        setSentTo(email);
      });
    }
  };

  const continueAsGuest = () =>
    run(async () => {
      await signInAsGuest(dispatch);
      navigate(next, { replace: true });
    }, "guest");

  const intro =
    isGuest && mode === "signup"
      ? "Your races so far come with you. All you need is an email and a password of 6 characters or more."
      : isGuest && mode === "signin"
        ? "You are playing as a guest. To keep your guest races, create an account instead."
        : copy.text;

  // The on-screen keyboard follows the email field only, never the password.
  const showKey = (e: KeyboardEvent) => {
    if (e.key === "Backspace") press("back");
    else if (e.key === "Enter") press("enter");
    else if (e.key.length === 1) press(e.key);
  };

  const switchLink = (to: Mode, label: string) => (
    <Link
      to={to === "signin" ? "/signin" : `/signin?mode=${to}`}
      state={linkState}
      onClick={() => {
        setError("");
        setPassword("");
        setSentTo(null);
      }}
      className={linkClass}
    >
      {label}
    </Link>
  );

  const quiet = needsPassword && inPassword;

  return (
    <div className="flex flex-1 flex-col justify-between gap-sk-lg">
      {mode === "reset" && sentTo ? (
        <div className="flex flex-1 flex-col justify-center gap-6">
          <div role="status" className="animate-sk-rise">
            <PageTitle title="Check your email">
              If {sentTo} has an account, a link to set a new password is on its way.
            </PageTitle>
          </div>
          <div>{switchLink("signin", "Back to sign in")}</div>
        </div>
      ) : (
        <div className="flex flex-1 flex-col justify-center gap-6">
          <PageTitle title={copy.title}>{intro}</PageTitle>
          <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-5">
            <div className="grid grid-cols-[repeat(auto-fit,minmax(min(300px,100%),1fr))] gap-x-5 gap-y-[18px]">
              <TextField
                id="email"
                label="Email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setError("");
                }}
                onKeyDown={showKey}
                aria-describedby="auth-note"
              />
              {needsPassword && (
                <TextField
                  id="password"
                  label="Password"
                  type="password"
                  autoComplete={mode === "signin" ? "current-password" : "new-password"}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setError("");
                  }}
                  onFocus={() => {
                    setInPassword(true);
                    release();
                  }}
                  onBlur={() => setInPassword(false)}
                  aria-describedby="auth-note"
                />
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3.5">
              <div className="flex flex-wrap gap-sk-sm">
                <Button type="submit" variant="accent" busy={pending === "form"} disabled={busy}>
                  {pending === "form" ? copy.busy : copy.submit}
                </Button>
                {needsPassword && (
                  <Button
                    busy={pending === "google"}
                    disabled={busy}
                    onClick={() => void run(() => signInWithGoogle(dispatch), "google")}
                  >
                    Continue with Google
                  </Button>
                )}
                {needsPassword && !isGuest && (
                  <Button
                    busy={pending === "guest"}
                    disabled={busy}
                    onClick={() => void continueAsGuest()}
                  >
                    Continue as guest
                  </Button>
                )}
              </div>
              <div className="flex flex-wrap gap-x-6 gap-y-1">
                {mode === "signin" ? (
                  <>
                    {switchLink("reset", "Forgot password?")}
                    {switchLink("signup", "Create an account")}
                  </>
                ) : (
                  switchLink("signin", "Sign in instead")
                )}
              </div>
            </div>

            <p
              id="auth-note"
              role={error ? "alert" : undefined}
              className={`min-h-[25px] ${error ? "text-sk-ink-error" : "text-sk-ink-muted"}`}
            >
              {error || (quiet ? "The keyboard goes quiet while you type your password." : "")}
            </p>
          </form>
        </div>
      )}
      <Keyboard pressed={pressed} dimmed={quiet} />
    </div>
  );
}

export default SignIn;
