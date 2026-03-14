import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, CircleMarker, Popup, LayersControl, LayerGroup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { ShieldAlert, Map, Eye, EyeOff, Loader, MapPin, Users, TrendingUp, AlertTriangle, Filter } from 'lucide-react';
import { fetchApi, getUserProfile } from '../utils/api';

const { Overlay } = LayersControl;

const SEVERITY_COLORS = {
  high: '#c53030',
  medium: '#d69e2e',
  low: '#276749',
};

const RISK_COLORS = {
  high: '#e53e3e',
  medium: '#dd6b20',
  low: '#38a169',
};

const AdminMapDisplay = () => {
  const [mapData, setMapData] = useState({ potholes: [], reports: [], predictions: [] });
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState({ severity: 'all', status: 'all' });
  const user = getUserProfile();

  useEffect(() => {
    const load = async () => {
      try {
        const data = await fetchApi('/admin/map-data');
        if (data) setMapData(data);
      } catch (err) {
        console.error("Map data load error:", err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const filteredPotholes = mapData.potholes.filter(p => {
    if (filter.severity !== 'all' && p.severity !== filter.severity) return false;
    if (filter.status !== 'all' && p.status !== filter.status) return false;
    return true;
  });

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
        <Loader className="animate-spin" size={48} color="#1a365d" />
      </div>
    );
  }

  return (
    <div className="admin-dashboard">
      {/* Header */}
      <div className="admin-header-bar">
        <div className="admin-header-left">
          <Map size={28} color="#F37021" />
          <div>
            <h2>Geospatial Intelligence Map</h2>
            <p>Unified view of all detections, citizen reports, and predictive risk layers</p>
          </div>
        </div>
        <div className="admin-header-right">
          <span className="admin-user-badge">{user?.name || 'Administrator'}</span>
        </div>
      </div>

      {/* Stats Strip */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem', marginBottom: '1.5rem' }}>
        <div className="map-stat-card">
          <MapPin size={18} color="#c53030" />
          <div>
            <span className="map-stat-val">{mapData.potholes.length}</span>
            <span className="map-stat-label">Potholes Detected</span>
          </div>
        </div>
        <div className="map-stat-card">
          <Users size={18} color="#2b6cb0" />
          <div>
            <span className="map-stat-val">{mapData.reports.length}</span>
            <span className="map-stat-label">Citizen Reports</span>
          </div>
        </div>
        <div className="map-stat-card">
          <TrendingUp size={18} color="#553c9a" />
          <div>
            <span className="map-stat-val">{mapData.predictions.length}</span>
            <span className="map-stat-label">Risk Predictions</span>
          </div>
        </div>
        <div className="map-stat-card">
          <AlertTriangle size={18} color="#c53030" />
          <div>
            <span className="map-stat-val">{mapData.potholes.filter(p => p.severity === 'high').length}</span>
            <span className="map-stat-label">High Severity</span>
          </div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="admin-panel" style={{ marginBottom: '1rem', padding: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Filter size={16} color="#718096" />
            <span style={{ fontWeight: 700, color: '#1a365d', fontSize: '0.85rem' }}>FILTERS:</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <label style={{ fontSize: '0.8rem', fontWeight: 600, color: '#4a5568' }}>Severity:</label>
            <select
              value={filter.severity}
              onChange={e => setFilter(prev => ({ ...prev, severity: e.target.value }))}
              style={{ padding: '4px 8px', borderRadius: '4px', border: '1px solid #e2e8f0', fontSize: '0.85rem' }}
            >
              <option value="all">All</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <label style={{ fontSize: '0.8rem', fontWeight: 600, color: '#4a5568' }}>Status:</label>
            <select
              value={filter.status}
              onChange={e => setFilter(prev => ({ ...prev, status: e.target.value }))}
              style={{ padding: '4px 8px', borderRadius: '4px', border: '1px solid #e2e8f0', fontSize: '0.85rem' }}
            >
              <option value="all">All</option>
              <option value="reported">Reported</option>
              <option value="in_review">In Review</option>
              <option value="resolved">Resolved</option>
              <option value="escalated">Escalated</option>
            </select>
          </div>
          <div style={{ marginLeft: 'auto', display: 'flex', gap: '1rem' }}>
            <LegendItem color="#c53030" label="High Severity" />
            <LegendItem color="#d69e2e" label="Medium" />
            <LegendItem color="#276749" label="Low" />
            <LegendItem color="#2b6cb0" label="Citizen Report" shape="diamond" />
            <LegendItem color="#805ad5" label="Risk Prediction" shape="ring" />
          </div>
        </div>
      </div>

      {/* Map */}
      <div className="admin-panel" style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ height: '65vh', width: '100%' }}>
          <MapContainer center={[21.2514, 81.6296]} zoom={12} style={{ height: '100%', width: '100%' }}>
            <LayersControl position="topright">
              <LayersControl.BaseLayer checked name="Street Map">
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a>'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
              </LayersControl.BaseLayer>
              <LayersControl.BaseLayer name="Satellite">
                <TileLayer
                  attribution='&copy; Esri'
                  url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
                />
              </LayersControl.BaseLayer>

              {/* Pothole Layer */}
              <Overlay checked name="🔴 Pothole Detections">
                <LayerGroup>
                  {filteredPotholes.map(p => (
                    <CircleMarker
                      key={`ph-${p.id}`}
                      center={[p.lat, p.lng]}
                      pathOptions={{
                        color: SEVERITY_COLORS[p.severity] || '#718096',
                        fillColor: SEVERITY_COLORS[p.severity] || '#718096',
                        fillOpacity: 0.7,
                        weight: 2,
                      }}
                      radius={p.severity === 'high' ? 12 : p.severity === 'medium' ? 9 : 7}
                    >
                      <Popup>
                        <div style={{ fontFamily: 'Inter, sans-serif', minWidth: '200px' }}>
                          <div style={{ background: '#1a365d', color: 'white', padding: '8px 12px', margin: '-14px -20px 10px', borderRadius: '4px 4px 0 0' }}>
                            <strong>POTHOLE #{p.id}</strong>
                          </div>
                          <table style={{ fontSize: '0.85rem', width: '100%' }}>
                            <tbody>
                              <tr><td style={{ color: '#718096', fontWeight: 600 }}>Severity</td><td><span style={{ color: SEVERITY_COLORS[p.severity], fontWeight: 700 }}>{p.severity.toUpperCase()}</span></td></tr>
                              <tr><td style={{ color: '#718096', fontWeight: 600 }}>Confidence</td><td>{p.confidence ? `${(p.confidence * 100).toFixed(1)}%` : '—'}</td></tr>
                              <tr><td style={{ color: '#718096', fontWeight: 600 }}>Road</td><td>{p.road || '—'}</td></tr>
                              <tr><td style={{ color: '#718096', fontWeight: 600 }}>Status</td><td>{(p.status || 'unknown').replace('_', ' ').toUpperCase()}</td></tr>
                              <tr><td style={{ color: '#718096', fontWeight: 600 }}>Detected</td><td>{p.date || '—'}</td></tr>
                              <tr><td style={{ color: '#718096', fontWeight: 600 }}>Coords</td><td style={{ fontSize: '0.75rem' }}>{p.lat.toFixed(4)}, {p.lng.toFixed(4)}</td></tr>
                            </tbody>
                          </table>
                        </div>
                      </Popup>
                    </CircleMarker>
                  ))}
                </LayerGroup>
              </Overlay>

              {/* Report Layer */}
              <Overlay checked name="🔵 Citizen Reports">
                <LayerGroup>
                  {mapData.reports.map(r => (
                    <CircleMarker
                      key={`rp-${r.id}`}
                      center={[r.lat || 21.25, r.lng || 81.63]}
                      pathOptions={{
                        color: '#2b6cb0',
                        fillColor: '#63b3ed',
                        fillOpacity: 0.6,
                        weight: 2,
                      }}
                      radius={7}
                    >
                      <Popup>
                        <div style={{ fontFamily: 'Inter, sans-serif', minWidth: '180px' }}>
                          <div style={{ background: '#2b6cb0', color: 'white', padding: '8px 12px', margin: '-14px -20px 10px', borderRadius: '4px 4px 0 0' }}>
                            <strong>CITIZEN REPORT #{r.id}</strong>
                          </div>
                          <table style={{ fontSize: '0.85rem', width: '100%' }}>
                            <tbody>
                              <tr><td style={{ color: '#718096', fontWeight: 600 }}>Reporter</td><td>{r.user_name}</td></tr>
                              <tr><td style={{ color: '#718096', fontWeight: 600 }}>Source</td><td>{(r.source || 'upload').toUpperCase()}</td></tr>
                              <tr><td style={{ color: '#718096', fontWeight: 600 }}>Filed</td><td>{r.date || '—'}</td></tr>
                            </tbody>
                          </table>
                        </div>
                      </Popup>
                    </CircleMarker>
                  ))}
                </LayerGroup>
              </Overlay>

              {/* Prediction / Heatmap Layer */}
              <Overlay checked name="🟣 Risk Predictions (PVI)">
                <LayerGroup>
                  {mapData.predictions.map(p => (
                    <CircleMarker
                      key={`pr-${p.id}`}
                      center={[p.lat, p.lng]}
                      pathOptions={{
                        color: RISK_COLORS[p.risk_level] || '#805ad5',
                        fillColor: RISK_COLORS[p.risk_level] || '#805ad5',
                        fillOpacity: 0.25,
                        weight: 1,
                        dashArray: '4 4',
                      }}
                      radius={Math.max(15, p.pvi_score * 0.6)}
                    >
                      <Popup>
                        <div style={{ fontFamily: 'Inter, sans-serif', minWidth: '200px' }}>
                          <div style={{ background: '#553c9a', color: 'white', padding: '8px 12px', margin: '-14px -20px 10px', borderRadius: '4px 4px 0 0' }}>
                            <strong>RISK PREDICTION #{p.id}</strong>
                          </div>
                          <table style={{ fontSize: '0.85rem', width: '100%' }}>
                            <tbody>
                              <tr><td style={{ color: '#718096', fontWeight: 600 }}>PVI Score</td><td><strong style={{ color: RISK_COLORS[p.risk_level] }}>{p.pvi_score}/100</strong></td></tr>
                              <tr><td style={{ color: '#718096', fontWeight: 600 }}>Risk</td><td>{p.risk_level.toUpperCase()}</td></tr>
                              <tr><td style={{ color: '#718096', fontWeight: 600 }}>Rainfall</td><td>{p.rainfall_mm ? `${p.rainfall_mm} mm` : '—'}</td></tr>
                              <tr><td style={{ color: '#718096', fontWeight: 600 }}>Temp</td><td>{p.temperature_c ? `${p.temperature_c}°C` : '—'}</td></tr>
                              <tr><td style={{ color: '#718096', fontWeight: 600 }}>Road Type</td><td>{p.road_type || '—'}</td></tr>
                            </tbody>
                          </table>
                        </div>
                      </Popup>
                    </CircleMarker>
                  ))}
                </LayerGroup>
              </Overlay>
            </LayersControl>
          </MapContainer>
        </div>
      </div>

      <style>{`
        .map-stat-card {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          background: white;
          border: 1px solid #e2e8f0;
          border-radius: 8px;
          padding: 1rem 1.25rem;
          box-shadow: 0 1px 3px rgba(0,0,0,0.06);
        }
        .map-stat-val {
          display: block;
          font-size: 1.5rem;
          font-weight: 800;
          color: #1a365d;
          line-height: 1;
        }
        .map-stat-label {
          display: block;
          font-size: 0.75rem;
          color: #718096;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.3px;
        }
        .legend-item {
          display: flex;
          align-items: center;
          gap: 5px;
          font-size: 0.75rem;
          color: #4a5568;
          font-weight: 600;
        }
        .legend-dot {
          width: 10px;
          height: 10px;
          border-radius: 50%;
          flex-shrink: 0;
        }
        .legend-diamond {
          width: 10px;
          height: 10px;
          transform: rotate(45deg);
          flex-shrink: 0;
        }
        .legend-ring {
          width: 10px;
          height: 10px;
          border-radius: 50%;
          border: 2px solid;
          flex-shrink: 0;
          box-sizing: border-box;
        }

        /* Leaflet overrides for gov theme */
        .leaflet-control-layers {
          border: 1px solid #e2e8f0 !important;
          border-radius: 8px !important;
          box-shadow: 0 2px 8px rgba(0,0,0,0.1) !important;
        }
        .leaflet-control-layers-toggle {
          width: 36px !important;
          height: 36px !important;
        }
        .leaflet-popup-content-wrapper {
          border-radius: 8px !important;
          padding: 0 !important;
          overflow: hidden;
        }
        .leaflet-popup-content {
          margin: 14px 20px !important;
        }
      `}</style>
    </div>
  );
};

const LegendItem = ({ color, label, shape = 'dot' }) => (
  <div className="legend-item">
    <span
      className={`legend-${shape}`}
      style={{
        backgroundColor: shape === 'ring' ? 'transparent' : color,
        borderColor: shape === 'ring' ? color : undefined,
      }}
    ></span>
    {label}
  </div>
);

export default AdminMapDisplay;
