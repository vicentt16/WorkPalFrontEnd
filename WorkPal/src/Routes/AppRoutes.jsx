import { BrowserRouter, Routes, Route } from "react-router-dom";
import Login from "../Pages/Login/Login";
import RegisterUser from "../Pages/Register/RegisterUser";
import Home from "../Pages/Home/Home";
import SearchProjects from "../Pages/SearchProjects/SearchProjects";
import ProjectDetails from "../Pages/ProjectDetails/ProjectDetails";
import ManageProjects from "../Pages/ManageProjects/ManageProjects";
import { RegisterModule } from "../Components/RegisterModule/RegisterModule";
import NotFound from "../Pages/NotFound/NotFound";
import ProtectedRoute from "../Components/ProtectedRoute";
import PersonalizePage from "../Pages/PersonalizePage/PersonalizePage";

export default function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        {/* PUBLIC */}
        <Route
          path="/"
          element={<Login />}
        />

        <Route
          path="/register"
          element={<RegisterUser />}
        />

        <Route path="/profesores" element={
          <ProtectedRoute role="profesor"><SearchProjects /></ProtectedRoute>
        } />
        <Route path="/profesores/proyectos" element={
          <ProtectedRoute role="profesor"><SearchProjects key="subscribed" subscribedOnly /></ProtectedRoute>
        } />

        {/* PRIVATE */}
        <Route
          path="/home"
          element={
            <ProtectedRoute>
              <Home />
            </ProtectedRoute>
          }
        />

        <Route
          path="/search"
          element={
            <ProtectedRoute>
              <SearchProjects />
            </ProtectedRoute>
          }
        />

        <Route
          path="/project/:id"
          element={
            <ProtectedRoute role="any">
              <ProjectDetails />
            </ProtectedRoute>
          }
        />

        <Route
          path="/create-project"
          element={
            <ProtectedRoute>
              <RegisterModule />
            </ProtectedRoute>
          }
        />

        <Route
          path="/manage-projects"
          element={
            <ProtectedRoute>
              <ManageProjects />
            </ProtectedRoute>
          }
        />
        <Route
          path="/personalize"
          element={
            <ProtectedRoute>
              <PersonalizePage />
            </ProtectedRoute>
          }
        />

        {/* REDIRECT */}
        <Route
          path="*"
          element={<NotFound />}
        />
      </Routes>
    </BrowserRouter>
  );
}