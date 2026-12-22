import { useState } from "react";
import AuthForm, { type AuthMode } from "./AuthForm";

const TABS: { mode: AuthMode; label: string }[] = [
  { mode: "signin", label: "Sign In" },
  { mode: "signup", label: "Sign Up" },
];

const AuthPage = () => {
  const [mode, setMode] = useState<AuthMode>("signin");

  return (
    <div className="flex h-[650px] items-center justify-center">
      <div className="w-full max-w-md rounded-lg bg-[rgb(21,21,20)] p-6 shadow-[0px_10px_1px_rgb(59,207,161),0_10px_20px_rgb(59,207,161)]">
        <h1 className="mb-2 text-center font-atkinson text-2xl text-white">
          Welcome to
          <br />
          Swift<span className="text-[rgb(59,207,161)]">Keys</span>
        </h1>
        <p className="mb-6 text-center text-sm text-gray-500">
          Sign in to your account or create a new one
        </p>

        <div role="tablist" className="mb-6 grid grid-cols-2 gap-2">
          {TABS.map((tab) => (
            <button
              key={tab.mode}
              role="tab"
              aria-selected={mode === tab.mode}
              onClick={() => setMode(tab.mode)}
              className={`rounded py-2 text-center ${
                mode === tab.mode ? "bg-[rgb(59,207,161)] text-white" : "bg-gray-700 text-gray-400"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* key resets the form (fields and errors) when switching tabs */}
        <AuthForm key={mode} mode={mode} />
      </div>
    </div>
  );
};

export default AuthPage;
