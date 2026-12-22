import { createLocalStore } from "@/lib/localStore";

export type Theme = "light" | "dark" | "system";

export const SKINS = [
  { id: "classic", name: "Classic" },
  { id: "midnight", name: "Midnight" },
  { id: "olive", name: "Olive" },
  { id: "ocean", name: "Ocean" },
  { id: "berry", name: "Berry" },
  { id: "terminal", name: "Terminal" },
  { id: "retro", name: "Retro" },
  { id: "fingers", name: "Finger guide" },
] as const;

export type SkinId = (typeof SKINS)[number]["id"];

export interface Appearance {
  theme: Theme;
  skin: SkinId;
  /** Show the keyboard on the typing page. */
  keys: boolean;
}

export const appearanceStore = createLocalStore<Appearance>("swiftkeys:appearance", {
  theme: "system",
  skin: "classic",
  keys: true,
});

export const updateAppearance = (patch: Partial<Appearance>) =>
  appearanceStore.set({ ...appearanceStore.get(), ...patch });

const darkQuery = "(prefers-color-scheme: dark)";

/** The theme on screen, with "system" resolved. */
export function resolveTheme(theme: Theme): "light" | "dark" {
  if (theme !== "system") return theme;
  return window.matchMedia(darkQuery).matches ? "dark" : "light";
}

/** Copies the choices onto <html>, where tokens.css reads them. */
function applyAppearance() {
  const { theme, skin, keys } = appearanceStore.get();
  const data = document.documentElement.dataset;
  data.theme = resolveTheme(theme);
  data.skin = skin;
  data.keys = keys ? "on" : "off";
}

/** Keeps <html> in step with the saved choices and the system theme. */
export function startAppearance() {
  applyAppearance();
  appearanceStore.subscribe(applyAppearance);
  window.matchMedia(darkQuery).addEventListener("change", applyAppearance);
}
