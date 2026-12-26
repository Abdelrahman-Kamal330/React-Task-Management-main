import { useEffect, useState, SubmitEvent } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  fetchProjects,
  createProject,
  updateProject,
  deleteProject,
  Project,
} from '../../api/api';
import Header from '../../components/Header/Header';
import Sidebar from '../../components/Sidebar/Sidebar';

const DashboardPage = () => {
  const { user } = useAuth();

  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);

  const loadProjects = async () => {
    setLoading(true);
    setError('');

    try {
      const data = await fetchProjects();
      setProjects(data);
    } catch (err) {
      setError('Could not load projects. Please try again.');
    }

    setLoading(false);
  };

  useEffect(() => {
    loadProjects();
  }, []);

  const handleSubmit = async (e: SubmitEvent) => {
    e.preventDefault();

    if (!name) {
      setFormError('Project name is required');
      return;
    }

    setFormError('');
    setSaving(true);

    try {
      if (editingId) {
        const updatedProject = await updateProject(editingId, { name, description });
        setProjects(
          projects.map((project) =>
            project.id === editingId
              ? { ...project, name: updatedProject.name, description: updatedProject.description }
              : project,
          ),
        );
        setEditingId(null);
      } else {
        const newProject = await createProject({ name, description });
        setProjects([...projects, newProject]);
      }

      setName('');
      setDescription('');
      setShowForm(false);
    } catch (err) {
      setFormError('Could not save the project. Please try again.');
    }

    setSaving(false);
  };

  const openNewForm = () => {
    setEditingId(null);
    setName('');
    setDescription('');
    setFormError('');
    setShowForm(true);
  };

  const startEdit = (project: Project) => {
    setEditingId(project.id);
    setName(project.name);
    setDescription(project.description);
    setFormError('');
    setShowForm(true);
  };

  const closeForm = () => {
    setEditingId(null);
    setName('');
    setDescription('');
    setFormError('');
    setShowForm(false);
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this project?')) {
      return;
    }

    if (editingId === id) {
      closeForm();
    }

    const oldProjects = projects;
    setProjects(projects.filter((project) => project.id !== id));

    try {
      await deleteProject(id);
    } catch (err) {
      setProjects(oldProjects);
      alert('Could not delete the project');
    }
  };

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  let totalTasks = 0;
  let doneTasks = 0;

  projects.forEach((project) => {
    totalTasks += project.task_count || 0;
    doneTasks += project.done_count || 0;
  });

  const progress = totalTasks === 0 ? 0 : Math.round((doneTasks / totalTasks) * 100);

  const submitText = editingId ? 'Save changes' : 'Add project';

  return (
    <div className="layout">
      <Sidebar projects={projects} onNewProject={openNewForm} />

      <div className="layout-content">
        <Header title="Dashboard" />

        <main className="dashboard">
          <div className="dashboard-top">
            <button onClick={openNewForm}>+ New Project</button>
          </div>

          {!loading && !error && (
            <div className="stats">
              <div className="stat-card">
                <p>Projects</p>
                <h2>{projects.length}</h2>
              </div>
              <div className="stat-card">
                <p>Tasks</p>
                <h2>{totalTasks}</h2>
              </div>
              <div className="stat-card">
                <p>Completed</p>
                <h2>{doneTasks}</h2>
              </div>
              <div className="stat-card">
                <p>Progress</p>
                <h2>{progress}%</h2>
              </div>
            </div>
          )}

          {showForm && (
            <form className="project-form" onSubmit={handleSubmit}>
              <h2>{editingId ? 'Edit project' : 'New project'}</h2>

              <label htmlFor="project-name">Name</label>
              <input
                id="project-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />

              <label htmlFor="project-description">Description</label>
              <textarea
                id="project-description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />

              {formError && <p className="form-error">{formError}</p>}

              <div className="form-actions">
                <button type="submit" disabled={saving}>
                  {saving ? 'Saving...' : submitText}
                </button>

                <button type="button" className="btn-secondary" onClick={closeForm}>
                  Cancel
                </button>
              </div>
            </form>
          )}

          {loading && <p>Loading...</p>}

          {error && (
            <div className="dashboard-error">
              <p>{error}</p>
              <button onClick={loadProjects}>Retry</button>
            </div>
          )}

          {!loading && !error && projects.length === 0 && <p>No projects yet</p>}

          <div className="project-list">
            {projects.map((project) => {
              const total = project.task_count || 0;
              const done = project.done_count || 0;
              const percent = total === 0 ? 0 : Math.round((done / total) * 100);

              return (
                <div key={project.id} className="project-card">
                  <div className="project-card-top">
                    <span className="project-initial">{project.name[0]}</span>
                  </div>

                  <div className="project-card-body">
                    <Link to={`/project/${project.id}`}>{project.name}</Link>
                    <p>{project.description}</p>

                    <div className="progress-bar">
                      <div className="progress-fill" style={{ width: `${percent}%` }}></div>
                    </div>
                    <p className="progress-text">
                      {percent}% completed · {total} {total === 1 ? 'task' : 'tasks'}
                    </p>

                    <div className="project-actions">
                      <button className="btn-secondary" onClick={() => startEdit(project)}>
                        Edit
                      </button>
                      <button className="btn-danger" onClick={() => handleDelete(project.id)}>
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </main>
      </div>
    </div>
  );
};

export default DashboardPage;
