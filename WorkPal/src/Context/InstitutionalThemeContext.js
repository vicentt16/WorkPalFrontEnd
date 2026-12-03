import { createContext, useContext } from "react";

export const InstitutionalThemeContext = createContext(null);

export function useInstitutionalTheme() {
  return useContext(InstitutionalThemeContext);
}
