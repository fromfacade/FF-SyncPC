import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api';

const Settings = () => {
    const { user } = useAuth();
    
    const [profileForm, setProfileForm] = useState({
        username: '',
        email: '',
        bio: ''
    });
    const [passwordForm, setPasswordForm] = useState({
        currentPassword: '',
        newPassword: ''
    });
    const [buildsDefaultToPublic, setBuildsDefaultToPublic] = useState(true);
    
    const [profileStatus, setProfileStatus] = useState({ error: null, success: null });
    const [passwordStatus, setPasswordStatus] = useState({ error: null, success: null });
    const [privacyStatus, setPrivacyStatus] = useState({ error: null, success: null });

    useEffect(() => {
        if (user) {
            setProfileForm({
                username: user.username || '',
                email: user.email || '',
                bio: user.bio || ''
            });
            setBuildsDefaultToPublic(user.buildsDefaultToPublic ?? true);
        }
    }, [user]);

    const handleProfileUpdate = async (e) => {
        e.preventDefault();
        setProfileStatus({ error: null, success: null });
        try {
            await api.patch('/settings/profile', profileForm);
            setProfileStatus({ error: null, success: 'Profile updated successfully.' });
            // Ideally we'd also force a re-fetch of the user object in AuthContext here
            // to reflect the new username globally
        } catch (err) {
            setProfileStatus({ error: err.message, success: null });
        }
    };

    const handlePasswordUpdate = async (e) => {
        e.preventDefault();
        setPasswordStatus({ error: null, success: null });
        try {
            await api.patch('/settings/password', passwordForm);
            setPasswordStatus({ error: null, success: 'Password updated successfully.' });
            setPasswordForm({ currentPassword: '', newPassword: '' });
        } catch (err) {
            setPasswordStatus({ error: err.message, success: null });
        }
    };

    const handlePrivacyUpdate = async (e) => {
        e.preventDefault();
        setPrivacyStatus({ error: null, success: null });
        try {
            await api.patch('/settings/privacy', { buildsDefaultToPublic });
            setPrivacyStatus({ error: null, success: 'Privacy settings updated.' });
        } catch (err) {
            setPrivacyStatus({ error: err.message, success: null });
        }
    };

    return (
        <div style={styles.container}>
            <h1 style={styles.pageTitle}>Account Settings</h1>
            
            <div style={styles.grid}>
                {/* Profile Settings */}
                <div style={styles.card}>
                    <h2 style={styles.cardTitle}>Profile Information</h2>
                    {profileStatus.error && <div style={styles.error}>{profileStatus.error}</div>}
                    {profileStatus.success && <div style={styles.success}>{profileStatus.success}</div>}
                    
                    <form onSubmit={handleProfileUpdate} style={styles.form}>
                        <div style={styles.formGroup}>
                            <label style={styles.label}>Username</label>
                            <input 
                                type="text" 
                                value={profileForm.username} 
                                onChange={e => setProfileForm({...profileForm, username: e.target.value})}
                                style={styles.input}
                                required
                            />
                        </div>
                        <div style={styles.formGroup}>
                            <label style={styles.label}>Email Address</label>
                            <input 
                                type="email" 
                                value={profileForm.email} 
                                onChange={e => setProfileForm({...profileForm, email: e.target.value})}
                                style={styles.input}
                                required
                            />
                        </div>
                        <div style={styles.formGroup}>
                            <label style={styles.label}>Bio</label>
                            <textarea 
                                value={profileForm.bio} 
                                onChange={e => setProfileForm({...profileForm, bio: e.target.value})}
                                style={{...styles.input, minHeight: '100px', resize: 'vertical'}}
                            />
                        </div>
                        <button type="submit" style={styles.button}>Save Profile</button>
                    </form>
                </div>

                <div style={styles.rightCols}>
                    {/* Privacy Settings */}
                    <div style={styles.card}>
                        <h2 style={styles.cardTitle}>Privacy Preferences</h2>
                        {privacyStatus.error && <div style={styles.error}>{privacyStatus.error}</div>}
                        {privacyStatus.success && <div style={styles.success}>{privacyStatus.success}</div>}
                        
                        <form onSubmit={handlePrivacyUpdate} style={styles.form}>
                            <label style={styles.checkboxLabel}>
                                <input 
                                    type="checkbox" 
                                    checked={buildsDefaultToPublic}
                                    onChange={e => setBuildsDefaultToPublic(e.target.checked)}
                                    style={styles.checkbox}
                                />
                                <span>Default new builds to Public</span>
                            </label>
                            <p style={styles.helpText}>When checked, your saved builds will be visible to everyone on your public profile by default.</p>
                            <button type="submit" style={styles.button}>Save Privacy</button>
                        </form>
                    </div>

                    {/* Password Settings */}
                    <div style={styles.card}>
                        <h2 style={styles.cardTitle}>Change Password</h2>
                        {passwordStatus.error && <div style={styles.error}>{passwordStatus.error}</div>}
                        {passwordStatus.success && <div style={styles.success}>{passwordStatus.success}</div>}
                        
                        <form onSubmit={handlePasswordUpdate} style={styles.form}>
                            <div style={styles.formGroup}>
                                <label style={styles.label}>Current Password</label>
                                <input 
                                    type="password" 
                                    value={passwordForm.currentPassword} 
                                    onChange={e => setPasswordForm({...passwordForm, currentPassword: e.target.value})}
                                    style={styles.input}
                                    required
                                />
                            </div>
                            <div style={styles.formGroup}>
                                <label style={styles.label}>New Password</label>
                                <input 
                                    type="password" 
                                    value={passwordForm.newPassword} 
                                    onChange={e => setPasswordForm({...passwordForm, newPassword: e.target.value})}
                                    style={styles.input}
                                    required
                                    minLength={6}
                                />
                            </div>
                            <button type="submit" style={styles.button}>Update Password</button>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
};

const styles = {
    container: {
        maxWidth: '1000px',
        margin: '0 auto',
        padding: '2rem 1rem',
        color: 'var(--text-primary, #fff)',
    },
    pageTitle: {
        fontSize: '2rem',
        marginBottom: '2rem',
        borderBottom: '1px solid var(--border-color, #2a2a35)',
        paddingBottom: '1rem',
    },
    grid: {
        display: 'flex',
        gap: '2rem',
        alignItems: 'flex-start',
        flexWrap: 'wrap'
    },
    rightCols: {
        display: 'flex',
        flexDirection: 'column',
        gap: '2rem',
        flex: '1 1 300px'
    },
    card: {
        flex: '2 1 400px',
        backgroundColor: 'var(--bg-secondary, #1a1a20)',
        padding: '2rem',
        borderRadius: '12px',
        border: '1px solid var(--border-color, #2a2a35)',
    },
    cardTitle: {
        fontSize: '1.25rem',
        marginTop: 0,
        marginBottom: '1.5rem',
        color: 'var(--accent, #6366f1)',
    },
    form: {
        display: 'flex',
        flexDirection: 'column',
        gap: '1.25rem',
    },
    formGroup: {
        display: 'flex',
        flexDirection: 'column',
        gap: '0.5rem',
    },
    label: {
        fontSize: '0.9rem',
        fontWeight: '500',
        color: 'var(--text-muted, #a0a0B0)'
    },
    input: {
        padding: '0.8rem 1rem',
        borderRadius: '8px',
        backgroundColor: 'var(--bg-tertiary, #252530)',
        border: '1px solid var(--border-color, #2a2a35)',
        color: '#fff',
        fontSize: '1rem',
        outline: 'none',
        fontFamily: 'inherit'
    },
    button: {
        padding: '0.8rem 1.5rem',
        backgroundColor: 'var(--accent, #6366f1)',
        color: '#fff',
        border: 'none',
        borderRadius: '8px',
        fontWeight: 'bold',
        fontSize: '1rem',
        cursor: 'pointer',
        alignSelf: 'flex-start',
        transition: 'opacity 0.2s',
        marginTop: '0.5rem'
    },
    checkboxLabel: {
        display: 'flex',
        alignItems: 'center',
        gap: '0.75rem',
        fontSize: '1rem',
        cursor: 'pointer'
    },
    checkbox: {
        width: '18px',
        height: '18px',
        accentColor: 'var(--accent, #6366f1)',
        cursor: 'pointer'
    },
    helpText: {
        fontSize: '0.85rem',
        color: 'var(--text-muted, #a0a0B0)',
        margin: '-0.5rem 0 0 2rem',
        lineHeight: 1.4
    },
    error: {
        color: '#ff4d4f',
        backgroundColor: 'rgba(255, 77, 79, 0.1)',
        padding: '0.75rem',
        borderRadius: '6px',
        marginBottom: '1rem',
        fontSize: '0.9rem'
    },
    success: {
        color: '#52c41a',
        backgroundColor: 'rgba(82, 196, 26, 0.1)',
        padding: '0.75rem',
        borderRadius: '6px',
        marginBottom: '1rem',
        fontSize: '0.9rem'
    }
};

export default Settings;
