import { useEffect, useState } from "react";
import Navbar from "../../Components/Navbar/Navbar";
import SearchBar from "../../Components/SearchBar/SearchBar";
import ProjectCard from "../../Components/ProjectCard/ProjectCard";
import { useAuth } from "../../Context/useAuth";
import { getAllProjects, getSubscribedProjects } from "../../Services/projectService";
import "./SearchProjects.css";

export default function SearchProjects({ subscribedOnly = false }) {
  const { user } = useAuth();
  const isProfessor = user.role === "profesor";
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("Todas");
  const [result, setResult] = useState(null);

  useEffect(() => {
    let active = true;
    const load = subscribedOnly ? getSubscribedProjects : getAllProjects;
    load().then(
      (projects) => { if (active) setResult({ projects }); },
      () => { if (active) setResult({ error: "No se pudieron cargar los proyectos." }); },
    );
    return () => { active = false; };
  }, [subscribedOnly]);

  const query = search.trim().toLocaleLowerCase("es");
  const filteredProjects = (result?.projects || []).filter((project) => {
    const matchesName = project.name.toLocaleLowerCase("es").includes(query);
    if (isProfessor) return matchesName;
    const matchesSkill = (project.skill || "").toLocaleLowerCase("es").includes(query);
    return (matchesName || matchesSkill) && (category === "Todas" || project.category === category);
  });

  return (
    <div className="search-projects-page">
      <Navbar />

      <div className="search-projects-container">
        {/* HEADER */}
        <div className="search-projects-header">
          <h1>{subscribedOnly ? "Proyectos" : isProfessor ? "Buscar Proyecto" : "Buscar Proyectos"}</h1>
        </div>

        {isProfessor ? (
          !subscribedOnly && (
            <div className="searchbar-container">
              <input className="searchbar-input" type="search" aria-label="Nombre del proyecto"
                placeholder="Buscar por nombre del proyecto" value={search}
                onChange={(event) => setSearch(event.target.value)} />
            </div>
          )
        ) : (
          <SearchBar search={search} setSearch={setSearch} category={category} setCategory={setCategory} />
        )}

        {/* PROJECTS */}
        <div className="projects-grid">
          {result?.error ? (
            <p role="alert">{result.error}</p>
          ) : !result ? (
            <p>Cargando proyectos...</p>
          ) : filteredProjects.length > 0 ? (
            filteredProjects.map((project) => (
              <ProjectCard
                key={project.id}
                from={subscribedOnly ? "/profesores/proyectos" : undefined}
                project={{
                  ...project,
                  title: project.name || "Sin título",
                  skills: project.skill ? project.skill.split(",").map(s => s.trim()) : [],
                  members: project.members || [], // Default to empty array
                  vacancies: project.vacancies || 0, // Default to 0
                  category: project.category || "General", // Default category
                  image: project.image || "https://images.unsplash.com/photo-1498050108023-c5249f4df085"
                }}
              />
            ))
          ) : (
            <div className="no-projects">
              <p>{subscribedOnly ? "Todavía no estás suscrito a ningún proyecto." : "No se encontraron proyectos."}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}