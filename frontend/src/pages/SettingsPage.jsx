import React, { useState } from 'react';
import { Settings, Shield, Bell, Cpu, Database, Globe, Zap } from 'lucide-react';

const SettingsPage = () => {
  const [confidence, setConfidence] = useState(0.65);
  const [notifications, setNotifications] = useState({ email: true, sms: false, webhook: false });

  return (
    <div className="admin-dashboard" style={{ animation: 'fadeIn 0.5s ease' }}>
      <div className="admin-header-bar">
        <div className="admin-header-left">
          <Settings size={28} color="#F37021" />
          <div>
            <h2>System Configuration</h2>
            <p>Manage detection thresholds, integrations, and system parameters</p>
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
        {/* Detection Settings */}
        <div className="admin-panel">
          <h3 className="panel-title"><Cpu size={18} /> Detection Engine</h3>
          <div style={{ marginBottom: '1.5rem' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600, color: '#4a5568', fontSize: '0.9rem' }}>
              Confidence Threshold: <strong style={{ color: '#1a365d' }}>{(confidence * 100).toFixed(0)}%</strong>
            </label>
            <input
              type="range" min="0.3" max="0.95" step="0.05"
              value={confidence}
              onChange={e => setConfidence(parseFloat(e.target.value))}
              style={{ width: '100%' }}
            />
            <p style={{ fontSize: '0.8rem', color: '#718096', marginTop: '0.25rem' }}>
              Minimum confidence required to classify a detection as a pothole.
            </p>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div style={{ padding: '1rem', background: '#f7fafc', borderRadius: '6px', border: '1px solid #e2e8f0' }}>
              <p style={{ fontSize: '0.8rem', color: '#718096', margin: 0 }}>Model</p>
              <p style={{ fontWeight: 700, color: '#1a365d', margin: '0.25rem 0 0' }}>YOLOv8n-Pothole</p>
            </div>
            <div style={{ padding: '1rem', background: '#f7fafc', borderRadius: '6px', border: '1px solid #e2e8f0' }}>
              <p style={{ fontSize: '0.8rem', color: '#718096', margin: 0 }}>Version</p>
              <p style={{ fontWeight: 700, color: '#1a365d', margin: '0.25rem 0 0' }}>v2.1.0</p>
            </div>
          </div>
        </div>

        {/* Notification Settings */}
        <div className="admin-panel">
          <h3 className="panel-title"><Bell size={18} /> Notification Preferences</h3>
          {[
            { key: 'email', label: 'Email Alerts', desc: 'Send email notifications for high-severity detections' },
            { key: 'sms', label: 'SMS Alerts', desc: 'Send SMS to field officers for urgent escalations' },
            { key: 'webhook', label: 'Webhook Integration', desc: 'POST detection events to external systems' },
          ].map(n => (
            <div key={n.key} style={{
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              padding: '1rem', borderBottom: '1px solid #e2e8f0'
            }}>
              <div>
                <p style={{ fontWeight: 600, color: '#2d3748', margin: 0 }}>{n.label}</p>
                <p style={{ fontSize: '0.8rem', color: '#718096', margin: '0.25rem 0 0' }}>{n.desc}</p>
              </div>
              <label style={{ position: 'relative', display: 'inline-block', width: '48px', height: '24px' }}>
                <input
                  type="checkbox"
                  checked={notifications[n.key]}
                  onChange={() => setNotifications(prev => ({ ...prev, [n.key]: !prev[n.key] }))}
                  style={{ opacity: 0, width: 0, height: 0 }}
                />
                <span style={{
                  position: 'absolute', cursor: 'pointer', inset: 0, borderRadius: '24px',
                  backgroundColor: notifications[n.key] ? '#48bb78' : '#cbd5e0',
                  transition: 'background-color 0.3s'
                }}>
                  <span style={{
                    position: 'absolute', content: '""', height: '18px', width: '18px',
                    left: notifications[n.key] ? '26px' : '3px', bottom: '3px',
                    backgroundColor: 'white', borderRadius: '50%', transition: 'left 0.3s'
                  }}></span>
                </span>
              </label>
            </div>
          ))}
        </div>

        {/* API Integrations */}
        <div className="admin-panel">
          <h3 className="panel-title"><Globe size={18} /> API Integrations</h3>
          {[
            { name: 'PG Portal Sync', status: 'Active', color: '#48bb78' },
            { name: 'Google Weather API', status: 'Active', color: '#48bb78' },
            { name: 'OpenStreetMap Geocoding', status: 'Active', color: '#48bb78' },
            { name: 'Mapillary Street View', status: 'Configured', color: '#d69e2e' },
          ].map((api, i) => (
            <div key={i} style={{
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              padding: '0.75rem 1rem', background: i % 2 === 0 ? '#f7fafc' : 'white',
              borderRadius: '4px'
            }}>
              <span style={{ fontWeight: 600, color: '#2d3748' }}>{api.name}</span>
              <span style={{
                display: 'flex', alignItems: 'center', gap: '6px',
                fontSize: '0.8rem', fontWeight: 600, color: api.color
              }}>
                <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: api.color }}></span>
                {api.status}
              </span>
            </div>
          ))}
        </div>

        {/* System Info */}
        <div className="admin-panel">
          <h3 className="panel-title"><Database size={18} /> System Information</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            {[
              { label: 'Database', value: 'SQLite 3.x' },
              { label: 'Backend', value: 'FastAPI / Uvicorn' },
              { label: 'Frontend', value: 'React + Vite' },
              { label: 'AI Engine', value: 'Ultralytics YOLOv8' },
              { label: 'Auth', value: 'JWT (HS256)' },
              { label: 'Uptime', value: '99.2%' },
            ].map((info, i) => (
              <div key={i} style={{ padding: '0.75rem', background: '#f7fafc', borderRadius: '6px', border: '1px solid #e2e8f0' }}>
                <p style={{ fontSize: '0.75rem', color: '#718096', margin: 0, textTransform: 'uppercase', letterSpacing: '0.5px' }}>{info.label}</p>
                <p style={{ fontWeight: 700, color: '#1a365d', margin: '0.25rem 0 0', fontSize: '0.95rem' }}>{info.value}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;
