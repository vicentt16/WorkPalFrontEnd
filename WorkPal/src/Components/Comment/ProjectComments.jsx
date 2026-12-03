import { useEffect, useState } from "react";
import { apiError } from "../../Services/api";
import { createProjectComment, getProjectComments } from "../../Services/projectService";
import "./ProjectComments.css";

const maxLength = 2000;

export default function ProjectComments({ projectId, canComment }) {
  const [comments, setComments] = useState(null);
  const [draft, setDraft] = useState("");
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [saveError, setSaveError] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    getProjectComments(projectId, controller.signal)
      .then(setComments)
      .catch((error) => {
        if (!controller.signal.aborted) {
          setLoadError(apiError(error, "No se pudieron cargar los comentarios."));
        }
      });
    return () => controller.abort();
  }, [projectId, attempt]);

  async function publish(event) {
    event.preventDefault();
    const content = draft.trim();
    if (!content || saving || comments === null) return;
    setSaving(true);
    setSaveError("");
    try {
      const comment = await createProjectComment(projectId, content);
      setComments((current) => [...current, comment]);
      setDraft("");
    } catch (error) {
      setSaveError(apiError(error, "No se pudo publicar el comentario."));
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="project-comments-section" aria-labelledby="project-comments-title">
      <div className="project-comments-container">
        <h2 id="project-comments-title">Comentarios de profesores</h2>
        {loadError ? (
          <>
            <p role="alert">{loadError}</p>
            <button type="button" className="add-task-btn" onClick={() => {
              setLoadError("");
              setAttempt(attempt + 1);
            }}>Reintentar</button>
          </>
        ) : comments === null ? (
          <p role="status">Cargando comentarios…</p>
        ) : (
          <>
            {comments.length === 0 ? (
              <p>Aún no hay comentarios.</p>
            ) : (
              <ul className="project-comments-list">
                {comments.map((comment) => (
                  <li key={comment.id}>
                    <div className="project-comment-meta">
                      <strong>{comment.autor}</strong>
                      <time dateTime={comment.creado_en}>
                        {new Date(comment.creado_en).toLocaleString()}
                      </time>
                    </div>
                    <p>{comment.contenido}</p>
                  </li>
                ))}
              </ul>
            )}
            {canComment && (
              <form className="project-comment-form" onSubmit={publish}>
                <label htmlFor="project-comment">Escribe un comentario</label>
                <textarea
                  id="project-comment"
                  value={draft}
                  onChange={(event) => setDraft(event.target.value)}
                  maxLength={maxLength}
                  disabled={saving}
                  rows={4}
                  required
                />
                {saveError && <p role="alert">{saveError}</p>}
                <button type="submit" className="add-task-btn" disabled={saving || !draft.trim()}>
                  {saving ? "Publicando…" : "Publicar comentario"}
                </button>
              </form>
            )}
          </>
        )}
      </div>
    </section>
  );
}
