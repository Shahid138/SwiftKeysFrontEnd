import { useState, type FormEvent, type ReactNode } from "react";
import LogOutDialog from "@/components/LogOutDialog";
import { Button, ButtonLink } from "@/components/sk/Button";
import { OptionGroup, Switch } from "@/components/sk/Option";
import TextField from "@/components/sk/TextField";
import { appearanceStore, updateAppearance, type Theme } from "@/features/appearance";
import KeyboardPicker from "@/features/keyboard/KeyboardPicker";
import {
  clearHistory,
  HISTORY_LIMIT,
  historyStore,
  settingsStore,
  updateSettings,
} from "@/features/typing/storage";
import type { Settings } from "@/features/typing/types";
import { authErrorMessage, renameUser, sendPasswordReset } from "@/lib/auth";
import { useLocalStore } from "@/lib/useLocalStore";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { selectUser, type User } from "@/store/slice/userSlice";

const THEMES: { value: Theme; label: string }[] = [
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
  { value: "system", label: "Match system" },
];

const TYPING_SETTINGS: { key: keyof Settings; label: string; text: string }[] = [
  { key: "sound", label: "Key sound", text: "A soft click on every key, lower on mistakes" },
  { key: "liveStats", label: "Live stats", text: "Show speed and accuracy while you type" },
  { key: "smoothCaret", label: "Smooth caret", text: "Glide between letters instead of jumping" },
];

interface Note {
  text: string;
  error?: boolean;
}

const NoteText = ({ note }: { note: Note | null }) => (
  <span role="status" className={note?.error ? "text-sk-ink-error" : "text-sk-ink-muted"}>
    {note?.text}
  </span>
);

const Heading = ({ children }: { children: ReactNode }) => (
  <h2 className="text-sk-heading font-semibold">{children}</h2>
);

function ProfileForm({ user }: { user: User }) {
  const dispatch = useAppDispatch();
  const [name, setName] = useState(user.name);
  const [note, setNote] = useState<Note | null>(null);
  const [busy, setBusy] = useState(false);

  const save = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return setNote({ text: "Enter a name first.", error: true });
    setBusy(true);
    try {
      await renameUser(trimmed, dispatch);
      setNote({ text: "Saved" });
    } catch (err) {
      setNote({ text: authErrorMessage(err), error: true });
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={(e) => void save(e)}>
      <Heading>Profile</Heading>
      <div className="mt-[18px]">
        <TextField
          id="display-name"
          label="Display name"
          maxLength={20}
          autoComplete="nickname"
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            setNote(null);
          }}
          aria-describedby="display-name-help"
        />
        <p id="display-name-help" className="mt-2.5 text-sk-ink-muted">
          Friends see this name when you race.
        </p>
      </div>
      <div className="mt-[18px] flex flex-wrap items-center gap-x-5 gap-y-3">
        <Button type="submit" variant="accent" busy={busy}>
          Save name
        </Button>
        <NoteText note={note} />
      </div>
    </form>
  );
}

function GuestSection() {
  return (
    <div className="mt-[34px]">
      <Heading>Keep your races</Heading>
      <p className="mt-2 mb-3.5 text-sk-ink-muted">
        A guest profile only lives in this browser. Create an account to keep your name and races.
      </p>
      <ButtonLink to="/signin?mode=signup" state={{ from: "/account" }}>
        Create an account
      </ButtonLink>
    </div>
  );
}

