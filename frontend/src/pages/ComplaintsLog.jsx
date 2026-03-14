import React, { useState, useEffect } from 'react';
import { Loader, AlertTriangle, CheckCircle, Clock, Bell as BellIcon } from 'lucide-react';
import { fetchApi, getUserProfile } from '../utils/api';
import { useLanguage } from '../context/LanguageContext';

const ComplaintsLog = () => {
    const { t } = useLanguage();
    const [complaints, setComplaints] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const user = getUserProfile();

    const loadComplaints = async () => {
        try {
            const data = await fetchApi('/complaints/');
            setComplaints(data || []);
        } catch (err) {
            setError(err.message || 'Failed to load complaints');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadComplaints();
    }, []);

    const handleStatusChange = async (id, newStatus) => {
        try {
            await fetchApi(`/complaints/${id}`, {
                method: 'PATCH',
                body: JSON.stringify({ status: newStatus })
            });
            
            if (newStatus === 'resolved' || newStatus === 'escalated') {
                alert(`✅ Status updated to ${newStatus}. Citizen has been notified via the Portal Notification Center.`);
            }
            
            loadComplaints(); // Refresh list
        } catch (err) {
            alert("Error updating status: " + err.message);
        }
    };

    const getStatusBadge = (status) => {
        switch (status) {
            case 'resolved': return <span className="badge resolved"><CheckCircle size={14} style={{ display: 'inline', marginRight: '4px' }}/> {t('resolved')}</span>;
            case 'escalated': return <span className="badge high"><AlertTriangle size={14} style={{ display: 'inline', marginRight: '4px' }}/> {t('escalated')}</span>;
            case 'in_review': return <span className="badge medium"><Clock size={14} style={{ display: 'inline', marginRight: '4px' }}/> {t('in_review')}</span>;
            default: return <span className="badge low">{t('reported')}</span>;
        }
    };

    return (
        <div className="animate-fade">
            <header style={{ marginBottom: '2rem' }}>
                <h2 style={{ fontSize: '1.75rem', color: 'var(--primary-blue)', marginBottom: '0.25rem' }}>{t('grievance_log')}</h2>
                <p style={{ color: 'var(--text-muted)' }}>{t('grievance_subtitle')}</p>
            </header>

            <div className="card">
                {error && <div style={{ color: 'red', marginBottom: '1rem' }}>{error}</div>}
                
                {loading ? (
                    <div style={{ textAlign: 'center', padding: '3rem' }}><Loader className="animate-spin" size={32} color="var(--primary-blue)" /></div>
                ) : (
                    <table className="gov-table">
                        <thead>
                            <tr>
                                <th>{t('ticket_id')}</th>
                                <th>{t('date_filed')}</th>
                                <th>{t('location_road')}</th>
                                <th>{t('severity')}</th>
                                <th>{t('reports_merged')}</th>
                                <th>{t('status')}</th>
                                {user?.role !== 'citizen' && <th>{t('action')}</th>}
                            </tr>
                        </thead>
                        <tbody>
                            {complaints.length === 0 ? (
                                <tr>
                                    <td colSpan={user?.role !== 'citizen' ? "7" : "6"} style={{ textAlign: 'center', padding: '2rem' }}>No grievances found.</td>
                                </tr>
                            ) : (
                                complaints.map(c => (
                                    <tr key={c.db_id}>
                                        <td style={{ fontWeight: 600, color: 'var(--primary-blue)' }}>{c.id}</td>
                                        <td>{c.date}</td>
                                        <td>{c.road_name}</td>
                                        <td><span className={`badge ${c.severity}`}>{c.severity}</span></td>
                                        <td style={{ textAlign: 'center' }}>{c.num_reports}</td>
                                        <td>{getStatusBadge(c.status)}</td>
                                        {user?.role !== 'citizen' && (
                                            <td>
                                                <select 
                                                    value={c.status}
                                                    onChange={(e) => handleStatusChange(c.db_id, e.target.value)}
                                                    style={{ padding: '0.25rem', borderRadius: '4px', border: '1px solid #ccc', backgroundColor: 'var(--bg-white)', color: 'var(--text-dark)' }}
                                                >
                                                    <option value="reported">Reported</option>
                                                    <option value="in_review">In Review</option>
                                                    <option value="resolved">Resolved</option>
                                                    <option value="escalated">Escalated</option>
                                                </select>
                                            </td>
                                        )}
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    );
};

export default ComplaintsLog;
