import { useEffect, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  fetchProject,
  fetchProjects,
  createTask,
  updateTask,
  deleteTask,
  CreateTaskData,
  Project,
  Task,
  TaskStatus,
} from '../../api/api';
import Header from '../../components/Header/Header';
import Sidebar from '../../components/Sidebar/Sidebar';
import TaskCard from '../../components/TaskCard/TaskCard';
import TaskForm from '../../components/TaskForm/TaskForm';

const columns: { status: TaskStatus; title: string }[] = [
  { status: 'todo', title: 'To Do' },
  { status: 'in_progress', title: 'In Progress' },
  { status: 'done', title: 'Done' },
];

const ProjectPage = () => {
  const { user } = useAuth();
  const { id } = useParams();

  const [project, setProject] = useState<Project | null>(null);
  const [sidebarProjects, setSidebarProjects] = useState<Project[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [justDoneId, setJustDoneId] = useState('');

  const [search, setSearch] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [assigneeFilter, setAssigneeFilter] = useState('');

  const loadProject = async () => {
    setLoading(true);
    setError('');

    try {
      const data = await fetchProject(id as string);
      const projectsList = await fetchProjects();

      setProject(data);
      setTasks(data.tasks);
      setSidebarProjects(projectsList);
    } catch (err) {
      setError('Could not load the project. Please try again.');
    }

    setLoading(false);
  };

  useEffect(() => {
    loadProject();
  }, [id]);

  const handleSaveTask = async (data: CreateTaskData) => {
    if (editingTask) {
      const updatedTask = await updateTask(editingTask.id, data);
      setTasks(tasks.map((task) => (task.id === updatedTask.id ? updatedTask : task)));
      setEditingTask(null);
    } else {
      const newTask = await createTask(id as string, data);
      setTasks([...tasks, newTask]);
    }
  };

  const handleStatusChange = async (taskId: string, status: TaskStatus) => {
    const oldTasks = tasks;
    setTasks(tasks.map((task) => (task.id === taskId ? { ...task, status } : task)));

    if (status === 'done') {
      setJustDoneId(taskId);
    }

    try {
      await updateTask(taskId, { status });
    } catch (err) {
      setTasks(oldTasks);
      alert('Could not update the task');
    }
  };

  const handleDeleteTask = async (taskId: string) => {
    if (!window.confirm('Delete this task?')) {
      return;
    }

    if (editingTask && editingTask.id === taskId) {
      setEditingTask(null);
    }

    const oldTasks = tasks;
    setTasks(tasks.filter((task) => task.id !== taskId));

    try {
      await deleteTask(taskId);
    } catch (err) {
      setTasks(oldTasks);
      alert('Could not delete the task');
    }
  };

  const clearFilters = () => {
    setSearch('');
    setPriorityFilter('');
    setAssigneeFilter('');
  };

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const filteredTasks = tasks.filter((task) => {
    const searchText = search.toLowerCase();
    const matchesSearch =
      task.title.toLowerCase().includes(searchText) ||
      task.description.toLowerCase().includes(searchText) ||
      (task.assignee_id || '').toLowerCase().includes(searchText);
    const matchesPriority = priorityFilter === '' || task.priority === priorityFilter;
    const matchesAssignee = assigneeFilter === '' || task.assignee_id === assigneeFilter;

    return matchesSearch && matchesPriority && matchesAssignee;
  });

  const assignees: string[] = [];
  tasks.forEach((task) => {
    if (task.assignee_id && !assignees.includes(task.assignee_id)) {
      assignees.push(task.assignee_id);
    }
  });

  return (
    <div className="layout">
      <Sidebar projects={sidebarProjects} />

      <div className="layout-content">
        <Header title="Project" />

        <main className="project-page">
          <Link to="/dashboard" className="back-link">
            ← Back to dashboard
          </Link>

          {loading && <p>Loading...</p>}

          {error && (
            <div className="project-error">
              <p>{error}</p>
              <button onClick={loadProject}>Retry</button>
            </div>
          )}

          {project && (
            <>
              <h1>{project.name}</h1>
              <p className="project-description">{project.description}</p>

              <TaskForm
                key={editingTask ? editingTask.id : 'new'}
                task={editingTask}
                onSubmit={handleSaveTask}
                onCancel={() => setEditingTask(null)}
              />

              <div className="filters">
                <input
                  type="text"
                  placeholder="Search tasks..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />

                <select value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value)}>
                  <option value="">All priorities</option>
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>

                <select value={assigneeFilter} onChange={(e) => setAssigneeFilter(e.target.value)}>
                  <option value="">All assignees</option>
                  {assignees.map((assignee) => (
                    <option key={assignee} value={assignee}>
                      {assignee}
                    </option>
                  ))}
                </select>

                <button type="button" className="btn-secondary" onClick={clearFilters}>
                  Clear filters
                </button>
              </div>

              <div className="board">
                {columns.map((column) => {
                  const columnTasks = filteredTasks.filter((task) => task.status === column.status);

                  return (
                    <div key={column.status} className="board-column">
                      <h2>
                        {column.title} ({columnTasks.length})
                      </h2>

                      {columnTasks.length === 0 && <p className="empty-column">No tasks</p>}

                      {columnTasks.map((task) => (
                        <TaskCard
                          key={task.id}
                          task={task}
                          highlight={task.id === justDoneId}
                          onStatusChange={handleStatusChange}
                          onEdit={setEditingTask}
                          onDelete={handleDeleteTask}
                        />
                      ))}
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  );
};

export default ProjectPage;