function PasswordSection({ email }: { email: string }) {
  const [note, setNote] = useState<Note | null>(null);
  const [busy, setBusy] = useState(false);

  const send = async () => {
    setBusy(true);
    try {
      await sendPasswordReset(email);
      setNote({ text: `Link sent to ${email}` });
    } catch (err) {
      setNote({ text: authErrorMessage(err), error: true });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mt-[34px]">
      <Heading>Password</Heading>
      <p className="mt-2 mb-3.5 text-sk-ink-muted">We will email you a link to set a new one.</p>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
        <Button busy={busy} onClick={() => void send()}>
          Change password
        </Button>
        <NoteText note={note} />
      </div>
    </div>
  );
}

function HistorySection() {
  const count = useLocalStore(historyStore).length;
  const [confirming, setConfirming] = useState(false);

  const text = confirming
    ? "Delete every saved result? This can't be undone."
    : count
      ? `Your last ${HISTORY_LIMIT} results are saved on this device.`
      : "No saved results. New tests will show up in Statistics.";

  return (
    <div className="mt-[34px]">
      <Heading>Test history</Heading>
      <p aria-live="polite" className="mt-2 mb-3.5 text-sk-ink-muted">
        {text}
      </p>
      {confirming ? (
        <div className="flex flex-wrap gap-sk-sm">
          <Button
            variant="danger"
            onClick={() => {
              clearHistory();
              setConfirming(false);
            }}
          >
            Yes, delete all results
          </Button>
          <Button autoFocus onClick={() => setConfirming(false)}>
            Keep them
          </Button>
        </div>
      ) : (
        count > 0 && <Button onClick={() => setConfirming(true)}>Clear history</Button>
      )}
    </div>
  );
}

const Account = () => {
  const user = useAppSelector(selectUser);
  const settings = useLocalStore(settingsStore);
  const { theme } = useLocalStore(appearanceStore);
  const [leaving, setLeaving] = useState(false);

  if (!user) return null; // the route already requires a user

  const twoColumns =
    "grid grid-cols-[repeat(auto-fit,minmax(min(400px,100%),1fr))] items-start gap-x-16";

  return (
    <div className="flex flex-col gap-9 pt-sk-md">
      <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-4">
        <div className="flex min-w-0 items-center gap-[22px]">
          <span
            aria-hidden="true"
            className="grid size-[92px] shrink-0 place-items-center rounded-sk-dialog bg-sk-accent pb-2.5 text-[44px] font-semibold text-sk-on-accent shadow-sk-card"
          >
            {user.name.charAt(0).toUpperCase()}
          </span>
          <div className="min-w-0">
            <h1 className="text-sk-count font-semibold break-words">{user.name}</h1>
            <p className="mt-1.5 break-words text-sk-ink-muted">
              {user.isGuest ? "Playing as a guest" : user.email}
            </p>
          </div>
        </div>
        <Button onClick={() => setLeaving(true)}>Log out</Button>
      </div>

      <div className={`${twoColumns} gap-y-10`}>
        <section>
          <ProfileForm user={user} />
          {user.isGuest && <GuestSection />}
          {user.hasPassword && <PasswordSection email={user.email} />}
        </section>

        <section>
          <Heading>Typing</Heading>
          <div className="mt-1.5">
            {TYPING_SETTINGS.map(({ key, label, text }) => (
              <div
                key={key}
                className="flex items-center justify-between gap-6 border-b border-sk-line py-4"
              >
                <span>
                  <span id={`setting-${key}`} className="block font-medium">
                    {label}
                  </span>
                  <span className="text-sk-ui text-sk-ink-muted">{text}</span>
                </span>
                <Switch
                  labelledBy={`setting-${key}`}
                  checked={settings[key]}
                  onChange={(on) => updateSettings({ [key]: on })}
                />
              </div>
            ))}
          </div>
          <HistorySection />
        </section>
      </div>

      <section className="border-t border-sk-line pt-sk-lg">
        <Heading>Appearance</Heading>
        <div className={`${twoColumns} mt-[18px] gap-y-7`}>
          <div>
            <div className="font-medium">Theme</div>
            <p className="mt-0.5 mb-3 text-sk-ui text-sk-ink-muted">
              Match system follows your computer or phone.
            </p>
            <OptionGroup
              label="Theme"
              options={THEMES}
              value={theme}
              onChange={(value) => updateAppearance({ theme: value })}
            />
          </div>
          <KeyboardPicker />
        </div>
      </section>

      {leaving && <LogOutDialog onClose={() => setLeaving(false)} />}
    </div>
  );
};

export default Account;
