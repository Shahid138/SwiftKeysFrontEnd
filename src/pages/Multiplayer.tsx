import { Swords } from "lucide-react";
import AuthPage from "@/auth/AuthPage";
import { useAppSelector } from "@/store/hooks";
import { selectUserEmail, selectUserName } from "@/store/slice/userSlice";

/** Multiplayer needs an account: signed-out users see the sign-in form instead. */
const Multiplayer = () => {
  const userEmail = useAppSelector(selectUserEmail);
  const userName = useAppSelector(selectUserName);

  if (!userEmail) return <AuthPage />;

  return (
    <div className="flex h-[60vh] flex-col items-center justify-center gap-3 text-center">
      <Swords size={36} className="text-[rgb(59,207,161)]" />
      <h1 className="text-2xl text-white">Multiplayer is coming soon</h1>
      <p className="text-gray-400">
        You're signed in as <span className="text-gray-200">{userName ?? userEmail}</span>. Races
        against friends will show up here.
      </p>
    </div>
  );
};

export default Multiplayer;
