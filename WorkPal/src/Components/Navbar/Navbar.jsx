import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../../Context/useAuth";
import { useInstitutionalTheme } from "../../Context/InstitutionalThemeContext";
import { mediaUrl } from "../../Services/api";
import "./Navbar.css";
import Logo1 from "../../Images/Logo1.png";

export default function Navbar() {
  const navigate = useNavigate();

  const location = useLocation();

  const { user, logout } = useAuth();
  const { logoUrl } = useInstitutionalTheme();

  const isProfessor = user?.role === "profesor";
  const home = isProfessor ? "/profesores" : "/home";

  const handleLogout = () => {
    logout();

    navigate("/");
  };

  const isActive = (path) => {
    return location.pathname === path;
  };

  return (
    <header className="navbar">
      {/* LOGO */}
      <div
        className="navbar-logo-container"
        onClick={() => navigate(home)}
      >
        <img src={logoUrl || Logo1} alt="Logo de WorkPal" className="navbar-logo-img" />
      </div>

      {/* NAV LINKS */}
      <nav className="navbar-links">
        {(isProfessor ? [
          ["/profesores", "Buscar Proyecto"],
          ["/profesores/proyectos", "Proyectos"],
        ] : [
          ["/home", "Inicio"],
          ["/search", "Buscar Proyectos"],
          ["/create-project", "Crear Proyecto"],
          ["/manage-projects", "Proyectos"],
        ]).map(([path, label]) => (
          <button
            key={path}
            className={`navbar-link ${isActive(path) ? "active" : ""}`}
            aria-current={isActive(path) ? "page" : undefined}
            onClick={() => navigate(path)}
          >
            {label}
          </button>
        ))}
      </nav>

      {/* USER */}
      <div className="navbar-user-section">
        {user ? (
          <>
            <div className="navbar-user-info">
              <div className="navbar-user-avatar">
                {isProfessor && user.imagen_url
                  ? <img src={mediaUrl(user.imagen_url)} alt="" />
                  : user.name?.charAt(0).toUpperCase()}
              </div>

              <span>{user.name}</span>
            </div>

            <button
              className="logout-button"
              onClick={handleLogout}
            >
              Cerrar Sesión
            </button>
          </>
        ) : (
          <button
            className="login-button-navbar"
            onClick={() => navigate("/")}
          >
            Iniciar Sesión
          </button>
        )}
      </div>
    </header>
  );
}
