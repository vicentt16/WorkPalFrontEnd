import { useState } from "react";
import { useInstitutionalTheme } from "../../Context/InstitutionalThemeContext";
import { apiError } from "../../Services/api";
import "./PersonalizePage.css";

const colorFields = [
  ["colorPrincipal", "Color principal", "color-principal-picker"],
  ["colorSecundario", "Color secundario", "color-secundario-picker"],
  ["colorFondo", "Color de fondo", "color-fondo-picker"],
];

export default function PersonalizePage() {
  const { theme, logoUrl, loadError, saveTheme } = useInstitutionalTheme();
  const [draft, setDraft] = useState({});
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    if (saving) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    if (!data.get("logo").name) data.delete("logo");
    setSaving(true);
    setMessage("");
    try {
      await saveTheme(data);
      setDraft({});
      form.elements.namedItem("logo").value = "";
      setMessage("Cambios guardados.");
    } catch (error) {
      setMessage(apiError(error, "No se pudo guardar la personalización."));
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="personalize-container" onSubmit={handleSubmit}>
      <header className="personalize-header">
        <h3>Personaliza tu experiencia en WorkPal</h3>
      </header>
      {theme ? (
        <>
          {colorFields.map(([name, label, className]) => (
            <div className={className} key={name}>
              <label htmlFor={name}>{label}</label>
              <input
                type="color"
                id={name}
                name={name}
                value={draft[name] ?? theme[name]}
                disabled={saving}
                onChange={(event) => setDraft({ ...draft, [name]: event.target.value })}
              />
            </div>
          ))}
          <div className="logo-picker">
            {logoUrl && <img className="institutional-logo-preview" src={logoUrl} alt="Logo actual" />}
            <label htmlFor="logo">Logo institucional (PNG o JPG)</label>
            <input
              className="logo-input"
              type="file"
              id="logo"
              name="logo"
              accept="image/png,image/jpeg"
              disabled={saving}
            />
          </div>
          <button type="submit" className="save-button" disabled={saving}>
            {saving ? "Guardando…" : "Guardar cambios"}
          </button>
          <p role="status">{message}</p>
        </>
      ) : (
        <p role="status">
          {loadError ? "No se pudo cargar la personalización. Recarga la página para reintentar." : "Cargando personalización…"}
        </p>
      )}
    </form>
  );
}
