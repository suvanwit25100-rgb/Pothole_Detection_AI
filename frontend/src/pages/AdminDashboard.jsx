import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, CircleMarker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { ShieldAlert, Users, AlertTriangle, CheckCircle, Clock, Activity, TrendingUp, MapPin, FileText, BarChart3, Loader } from 'lucide-react';
import { fetchApi, getUserProfile } from '../utils/api';

const AdminDashboard = () => {
  const [analytics, setAnalytics] = useState(null);
  const [activityLog, setActivityLog] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const user = getUserProfile();

  useEffect(() => {
    const load = async () => {
      try {
        const [analyticsData, logData, complaintsData] = await Promise.all([
          fetchApi('/admin/analytics'),
          fetchApi('/admin/activity-log'),
          fetchApi('/complaints/')
        ]);
        if (analyticsData) setAnalytics(analyticsData);
        if (logData) setActivityLog(logData);
        if (complaintsData) setComplaints(complaintsData);
      } catch (err) {
        console.error("Admin load error:", err);
      } finally {
        setLoading(false);
      }
    };
    load();
    const interval = setInterval(load, 30000);
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
        <Loader className="animate-spin" size={48} color="#1a365d" />
      </div>
    );
  }

  const stats = analytics || {};
  const severityData = stats.severity_breakdown || {};
  const statusData = stats.status_breakdown || {};
  const topRoads = stats.top_roads || [];

  const totalComplaints = stats.total_complaints || 0;

  return (
    <div className="admin-dashboard">
      {/* Government Header Bar */}
      <div className="admin-header-bar">
        <div className="admin-header-left">
          <ShieldAlert size={32} color="#F37021" />
          <div>
            <h2>Administrative Command Center</h2>
            <p>Chhattisgarh Public Works — Autonomous Road Hazard Intelligence</p>
          </div>
        </div>
        <div className="admin-header-right">
          <span className="admin-badge">
            <Activity size={14} /> LIVE
          </span>
          <span className="admin-user-badge">
            {user?.name || 'Administrator'} — {(user?.role || 'admin').toUpperCase()}
          </span>
        </div>
      </div>

      {/* KPI Row */}
      <div className="admin-kpi-grid">
        <div className="admin-kpi-card" style={{ borderLeftColor: '#1a365d' }}>
          <div className="kpi-icon-wrap" style={{ backgroundColor: 'rgba(26,54,93,0.1)' }}>
            <MapPin size={22} color="#1a365d" />
          </div>
          <div>
            <p className="kpi-label">Total Detections</p>
            <h3 className="kpi-value">{stats.total_potholes || 0}</h3>
          </div>
        </div>
        <div className="admin-kpi-card" style={{ borderLeftColor: '#c53030' }}>
          <div className="kpi-icon-wrap" style={{ backgroundColor: 'rgba(197,48,48,0.1)' }}>
            <AlertTriangle size={22} color="#c53030" />
          </div>
          <div>
            <p className="kpi-label">High Severity</p>
            <h3 className="kpi-value">{severityData.high || 0}</h3>
          </div>
        </div>
        <div className="admin-kpi-card" style={{ borderLeftColor: '#d69e2e' }}>
          <div className="kpi-icon-wrap" style={{ backgroundColor: 'rgba(214,158,46,0.1)' }}>
            <Clock size={22} color="#d69e2e" />
          </div>
          <div>
            <p className="kpi-label">Pending Review</p>
            <h3 className="kpi-value">{(statusData.reported || 0) + (statusData.in_review || 0)}</h3>
          </div>
        </div>
        <div className="admin-kpi-card" style={{ borderLeftColor: '#276749' }}>
          <div className="kpi-icon-wrap" style={{ backgroundColor: 'rgba(39,103,73,0.1)' }}>
            <CheckCircle size={22} color="#276749" />
          </div>
          <div>
            <p className="kpi-label">Resolved</p>
            <h3 className="kpi-value">{statusData.resolved || 0}</h3>
          </div>
        </div>
        <div className="admin-kpi-card" style={{ borderLeftColor: '#2b6cb0' }}>
          <div className="kpi-icon-wrap" style={{ backgroundColor: 'rgba(43,108,176,0.1)' }}>
            <Users size={22} color="#2b6cb0" />
          </div>
          <div>
            <p className="kpi-label">Registered Users</p>
            <h3 className="kpi-value">{stats.total_users || 0}</h3>
          </div>
        </div>
        <div className="admin-kpi-card" style={{ borderLeftColor: '#553c9a' }}>
          <div className="kpi-icon-wrap" style={{ backgroundColor: 'rgba(85,60,154,0.1)' }}>
            <TrendingUp size={22} color="#553c9a" />
          </div>
          <div>
            <p className="kpi-label">Avg Response</p>
            <h3 className="kpi-value">{stats.avg_response_days || 0} days</h3>
          </div>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="admin-content-grid">
        {/* Severity Breakdown */}
        <div className="admin-panel">
          <h3 className="panel-title"><BarChart3 size={18} /> Severity Breakdown</h3>
          <div className="severity-bars">
            {['high', 'medium', 'low'].map(sev => {
              const count = severityData[sev] || 0;
              const pct = totalComplaints > 0 ? Math.round((count / totalComplaints) * 100) : 0;
              const colors = { high: '#c53030', medium: '#d69e2e', low: '#276749' };
              return (
                <div key={sev} className="severity-bar-row">
                  <span className="sev-label">{sev.toUpperCase()}</span>
                  <div className="sev-bar-bg">
                    <div className="sev-bar-fill" style={{ width: `${pct}%`, backgroundColor: colors[sev] }}></div>
                  </div>
                  <span className="sev-count">{count} ({pct}%)</span>
                </div>
              );
            })}
          </div>

          <h3 className="panel-title" style={{ marginTop: '2rem' }}><FileText size={18} /> Status Distribution</h3>
          <div className="status-grid">
            {Object.entries(statusData).map(([key, val]) => (
              <div key={key} className="status-chip">
                <span className="status-dot" style={{ 
                  backgroundColor: key === 'resolved' ? '#276749' : key === 'escalated' ? '#c53030' : key === 'in_review' ? '#d69e2e' : '#718096' 
                }}></span>
                <span>{key.replace('_', ' ').toUpperCase()}</span>
                <strong>{val}</strong>
              </div>
            ))}
          </div>
        </div>

        {/* Top Affected Roads */}
        <div className="admin-panel">
          <h3 className="panel-title"><MapPin size={18} /> Top Affected Roads</h3>
          {topRoads.length > 0 ? (
            <div className="road-list">
              {topRoads.map((r, i) => (
                <div key={i} className="road-item">
                  <span className="road-rank">#{i + 1}</span>
                  <span className="road-name">{r.road}</span>
                  <span className="road-count">{r.count} incidents</span>
                </div>
              ))}
            </div>
          ) : (
            <p style={{ color: '#718096', textAlign: 'center', padding: '2rem' }}>No road data available yet.</p>
          )}

          <h3 className="panel-title" style={{ marginTop: '2rem' }}><Activity size={18} /> Recent Admin Activity</h3>
          <div className="activity-feed">
            {activityLog.length > 0 ? activityLog.slice(0, 5).map(a => (
              <div key={a.id} className="activity-item">
                <div className="activity-dot"></div>
                <div>
                  <p className="activity-action"><strong>{a.admin_name}</strong> — {a.action}</p>
                  {a.notes && <p className="activity-note">{a.notes}</p>}
                  <p className="activity-time">{a.timestamp}</p>
                </div>
              </div>
            )) : (
              <p style={{ color: '#718096', textAlign: 'center', padding: '1rem' }}>No admin actions recorded yet.</p>
            )}
          </div>
        </div>
      </div>

      {/* Complaints Table */}
      <div className="admin-panel" style={{ marginTop: '1.5rem' }}>
        <h3 className="panel-title"><FileText size={18} /> Active Grievances Register</h3>
        <div style={{ overflowX: 'auto' }}>
          <table className="admin-table">
            <thead>
              <tr>
                <th>Ticket ID</th>
                <th>Date Filed</th>
                <th>Road / Location</th>
                <th>Severity</th>
                <th>Reports</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {complaints.length > 0 ? complaints.slice(0, 15).map(c => (
                <tr key={c.db_id}>
                  <td className="ticket-id">{c.id}</td>
                  <td>{c.date}</td>
                  <td>{c.road_name || c.location || '—'}</td>
                  <td><span className={`admin-badge-sev ${c.severity}`}>{c.severity.toUpperCase()}</span></td>
                  <td style={{ textAlign: 'center' }}>{c.num_reports}</td>
                  <td><span className={`admin-badge-status ${c.status}`}>{c.status.replace('_', ' ').toUpperCase()}</span></td>
                </tr>
              )) : (
                <tr><td colSpan="6" style={{ textAlign: 'center', padding: '2rem', color: '#718096' }}>No grievances registered.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <style>{`
        .admin-dashboard {
          animation: fadeIn 0.5s ease;
        }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }

        .admin-header-bar {
          display: flex;
          justify-content: space-between;
          align-items: center;
          background: linear-gradient(135deg, #1a365d, #2c5282);
          color: white;
          padding: 1.25rem 2rem;
          border-radius: 8px;
          margin-bottom: 1.5rem;
          box-shadow: 0 4px 12px rgba(26, 54, 93, 0.3);
        }
        .admin-header-left {
          display: flex;
          align-items: center;
          gap: 1rem;
        }
        .admin-header-left h2 {
          font-size: 1.5rem;
          margin: 0;
          border-bottom: none;
          color: white;
        }
        .admin-header-left p {
          margin: 0;
          font-size: 0.85rem;
          opacity: 0.8;
        }
        .admin-header-right {
          display: flex;
          align-items: center;
          gap: 1rem;
        }
        .admin-badge {
          display: flex;
          align-items: center;
          gap: 4px;
          background: rgba(72, 187, 120, 0.2);
          border: 1px solid #48bb78;
          color: #48bb78;
          padding: 4px 12px;
          border-radius: 20px;
          font-size: 0.75rem;
          font-weight: 700;
          letter-spacing: 1px;
        }
        .admin-user-badge {
          background: rgba(255,255,255,0.1);
          padding: 6px 14px;
          border-radius: 6px;
          font-size: 0.85rem;
          font-weight: 600;
        }

        .admin-kpi-grid {
          display: grid;
          grid-template-columns: repeat(6, 1fr);
          gap: 1rem;
          margin-bottom: 1.5rem;
        }
        .admin-kpi-card {
          background: white;
          border: 1px solid #e2e8f0;
          border-left: 4px solid;
          border-radius: 8px;
          padding: 1.25rem;
          display: flex;
          align-items: center;
          gap: 1rem;
          box-shadow: 0 1px 3px rgba(0,0,0,0.06);
        }
        .kpi-icon-wrap {
          width: 44px;
          height: 44px;
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }
        .kpi-label {
          margin: 0;
          font-size: 0.75rem;
          color: #718096;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }
        .kpi-value {
          margin: 0;
          font-size: 1.8rem;
          font-weight: 800;
          color: #1a365d;
          line-height: 1.1;
        }

        .admin-content-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 1.5rem;
        }
        .admin-panel {
          background: white;
          border: 1px solid #e2e8f0;
          border-radius: 8px;
          padding: 1.5rem;
          box-shadow: 0 1px 3px rgba(0,0,0,0.06);
        }
        .panel-title {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 1rem;
          font-weight: 700;
          color: #1a365d;
          border-bottom: 2px solid #e2e8f0;
          padding-bottom: 0.75rem;
          margin-bottom: 1rem;
          margin-top: 0;
        }

        .severity-bar-row {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          margin-bottom: 0.75rem;
        }
        .sev-label {
          width: 70px;
          font-size: 0.8rem;
          font-weight: 700;
          color: #4a5568;
        }
        .sev-bar-bg {
          flex: 1;
          height: 10px;
          background: #edf2f7;
          border-radius: 5px;
          overflow: hidden;
        }
        .sev-bar-fill {
          height: 100%;
          border-radius: 5px;
          transition: width 1s ease;
        }
        .sev-count {
          font-size: 0.8rem;
          color: #4a5568;
          font-weight: 600;
          min-width: 70px;
          text-align: right;
        }

        .status-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 0.5rem;
        }
        .status-chip {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 0.5rem 0.75rem;
          background: #f7fafc;
          border: 1px solid #e2e8f0;
          border-radius: 6px;
          font-size: 0.8rem;
          color: #4a5568;
        }
        .status-chip strong { margin-left: auto; color: #1a365d; }
        .status-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          flex-shrink: 0;
        }

        .road-list { display: flex; flex-direction: column; gap: 0.5rem; }
        .road-item {
          display: flex;
          align-items: center;
          gap: 1rem;
          padding: 0.75rem 1rem;
          background: #f7fafc;
          border: 1px solid #e2e8f0;
          border-radius: 6px;
        }
        .road-rank { font-weight: 800; color: #1a365d; font-size: 1rem; }
        .road-name { flex: 1; font-weight: 500; color: #2d3748; }
        .road-count { font-size: 0.85rem; color: #718096; font-weight: 600; }

        .activity-feed { display: flex; flex-direction: column; gap: 0.75rem; }
        .activity-item {
          display: flex;
          gap: 0.75rem;
          padding: 0.5rem 0;
          border-bottom: 1px solid #f0f0f0;
        }
        .activity-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: #2b6cb0;
          margin-top: 6px;
          flex-shrink: 0;
        }
        .activity-action { margin: 0; font-size: 0.85rem; color: #2d3748; }
        .activity-note { margin: 2px 0 0; font-size: 0.8rem; color: #718096; font-style: italic; }
        .activity-time { margin: 2px 0 0; font-size: 0.75rem; color: #a0aec0; }

        .admin-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 0.9rem;
        }
        .admin-table thead {
          background: #1a365d;
          color: white;
        }
        .admin-table th {
          padding: 0.75rem 1rem;
          text-align: left;
          font-weight: 600;
          font-size: 0.8rem;
          letter-spacing: 0.5px;
          text-transform: uppercase;
        }
        .admin-table td {
          padding: 0.75rem 1rem;
          border-bottom: 1px solid #e2e8f0;
          color: #2d3748;
        }
        .admin-table tr:hover td { background: #f7fafc; }
        .ticket-id { font-weight: 700; color: #2b6cb0 !important; }

        .admin-badge-sev {
          display: inline-block;
          padding: 2px 10px;
          border-radius: 4px;
          font-size: 0.75rem;
          font-weight: 700;
        }
        .admin-badge-sev.high { background: #fff5f5; color: #c53030; border: 1px solid #feb2b2; }
        .admin-badge-sev.medium { background: #fffff0; color: #d69e2e; border: 1px solid #fefcbf; }
        .admin-badge-sev.low { background: #f0fff4; color: #276749; border: 1px solid #c6f6d5; }

        .admin-badge-status {
          display: inline-block;
          padding: 2px 10px;
          border-radius: 4px;
          font-size: 0.75rem;
          font-weight: 600;
        }
        .admin-badge-status.resolved { background: #f0fff4; color: #276749; }
        .admin-badge-status.escalated { background: #fff5f5; color: #c53030; }
        .admin-badge-status.in_review { background: #fffff0; color: #d69e2e; }
        .admin-badge-status.reported { background: #ebf8ff; color: #2b6cb0; }

        @media (max-width: 1200px) {
          .admin-kpi-grid { grid-template-columns: repeat(3, 1fr); }
          .admin-content-grid { grid-template-columns: 1fr; }
        }
      `}</style>
    </div>
  );
};

export default AdminDashboard;
