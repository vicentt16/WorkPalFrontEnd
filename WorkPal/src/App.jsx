import { useEffect, useState } from "react";
import { InstitutionalThemeContext } from "./Context/InstitutionalThemeContext";
import AppRoutes from "./Routes/AppRoutes";
import api from "./Services/api";
import "./App.css";
import ProjectDetails from "./Pages/ProjectDetails/ProjectDetails";
import ProjectCard from "./Components/ProjectCard/ProjectCard";

const themePath = "/colores-institucionales";

function App() {
  const [theme, setTheme] = useState(null);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    api.get(themePath, { signal: controller.signal })
      .then(({ data }) => setTheme(data))
      .catch(() => {
        if (!controller.signal.aborted) setLoadError(true);
      });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (!theme) return;
    const style = document.documentElement.style;
    style.setProperty("--color-principal-dinamico", theme.colorPrincipal);
    style.setProperty("--color-secundario-dinamico", theme.colorSecundario);
    style.setProperty("--color-fondo-dinamico", theme.colorFondo);
  }, [theme]);

  async function saveTheme(formData) {
    const { data } = await api.put(themePath, formData);
    setTheme(data);
    return data;
  }

  const logoUrl = theme?.logoUrl ? api.getUri({ url: theme.logoUrl }) : null;

  return (
    <InstitutionalThemeContext.Provider value={{ theme, logoUrl, loadError, saveTheme }}>
      <div className="app">
        <AppRoutes />
      </div>
    </InstitutionalThemeContext.Provider>
  );
}

export default App;
