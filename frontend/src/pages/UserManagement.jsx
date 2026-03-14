import React, { useState, useEffect } from 'react';
import { Users, Shield, Trash2, Search, Loader } from 'lucide-react';
import { fetchApi } from '../utils/api';

const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const loadUsers = async () => {
    try {
      const data = await fetchApi('/admin/users');
      if (data) setUsers(data);
    } catch (err) {
      console.error("Failed to load users:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadUsers(); }, []);

  const handleRoleChange = async (userId, newRole) => {
    try {
      await fetchApi(`/admin/users/${userId}/role`, {
        method: 'PATCH',
        body: JSON.stringify({ role: newRole })
      });
      loadUsers();
    } catch (err) {
      alert("Error updating role: " + err.message);
    }
  };

  const handleDelete = async (userId, name) => {
    if (!window.confirm(`Remove user "${name}" from the system?`)) return;
    try {
      await fetchApi(`/admin/users/${userId}`, { method: 'DELETE' });
      loadUsers();
    } catch (err) {
      alert("Error removing user: " + err.message);
    }
  };

  const filtered = users.filter(u =>
    u.name.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="admin-dashboard" style={{ animation: 'fadeIn 0.5s ease' }}>
      <div className="admin-header-bar">
        <div className="admin-header-left">
          <Users size={28} color="#F37021" />
          <div>
            <h2>User Management Console</h2>
            <p>Manage registered users, roles, and access permissions</p>
          </div>
        </div>
        <div className="admin-header-right">
          <span className="admin-user-badge">{users.length} Users Registered</span>
        </div>
      </div>

      {/* Search Bar */}
      <div className="admin-panel" style={{ marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <Search size={20} color="#718096" />
          <input
            type="text"
            placeholder="Search users by name or email..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{
              flex: 1, padding: '0.75rem', border: '1px solid #e2e8f0', borderRadius: '6px',
              fontSize: '0.95rem', outline: 'none'
            }}
          />
        </div>
      </div>

      {/* Users Table */}
      <div className="admin-panel">
        {loading ? (
          <div style={{ textAlign: 'center', padding: '3rem' }}>
            <Loader className="animate-spin" size={32} color="#1a365d" />
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="admin-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Role</th>
                  <th>Joined</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length > 0 ? filtered.map(u => (
                  <tr key={u.id}>
                    <td style={{ fontWeight: 700, color: '#2b6cb0' }}>#{u.id}</td>
                    <td style={{ fontWeight: 600 }}>{u.name}</td>
                    <td>{u.email}</td>
                    <td>{u.phone || '—'}</td>
                    <td>
                      <select
                        value={u.role}
                        onChange={e => handleRoleChange(u.id, e.target.value)}
                        style={{
                          padding: '4px 8px', borderRadius: '4px', border: '1px solid #e2e8f0',
                          fontWeight: 600, fontSize: '0.8rem',
                          backgroundColor: u.role === 'superadmin' ? '#faf089' : u.role === 'admin' ? '#bee3f8' : '#f0fff4',
                          color: u.role === 'superadmin' ? '#744210' : u.role === 'admin' ? '#2a4365' : '#276749'
                        }}
                      >
                        <option value="citizen">Citizen</option>
                        <option value="admin">Admin</option>
                        <option value="superadmin">Superadmin</option>
                      </select>
                    </td>
                    <td style={{ fontSize: '0.85rem', color: '#718096' }}>{u.created_at}</td>
                    <td>
                      <button
                        onClick={() => handleDelete(u.id, u.name)}
                        style={{
                          background: 'none', border: 'none', cursor: 'pointer', padding: '4px',
                          color: '#c53030'
                        }}
                        title="Remove user"
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan="7" style={{ textAlign: 'center', padding: '2rem', color: '#718096' }}>
                      {search ? 'No users match your search.' : 'No users registered.'}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default UserManagement;
