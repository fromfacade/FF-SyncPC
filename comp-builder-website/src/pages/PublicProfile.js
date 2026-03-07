import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../api';

const PublicProfile = () => {
    const { username } = useParams();
    const [profile, setProfile] = useState(null);
    const [builds, setBuilds] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchUserData = async () => {
            try {
                const profileRes = await api.get(`/users/${username}`);
                setProfile(profileRes.profile);

                const buildsRes = await api.get(`/users/${username}/builds`);
                setBuilds(buildsRes.builds);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchUserData();
    }, [username]);

    if (loading) return <div style={styles.loading}>Loading profile...</div>;
    if (error) return <div style={styles.errorContainer}><h2 style={styles.error}>{error}</h2></div>;
    if (!profile) return <div style={styles.errorContainer}><h2 style={styles.error}>User not found</h2></div>;

    const joinedDate = new Date(profile.joinDate).toLocaleDateString('en-US', {
        year: 'numeric', month: 'long', day: 'numeric'
    });

    return (
        <div style={styles.container}>
            <div style={styles.profileHeader}>
                <div style={styles.avatarPlaceholder}>
                    {profile.profileImage ? (
                        <img src={profile.profileImage} alt={`${username}'s avatar`} style={styles.avatarImg} />
                    ) : (
                        <span style={styles.avatarInitial}>{username[0].toUpperCase()}</span>
                    )}
                </div>
                <div style={styles.headerInfo}>
                    <h1 style={styles.username}>@{username}</h1>
                    <p style={styles.bio}>{profile.bio || 'Platform Member'}</p>
                    <p style={styles.stats}>Joined {joinedDate} • {profile._count?.builds || 0} Public Builds</p>
                </div>
            </div>

            <div style={styles.buildsSection}>
                <h2 style={styles.sectionTitle}>Public Builds</h2>
                
                {builds.length === 0 ? (
                    <div style={styles.emptyState}>This user has no public builds yet.</div>
                ) : (
                    <div style={styles.buildGrid}>
                        {builds.map(build => (
                            <div key={build.id} style={styles.buildCard}>
                                <h3 style={styles.buildName}>{build.name}</h3>
                                <p style={styles.buildPrice}>${build.totalPrice.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
                                <div style={styles.buildMeta}>
                                    <span>{Object.keys(build.components).length} parts listed</span>
                                    <span>{build.estimatedWattage}W est. wattage</span>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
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
    errorContainer: {
        textAlign: 'center',
        padding: '4rem 1rem',
    },
    error: {
        color: '#ff4d4f',
    },
    loading: {
        textAlign: 'center',
        padding: '4rem',
        color: 'var(--text-muted, #a0a0a0)',
        fontSize: '1.2rem'
    },
    profileHeader: {
        display: 'flex',
        alignItems: 'center',
        gap: '2rem',
        backgroundColor: 'var(--bg-secondary, #1a1a20)',
        padding: '2.5rem',
        borderRadius: '16px',
        border: '1px solid var(--border-color, #2a2a35)',
        marginBottom: '3rem',
    },
    avatarPlaceholder: {
        width: '120px',
        height: '120px',
        borderRadius: '50%',
        backgroundColor: 'var(--accent, #6366f1)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
        overflow: 'hidden'
    },
    avatarInitial: {
        fontSize: '3rem',
        fontWeight: 'bold',
        color: '#fff',
    },
    avatarImg: {
        width: '100%',
        height: '100%',
        objectFit: 'cover'
    },
    headerInfo: {
        display: 'flex',
        flexDirection: 'column',
        gap: '0.5rem',
    },
    username: {
        fontSize: '2rem',
        margin: 0,
        fontWeight: 'bold',
        color: 'var(--accent, #6366f1)',
    },
    bio: {
        margin: 0,
        fontSize: '1.1rem',
        opacity: 0.9,
    },
    stats: {
        margin: 0,
        fontSize: '0.9rem',
        color: 'var(--text-muted, #a0a0a0)',
        marginTop: '0.5rem'
    },
    buildsSection: {
        display: 'flex',
        flexDirection: 'column',
        gap: '1.5rem',
    },
    sectionTitle: {
        fontSize: '1.5rem',
        borderBottom: '1px solid var(--border-color, #2a2a35)',
        paddingBottom: '0.5rem',
    },
    emptyState: {
        textAlign: 'center',
        padding: '3rem',
        backgroundColor: 'var(--bg-secondary, #1a1a20)',
        borderRadius: '12px',
        border: '1px solid var(--border-color, #2a2a35)',
        color: 'var(--text-muted, #a0a0a0)',
    },
    buildGrid: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
        gap: '1.5rem',
    },
    buildCard: {
        backgroundColor: 'var(--bg-secondary, #1a1a20)',
        padding: '1.5rem',
        borderRadius: '12px',
        border: '1px solid var(--border-color, #2a2a35)',
        transition: 'transform 0.2s, box-shadow 0.2s',
        cursor: 'pointer',
    },
    buildName: {
        margin: '0 0 0.5rem 0',
        fontSize: '1.25rem',
        fontWeight: '600',
    },
    buildPrice: {
        margin: '0 0 1rem 0',
        fontSize: '1.5rem',
        fontWeight: 'bold',
        color: 'var(--accent, #6366f1)',
    },
    buildMeta: {
        display: 'flex',
        justifyContent: 'space-between',
        fontSize: '0.85rem',
        color: 'var(--text-muted, #a0a0a0)',
        borderTop: '1px solid var(--border-color, #2a2a35)',
        paddingTop: '0.75rem',
    }
};

export default PublicProfile;
