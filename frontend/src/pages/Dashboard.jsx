import React, { useState, useEffect } from 'react';
import api from '../services/api';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { LogOut, Key, Search, Music, Clock, Calendar, Disc, Users, Star, Activity, X, Copy, Check } from 'lucide-react';

const Dashboard = () => {
    const [userKeys, setUserKeys] = useState([]);
    const [searchApiKey, setSearchApiKey] = useState('');
    const [songs, setSongs] = useState([]);
    const [searchParams, setSearchParams] = useState({ name: '', artist: '', category: '' });
    const [loading, setLoading] = useState(false);
    const [selectedSong, setSelectedSong] = useState(null);
    const [remainingClicks, setRemainingClicks] = useState(null);
    const [copiedKey, setCopiedKey] = useState(null);
    const navigate = useNavigate();

    let user = {};
    try {
        const storedUser = localStorage.getItem('user');
        user = storedUser ? JSON.parse(storedUser) : {};
    } catch (e) {
        console.error("Failed to parse user", e);
    }

    useEffect(() => {
        fetchKeys();
    }, []);

    const fetchKeys = async () => {
        try {
            const res = await api.get('/songs/my-keys');
            setUserKeys(res.data);
        } catch (err) {
            console.error('Error fetching keys');
        }
    };

    const [newKeyModal, setNewKeyModal] = useState(null);

    const handleCopy = (key) => {
        navigator.clipboard.writeText(key);
        setCopiedKey(key);
        setTimeout(() => setCopiedKey(null), 2000);
    };

    const generateKey = async () => {
        try {
            const res = await api.post('/songs/generate-key');
            setNewKeyModal(res.data.api_key);
            // Refresh the key list immediately after generation
            await fetchKeys();
        } catch (err) {
            alert(err.response?.data?.message || 'Failed to generate key');
        }
    };

    const searchSongs = async (e) => {
        e.preventDefault();

        if (!searchApiKey) {
            alert('You need to enter an API Key to search songs!');
            return;
        }

        setLoading(true);
        try {
            // Using direct axios call to simulate external API usage with header
            const res = await axios.get('http://localhost:5000/api/songs', {
                params: searchParams,
                headers: {
                    'x-api-key': searchApiKey
                }
            });
            setSongs(res.data);
        } catch (err) {
            alert(err.response?.data?.message || 'Error searching songs (limit exceeded?)');
        } finally {
            setLoading(false);
        }
    };

    // ... (keep searchSongs etc)

    // ... (inside render, update key list)
    /* 
       Wait, I need to match the replacement chunk correctly. 
       I will replace the start of the component up to the userKeys mapping or just the specific parts.
       Since I need to add imports and state, I'll do a larger block replacement for the top, and another for the list.
       Actually, let's just do one large replacement for the imports and the key list part to be safe? 
       No, that's risky with line numbers. 
       I'll update imports first (implicit in modern tools? No I need to change the file).
       I'll use `replace_file_content` carefully.
    */

    /* REPLACEMENT CONTENT CONTINUED BELOW IN TOOL CALL */



    // Added getSongDetails function
    const getSongDetails = async (id) => {
        if (!searchApiKey) return alert('API Key Required (enter in Search tab)');

        try {
            // Check usage implicitly by calling the API
            const res = await axios.get(`http://localhost:5000/api/songs/${id}`, {
                headers: { 'x-api-key': searchApiKey }
            });
            setSelectedSong(res.data);

            // Track detailed view click (Per Key Limit)
            try {
                const clickRes = await api.post('/songs/track-view', {}, {
                    headers: { 'x-api-key': searchApiKey }
                });
                setRemainingClicks(clickRes.data.remaining);
            } catch (err) {
                if (err.response?.status === 403) {
                    alert("Limit Reached for this API Key (35/35). Please use another key.");
                    setSelectedSong(null); // Close modal if limit reached
                    return;
                }
                console.warn("Failed to track click", err);
            }

        } catch (err) {
            alert(err.response?.data?.message || 'Error fetching details or limit exceeded');
        }
    };

    const handleLogout = () => {
        localStorage.clear();
        navigate('/login');
    };

    const formatDuration = (ms) => {
        const minutes = Math.floor(ms / 60000);
        const seconds = ((ms % 60000) / 1000).toFixed(0);
        return minutes + ":" + (seconds < 10 ? '0' : '') + seconds;
    };

    const formatNumber = (num) => {
        return new Intl.NumberFormat('en-US', { notation: "compact", compactDisplay: "short" }).format(num);
    };

    const parseGenres = (genres) => {
        if (!genres) return [];
        try {
            // Handle if it's already an array or a string representation
            if (Array.isArray(genres)) return genres;
            return genres.replace(/[\[\]']/g, '').split(',').map(s => s.trim()).filter(Boolean);
        } catch (e) {
            return [];
        }
    };

    const [activeTab, setActiveTab] = useState('tutorial');

    // ... (keep existing functions)

    const navStyle = (tabName) => ({
        background: activeTab === tabName ? 'var(--primary)' : 'rgba(255,255,255,0.1)',
        color: 'white',
        border: 'none',
        padding: '10px 20px',
        borderRadius: '8px',
        cursor: 'pointer',
        transition: 'all 0.3s',
        display: 'flex',
        alignItems: 'center',
        gap: '0.5rem',
        fontWeight: activeTab === tabName ? 'bold' : 'normal',
        borderBottom: activeTab === tabName ? '2px solid white' : 'none'
    });

    const activeKeyCount = userKeys.filter(k => k.status === 'active').length;

    return (
        <div style={{ padding: '2rem', maxWidth: '1200px', margin: '0 auto' }}>
            <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <img src="/logo.jpg" alt="Velora Logo" style={{ width: '50px', height: '50px', objectFit: 'contain', borderRadius: '12px' }} />
                    <div>
                        <h1 style={{ fontSize: '1.5rem' }}>Velora Dashboard</h1>
                        <p style={{ color: 'var(--text-secondary)' }}>Welcome, {user?.username}</p>
                    </div>
                </div>
                <button onClick={handleLogout} style={{ background: 'transparent', border: '1px solid var(--glass-border)', color: 'white', padding: '10px 16px', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <LogOut size={16} /> Logout
                </button>
            </header>

            {/* Navigation Tabs */}
            <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem', borderBottom: '1px solid var(--glass-border)', paddingBottom: '1rem' }}>
                <button onClick={() => setActiveTab('tutorial')} style={navStyle('tutorial')}>
                    <Disc size={18} /> Tutorial
                </button>
                <button onClick={() => setActiveTab('apikey')} style={navStyle('apikey')}>
                    <Key size={18} /> API Key
                </button>
                <button onClick={() => setActiveTab('search')} style={navStyle('search')}>
                    <Search size={18} /> Search Songs
                </button>
            </div>

            {/* Content Area */}
            <div>
                {activeTab === 'tutorial' && (
                    <div className="glass-card" style={{ animation: 'fadeIn 0.5s', maxWidth: '1200px', margin: '0 auto' }}>
                        <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
                            <h2 style={{ display: 'inline-flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.75rem', color: 'var(--accent)', fontSize: '2rem' }}>
                                <Disc size={32} /> Panduan Lengkap Velora Music API
                            </h2>
                            <p style={{ color: 'var(--text-secondary)', fontSize: '1.05rem' }}>
                                Ikuti langkah-langkah berikut untuk mulai menggunakan layanan kami
                            </p>
                        </div>

                        <div style={{ display: 'grid', gap: '2.5rem' }}>
                            {/* Step 1 */}
                            <div style={{
                                background: 'linear-gradient(135deg, rgba(255,77,77,0.05) 0%, rgba(0,0,0,0.2) 100%)',
                                padding: '2rem',
                                borderRadius: '16px',
                                border: '2px solid rgba(255,77,77,0.2)',
                                boxShadow: '0 4px 20px rgba(0,0,0,0.2)'
                            }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
                                    <div style={{
                                        background: 'linear-gradient(135deg, #ff4d4d 0%, #d32f2f 100%)',
                                        width: '48px',
                                        height: '48px',
                                        borderRadius: '12px',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        boxShadow: '0 4px 12px rgba(255,77,77,0.3)'
                                    }}>
                                        <Key size={24} color="white" />
                                    </div>
                                    <div>
                                        <h3 style={{ color: 'white', fontSize: '1.4rem', margin: 0 }}>Langkah 1</h3>
                                        <p style={{ color: 'var(--accent)', margin: 0, fontSize: '1.1rem', fontWeight: '600' }}>Generate API Key</p>
                                    </div>
                                </div>

                                <p style={{ color: 'rgba(255,255,255,0.8)', marginBottom: '1.25rem', fontSize: '1rem', lineHeight: '1.7' }}>
                                    API Key adalah kunci akses untuk menggunakan layanan Velora Music API.
                                </p>

                                <div style={{ background: 'rgba(0,0,0,0.3)', padding: '1.5rem', borderRadius: '12px', marginBottom: '1.25rem' }}>
                                    <h4 style={{ color: 'var(--accent)', fontSize: '0.95rem', marginBottom: '1rem', fontWeight: '700' }}>CARA GENERATE:</h4>
                                    <ol style={{ color: 'rgba(255,255,255,0.8)', marginLeft: '1.25rem', lineHeight: '2', fontSize: '0.95rem' }}>
                                        <li>Klik tab <span style={{ color: 'var(--accent)', fontWeight: '600' }}>API Key</span></li>
                                        <li>Klik tombol <span style={{ color: 'var(--accent)', fontWeight: '600' }}>New Key</span></li>
                                        <li>Copy key yang muncul di modal</li>
                                        <li>Simpan key dengan aman</li>
                                    </ol>
                                </div>

                                <div style={{
                                    background: 'rgba(255,193,7,0.1)',
                                    padding: '1rem 1.25rem',
                                    borderRadius: '10px',
                                    border: '1px solid rgba(255,193,7,0.3)',
                                    display: 'flex',
                                    gap: '0.75rem'
                                }}>
                                    <span style={{ fontSize: '1.25rem' }}>💡</span>
                                    <div>
                                        <p style={{ fontSize: '0.9rem', color: 'rgba(255,255,255,0.9)', margin: 0, lineHeight: '1.6' }}>
                                            <strong>Tips:</strong> Maksimal <strong style={{ color: '#ffc107' }}>5 keys</strong>, masing-masing <strong style={{ color: '#ffc107' }}>35 views</strong>.
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Step 2 */}
                            <div style={{
                                background: 'linear-gradient(135deg, rgba(255,152,0,0.05) 0%, rgba(0,0,0,0.2) 100%)',
                                padding: '2rem',
                                borderRadius: '16px',
                                border: '2px solid rgba(255,152,0,0.2)',
                                boxShadow: '0 4px 20px rgba(0,0,0,0.2)'
                            }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
                                    <div style={{
                                        background: 'linear-gradient(135deg, #ff9800 0%, #f57c00 100%)',
                                        width: '48px',
                                        height: '48px',
                                        borderRadius: '12px',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        boxShadow: '0 4px 12px rgba(255,152,0,0.3)'
                                    }}>
                                        <Search size={24} color="white" />
                                    </div>
                                    <div>
                                        <h3 style={{ color: 'white', fontSize: '1.4rem', margin: 0 }}>Langkah 2</h3>
                                        <p style={{ color: '#ff9800', margin: 0, fontSize: '1.1rem', fontWeight: '600' }}>Cari Lagu</p>
                                    </div>
                                </div>

                                <p style={{ color: 'rgba(255,255,255,0.8)', marginBottom: '1.25rem', fontSize: '1rem', lineHeight: '1.7' }}>
                                    Gunakan API Key untuk mencari di database <strong style={{ color: '#ff9800' }}>8,772 lagu</strong>.
                                </p>

                                <div style={{ background: 'rgba(0,0,0,0.3)', padding: '1.5rem', borderRadius: '12px', marginBottom: '1.25rem' }}>
                                    <h4 style={{ color: '#ff9800', fontSize: '0.95rem', marginBottom: '1rem', fontWeight: '700' }}>CARA MENCARI:</h4>
                                    <ol style={{ color: 'rgba(255,255,255,0.8)', marginLeft: '1.25rem', lineHeight: '2', fontSize: '0.95rem' }}>
                                        <li>Klik tab <span style={{ color: '#ff9800', fontWeight: '600' }}>Search Songs</span></li>
                                        <li>Paste API Key Anda</li>
                                        <li>Isi kriteria: <strong>Song Title</strong>, <strong>Artist</strong>, atau <strong>Category</strong></li>
                                        <li>Klik <span style={{ color: '#ff9800', fontWeight: '600' }}>Search</span></li>
                                    </ol>
                                </div>

                                <div style={{
                                    background: 'rgba(33,150,243,0.1)',
                                    padding: '1rem 1.25rem',
                                    borderRadius: '10px',
                                    border: '1px solid rgba(33,150,243,0.3)',
                                    display: 'flex',
                                    gap: '0.75rem'
                                }}>
                                    <span style={{ fontSize: '1.25rem' }}>💡</span>
                                    <div>
                                        <p style={{ fontSize: '0.9rem', color: 'rgba(255,255,255,0.9)', margin: 0, lineHeight: '1.6' }}>
                                            <strong>Tips:</strong> Kosongkan semua field untuk melihat <strong style={{ color: '#2196f3' }}>semua lagu</strong> yang tersedia!
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Step 3 */}
                            <div style={{
                                background: 'linear-gradient(135deg, rgba(76,175,80,0.05) 0%, rgba(0,0,0,0.2) 100%)',
                                padding: '2rem',
                                borderRadius: '16px',
                                border: '2px solid rgba(76,175,80,0.2)',
                                boxShadow: '0 4px 20px rgba(0,0,0,0.2)'
                            }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
                                    <div style={{
                                        background: 'linear-gradient(135deg, #4caf50 0%, #388e3c 100%)',
                                        width: '48px',
                                        height: '48px',
                                        borderRadius: '12px',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        boxShadow: '0 4px 12px rgba(76,175,80,0.3)'
                                    }}>
                                        <Activity size={24} color="white" />
                                    </div>
                                    <div>
                                        <h3 style={{ color: 'white', fontSize: '1.4rem', margin: 0 }}>Langkah 3</h3>
                                        <p style={{ color: '#66bb6a', margin: 0, fontSize: '1.1rem', fontWeight: '600' }}>Lihat Detail Lagu</p>
                                    </div>
                                </div>

                                <p style={{ color: 'rgba(255,255,255,0.8)', marginBottom: '1.25rem', fontSize: '1rem', lineHeight: '1.7' }}>
                                    Klik pada kartu lagu untuk melihat informasi lengkap dan analitik musik yang detail.
                                </p>

                                <div style={{ background: 'rgba(0,0,0,0.3)', padding: '1.5rem', borderRadius: '12px', marginBottom: '1.25rem' }}>
                                    <h4 style={{ color: '#66bb6a', fontSize: '0.95rem', marginBottom: '1rem', fontWeight: '700' }}>INFORMASI YANG DITAMPILKAN:</h4>
                                    <ul style={{ color: 'rgba(255,255,255,0.8)', marginLeft: '1.25rem', lineHeight: '2', fontSize: '0.95rem' }}>
                                        <li><strong>Popularity Score</strong> - Tingkat popularitas lagu (0-100)</li>
                                        <li><strong>Duration</strong> - Durasi lagu dalam format menit:detik</li>
                                        <li><strong>Artist Followers</strong> - Jumlah pengikut artis</li>
                                        <li><strong>Album Details</strong> - Nama album dan tanggal rilis</li>
                                        <li><strong>Genres</strong> - Genre musik yang terkait</li>
                                        <li><strong>Remaining Quota</strong> - Sisa quota view Anda</li>
                                    </ul>
                                </div>

                                <div style={{
                                    background: 'rgba(244,67,54,0.15)',
                                    padding: '1rem 1.25rem',
                                    borderRadius: '10px',
                                    border: '2px solid rgba(244,67,54,0.4)',
                                    display: 'flex',
                                    gap: '0.75rem'
                                }}>
                                    <span style={{ fontSize: '1.25rem' }}>⚠️</span>
                                    <div>
                                        <p style={{ fontSize: '0.9rem', color: 'rgba(255,255,255,0.95)', margin: 0, lineHeight: '1.6', fontWeight: '500' }}>
                                            <strong style={{ color: '#ff6b6b' }}>Penting:</strong> Setiap kali Anda melihat detail lagu, quota API Key berkurang <strong style={{ color: '#ff6b6b' }}>1 view</strong>.
                                            Anda memiliki <strong style={{ color: '#ff6b6b' }}>35 views per key</strong>. Jika habis, generate key baru!
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Summary Stats */}
                            <div style={{
                                background: 'linear-gradient(135deg, rgba(156,39,176,0.1) 0%, rgba(0,0,0,0.3) 100%)',
                                padding: '2rem',
                                borderRadius: '16px',
                                border: '2px solid rgba(156,39,176,0.2)',
                                boxShadow: '0 4px 20px rgba(0,0,0,0.2)'
                            }}>
                                <h3 style={{ color: '#ba68c8', marginBottom: '1.5rem', fontSize: '1.3rem', textAlign: 'center' }}>📊 Ringkasan Informasi</h3>
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.25rem' }}>
                                    <div style={{
                                        padding: '1.5rem',
                                        background: 'rgba(255,77,77,0.1)',
                                        borderRadius: '12px',
                                        border: '1px solid rgba(255,77,77,0.3)',
                                        textAlign: 'center'
                                    }}>
                                        <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>🔑</div>
                                        <h4 style={{ color: 'var(--accent)', fontSize: '0.85rem', marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: '1px' }}>Max API Keys</h4>
                                        <p style={{ fontSize: '1.5rem', color: 'white', fontWeight: '700', margin: 0 }}>5</p>
                                        <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', margin: 0 }}>per user</p>
                                    </div>
                                    <div style={{
                                        padding: '1.5rem',
                                        background: 'rgba(255,152,0,0.1)',
                                        borderRadius: '12px',
                                        border: '1px solid rgba(255,152,0,0.3)',
                                        textAlign: 'center'
                                    }}>
                                        <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>👁️</div>
                                        <h4 style={{ color: '#ff9800', fontSize: '0.85rem', marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: '1px' }}>Quota Views</h4>
                                        <p style={{ fontSize: '1.5rem', color: 'white', fontWeight: '700', margin: 0 }}>35</p>
                                        <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', margin: 0 }}>per API key</p>
                                    </div>
                                    <div style={{
                                        padding: '1.5rem',
                                        background: 'rgba(76,175,80,0.1)',
                                        borderRadius: '12px',
                                        border: '1px solid rgba(76,175,80,0.3)',
                                        textAlign: 'center'
                                    }}>
                                        <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>🎵</div>
                                        <h4 style={{ color: '#66bb6a', fontSize: '0.85rem', marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: '1px' }}>Total Lagu</h4>
                                        <p style={{ fontSize: '1.5rem', color: 'white', fontWeight: '700', margin: 0 }}>8,772</p>
                                        <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', margin: 0 }}>songs available</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'apikey' && (
                    <div className="glass-card" style={{ animation: 'fadeIn 0.5s', maxWidth: '600px', margin: '0 auto' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                            <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', margin: 0 }}>
                                <Key size={20} color="var(--accent)" /> API Key Management
                            </h3>
                            <button
                                onClick={generateKey}
                                disabled={activeKeyCount >= 5}
                                style={{
                                    background: activeKeyCount >= 5 ? 'rgba(100,100,100,0.3)' : 'rgba(255,77,77,0.2)',
                                    border: '1px solid var(--glass-border)',
                                    color: activeKeyCount >= 5 ? '#999' : 'var(--accent)',
                                    padding: '8px 16px',
                                    borderRadius: '8px',
                                    cursor: activeKeyCount >= 5 ? 'not-allowed' : 'pointer',
                                    fontSize: '0.9rem',
                                    fontWeight: 'bold',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '0.5rem',
                                    opacity: activeKeyCount >= 5 ? 0.5 : 1
                                }}
                                title={activeKeyCount >= 5 ? 'Maximum keys reached' : 'Generate new API key'}
                            >
                                <Key size={16} /> {activeKeyCount >= 5 ? 'Limit Reached' : 'New Key'}
                            </button>
                        </div>

                        <div style={{ maxHeight: '200px', overflowY: 'auto', marginBottom: '1rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                            {userKeys.length > 0 ? (
                                userKeys.map((k, idx) => (
                                    <div key={idx} style={{
                                        background: 'rgba(0,0,0,0.2)',
                                        padding: '0.8rem',
                                        borderRadius: '8px',
                                        border: '1px dashed var(--glass-border)',
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        alignItems: 'center'
                                    }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flex: 1, overflow: 'hidden' }}>
                                            <code style={{ color: k.status === 'active' ? 'var(--accent)' : 'gray', overflow: 'hidden', textOverflow: 'ellipsis' }}>{k.api_key}</code>
                                            <span style={{ fontSize: '0.7rem', color: k.status === 'active' ? '#4caf50' : 'red', flexShrink: 0 }}>{k.status.toUpperCase()}</span>
                                        </div>
                                        <button
                                            onClick={() => handleCopy(k.api_key)}
                                            style={{
                                                background: 'transparent',
                                                border: 'none',
                                                color: copiedKey === k.api_key ? '#4caf50' : 'var(--text-secondary)',
                                                cursor: 'pointer',
                                                padding: '4px',
                                                display: 'flex',
                                                alignItems: 'center',
                                                transition: 'color 0.2s'
                                            }}
                                            title="Copy API Key"
                                        >
                                            {copiedKey === k.api_key ? <Check size={16} /> : <Copy size={16} />}
                                        </button>
                                    </div>
                                ))
                            ) : (
                                <span style={{ color: 'var(--text-secondary)', textAlign: 'center' }}>No API Keys found</span>
                            )}
                        </div>

                        <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginTop: '1rem', lineHeight: '1.5' }}>
                            Each key allows you to make up to <b>5 API requests per day</b> and view <b>35 detailed song analytics</b> in total.
                        </p>
                    </div>
                )}

                {activeTab === 'search' && (
                    <div className="glass-card" style={{ animation: 'fadeIn 0.5s' }}>
                        <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
                            <Search size={20} color="var(--primary)" /> Search Database
                        </h3>

                        {/* API Key Input for Search */}
                        <div style={{ marginBottom: '1.5rem', padding: '1rem', background: 'rgba(255,255,255,0.05)', borderRadius: '12px' }}>
                            <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                                1. Enter your API Key to access the database:
                            </label>
                            <input
                                className="input-field"
                                placeholder="Paste your API Key here (e.g. vk_...)"
                                value={searchApiKey}
                                onChange={e => setSearchApiKey(e.target.value)}
                                style={{ width: '100%', border: !searchApiKey && '1px solid var(--accent)' }}
                            />
                        </div>

                        <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                            2. Search criteria:
                        </label>
                        <form onSubmit={searchSongs} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
                            <input
                                className="input-field"
                                placeholder="Song Title"
                                value={searchParams.name}
                                onChange={e => setSearchParams({ ...searchParams, name: e.target.value })}
                            />
                            <input
                                className="input-field"
                                placeholder="Artist"
                                value={searchParams.artist}
                                onChange={e => setSearchParams({ ...searchParams, artist: e.target.value })}
                            />
                            <select
                                className="input-field"
                                value={searchParams.category}
                                onChange={e => setSearchParams({ ...searchParams, category: e.target.value })}
                                style={{ color: searchParams.category ? 'white' : '#999' }}
                            >
                                <option value="">All Categories</option>
                                <option value="Pop">Pop</option>
                                <option value="Rap">Rap</option>
                                <option value="Rock">Rock</option>
                                <option value="Country">Country</option>
                                <option value="Hip Hop">Hip Hop</option>
                                <option value="Soundtrack">Soundtrack</option>
                                <option value="Soft Pop">Soft Pop</option>
                                <option value="Art Pop">Art Pop</option>
                                <option value="Nu Metal">Nu Metal</option>
                                <option value="Dark R&B">Dark R&B</option>
                                <option value="EDM">EDM</option>
                                <option value="Grunge">Grunge</option>
                                <option value="Classic Rock">Classic Rock</option>
                                <option value="Egyptian Pop">Egyptian Pop</option>
                                <option value="Latin">Latin</option>
                                <option value="Acoustic Country">Acoustic Country</option>
                                <option value="Emo Rap">Emo Rap</option>
                                <option value="K-Pop">K-Pop</option>
                                <option value="Alternative Rock">Alternative Rock</option>
                                <option value="Alternative Metal">Alternative Metal</option>
                            </select>
                            <button className="btn-primary" style={{ height: '100%' }}>
                                {loading ? 'Searching...' : 'Search'}
                            </button>
                        </form>

                        <div style={{ maxHeight: '600px', overflowY: 'auto', paddingRight: '0.5rem' }}>
                            {Array.isArray(songs) && songs.length > 0 ? (
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '1.5rem' }}>
                                    {songs.map(song => (
                                        <div key={song.id} className="glass-card" style={{ padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.5rem', transition: 'transform 0.2s', cursor: 'pointer', background: 'rgba(255,255,255,0.05)' }}
                                            onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-5px)'}
                                            onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
                                            onClick={() => getSongDetails(song.id)}
                                        >
                                            <div style={{
                                                width: '100%',
                                                height: '150px',
                                                background: 'linear-gradient(45deg, var(--secondary), var(--primary))',
                                                borderRadius: '8px',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                marginBottom: '0.5rem'
                                            }}>
                                                <Music size={48} color="rgba(255,255,255,0.5)" />
                                            </div>
                                            <h4 style={{ margin: 0, fontSize: '1.1rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }} title={song.name}>{song.name}</h4>
                                            <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{song.artist}</p>
                                            <span style={{
                                                alignSelf: 'flex-start',
                                                background: 'rgba(255, 77, 77, 0.2)',
                                                color: '#ffcccc',
                                                padding: '2px 8px',
                                                borderRadius: '12px',
                                                fontSize: '0.75rem',
                                                marginTop: 'auto'
                                            }}>
                                                {song.category}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>
                                    <Disc size={48} style={{ opacity: 0.2, marginBottom: '1rem' }} />
                                    <p>Start searching to explore the Velora Music Database</p>
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>

            {/* Song Detail Modal */}
            {
                selectedSong && (
                    <div style={{
                        position: 'fixed',
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        backgroundColor: 'rgba(0,0,0,0.85)',
                        backdropFilter: 'blur(5px)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        zIndex: 1000,
                        padding: '1rem'
                    }} onClick={() => setSelectedSong(null)}>
                        <div style={{
                            background: 'linear-gradient(145deg, #2b0505 0%, #4a0000 100%)',
                            padding: '2rem',
                            borderRadius: '24px',
                            width: '100%',
                            maxWidth: '600px',
                            maxHeight: '90vh',
                            overflowY: 'auto',
                            border: '1px solid var(--glass-border)',
                            color: 'white',
                            position: 'relative',
                            boxShadow: '0 20px 50px rgba(0,0,0,0.5)'
                        }} onClick={e => e.stopPropagation()}>
                            <button
                                onClick={() => setSelectedSong(null)}
                                style={{
                                    position: 'absolute',
                                    top: '1.5rem',
                                    right: '1.5rem',
                                    background: 'rgba(255,255,255,0.1)',
                                    border: 'none',
                                    borderRadius: '50%',
                                    width: '32px',
                                    height: '32px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    color: 'white',
                                    cursor: 'pointer',
                                    transition: 'background 0.2s'
                                }}
                                onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.2)'}
                                onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.1)'}
                            ><X size={18} /></button>

                            {/* Header Section */}
                            <div style={{ display: 'flex', gap: '1.5rem', marginBottom: '2rem', alignItems: 'center' }}>
                                <div style={{
                                    width: '100px',
                                    height: '100px',
                                    background: 'linear-gradient(45deg, var(--secondary), var(--primary))',
                                    borderRadius: '16px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    boxShadow: '0 8px 16px rgba(0,0,0,0.3)'
                                }}>
                                    <Music size={48} color="rgba(255,255,255,0.8)" />
                                </div>
                                <div>
                                    <h2 style={{ fontSize: '1.8rem', margin: '0 0 0.5rem', lineHeight: 1.2 }}>{selectedSong.name}</h2>
                                    <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem', margin: 0, fontWeight: 500 }}>{selectedSong.artist}</p>
                                    <div style={{ marginTop: '0.8rem', display: 'flex', gap: '0.5rem' }}>
                                        <span style={{ background: 'rgba(255, 77, 77, 0.2)', color: '#ffcccc', padding: '4px 12px', borderRadius: '20px', fontSize: '0.8rem', fontWeight: 600 }}>
                                            {selectedSong.category}
                                        </span>
                                        <span style={{ background: 'rgba(255, 255, 255, 0.1)', color: 'white', padding: '4px 12px', borderRadius: '20px', fontSize: '0.8rem' }}>
                                            {selectedSong.album_type}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* Key Stats Row */}
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem', marginBottom: '2rem' }}>
                                <div style={{ background: 'rgba(0,0,0,0.2)', padding: '1rem', borderRadius: '16px', textAlign: 'center' }}>
                                    <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '0.5rem' }}>
                                        <Activity size={20} color="var(--accent)" />
                                    </div>
                                    <div style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>{selectedSong.track_popularity}/100</div>
                                    <div style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.5)' }}>Popularity</div>
                                </div>
                                <div style={{ background: 'rgba(0,0,0,0.2)', padding: '1rem', borderRadius: '16px', textAlign: 'center' }}>
                                    <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '0.5rem' }}>
                                        <Clock size={20} color="var(--accent)" />
                                    </div>
                                    <div style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>{formatDuration(selectedSong.track_duration_ms)}</div>
                                    <div style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.5)' }}>Duration</div>
                                </div>
                                <div style={{ background: 'rgba(0,0,0,0.2)', padding: '1rem', borderRadius: '16px', textAlign: 'center' }}>
                                    <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '0.5rem' }}>
                                        <Users size={20} color="var(--accent)" />
                                    </div>
                                    <div style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>{formatNumber(selectedSong.artist_followers)}</div>
                                    <div style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.5)' }}>Followers</div>
                                </div>
                            </div>

                            {/* Detailed Info Grid */}
                            <div style={{ background: 'rgba(255,255,255,0.05)', borderRadius: '16px', padding: '1.5rem' }}>
                                <h4 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem', color: 'var(--accent)' }}>
                                    <Disc size={18} /> Album Details
                                </h4>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                                    <div>
                                        <span style={{ display: 'block', fontSize: '0.8rem', color: 'rgba(255,255,255,0.5)', marginBottom: '0.2rem' }}>Album Name</span>
                                        <span style={{ fontSize: '1rem', fontWeight: 500 }}>{selectedSong.album_name}</span>
                                    </div>
                                    <div>
                                        <span style={{ display: 'block', fontSize: '0.8rem', color: 'rgba(255,255,255,0.5)', marginBottom: '0.2rem' }}>Release Date</span>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                            <Calendar size={14} color="rgba(255,255,255,0.5)" />
                                            <span>{selectedSong.album_release_date}</span>
                                        </div>
                                    </div>
                                    <div>
                                        <span style={{ display: 'block', fontSize: '0.8rem', color: 'rgba(255,255,255,0.5)', marginBottom: '0.2rem' }}>Total Tracks</span>
                                        <span>{selectedSong.album_total_tracks}</span>
                                    </div>
                                    <div>
                                        <span style={{ display: 'block', fontSize: '0.8rem', color: 'rgba(255,255,255,0.5)', marginBottom: '0.2rem' }}>Artist Popularity</span>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                            <Star size={14} color="gold" fill="gold" />
                                            <span>{selectedSong.artist_popularity}</span>
                                        </div>
                                    </div>
                                </div>

                                <div style={{ marginTop: '1.5rem', borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '1rem' }}>
                                    <span style={{ display: 'block', fontSize: '0.8rem', color: 'rgba(255,255,255,0.5)', marginBottom: '0.5rem' }}>Genres</span>
                                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                                        {parseGenres(selectedSong.artist_genres).length > 0 ? (
                                            parseGenres(selectedSong.artist_genres).map((genre, idx) => (
                                                <span key={idx} style={{
                                                    background: 'rgba(0,0,0,0.3)',
                                                    padding: '4px 10px',
                                                    borderRadius: '4px',
                                                    fontSize: '0.85rem',
                                                    border: '1px solid rgba(255,255,255,0.1)'
                                                }}>
                                                    {genre}
                                                </span>
                                            ))
                                        ) : (
                                            <span style={{ color: 'rgba(255,255,255,0.3)', fontStyle: 'italic' }}>No genres available</span>
                                        )}
                                    </div>
                                </div>
                            </div>

                            <p style={{ marginTop: '1.5rem', textAlign: 'center', fontSize: '0.9rem', color: remainingClicks !== null && remainingClicks < 5 ? '#ff4d4d' : 'rgba(255,255,255,0.5)' }}>
                                API Usage: 1 request deducted &bull; Remaining View Quota: <b>{remainingClicks !== null ? remainingClicks : '...'}</b> / 35
                            </p>
                        </div>
                    </div>
                )
            }
            {/* New Key Modal */}
            {
                newKeyModal && (
                    <div style={{
                        position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                        backgroundColor: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(5px)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1100
                    }}>
                        <div className="glass-card" style={{ padding: '2rem', maxWidth: '500px', width: '90%', textAlign: 'center', border: '1px solid var(--accent)' }}>
                            <div style={{ background: 'rgba(76, 175, 80, 0.2)', width: '60px', height: '60px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem' }}>
                                <Check size={32} color="#4caf50" />
                            </div>
                            <h3 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>API Key Generated!</h3>
                            <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
                                Success! Here is your new API Key. Please copy it now.
                            </p>

                            <div style={{ background: 'rgba(0,0,0,0.3)', padding: '1rem', borderRadius: '8px', border: '1px dashed var(--glass-border)', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem' }}>
                                <code style={{ fontSize: '1.1rem', color: 'var(--accent)', overflow: 'hidden', textOverflow: 'ellipsis' }}>{newKeyModal}</code>
                                <button onClick={() => handleCopy(newKeyModal)} style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: copiedKey === newKeyModal ? '#4caf50' : 'white' }}>
                                    {copiedKey === newKeyModal ? <Check /> : <Copy />}
                                </button>
                            </div>

                            <button className="btn-primary" onClick={() => setNewKeyModal(null)} style={{ width: '100%' }}>
                                Done & Close
                            </button>
                        </div>
                    </div>
                )
            }
        </div >
    );
};

export default Dashboard;
