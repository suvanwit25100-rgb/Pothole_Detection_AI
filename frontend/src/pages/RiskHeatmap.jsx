import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, CircleMarker, Popup, useMap, useMapEvents } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { Loader, AlertOctagon, CloudRain, Thermometer, Info, MapPin } from 'lucide-react';
import { fetchApi } from '../utils/api';

// Helper component to center map on fetched predictions
const MapBounds = ({ predictions }) => {
  const map = useMap();
  useEffect(() => {
    if (predictions && predictions.length > 0) {
      const bounds = predictions.map(p => [p.lat, p.lng]);
      map.fitBounds(bounds, { padding: [50, 50] });
    }
  }, [predictions, map]);
  return null;
};

// Component to handle map clicks for predictive scanning
const MapClickHandler = ({ onMapClick }) => {
  useMapEvents({
    click: (e) => {
      onMapClick(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
};

const RiskHeatmap = () => {
  const [predictions, setPredictions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeScanResult, setActiveScanResult] = useState(null);

  useEffect(() => {
    const loadData = async () => {
      try {
        const data = await fetchApi('/predictions/');
        setPredictions(data || []);
      } catch (err) {
        console.error("Error loading predictions:", err);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  const calculatePVI = async (lat, lng) => {
    setLoading(true);
    try {
      const data = await fetchApi('/predictions/calculate', {
        method: 'POST',
        body: JSON.stringify({ latitude: lat, longitude: lng })
      });
      setActiveScanResult(data);
      // Refresh
      const newPredictions = await fetchApi('/predictions/');
      setPredictions(newPredictions || []);
    } catch (err) {
      alert("Failed to calculate PVI: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="animate-fade" style={{ height: 'calc(100vh - 120px)', display: 'flex', flexDirection: 'column' }}>
      <header style={{ marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2 style={{ fontSize: '1.75rem', color: 'var(--primary-blue)', marginBottom: '0.25rem' }}>Predictive Risk Heatmap</h2>
          <p style={{ color: 'var(--text-muted)' }}>Pothole Vulnerability Index (PVI) visualization based on meteorological and road classification data.</p>
        </div>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem' }}>
            <span style={{ width: '12px', height: '12px', borderRadius: '50%', backgroundColor: 'red', display: 'inline-block' }}></span> High Risk
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem' }}>
            <span style={{ width: '12px', height: '12px', borderRadius: '50%', backgroundColor: 'orange', display: 'inline-block' }}></span> Medium Risk
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem' }}>
            <span style={{ width: '12px', height: '12px', borderRadius: '50%', backgroundColor: 'green', display: 'inline-block' }}></span> Low Risk
          </div>
        </div>
      </header>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(300px, 1fr) 3fr', gap: '1.5rem', flex: 1, minHeight: 0 }}>
        
        {/* Sidebar Info Panel */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', overflowY: 'auto' }}>
          <h3 style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
             <Info size={18} /> PVI Engine Data
          </h3>
          
          <div style={{ backgroundColor: '#F8FAFC', padding: '1rem', borderRadius: '4px', border: '1px solid #E2E8F0', marginBottom: '1.5rem' }}>
            <h4 style={{ color: 'var(--primary-blue)', marginBottom: '0.5rem', fontSize: '1rem' }}>Data Sources</h4>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem', fontSize: '0.9rem' }}>
              <CloudRain size={16} color="var(--primary-blue)" /> Open-Meteo (Rain & Temp)
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem', fontSize: '0.9rem' }}>
              <MapPin size={16} color="var(--primary-blue)" /> OSM Overpass (Road Type)
            </div>
          </div>
          
          {activeScanResult ? (
            <div className="animate-slide-in" style={{ backgroundColor: '#EEF2FF', padding: '1rem', borderRadius: '8px', border: '1px solid #C7D2FE', marginBottom: '1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <h4 style={{ color: 'var(--primary-blue)', margin: 0 }}>Latest Prediction Result</h4>
                <button onClick={() => setActiveScanResult(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#6366F1' }}>✕</button>
              </div>
              
              <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
                <div style={{ fontSize: '2.5rem', fontWeight: 800, color: activeScanResult.risk_level === 'high' ? 'red' : 'var(--primary-blue)' }}>
                  {activeScanResult.pvi_score}
                </div>
                <div style={{ fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '1px', color: 'var(--text-muted)' }}>PVI Score (Vulnerability)</div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
                <div style={{ backgroundColor: 'white', padding: '0.75rem', borderRadius: '4px', border: '1px solid #E2E8F0' }}>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Road Class</div>
                  <div style={{ fontWeight: 600 }}>{activeScanResult.road_type}</div>
                </div>
                <div style={{ backgroundColor: 'white', padding: '0.75rem', borderRadius: '4px', border: '1px solid #E2E8F0' }}>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Accuracy</div>
                  <div style={{ fontWeight: 600 }}>83% Conf.</div>
                </div>
              </div>

              <h5 style={{ fontSize: '0.85rem', marginBottom: '0.75rem', color: 'var(--primary-blue)' }}>Today's Environment</h5>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', marginBottom: '1.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem' }}>
                  <CloudRain size={14} color="#3B82F6" />
                  <span>Rain: <strong>{activeScanResult.metrics?.weather?.daily_rain || 0}mm</strong></span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem' }}>
                  <Thermometer size={14} color="#EF4444" />
                  <span>Temp: <strong>{activeScanResult.metrics?.weather?.temp_curr || 32}°C</strong></span>
                </div>
              </div>
              <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', marginTop: '-1rem', marginBottom: '1.5rem', fontStyle: 'italic' }}>
                Source: {activeScanResult.metrics?.sources?.meteo || 'Open-Meteo'}
              </div>

              <h5 style={{ fontSize: '0.85rem', marginBottom: '0.5rem' }}>7-Day Environmental History</h5>
              <div style={{ display: 'flex', alignItems: 'flex-end', gap: '4px', height: '60px', padding: '10px 0' }}>
                {(activeScanResult.metrics?.history || []).map((h, i) => (
                   <div key={i} title={`${h.date}: ${h.rain}mm rain`} style={{ 
                     flex: 1, 
                     backgroundColor: h.rain > 5 ? '#3B82F6' : '#93C5FD', 
                     height: `${Math.max(5, Math.min(100, (h.rain / 20) * 100))}%`,
                     borderRadius: '2px'
                   }}></div>
                ))}
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                <span>{activeScanResult.metrics?.history?.[0]?.date.split('-').slice(1).join('/')}</span>
                <span>Rainfall Intensity</span>
                <span>Today</span>
              </div>
            </div>
          ) : (
            <>
              <h4 style={{ marginBottom: '1rem', color: 'var(--text-dark)' }}>Live Prediction Nodes</h4>
              
              {loading ? (
                <div style={{ textAlign: 'center', padding: '2rem' }}><Loader className="animate-spin" size={24} color="var(--primary-blue)" /></div>
              ) : predictions.length === 0 ? (
                <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem', textAlign: 'center', padding: '2rem' }}>
                  No predictive nodes active. Click on map to scan.
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  {predictions.map(p => (
                    <div key={p.id} style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', padding: '1rem', backgroundColor: 'white', border: `1px solid ${p.risk_level === 'high' ? '#FEB2B2' : '#E2E8F0'}`, borderLeft: `4px solid ${p.risk_level === 'high' ? 'red' : p.risk_level === 'medium' ? 'orange' : 'green'}`, borderRadius: '4px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--text-dark)' }}>Node #{p.id}</div>
                        <AlertOctagon size={18} color={p.risk_level === 'high' ? 'red' : p.risk_level === 'medium' ? 'orange' : 'green'} />
                      </div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                        <span>Score: <strong>{Math.round(p.pvi_score)}/100</strong></span>
                        <span>Road: <strong>{p.road_type}</strong></span>
                        <span>Rain: <strong>{p.rainfall_mm}mm</strong></span>
                        <span>Temp: <strong>{p.temperature_c}°C</strong></span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>

        {/* Map View */}
        <div className="card" style={{ padding: 0, overflow: 'hidden', position: 'relative' }}>
          <MapContainer 
            center={[21.2514, 81.6296]} 
            zoom={13} 
            style={{ height: '100%', width: '100%' }}
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a>'
              url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
            />
            <MapClickHandler onMapClick={(lat, lng) => {
               if (window.confirm(`RAAH-Predict: Scan for potential pothole generation at ${lat.toFixed(4)}, ${lng.toFixed(4)}?`)) {
                 calculatePVI(lat, lng);
               }
            }} />
            {predictions.length > 0 && <MapBounds predictions={predictions} />}
            
            {predictions.map(p => (
              <CircleMarker 
                key={p.id} 
                center={[p.lat, p.lng]} 
                pathOptions={{ 
                  color: p.risk_level === 'high' ? '#dc2626' : p.risk_level === 'medium' ? '#ea580c' : '#16a34a',
                  fillColor: p.risk_level === 'high' ? '#ef4444' : p.risk_level === 'medium' ? '#f97316' : '#22c55e',
                  fillOpacity: 0.5,
                  weight: 2
                }}
                radius={24}
              >
                <Popup>
                  <div style={{ minWidth: '180px' }}>
                    <strong style={{ fontSize: '1.1rem', color: 'var(--primary-blue)' }}>PVI Warning Node</strong><br/>
                    <div style={{ marginTop: '0.5rem', borderTop: '1px solid #eee', paddingTop: '0.5rem' }}>
                      <strong>Score:</strong> {(p.pvi_score || 0).toFixed(1)}/100 <br/>
                      <strong>Risk:</strong> <span style={{ color: p.risk_level === 'high' ? 'red' : 'orange' }}>{(p.risk_level || 'UNKNOWN').toUpperCase()}</span><br/>
                      <hr style={{ margin: '0.5rem 0', border: 'none', borderBottom: '1px solid #f0f0f0' }} />
                      <div style={{ fontSize: '0.85rem' }}>
                        🌧️ Rain: {p.rainfall_mm || 0}mm <br/>
                        🌡️ Temp: {p.temperature_c || 0}°C <br/>
                        🛣️ Road: {p.road_type || 'Unknown'}
                      </div>
                    </div>
                  </div>
                </Popup>
              </CircleMarker>
            ))}
          </MapContainer>
        </div>
      </div>
    </div>
  );
};

export default RiskHeatmap;
