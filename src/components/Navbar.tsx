import { useEffect, useRef, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import clsx from "clsx";
import { Moon, Sun, Zap } from "lucide-react";
import LogOutDialog from "@/components/LogOutDialog";
import { Skeleton } from "@/components/sk/Skeleton";
import { iconButtonClass } from "@/components/sk/styles";
import { appearanceStore, resolveTheme, updateAppearance } from "@/features/appearance";
import { useLocalStore } from "@/lib/useLocalStore";
import { useAppSelector } from "@/store/hooks";
import { selectUser, selectUserLoading, type User } from "@/store/slice/userSlice";

const NAV_ITEMS = [
  { path: "/type", label: "Type" },
  { path: "/multiplayer", label: "Multiplayer" },
  { path: "/stats", label: "Statistics" },
];

/** The current page looks like a selected option: an accent key, held in. */
const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  clsx(
    "flex min-h-sk-size-option items-center rounded-sk-key px-3.5 font-medium max-sk:px-2",
    isActive ? "bg-sk-accent text-sk-on-accent" : "underline-offset-6 hover:underline"
  );

const menuItemClass =
  "flex min-h-sk-size-option w-full items-center rounded-sk-key px-3.5 text-left underline-offset-6 hover:underline";

function ThemeButton() {
  const { theme } = useLocalStore(appearanceStore);
  const dark = resolveTheme(theme) === "dark";
  return (
    <button
      type="button"
      className={iconButtonClass}
      aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
      onClick={() => updateAppearance({ theme: dark ? "light" : "dark" })}
    >
      {dark ? <Sun size={20} aria-hidden /> : <Moon size={20} aria-hidden />}
    </button>
  );
}

/** Account button with a small menu. Closes on outside click, Escape or a choice. */
function UserMenu({ user, onLogOut }: { user: User; onLogOut: () => void }) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    };
    // Capture, so Escape closes the menu before a page shortcut sees it.
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.stopPropagation();
      setOpen(false);
      buttonRef.current?.focus();
    };
    document.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("keydown", onKeyDown, true);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown, true);
    };
  }, [open]);

  const close = () => setOpen(false);

  return (
    <div ref={wrapRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        className={iconButtonClass}
        aria-label="Account menu"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        {user.name.charAt(0).toUpperCase()}
      </button>

      {open && (
        <div className="absolute top-14 right-0 z-30 w-[268px] animate-sk-rise rounded-sk-tile bg-sk-cap p-2 shadow-sk-popover">
          <div className="px-3.5 pt-2.5 pb-3">
            <div className="truncate text-sk-body font-semibold">{user.name}</div>
            <div className="truncate text-sk-caption text-sk-ink-muted" title={user.email}>
              {user.isGuest ? "Playing as a guest" : user.email}
            </div>
          </div>
          {user.isGuest && (
            <Link to="/signin?mode=signup" onClick={close} className={menuItemClass}>
              Create an account
            </Link>
          )}
          <Link to="/stats" onClick={close} className={menuItemClass}>
            Statistics
          </Link>
          <Link to="/account" onClick={close} className={menuItemClass}>
            Account and settings
          </Link>
          <button
            type="button"
            className={`${menuItemClass} font-medium text-sk-ink-error`}
            onClick={() => {
              close();
              onLogOut();
            }}
          >
            Log out
          </button>
        </div>
      )}
    </div>
  );
}

const Navbar = () => {
  const user = useAppSelector(selectUser);
  const loading = useAppSelector(selectUserLoading);
  const [confirming, setConfirming] = useState(false);

  return (
    <header className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 text-sk-ui">
      <Link
        to="/"
        aria-label="SwiftKeys home"
        className="flex min-h-sk-size-option items-center gap-sk-sm text-sk-brand font-semibold"
      >
        <span className="grid size-[38px] place-items-center rounded-sk-badge bg-sk-accent text-sk-on-accent shadow-sk-cap-accent">
          <Zap size={18} fill="currentColor" strokeWidth={0} aria-hidden />
        </span>
        SwiftKeys
      </Link>

      <nav
        aria-label="Main"
        className="ml-auto flex flex-wrap items-center gap-x-1 max-sk:order-last max-sk:ml-0 max-sk:w-full max-sk:justify-between max-sk:gap-x-0"
      >
        {NAV_ITEMS.map(({ path, label }) => (
          <NavLink key={path} to={path} className={navLinkClass}>
            {label}
          </NavLink>
        ))}
        {!user && !loading && (
          <NavLink to="/signin" className={navLinkClass}>
            Sign in
          </NavLink>
        )}
      </nav>

      <div className="flex items-center gap-x-6 max-sk:gap-x-3">
        <ThemeButton />
        {loading && <Skeleton className="size-sk-size-option animate-none rounded-sk-cap" />}
        {user && <UserMenu user={user} onLogOut={() => setConfirming(true)} />}
      </div>

      {confirming && <LogOutDialog onClose={() => setConfirming(false)} />}
    </header>
  );
};

export default Navbar;
