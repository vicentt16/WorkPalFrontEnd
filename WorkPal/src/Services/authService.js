import api, { apiError } from "./api";

export const registerUser = async (userData) => {
  try {
    const account = {
      username: userData.email,
      password: userData.password,
      role: userData.role,
      name: userData.name,
      last_name: userData.lastName,
    };
    let response;
    if (userData.role === "profesor" && userData.image) {
      const form = new FormData();
      form.append("username", account.username);
      form.append("password", account.password);
      form.append("name", account.name);
      form.append("last_name", account.last_name);
      form.append("imagen", userData.image);
      response = await api.post("/auth/register-profesor", form);
    } else {
      response = await api.post("/auth/register", account);
    }
    return {
      success: true,
      user: response.data,
    };
  } catch (error) {
    return {
      success: false,
      status: error.response?.status,
      message: apiError(error, "Error en el registro"),
    };
  }
};

export const createAlumnoProfile = async (profileData) => {
  try {
    const formData = new FormData();
    formData.append("name", profileData.name);
    formData.append("last_name", profileData.lastName);
    formData.append("carrera", profileData.career);
    formData.append("skills", Array.isArray(profileData.skills) ? profileData.skills.join(", ") : profileData.skills);
    
    if (profileData.image) {
      formData.append("imagen", profileData.image);
    }
    
    const response = await api.post("/alumnos/", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return {
      success: true,
      profile: {
        ...response.data,
        skills: response.data.skills ? response.data.skills.split(",").map(s => s.trim()) : []
      },
    };
  } catch (error) {
    return {
      success: false,
      message: apiError(error, "Error al crear el perfil de alumno"),
    };
  }
};

export const loginUser = async (email, password) => {
  try {
    sessionStorage.removeItem("workpal_token");
    const formData = new FormData();
    formData.append("username", email);
    formData.append("password", password);

    const response = await api.post("/auth/token", formData);
    
    // The backend sets a cookie, but let's also store the token if returned
    if (response.data.access_token) {
      sessionStorage.setItem("workpal_token", response.data.access_token);
    }

    // Get user info
    const meResponse = await api.get("/auth/me");
    let user = meResponse.data;

    if (user.role !== "profesor") {
      try {
        const { data: alumno } = await api.get("/alumnos/me");
        user = {
          ...user,
          ...alumno,
          skills: (alumno.skills || "").split(",").map((skill) => skill.trim()).filter(Boolean),
        };
      } catch (error) {
        if (error.response?.status !== 404) throw error;
      }
    }

    return {
      success: true,
      user: user,
    };
  } catch (error) {
    sessionStorage.removeItem("workpal_token");
    return {
      success: false,
      message: apiError(error, "No se pudo iniciar sesión"),
    };
  }
};

export const logoutUser = () => {
  sessionStorage.removeItem("workpal_user");
  sessionStorage.removeItem("workpal_token");
};

export const getCurrentUser = () => {
  return JSON.parse(sessionStorage.getItem("workpal_user"));
};

export const isAuthenticated = () => {
  return !!sessionStorage.getItem("workpal_token");
};
