import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../Context/useAuth";
import { registerUser, loginUser, createAlumnoProfile } from "../../Services/authService";
import "./RegisterUser.css";

export default function RegisterUser() {
  const navigate = useNavigate();

  const { login } = useAuth();

  const [formData, setFormData] = useState({
    role: "",
    name: "",
    lastName: "",
    email: "",
    password: "",
    confirmPassword: "",
    career: "",
    skills: "",
    image: null,
  });

  const [imagePreview, setImagePreview] = useState(null);

  useEffect(() => {
    return () => {
      if (imagePreview) URL.revokeObjectURL(imagePreview);
    };
  }, [imagePreview]);

  const [errorMessage, setErrorMessage] =
    useState("");

  const [submitting, setSubmitting] = useState(false);
  const isProfessor = formData.role === "profesor";

  const handleChange = (e) => {
    if (e.target.name === "image") {
      const file = e.target.files[0];
      setFormData({
        ...formData,
        image: file,
      });
      setImagePreview(file ? URL.createObjectURL(file) : null);
    } else {
      setFormData({
        ...formData,
        [e.target.name]: e.target.value,
      });
    }

    setErrorMessage("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.role || submitting) return;
    if (!formData.name.trim() || !formData.lastName.trim() ||
        !formData.email || !formData.password ||
        (!isProfessor && (!formData.career.trim() || !formData.image))) {
      setErrorMessage("Completa los campos obligatorios.");
      return;
    }
    if (formData.password !== formData.confirmPassword) {
      setErrorMessage("Las contraseñas no coinciden.");
      return;
    }
    if (formData.password.length < 6) {
      setErrorMessage("La contraseña debe tener mínimo 6 caracteres.");
      return;
    }

    setSubmitting(true);
    setErrorMessage("");
    let completed = false;

    try {
      const registration = await registerUser(formData);
      if (!registration.success && (isProfessor || registration.status !== 409)) {
        setErrorMessage(registration.message);
        return;
      }

      const session = await loginUser(formData.email, formData.password);
      if (!session.success) {
        setErrorMessage(registration.success ? session.message : registration.message);
        return;
      }

      let user = session.user;
      if (user.role !== formData.role || (!registration.success && user.name)) {
        setErrorMessage(registration.message || "El servidor no registró el rol solicitado.");
        return;
      }

      if (!isProfessor) {
        const profile = await createAlumnoProfile({
          ...formData,
          skills: formData.skills.split(",").map((skill) => skill.trim()).filter(Boolean),
        });
        if (!profile.success) {
          setErrorMessage(profile.message);
          return;
        }
        user = { ...user, ...profile.profile };
      }

      login(user);
      completed = true;
      navigate(isProfessor ? "/profesores" : "/home", { replace: true });
    } finally {
      if (!completed) sessionStorage.removeItem("workpal_token");
      setSubmitting(false);
    }
  };

  return (
    <div className="register-page">
      <div className="register-container">
        <div className="register-card">
          {/* HEADER */}
          <div className="register-header">
            <h1>Crear Cuenta</h1>

            <p>
              Únete a WorkPal y comienza a
              colaborar en proyectos increíbles.
            </p>
          </div>

          {/* FORM */}
          <form
            className="register-form"
            onSubmit={handleSubmit}
          >
            <fieldset className="account-role" disabled={submitting}>
              <legend>Tipo de cuenta</legend>
              <label>
                <input type="radio" name="role" value="alumno" checked={formData.role === "alumno"} onChange={handleChange} />
                Alumno
              </label>
              <label>
                <input type="radio" name="role" value="profesor" checked={isProfessor} onChange={handleChange} />
                Profesor
              </label>
            </fieldset>

            {formData.role && <>
            <div className="photo-upload-section">
              <div className="photo-preview">
                {imagePreview ? (
                  <img src={imagePreview} alt="Vista previa de la foto de perfil" />
                ) : (
                  <div className="photo-placeholder">
                    <span>Foto</span>
                  </div>
                )}
              </div>
              <div className="photo-input">
                <label htmlFor="image-input" className="photo-label">
                  {isProfessor ? "Seleccionar foto de perfil" : "Seleccionar foto de perfil"}
                </label>
                <input
                  id="image-input"
                  type="file"
                  name="image"
                  accept="image/jpeg,image/png"
                  disabled={submitting}
                  onChange={handleChange}
                  style={{ display: "none" }}
                />
              </div>
            </div>

            {/* ROW */}
            <div className="form-row">
              <div className="input-group">
                <label>Nombre(s)</label>

                <input
                  type="text"
                  name="name"
                  placeholder="Ángel Efrén"
                  value={formData.name}
                  onChange={handleChange}
                />
              </div>

              <div className="input-group">
                <label>Apellidos</label>

                <input
                  type="text"
                  name="lastName"
                  placeholder="Rosado Santiago"
                  value={formData.lastName}
                  onChange={handleChange}
                />
              </div>
            </div>

            {/* EMAIL */}
            <div className="input-group">
              <label>
                Correo Electrónico
              </label>

              <input
                type="email"
                name="email"
                placeholder="ejemplo@gmail.com"
                value={formData.email}
                onChange={handleChange}
              />
            </div>

            {!isProfessor && <>
            {/* CAREER */}
            <div className="input-group">
              <label>Carrera</label>

              <input
                type="text"
                name="career"
                placeholder="DTS"
                value={formData.career}
                onChange={handleChange}
              />
            </div>

            {/* SKILLS */}
            <div className="input-group">
              <label>
                Habilidades
              </label>

              <input
                type="text"
                name="skills"
                placeholder="React, UI/UX, Python..."
                value={formData.skills}
                onChange={handleChange}
              />

              <small>
                Separa las habilidades por
                comas.
              </small>
            </div>

            </>}

            {/* PASSWORDS */}
            <div className="form-row">
              <div className="input-group">
                <label>Contraseña</label>

                <input
                  type="password"
                  name="password"
                  placeholder="******"
                  value={formData.password}
                  onChange={handleChange}
                />
              </div>

              <div className="input-group">
                <label>
                  Confirmar Contraseña
                </label>

                <input
                  type="password"
                  name="confirmPassword"
                  placeholder="******"
                  value={
                    formData.confirmPassword
                  }
                  onChange={handleChange}
                />
              </div>
            </div>

            {/* ERROR */}
            {errorMessage && (
              <div className="error-message">
                {errorMessage}
              </div>
            )}

            {/* BUTTON */}
            <button
              type="submit"
              className="register-button"
              disabled={submitting}
            >
              {submitting ? "Creando cuenta..." : "Crear Cuenta"}
            </button>

            </>}

            {/* LOGIN */}
            <div className="login-link">
              <p>
                ¿Ya tienes cuenta?
                <Link to="/">
                  {" "}
                  Iniciar Sesión
                </Link>
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}