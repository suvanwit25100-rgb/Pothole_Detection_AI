import React, { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Camera, AlertTriangle, Settings, FileText, ShieldAlert, Users, Map, Bell, Sun, Moon, Globe } from 'lucide-react';
import { getUserProfile, fetchApi } from '../utils/api';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';

const Sidebar = () => {
    const user = getUserProfile();
    const isAdmin = user?.role === 'admin' || user?.role === 'superadmin';
    const [unreadCount, setUnreadCount] = useState(0);
    const { isDarkMode, toggleTheme } = useTheme();
    const { language, toggleLanguage, t } = useLanguage();

    const loadUnreadCount = async () => {
        if (!user) return;
        try {
            const data = await fetchApi('/notifications/unread-count');
            setUnreadCount(data.count || 0);
        } catch (err) {
            console.error("Failed to fetch unread count", err);
        }
    };

    useEffect(() => {
        loadUnreadCount();
        const interval = setInterval(loadUnreadCount, 30000); // Check every 30s
        return () => clearInterval(interval);
    }, []);

    return (
        <aside className="sidebar">
            <nav className="sidebar-nav">
                {isAdmin ? (
                    <>
                        <p style={{
                            padding: '0.5rem 1.25rem', margin: '0 0 0.25rem', fontSize: '0.7rem',
                            fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1.5px'
                        }}>
                            {t('administration')}
                        </p>
                        <NavLink to="/portal/admin" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
                            <ShieldAlert size={20} />
                            {t('admin_dashboard')}
                        </NavLink>
                        <NavLink to="/portal/users" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
                            <Users size={20} />
                            {t('user_mgmt')}
                        </NavLink>
                        <NavLink to="/portal/map" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
                            <Map size={20} />
                            {t('geo_intel')}
                        </NavLink>
                        <NavLink to="/portal/grievances" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
                            <FileText size={20} />
                            {t('grievance_console')}
                        </NavLink>
                        <NavLink to="/portal/settings" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
                            <Settings size={20} />
                            {t('settings')}
                        </NavLink>
                    </>
                ) : (
                    <>
                        <NavLink to="/portal/dashboard" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
                            <LayoutDashboard size={20} />
                            {t('dashboard')}
                        </NavLink>
                        <NavLink to="/portal/analyzer" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
                            <Camera size={20} />
                            {t('analyzer')}
                        </NavLink>
                        <NavLink to="/portal/complaints" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
                            <FileText size={20} />
                            {t('complaints')}
                        </NavLink>
                        <NavLink to="/portal/risk-heatmap" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
                            <AlertTriangle size={20} />
                            {t('risk')}
                        </NavLink>
                        <NavLink to="/portal/notifications" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`} style={{ position: 'relative' }}>
                            <Bell size={20} />
                            {t('notifications')}
                            {unreadCount > 0 && (
                                <span style={{
                                    position: 'absolute',
                                    right: '1.25rem',
                                    backgroundColor: '#E53E3E',
                                    color: 'white',
                                    fontSize: '0.65rem',
                                    fontWeight: 'bold',
                                    padding: '2px 6px',
                                    borderRadius: '10px',
                                    minWidth: '18px',
                                    textAlign: 'center'
                                }}>
                                    {unreadCount > 9 ? '9+' : unreadCount}
                                </span>
                            )}
                        </NavLink>
                        <NavLink to="/portal/settings" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
                            <Settings size={20} />
                            {t('settings')}
                        </NavLink>
                    </>
                )}
            </nav>

            <div style={{ marginTop: 'auto', padding: '1rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {/* Theme & Language Toggles */}
                 <div style={{ 
                    display: 'flex', 
                    justifyContent: 'space-between', 
                    backgroundColor: 'var(--bg-light)', 
                    padding: '0.5rem', 
                    borderRadius: '8px',
                    border: '1px solid var(--border-color)'
                }}>
                    <button 
                        onClick={toggleTheme}
                        className="btn-icon"
                        title={isDarkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
                        style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-dark)', display: 'flex', alignItems: 'center', gap: '8px' }}
                    >
                        {isDarkMode ? <Sun size={18} /> : <Moon size={18} />}
                    </button>
                    
                    <div style={{ width: '1px', backgroundColor: 'var(--border-color)' }}></div>
                    
                    <button 
                        onClick={toggleLanguage}
                        className="btn-icon"
                        title="Switch Language"
                        style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-dark)', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.8rem', fontWeight: 600 }}
                    >
                        <Globe size={18} />
                        {language === 'en' ? 'EN' : 'HI'}
                    </button>
                </div>

                <div className="card" style={{ padding: '0.75rem', backgroundColor: 'var(--bg-light)', borderColor: 'var(--border-color)' }}>
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', lineHeight: '1.4' }}>
                        <strong>{t('system_status')}:</strong>
                        <br />{t('apis_operational')}
                        <br />{t('portal_sync')}
                    </p>
                </div>
            </div>
        </aside>
    );
};

export default Sidebar;
