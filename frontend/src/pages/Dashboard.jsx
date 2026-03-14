import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Popup, CircleMarker } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { MapPin, AlertCircle, CheckCircle, Clock } from 'lucide-react';
import { fetchApi } from '../utils/api';

const Dashboard = () => {
  const [potholes, setPotholes] = useState([]);
  const [stats, setStats] = useState({
    total_detections: 0,
    high_severity: 0,
    awaiting_repair: 0,
    resolved_30d: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [statsData, potholesData] = await Promise.all([
          fetchApi('/complaints/stats'),
          fetchApi('/potholes/')
        ]);
        
        if (statsData) setStats(statsData);
        if (potholesData) setPotholes(potholesData);
      } catch (error) {
        console.error("Error loading dashboard data:", error);
      } finally {
        setLoading(false);
      }
    };
    
    loadData();
    const interval = setInterval(loadData, 30000); // Poll every 30s
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="animate-fade">
      <header style={{ marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2 style={{ fontSize: '1.75rem', color: 'var(--primary-blue)', marginBottom: '0.25rem' }}>Overview Dashboard</h2>
          <p style={{ color: 'var(--text-muted)' }}>Real-time telemetry from automated inspection drones.</p>
        </div>
        <button className="btn btn-primary">Download Incident Report (PDF)</button>
      </header>

      {/* KPI Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1.5rem', marginBottom: '2rem' }}>
        <div className="card" style={{ borderLeft: '4px solid var(--primary-blue)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <h3 style={{ color: 'var(--text-muted)', fontSize: '0.9rem', fontWeight: 600 }}>Total Detections</h3>
            <MapPin size={20} color="var(--primary-blue)" />
          </div>
          <p style={{ fontSize: '2rem', fontWeight: 700, marginTop: '0.5rem' }}>
            {loading ? '...' : stats.total_detections}
          </p>
        </div>
        <div className="card" style={{ borderLeft: '4px solid var(--status-high)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <h3 style={{ color: 'var(--text-muted)', fontSize: '0.9rem', fontWeight: 600 }}>High Severity</h3>
            <AlertCircle size={20} color="var(--status-high)" />
          </div>
          <p style={{ fontSize: '2rem', fontWeight: 700, marginTop: '0.5rem' }}>
            {loading ? '...' : stats.high_severity}
          </p>
        </div>
        <div className="card" style={{ borderLeft: '4px solid var(--status-medium)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <h3 style={{ color: 'var(--text-muted)', fontSize: '0.9rem', fontWeight: 600 }}>Awaiting Repair</h3>
            <Clock size={20} color="var(--status-medium)" />
          </div>
          <p style={{ fontSize: '2rem', fontWeight: 700, marginTop: '0.5rem' }}>
            {loading ? '...' : stats.awaiting_repair}
          </p>
        </div>
        <div className="card" style={{ borderLeft: '4px solid var(--status-resolved)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <h3 style={{ color: 'var(--text-muted)', fontSize: '0.9rem', fontWeight: 600 }}>Resolved (30d)</h3>
            <CheckCircle size={20} color="var(--status-resolved)" />
          </div>
          <p style={{ fontSize: '2rem', fontWeight: 700, marginTop: '0.5rem' }}>
            {loading ? '...' : stats.resolved_30d}
          </p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem' }}>
        <div className="card">
          <h3 style={{ marginBottom: '1rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>Live Highway Heatmap</h3>
          <div className="map-container">
            <MapContainer center={[21.2514, 81.6296]} zoom={11} style={{ height: '100%', width: '100%' }}>
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a>'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              {potholes.map(p => (
                <CircleMarker 
                  key={p.id} 
                  center={[p.lat, p.lng]} 
                  pathOptions={{ 
                    color: p.severity === 'high' ? 'red' : p.severity === 'medium' ? 'orange' : 'green',
                    fillColor: p.severity === 'high' ? 'red' : p.severity === 'medium' ? 'orange' : 'green',
                    fillOpacity: 0.6
                  }}
                  radius={10}
                >
                  <Popup>
                    <strong>ID: {p.id}</strong><br/>
                    Severity: {p.severity.toUpperCase()}<br/>
                    Status: {p.status.toUpperCase()}<br/>
                    Road: {p.road}
                  </Popup>
                </CircleMarker>
              ))}
            </MapContainer>
          </div>
        </div>

        <div className="card" style={{ maxHeight: '600px', overflowY: 'auto' }}>
          <h3 style={{ marginBottom: '1rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem', position: 'sticky', top: 0, backgroundColor: 'white' }}>Recent Detections</h3>
          <table className="gov-table" style={{ fontSize: '0.9rem' }}>
            <thead>
              <tr>
                <th>Incident ID</th>
                <th>Location</th>
                <th>Severity</th>
              </tr>
            </thead>
            <tbody>
              {potholes.slice(0, 10).map(p => (
                <tr key={p.id}>
                  <td style={{ fontWeight: 500, color: 'var(--primary-blue)' }}>{p.id}</td>
                  <td>{p.road}</td>
                  <td>
                    <span className={`badge ${p.severity}`}>{p.severity}</span>
                  </td>
                </tr>
              ))}
              {potholes.length === 0 && !loading && (
                <tr>
                  <td colSpan="3" style={{ textAlign: 'center', padding: '2rem' }}>No detections recorded yet.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
