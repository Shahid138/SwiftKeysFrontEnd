import { lazy, Suspense } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import RequireUser from "./components/RequireUser";
import StatisticsSkeleton from "./features/stats/StatisticsSkeleton";
import RootLayout from "./layouts/RootLayout";
import Account from "./pages/Account";
import Home from "./pages/Home";
import LoggedOut from "./pages/LoggedOut";
import Multiplayer from "./pages/Multiplayer";
import RaceRoom from "./pages/RaceRoom";
import SignIn from "./pages/SignIn";
import TypingTest from "./pages/TypingTest";

// The chart library is large, so only load it with the page that needs it.
const Statistics = lazy(() => import("./pages/Statistics"));

const App = () => (
  <BrowserRouter>
    <Routes>
      <Route path="/" element={<RootLayout />}>
        <Route index element={<Home />} />
        <Route path="type" element={<TypingTest />} />
        <Route
          path="stats"
          element={
            <Suspense fallback={<StatisticsSkeleton />}>
              <Statistics />
            </Suspense>
          }
        />
        <Route path="multiplayer" element={<Multiplayer />} />
        <Route path="multiplayer/:code" element={<RaceRoom />} />
        <Route path="signin" element={<SignIn />} />
        <Route
          path="account"
          element={
            <RequireUser>
              <Account />
            </RequireUser>
          }
        />
        <Route path="logged-out" element={<LoggedOut />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  </BrowserRouter>
);

export default App;
