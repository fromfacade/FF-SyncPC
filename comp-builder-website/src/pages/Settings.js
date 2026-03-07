import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api';

const Settings = () => {
    const { user, fetchUser } = useAuth();
    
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
            await fetchUser(); // Sync central auth context
            setProfileStatus({ error: null, success: 'Profile updated successfully.' });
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
            await fetchUser(); // Sync central auth context
            setPrivacyStatus({ error: null, success: 'Privacy settings updated.' });
        } catch (err) {
            setPrivacyStatus({ error: err.message, success: null });
        }
    };

    return (
        <div style={styles.container}>
            <div style={styles.header}>
                <h1 style={styles.pageTitle}>Account Settings</h1>
                <p style={styles.pageSubtitle}>Manage your profile details, privacy preferences, and security.</p>
            </div>
            
            <div style={styles.layout}>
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
                                style={{...styles.input, minHeight: '120px', resize: 'vertical'}}
                                placeholder="Tell the community a little bit about yourself..."
                            />
                        </div>
                        <div style={styles.buttonRow}>
                            <button type="submit" style={styles.button}>Save Profile</button>
                        </div>
                    </form>
                </div>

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
                        <p style={styles.helpText}>When checked, your saved builds will be immediately visible to everyone on your public profile. You can still change visibility per-build.</p>
                        <div style={styles.buttonRow}>
                            <button type="submit" style={styles.button}>Save Privacy</button>
                        </div>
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
                        <div style={styles.buttonRow}>
                            <button type="submit" style={styles.buttonSecondary}>Update Password</button>
                        </div>
                    </form>
                </div>

            </div>
        </div>
    );
};

const styles = {
    container: {
        maxWidth: '800px',
        margin: '0 auto',
        padding: '3rem 1.5rem',
        color: 'var(--color-text-main)',
    },
    header: {
        marginBottom: '2.5rem',
        textAlign: 'center',
    },
    pageTitle: {
        fontSize: '2.5rem',
        marginBottom: '0.5rem',
        color: 'var(--color-text-main)',
        textTransform: 'uppercase',
        letterSpacing: '2px',
    },
    pageSubtitle: {
        fontSize: '1rem',
        color: 'var(--color-text-muted)',
    },
    layout: {
        display: 'flex',
        flexDirection: 'column',
        gap: '2.5rem',
    },
    card: {
        backgroundColor: 'var(--color-bg-card)',
        padding: '2.5rem',
        borderRadius: 'var(--radius-lg)',
        border: '1px solid var(--color-border)',
        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.4)',
    },
    cardTitle: {
        fontSize: '1.25rem',
        marginTop: 0,
        marginBottom: '1.5rem',
        color: 'var(--color-primary)',
        textTransform: 'uppercase',
        letterSpacing: '1px',
        borderBottom: '1px solid var(--color-border)',
        paddingBottom: '0.75rem',
    },
    form: {
        display: 'flex',
        flexDirection: 'column',
        gap: '1.5rem',
    },
    formGroup: {
        display: 'flex',
        flexDirection: 'column',
        gap: '0.5rem',
    },
    label: {
        fontSize: '0.9rem',
        fontWeight: '600',
        color: 'var(--color-text-muted)',
        letterSpacing: '0.5px',
        textTransform: 'uppercase',
    },
    input: {
        padding: '0.85rem 1rem',
        borderRadius: 'var(--radius-sm)',
        backgroundColor: 'var(--color-bg-dark)',
        border: '1px solid var(--color-border)',
        color: 'var(--color-text-main)',
        fontSize: '1rem',
        outline: 'none',
        fontFamily: 'inherit',
        transition: 'border-color 0.2s, box-shadow 0.2s',
    },
    buttonRow: {
        display: 'flex',
        justifyContent: 'flex-start',
        marginTop: '0.5rem',
    },
    button: {
        padding: '0.75rem 2rem',
        backgroundColor: 'var(--color-primary)',
        color: 'var(--color-bg-main)',
        border: 'none',
        borderRadius: 'var(--radius-sm)',
        fontWeight: 'bold',
        fontSize: '0.95rem',
        cursor: 'pointer',
        transition: 'transform 0.2s, box-shadow 0.2s',
        boxShadow: '0 4px 15px rgba(210, 154, 69, 0.25)',
    },
    buttonSecondary: {
        padding: '0.75rem 2rem',
        backgroundColor: 'transparent',
        color: 'var(--color-primary)',
        border: '1px solid var(--color-primary)',
        borderRadius: 'var(--radius-sm)',
        fontWeight: 'bold',
        fontSize: '0.95rem',
        cursor: 'pointer',
        transition: 'background-color 0.2s',
    },
    checkboxLabel: {
        display: 'flex',
        alignItems: 'center',
        gap: '0.75rem',
        fontSize: '1rem',
        color: 'var(--color-text-main)',
        cursor: 'pointer',
        fontWeight: '500',
    },
    checkbox: {
        width: '20px',
        height: '20px',
        accentColor: 'var(--color-primary)',
        cursor: 'pointer',
    },
    helpText: {
        fontSize: '0.85rem',
        color: 'var(--color-text-muted)',
        marginTop: '-0.75rem',
        marginLeft: '28px',
        lineHeight: 1.5,
    },
    error: {
        color: '#ff6b6b',
        backgroundColor: 'rgba(255, 107, 107, 0.1)',
        border: '1px solid rgba(255, 107, 107, 0.3)',
        padding: '0.75rem 1rem',
        borderRadius: 'var(--radius-sm)',
        marginBottom: '1.5rem',
        fontSize: '0.9rem',
        fontWeight: '500',
    },
    success: {
        color: '#4ade80',
        backgroundColor: 'rgba(74, 222, 128, 0.1)',
        border: '1px solid rgba(74, 222, 128, 0.3)',
        padding: '0.75rem 1rem',
        borderRadius: 'var(--radius-sm)',
        marginBottom: '1.5rem',
        fontSize: '0.9rem',
        fontWeight: '500',
    }
};

export default Settings;
