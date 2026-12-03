import { Navigate } from "react-router-dom";
import { useAuth } from "../Context/useAuth";

export default function ProtectedRoute({ children, role = "alumno" }) {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/" />;
  }

  const currentRole = user.role || "alumno";
  if (role !== "any" && currentRole !== role) {
    return <Navigate to={currentRole === "profesor" ? "/profesores" : "/home"} replace />;
  }

  return children;
}