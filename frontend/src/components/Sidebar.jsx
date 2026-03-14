import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Camera, AlertTriangle, Settings, FileText } from 'lucide-react';

const Sidebar = () => {
  return (
    <aside className="sidebar">
      <nav className="sidebar-nav">
        <NavLink to="/portal/dashboard" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
          <LayoutDashboard size={20} />
          Overview Dashboard
        </NavLink>
        <NavLink to="/portal/analyzer" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
          <Camera size={20} />
          Detection Analyzer
        </NavLink>
        <NavLink to="/portal/complaints" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
          <FileText size={20} />
          Complaints Log
        </NavLink>
        <NavLink to="/portal/risk" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
          <AlertTriangle size={20} />
          Risk Heatmap
        </NavLink>
        <NavLink to="/portal/settings" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
          <Settings size={20} />
          System Settings
        </NavLink>
      </nav>
      
      <div style={{ marginTop: 'auto', padding: '1.5rem', borderTop: '1px solid var(--border-color)' }}>
        <div className="card" style={{ padding: '1rem', backgroundColor: '#F8FAFC', borderColor: '#E2E8F0' }}>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            <strong>System Status:</strong>
            <br/>All APIs operational.
            <br/>PG Portal sync active.
          </p>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
