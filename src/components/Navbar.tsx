import { useEffect, useRef, useState } from "react";
import { NavLink } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import { Keyboard, LogIn, LogOut, Swords, Zap } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { signOut } from "@/lib/auth";
import { useAppSelector } from "@/store/hooks";
import { selectUserEmail } from "@/store/slice/userSlice";

const ACCENT = "text-[rgb(59,207,161)]";
const hoverSpring = { type: "spring", stiffness: 400, damping: 10 } as const;

const NAV_ITEMS = [
  { path: "/type", label: "Type", icon: <Keyboard size={18} /> },
  { path: "/multiplayer", label: "Multiplayer", icon: <Swords size={20} /> },
];

function NavItem({ path, label, icon }: (typeof NAV_ITEMS)[number]) {
  return (
    <li>
      <NavLink to={path} className="relative flex items-center">
        {({ isActive }) => (
          <motion.span
            className="flex items-center gap-1"
            whileHover={{ scale: 1.1 }}
            transition={hoverSpring}
          >
            {icon}
            {label}
            {isActive && (
              <motion.span
                layoutId="navbar-indicator"
                className="absolute -bottom-1 left-0 right-0 h-0.5 bg-[rgb(59,207,161)]"
                transition={{ duration: 0.2 }}
              />
            )}
          </motion.span>
        )}
      </NavLink>
    </li>
  );
}

/** Avatar button with a small account menu. Closes on outside click or Escape. */
function UserMenu({ email }: { email: string }) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLLIElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!menuRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const handleLogout = async () => {
    setOpen(false);
    await signOut(); // the auth listener clears the store
  };

  return (
    <li ref={menuRef} className="relative flex items-center">
      <motion.button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Account menu"
        onClick={() => setOpen((o) => !o)}
        whileHover={{ scale: 1.1 }}
        transition={hoverSpring}
      >
        <Avatar className="size-6.25">
          <AvatarFallback className="flex size-6.25 items-center justify-center rounded-full bg-gray-600 text-sm">
            {email.charAt(0).toUpperCase()}
          </AvatarFallback>
        </Avatar>
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="menu"
            className="absolute right-0 top-full z-10 mt-2 w-56 rounded bg-[#3ACFA0] px-4 py-3 text-white shadow-sm"
            initial={{ opacity: 0, y: -10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            <p className="mb-2 truncate text-sm text-white/80" title={email}>
              {email}
            </p>
            <button
              type="button"
              role="menuitem"
              onClick={handleLogout}
              className="flex items-center gap-2 hover:text-black"
            >
              <LogOut size={16} /> Logout
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </li>
  );
}

const Navbar = () => {
  const userEmail = useAppSelector(selectUserEmail);

  return (
    <motion.header
      className="flex items-center justify-center px-4 sm:px-6 lg:px-8"
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <nav className="mt-2 flex w-full max-w-6xl justify-between text-lg text-white">
        <NavLink to="/" className="flex text-xl" aria-label="SwiftKeys home">
          <motion.span
            className="flex items-center"
            whileHover={{ scale: 1.05 }}
            transition={hoverSpring}
          >
            <Zap size={20} className={`${ACCENT} mr-1 mt-1`} />
            Swift<span className={ACCENT}>Keys</span>
          </motion.span>
        </NavLink>

        <ul className="flex items-center gap-10">
          {NAV_ITEMS.map((item) => (
            <NavItem key={item.path} {...item} />
          ))}

          {userEmail ? (
            <UserMenu email={userEmail} />
          ) : (
            <NavItem path="/signin" label="Sign in" icon={<LogIn size={18} />} />
          )}
        </ul>
      </nav>
    </motion.header>
  );
};

export default Navbar;
