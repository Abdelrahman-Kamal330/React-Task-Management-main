import { Link } from 'react-router-dom';
import { Project } from '../../api/api';

interface SidebarProps {
  projects: Project[];
  onNewProject?: () => void;
}

const Sidebar = ({ projects, onNewProject }: SidebarProps) => {
  return (
    <aside className="sidebar">
      <Link to="/dashboard" className="sidebar-logo">
        TaskFlow
      </Link>

      <p className="sidebar-title">Menu</p>
      <Link to="/dashboard" className="sidebar-link">
        Dashboard
      </Link>

      <p className="sidebar-title">Projects</p>
      {projects.map((project) => (
        <Link key={project.id} to={`/project/${project.id}`} className="sidebar-link">
          {project.name}
        </Link>
      ))}

      {onNewProject ? (
        <button className="sidebar-link" onClick={onNewProject}>
          + New project
        </button>
      ) : (
        <Link to="/dashboard" className="sidebar-link">
          + New project
        </Link>
      )}
    </aside>
  );
};

export default Sidebar;
