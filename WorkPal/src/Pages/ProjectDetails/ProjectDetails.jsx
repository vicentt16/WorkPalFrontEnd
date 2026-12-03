import { apiError, mediaUrl } from "../../Services/api";
import { useEffect, useState } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import Navbar from "../../Components/Navbar/Navbar";
import Comment from "../../Components/Comment/Comment";
import { 
  getProjectById, 
  applyToProject, 
  getProjectCollaborators, 
  getTasks,
  getSubscribedProjects,
  subscribeToProject,
  createProjectTask, 
  updateTaskStatus,
  leaveProject,
} from "../../Services/projectService";
import { useAuth } from "../../Context/useAuth";
import "./ProjectDetails.css";

export default function ProjectDetails() {
  const { id } = useParams();
  return <ProjectProfile key={id} id={id} />;
}

function ProjectProfile({ id }) {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [project, setProject] = useState(null);
  const [collaborators, setCollaborators] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isColab, setIsColab] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [subscribed, setSubscribed] = useState(false);
  const [subscribing, setSubscribing] = useState(false);
  const [error, setError] = useState("");
  const [taskError, setTaskError] = useState("");
  const { state } = useLocation();
  const isProfessor = user.role === "profesor";
  const backPath = isProfessor
    ? state?.from === "/profesores/proyectos" ? "/profesores/proyectos" : "/profesores"
    : "/search";
  const isAdmin = !isProfessor && Number(project?.owner_id) === Number(user.id);
  const isColab = !isProfessor && collaborators.some((member) => Number(member.alumno_id) === Number(user.id));

  // Task creation state
  const [showTaskForm, setShowTaskForm] = useState(false);
  const [taskData, setTaskData] = useState({
    title: "",
    description: "",
    end_date: "",
    assigned_to: "",
    comments: "",
  });

  useEffect(() => {
    let active = true;

    getProjectById(id)
      .then(async (projData) => {
        if (!active) return;

        setProject(projData);
        if (projData) {
          const admin =
            user &&
            projData.owner_id &&
            Number(projData.owner_id) === Number(user.id);
          setIsAdmin(!!admin);

          try {
            const [colabs, projectTasks] = await Promise.all([
              getProjectCollaborators(id),
              getTasks(id),
            ]);

            if (!active) return;
            setCollaborators(colabs || []);
            setTasks(projectTasks || []);

            const colab =
              user &&
              colabs &&
              colabs.some(
                (c) => c.alumno_id && Number(c.alumno_id) === Number(user.id),
              );
            setIsColab(!!colab);
          } catch (err) {
            console.error("Error fetching project sub-data:", err);
          }
        } else {
          setIsAdmin(false);
          setIsColab(false);
          setCollaborators([]);
          setTasks([]);
        }

        if (active) setLoading(false);
      })
      .catch((err) => {
        console.error("Error fetching project details:", err);
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id, user, refreshKey]);

  const refreshProjectData = () => {
    setLoading(true);
    setRefreshKey((key) => key + 1);
    async function load() {
      try {
        const [details, members, subscriptions] = await Promise.all([
          getProjectById(id, true),
          getProjectCollaborators(id, true),
          isProfessor ? getSubscribedProjects() : [],
        ]);
        if (!active) return;
        const viewing = subscriptions.some((item) => item.id === details.id);
        setProject(details);
        setCollaborators(members);
        setSubscribed(viewing);
        const participates = Number(details.owner_id) === Number(user.id) ||
          members.some((member) => Number(member.alumno_id) === Number(user.id));
        if (viewing || (!isProfessor && participates)) {
          try {
            const items = await getTasks(id);
            if (active) setTasks(items);
          } catch (requestError) {
            if (active) setTaskError(apiError(requestError, "No se pudieron cargar las tareas."));
          }
        }
      } catch (requestError) {
        if (active) setError(apiError(requestError, "No se pudo cargar el proyecto."));
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => { active = false; };
  }, [id, isProfessor, user.id]);

  const refreshTasks = async () => {
    setTaskError("");
    try {
      setTasks(await getTasks(id));
    } catch (requestError) {
      setTaskError(apiError(requestError, "No se pudieron cargar las tareas."));
    }
  };

  const handleSubscribe = async () => {
    setSubscribing(true);
    setError("");
    try {
      await subscribeToProject(id);
      setSubscribed(true);
      await refreshTasks();
    } catch (requestError) {
      setError(apiError(requestError, "No se pudo completar la suscripción."));
    } finally {
      setSubscribing(false);
    }
  };

  if (loading) return <div className="loading">Cargando proyecto...</div>;

  if (!project) {
    return (
      <div className="project-details-container">
        <Navbar />
        <div className="project-not-found">
          <p role="alert">{error || "Proyecto no encontrado."}</p>
          <button onClick={() => navigate(backPath)}>Volver</button>
        </div>
      </div>
    );
  }

  //no es seguro que se vaya a usar esta implementacion
  const showComments = async () => {
    if (project.comments != null || project.comments != "") {
      return (
        <>
          <Comment comments={project.comments} />
        </>
      );
    }
  };

  const handleApply = async () => {
    const response = await applyToProject(id);
    alert(response.message);
  };

  const handleCreateTask = async (e) => {
    e.preventDefault();
    if (!taskData.assigned_to) {
      alert("Selecciona un colaborador");
      return;
    }
    const res = await createProjectTask(id, {
      ...taskData,
      end_date: new Date(taskData.end_date).toISOString(),
    });
    if (res.success) {
      alert("Tarea creada");
      setShowTaskForm(false);
      setTaskData({
        title: "",
        description: "",
        end_date: "",
        assigned_to: "",
      });
      refreshProjectData();
      setTaskData({ title: "", description: "", end_date: "", assigned_to: "" });
      await refreshTasks();
    } else {
      alert(res.message);
    }
  };

  const handleStatusChange = async (taskId, newStatus) => {
    if (newStatus === "") return;

    const confirmMsg =
      "Solo una vez se podrá seleccionar esta opción y una vez confirmada se mantendrá en ese estado hasta que lo hayas puesto como Completada. ¿Deseas continuar?";
    if (
      !isAdmin &&
      (newStatus === "En Proceso" || newStatus === "Completada")
    ) {
      if (!window.confirm(confirmMsg)) return;
    }

    const res = await updateTaskStatus(taskId, newStatus);
    if (res.success) {
      refreshProjectData();
      await refreshTasks();
    } else {
      alert(res.message);
    }
  };

  const handleLeaveProject = async () => {
    const res = await leaveProject(id);
    alert(res.message);
  };

  const getStatusOptions = (task) => {
    const options = ["Pendiente", "En Proceso", "Completada", "Confirmada"];
    const currentIdx = options.indexOf(task.status);

    if (isAdmin) {
      if (Number(task.assigned_to) === Number(user.id)) {
        return options.filter((_, idx) => idx >= currentIdx);
      } else {
        return task.status === "Completada"
          ? ["Completada", "Confirmada"]
          : [task.status];
      }
    } else {
      // Collaborator
      if (task.status === "Pendiente") return ["Pendiente", "En Proceso"];
      if (task.status === "En Proceso") return ["En Proceso", "Completada"];
      return [task.status];
    }
  };

  const getImageUrl = (path) => {
    if (!path)
      return "https://images.unsplash.com/photo-1498050108023-c5249f4df085";
    if (path.startsWith("http")) return path;
    return `http://localhost:8000${path}`;
  };

  return (
    <div className="project-details-container">
      <Navbar />

      <div className="project-details-content">
        {isProfessor && <button className="add-task-btn" onClick={() => navigate(backPath)}>Volver</button>}
        {/* BANNER */}
        <div className="project-banner">
          <img
            src={getImageUrl(project.image)}
            alt={project.name}
            className="project-banner-image"
          />

          <div className="project-banner-overlay">
            <span className="project-category">Proyecto</span>
            <h1>{project.name}</h1>
          </div>
        </div>

        {/* MAIN INFO */}
        <div className="project-main-info">
          <div className="project-description-card">
            <h2>Descripción</h2>
            <p>{project.description}</p>
          </div>

          <div className="project-comments-section">
            {project.comments?.trim() && (
              <div className="project-comments-container">
                <h3>Comentarios del Proyecto</h3>
                <Comment comments={project.comments} />
              </div>
            )}
          </div>

          <div className="project-side-panel">
            <div className="side-card">
              <h3>Estado</h3>
              <p>Activo</p>
            </div>

            <div className="side-card">
              <h3>Fecha de Finalización</h3>
              <p>
                {project.end
                  ? new Date(project.end).toLocaleDateString()
                  : "No definida"}
              </p>
            </div>

            {isColab && (
              <button
                className="leave-project-btn"
                onClick={handleLeaveProject}
              >
                Abandonar Proyecto
              </button>
            )}
          </div>
        </div>

        {/* SKILLS */}
        <div className="skills-section">
          <h2>Habilidades Requeridas</h2>
          <div className="skills-container">
            {project.skill ? (
              project.skill.split(",").map((skill) => (
                <span className="skill-tag" key={skill}>
                  {skill.trim()}
                </span>
              ))
            ) : (
              <span>No especificadas</span>
            )}
          </div>
        </div>

        {/* COLLABORATORS */}
        <div className="members-section">
          <h2>Equipo del Proyecto</h2>
          <div className="members-list">
            {collaborators.map((member) => (
              <div className="member-card" key={member.alumno_id}>
                <div className="member-avatar">
                  {member.imagen_url ? (
                    <img
                      src={getImageUrl(member.imagen_url)}
                      alt={member.alumno_name}
                      className="member-photo"
                    />
                  ) : (
                    member.alumno_name?.charAt(0).toUpperCase()
                  )}
                </div>
                <div className="member-info">
                  <p className="member-name">{member.alumno_name}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* TASKS SECTION - Only if coming from Manage Projects */}
        {(isAdmin || isColab || subscribed) && (
          <div className="tasks-section">
            <div className="tasks-header">
              <h2>Tareas del Proyecto</h2>
              {isAdmin && (
                <button
                  className="add-task-btn"
                  onClick={() => setShowTaskForm(!showTaskForm)}
                >
                  {showTaskForm ? "Cancelar" : "Crear Tarea"}
                </button>
              )}
            </div>

            {showTaskForm && (
              <form className="task-form" onSubmit={handleCreateTask}>
                <input
                  type="text"
                  placeholder="Título"
                  value={taskData.title}
                  onChange={(e) =>
                    setTaskData({ ...taskData, title: e.target.value })
                  }
                  required
                />
                <textarea
                  placeholder="Descripción"
                  value={taskData.description}
                  onChange={(e) =>
                    setTaskData({ ...taskData, description: e.target.value })
                  }
                  required
                />
                <div className="form-group">
                  <label>Fecha de Finalización:</label>
                  <input
                    type="date"
                    value={taskData.end_date}
                    onChange={(e) =>
                      setTaskData({ ...taskData, end_date: e.target.value })
                    }
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Asignar a:</label>
                  <select
                    value={taskData.assigned_to}
                    onChange={(e) =>
                      setTaskData({ ...taskData, assigned_to: e.target.value })
                    }
                    required
                  >
                    <option value="">Selecciona un colaborador</option>
                    <option value={user.id}>Yo (Administrador)</option>
                    {collaborators.map((c) => (
                      <option key={c.alumno_id} value={c.alumno_id}>
                        {c.alumno_name}
                      </option>
                    ))}
                  </select>
                </div>
                <button type="submit" className="submit-task-btn">
                  Guardar Tarea
                </button>
              </form>
            )}

            <div className="tasks-list">
              {tasks.length === 0 ? (
                <p>No hay tareas asignadas.</p>
              ) : (
                tasks.map((task) => (
                  <div
                    key={task.id}
                    className={`task-card status-${task.status.toLowerCase().replace(" ", "-")}`}
                  >
                    <div className="task-info">
                      <h3>{task.title}</h3>
                      <p>{task.description}</p>
                      <span className="task-meta">
                        Para: {task.responsable_name}
                      </span>
                      <span className="task-meta">
                        Vence: {new Date(task.end_date).toLocaleDateString()}
                      </span>
                    </div>
                    <div className="task-status-control">
                      {isProfessor ? <span>Estado: {task.status}</span> : <>
                      <label>Estado:</label>
                      <select
                        value={task.status}
                        onChange={(e) =>
                          handleStatusChange(task.id, e.target.value)
                        }
                        disabled={task.status === "Confirmada" && !isAdmin}
                      >
                        {getStatusOptions(task).map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                      </>}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* APPLY - Only if NOT from Manage Projects and not member/admin */}
        {isProfessor && (
          <div className="apply-section">
            {subscribed ? <p>Suscrito como visualizador</p> : (
              <button className="apply-button" disabled={subscribing} onClick={handleSubscribe}>
                {subscribing ? "Suscribiendo..." : "Suscribirse"}
              </button>
            )}
            {error && <p role="alert">{error}</p>}
          </div>
        )}

        {!isProfessor && !isAdmin && !isColab && (
          <div className="apply-section">
            <button className="apply-button" onClick={handleApply}>
              Aplicar al Proyecto
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
