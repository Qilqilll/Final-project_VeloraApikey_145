import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useNavigate } from 'react-router-dom';
import { LogOut, Users, Activity, Clock, Shield } from 'lucide-react';

const AdminDashboard = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        try {
            const res = await api.get('/admin/users');
            setUsers(res.data);
            setLoading(false);
        } catch (err) {
            console.error(err);
            if (err.response?.status === 403) {
                alert("Access Denied");
                navigate('/dashboard');
            }
            setLoading(false);
        }
    };

    const handleLogout = () => {
        localStorage.clear();
        navigate('/login');
    };

    const handleRevoke = async (userId) => {
        if (!window.confirm("Are you sure you want to revoke this user's API key?")) return;
        try {
            await api.post('/admin/revoke-key', { userId });
            alert('Key revoked');
            fetchUsers(); // Refresh list
        } catch (err) {
            alert('Failed to revoke key');
        }
    };

    const formatDate = (dateString) => {
        if (!dateString) return 'Never';
        return new Date(dateString).toLocaleString();
    };

    const totalUsers = users.length;
    const activeUsers = users.filter(u => {
        if (!u.last_login) return false;
        const lastLogin = new Date(u.last_login);
        const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
        return lastLogin > oneDayAgo;
    }).length;

    const totalClicks = users.reduce((acc, curr) => acc + (curr.song_clicks || 0), 0);

    return (
        <div style={{ padding: '2rem', maxWidth: '1200px', margin: '0 auto', color: 'white' }}>
            <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '3rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <div style={{ background: 'var(--primary)', padding: '0.8rem', borderRadius: '12px' }}>
                        <Shield size={24} color="white" />
                    </div>
                    <div>
                        <h1 style={{ fontSize: '1.5rem' }}>Admin Dashboard</h1>
                        <p style={{ color: 'var(--text-secondary)' }}>System Overview & User Management</p>
                    </div>
                </div>
                <button onClick={handleLogout} style={{ background: 'transparent', border: '1px solid var(--glass-border)', color: 'white', padding: '10px 16px', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <LogOut size={16} /> Logout
                </button>
            </header>

            {/* Stats Cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
                <div className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <div style={{ background: 'rgba(255,255,255,0.1)', padding: '1rem', borderRadius: '50%' }}>
                        <Users size={24} color="var(--accent)" />
                    </div>
                    <div>
                        <h3 style={{ margin: 0, fontSize: '1.5rem' }}>{totalUsers}</h3>
                        <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Total Users</p>
                    </div>
                </div>
                <div className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <div style={{ background: 'rgba(255,255,255,0.1)', padding: '1rem', borderRadius: '50%' }}>
                        <Clock size={24} color="var(--accent)" />
                    </div>
                    <div>
                        <h3 style={{ margin: 0, fontSize: '1.5rem' }}>{activeUsers}</h3>
                        <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Active (24h)</p>
                    </div>
                </div>
                <div className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <div style={{ background: 'rgba(255,255,255,0.1)', padding: '1rem', borderRadius: '50%' }}>
                        <Activity size={24} color="var(--accent)" />
                    </div>
                    <div>
                        <h3 style={{ margin: 0, fontSize: '1.5rem' }}>{totalClicks}</h3>
                        <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Total Interactions</p>
                    </div>
                </div>
            </div>

            {/* User Table */}
            <div className="glass-card">
                <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Users size={20} /> User List
                </h3>
                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                        <thead>
                            <tr style={{ borderBottom: '1px solid var(--glass-border)' }}>
                                <th style={{ padding: '1rem', color: 'var(--text-secondary)' }}>ID</th>
                                <th style={{ padding: '1rem', color: 'var(--text-secondary)' }}>Username</th>
                                <th style={{ padding: '1rem', color: 'var(--text-secondary)' }}>Email</th>
                                <th style={{ padding: '1rem', color: 'var(--text-secondary)' }}>Active API Key</th>
                                <th style={{ padding: '1rem', color: 'var(--text-secondary)' }}>Last Login</th>
                                <th style={{ padding: '1rem', color: 'var(--text-secondary)' }}>Song Clicks</th>
                                <th style={{ padding: '1rem', color: 'var(--text-secondary)' }}>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {users.map(user => {
                                // Find active key
                                const activeKey = user.ApiKeys?.find(k => k.status === 'active');
                                return (
                                    <tr key={user.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                                        <td style={{ padding: '1rem' }}>{user.id}</td>
                                        <td style={{ padding: '1rem', fontWeight: '500' }}>{user.username}</td>
                                        <td style={{ padding: '1rem', color: 'var(--text-secondary)' }}>{user.email}</td>
                                        <td style={{ padding: '1rem' }}>
                                            {activeKey ? (
                                                <code style={{ fontSize: '0.8rem', color: 'var(--accent)', background: 'rgba(255,255,255,0.1)', padding: '2px 6px', borderRadius: '4px' }}>
                                                    {activeKey.api_key}
                                                </code>
                                            ) : (
                                                <span style={{ color: 'red', fontSize: '0.8rem' }}>Revoked / None</span>
                                            )}
                                        </td>
                                        <td style={{ padding: '1rem', fontSize: '0.9rem' }}>{formatDate(user.last_login)}</td>
                                        <td style={{ padding: '1rem', textAlign: 'center' }}>{user.song_clicks || 0} / 35</td>
                                        <td style={{ padding: '1rem' }}>
                                            {activeKey && (
                                                <button
                                                    onClick={() => handleRevoke(user.id)}
                                                    style={{
                                                        background: 'rgba(255, 0, 0, 0.2)',
                                                        color: '#ffcccc',
                                                        border: '1px solid rgba(255,0,0,0.3)',
                                                        padding: '4px 12px',
                                                        borderRadius: '6px',
                                                        cursor: 'pointer'
                                                    }}>
                                                    Revoke
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                )
                            })}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
