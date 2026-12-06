import { createContext, useContext } from "react";
import { initialSettings } from "../data/catalog";

export const SettingsContext = createContext(initialSettings);

export function useSettings() {
  return useContext(SettingsContext);
}
