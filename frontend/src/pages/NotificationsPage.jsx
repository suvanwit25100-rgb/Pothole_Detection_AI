import React, { useState, useEffect } from 'react';
import { Bell, Check, Trash2, Loader, Info, CheckCircle, AlertTriangle, AlertOctagon } from 'lucide-react';
import { fetchApi, getUserProfile } from '../utils/api';
import { useLanguage } from '../context/LanguageContext';

const NotificationsPage = () => {
    const { t } = useLanguage();
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const loadNotifications = async () => {
        try {
            const data = await fetchApi('/notifications/');
            setNotifications(data || []);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadNotifications();
    }, []);

    const markAsRead = async (id) => {
        try {
            await fetchApi(`/notifications/${id}/read`, { method: 'PATCH' });
            setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: true } : n));
        } catch (err) {
            console.error("Failed to mark as read", err);
        }
    };

    const getTypeIcon = (type) => {
        switch (type) {
            case 'success': return <CheckCircle size={20} color="#276749" />;
            case 'warning': return <AlertTriangle size={20} color="#975a16" />;
            case 'error': return <AlertOctagon size={20} color="#9b2c2c" />;
            default: return <Info size={20} color="#2b6cb0" />;
        }
    };

    return (
        <div className="animate-fade">
            <header style={{ marginBottom: '2rem' }}>
                <h2 style={{ fontSize: '1.75rem', color: 'var(--primary-blue)', marginBottom: '0.25rem' }}>Notification Center</h2>
                <p style={{ color: 'var(--text-muted)' }}>Important alerts and status updates regarding your reported anomalies.</p>
            </header>

            <div className="card" style={{ padding: 0 }}>
                {loading ? (
                    <div style={{ textAlign: 'center', padding: '3rem' }}><Loader className="spin" size={32} color="var(--primary-blue)" /></div>
                ) : error ? (
                    <div style={{ padding: '2rem', color: 'red', textAlign: 'center' }}>Error: {error}</div>
                ) : notifications.length === 0 ? (
                    <div style={{ padding: '4rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                        <Bell size={48} style={{ margin: '0 auto 1rem', opacity: 0.2 }} />
                        <p>No new notifications at this time.</p>
                    </div>
                ) : (
                    <div className="notification-list">
                        {notifications.map(n => (
                            <div 
                                key={n.id} 
                                className={`notification-item ${!n.is_read ? 'unread' : ''}`}
                                style={{
                                    display: 'flex',
                                    gap: '1rem',
                                    padding: '1.5rem',
                                    borderBottom: '1px solid var(--border-color)',
                                    backgroundColor: !n.is_read ? '#F0F9FF' : 'transparent',
                                    transition: 'background 0.2s ease'
                                }}
                            >
                                <div style={{ marginTop: '0.25rem' }}>{getTypeIcon(n.type)}</div>
                                <div style={{ flex: 1 }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.0rem' }}>
                                        <h4 style={{ margin: 0, fontSize: '1rem', fontWeight: !n.is_read ? 700 : 500 }}>{n.title}</h4>
                                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{n.date}</span>
                                    </div>
                                    <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-dark)', lineHeight: 1.5 }}>
                                        {n.message}
                                    </p>
                                </div>
                                {!n.is_read && (
                                    <button 
                                        onClick={() => markAsRead(n.id)}
                                        style={{ 
                                            background: 'none', border: 'none', cursor: 'pointer', padding: '0.5rem',
                                            color: 'var(--primary-blue)', display: 'flex', alignItems: 'center', gap: '4px'
                                        }}
                                        title="Mark as read"
                                    >
                                        <Check size={18} />
                                    </button>
                                )}
                            </div>
                        ))}
                    </div>
                )}
            </div>

            <style>{`
                .notification-list .notification-item:last-child {
                    border-bottom: none;
                }
                .unread h4::after {
                    content: '';
                    display: inline-block;
                    width: 8px;
                    height: 8px;
                    background-color: var(--primary-blue);
                    border-radius: 50%;
                    margin-left: 8px;
                }
                .spin { animation: spin 2s linear infinite; }
                @keyframes spin { from {transform: rotate(0deg);} to {transform: rotate(360deg);} }
            `}</style>
        </div>
    );
};

export default NotificationsPage;
