import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000/api/v1";

export function mediaUrl(path) {
  return new URL(path, new URL(API_URL, window.location.origin)).href;
}

export function apiError(error, fallback) {
  const detail = error.response?.data?.detail;
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail)) return detail.map(({ msg }) => msg).join(". ");
  return fallback;
}

const api = axios.create({
  baseURL: API_URL,
  withCredentials: true, // For cookie-based auth
});

// Add a request interceptor to include the token in the header if it exists in sessionStorage
api.interceptors.request.use(
  (config) => {
    const token = sessionStorage.getItem("workpal_token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default api;
