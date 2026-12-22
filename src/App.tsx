import type { ReactElement } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import RootLayout from "./layouts/RootLayout";
import Home from "./pages/Home";
import Multiplayer from "./pages/Multiplayer";
import SignIn from "./pages/SignIn";
import TypingTest from "./pages/TypingTest";

function App(): ReactElement {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<RootLayout />}>
          <Route index element={<Home />} />
          <Route path="type" element={<TypingTest />} />
          <Route path="multiplayer" element={<Multiplayer />} />
          <Route path="signin" element={<SignIn />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
