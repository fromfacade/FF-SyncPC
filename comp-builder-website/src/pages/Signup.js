import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';

const Signup = () => {
    const { register } = useAuth();
    const navigate = useNavigate();
    
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState(null);

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await register(username, email, password);
            navigate('/'); // redirect to home or builder
        } catch (err) {
            setError(err.message);
        }
    };

    return (
        <div style={styles.container}>
            <div style={styles.card}>
                <h2 style={styles.title}>Create an Account</h2>
                {error && <div style={styles.error}>{error}</div>}
                
                <form onSubmit={handleSubmit} style={styles.form}>
                    <input 
                        type="text" 
                        placeholder="Username" 
                        value={username} 
                        onChange={(e) => setUsername(e.target.value)} 
                        style={styles.input}
                        required
                    />
                    <input 
                        type="email" 
                        placeholder="Email Address" 
                        value={email} 
                        onChange={(e) => setEmail(e.target.value)} 
                        style={styles.input}
                        required
                    />
                    <input 
                        type="password" 
                        placeholder="Password" 
                        value={password} 
                        onChange={(e) => setPassword(e.target.value)} 
                        style={styles.input}
                        required
                        minLength={6}
                    />
                    <button type="submit" style={styles.button}>Sign Up</button>
                    
                    <p style={styles.footerText}>
                        Already have an account? <Link to="/login" style={styles.link}>Sign in</Link>
                    </p>
                </form>
            </div>
        </div>
    );
};

const styles = {
    // Sharing the exact same clean styles as the Login page
    container: {
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
        backgroundColor: 'var(--bg-primary, #0f0f13)',
        color: 'var(--text-primary, #fff)'
    },
    card: {
        backgroundColor: 'var(--bg-secondary, #1a1a20)',
        padding: '2rem',
        borderRadius: '12px',
        width: '100%',
        maxWidth: '400px',
        boxShadow: '0 8px 30px rgba(0,0,0,0.5)',
        border: '1px solid var(--border-color, #2a2a35)'
    },
    title: {
        fontSize: '1.5rem',
        marginBottom: '1.5rem',
        textAlign: 'center',
        fontWeight: 'bold',
        color: 'var(--accent, #6366f1)'
    },
    form: {
        display: 'flex',
        flexDirection: 'column',
        gap: '1rem'
    },
    input: {
        padding: '0.8rem 1rem',
        borderRadius: '8px',
        backgroundColor: 'var(--bg-tertiary, #252530)',
        border: '1px solid var(--border-color, #2a2a35)',
        color: '#fff',
        fontSize: '1rem',
        outline: 'none'
    },
    button: {
        padding: '0.8rem',
        marginTop: '0.5rem',
        backgroundColor: 'var(--accent, #6366f1)',
        color: '#fff',
        border: 'none',
        borderRadius: '8px',
        fontWeight: 'bold',
        fontSize: '1rem',
        cursor: 'pointer',
        transition: 'background-color 0.2s'
    },
    error: {
        color: '#ff4d4f',
        backgroundColor: 'rgba(255, 77, 79, 0.1)',
        padding: '0.5rem',
        borderRadius: '6px',
        marginBottom: '1rem',
        textAlign: 'center',
        fontSize: '0.9rem'
    },
    footerText: {
        marginTop: '1.5rem',
        textAlign: 'center',
        color: 'var(--text-secondary, #a0a0B0)',
        fontSize: '0.9rem'
    },
    link: {
        color: 'var(--accent, #6366f1)',
        textDecoration: 'none',
        fontWeight: 'bold'
    }
};

export default Signup;
