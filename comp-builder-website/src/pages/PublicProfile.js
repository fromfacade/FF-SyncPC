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
            <style>
                {`
                .profile-build-card {
                    transition: transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease;
                }
                .profile-build-card:hover {
                    transform: translateY(-4px);
                    box-shadow: 0 12px 28px rgba(210, 154, 69, 0.15);
                    border-color: var(--color-primary) !important;
                }
                `}
            </style>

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
                            <div key={build.id} style={styles.buildCard} className="profile-build-card">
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
        padding: '3rem 1.5rem',
        color: 'var(--color-text-main)',
    },
    errorContainer: {
        textAlign: 'center',
        padding: '6rem 1rem',
    },
    error: {
        color: '#ff6b6b',
        fontSize: '1.5rem',
        fontWeight: '600'
    },
    loading: {
        textAlign: 'center',
        padding: '6rem',
        color: 'var(--color-text-muted)',
        fontSize: '1.2rem',
        letterSpacing: '1px'
    },
    profileHeader: {
        display: 'flex',
        alignItems: 'center',
        gap: '2.5rem',
        backgroundColor: 'var(--color-bg-card)',
        padding: '3rem',
        borderRadius: 'var(--radius-lg)',
        border: '1px solid var(--color-border)',
        marginBottom: '4rem',
        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.4)',
    },
    avatarPlaceholder: {
        width: '110px',
        height: '110px',
        borderRadius: '50%',
        background: 'linear-gradient(135deg, var(--color-bg-dark), var(--color-primary))',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
        overflow: 'hidden',
        border: '1px solid var(--color-primary)',
        boxShadow: '0 0 20px rgba(210, 154, 69, 0.25), inset 0 0 15px rgba(0, 0, 0, 0.5)'
    },
    avatarInitial: {
        fontSize: '3.5rem',
        fontWeight: 'bold',
        color: 'var(--color-bg-main)',
        textShadow: '0 2px 4px rgba(0,0,0,0.3)'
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
        fontSize: '2.25rem',
        margin: 0,
        fontWeight: '800',
        color: 'var(--color-primary)',
        letterSpacing: '1px'
    },
    bio: {
        margin: '0.25rem 0',
        fontSize: '1.15rem',
        color: 'var(--color-text-main)',
        opacity: 0.95,
        lineHeight: 1.5,
        maxWidth: '600px'
    },
    stats: {
        margin: 0,
        fontSize: '0.95rem',
        color: 'var(--color-text-muted)',
        marginTop: '0.5rem',
        fontWeight: '500',
        letterSpacing: '0.5px'
    },
    buildsSection: {
        display: 'flex',
        flexDirection: 'column',
        gap: '2rem',
    },
    sectionTitle: {
        fontSize: '1.75rem',
        borderBottom: '2px solid var(--color-border)',
        paddingBottom: '0.75rem',
        margin: 0,
        color: 'var(--color-text-main)',
        textTransform: 'uppercase',
        letterSpacing: '1.5px',
        fontWeight: '700'
    },
    emptyState: {
        textAlign: 'center',
        padding: '4rem',
        backgroundColor: 'var(--color-bg-card)',
        borderRadius: 'var(--radius-md)',
        border: '1px dashed var(--color-border)',
        color: 'var(--color-text-muted)',
        fontSize: '1.1rem',
        letterSpacing: '0.5px'
    },
    buildGrid: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
        gap: '2rem',
    },
    buildCard: {
        backgroundColor: 'var(--color-bg-card)',
        padding: '2rem',
        borderRadius: 'var(--radius-md)',
        border: '1px solid var(--color-border)',
        cursor: 'pointer',
        display: 'flex',
        flexDirection: 'column',
    },
    buildName: {
        margin: '0 0 0.5rem 0',
        fontSize: '1.35rem',
        fontWeight: '700',
        color: 'var(--color-text-main)',
        lineHeight: 1.3
    },
    buildPrice: {
        margin: '0 0 1.5rem 0',
        fontSize: '1.75rem',
        fontWeight: '800',
        color: 'var(--color-primary)',
    },
    buildMeta: {
        marginTop: 'auto',
        display: 'flex',
        justifyContent: 'space-between',
        fontSize: '0.9rem',
        color: 'var(--color-text-muted)',
        borderTop: '1px solid var(--color-border)',
        paddingTop: '1rem',
        fontWeight: '500'
    }
};

export default PublicProfile;
