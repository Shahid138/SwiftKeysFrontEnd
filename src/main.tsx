import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Provider } from "react-redux";
import "./index.css";
import App from "./App";
import ErrorBoundary from "./components/ErrorBoundary";
import { startAppearance } from "./features/appearance";
import { listenToAuthChanges } from "./lib/auth";
import { store } from "./store/store";

startAppearance();

// Keep the Redux user in sync with Firebase auth
listenToAuthChanges(store.dispatch);

const rootElement = document.getElementById("root");

if (!rootElement) {
  throw new Error("Root element with id 'root' not found");
}

createRoot(rootElement).render(
  <StrictMode>
    <Provider store={store}>
      <ErrorBoundary>
        <App />
      </ErrorBoundary>
    </Provider>
  </StrictMode>
);
