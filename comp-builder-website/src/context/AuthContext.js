import React, { createContext, useState, useContext, useEffect, useCallback } from 'react';
import api from '../api';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [savedBuilds, setSavedBuilds] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    const fetchUser = useCallback(async () => {
        try {
            const res = await api.get('/auth/me');
            setUser(res.user);
        } catch (err) {
            setUser(null);
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchUser();
    }, [fetchUser]);

    const login = async (username, password) => {
        const res = await api.post('/auth/login', { username, password });
        setUser(res.user);
    };

    const register = async (username, email, password) => {
        const res = await api.post('/auth/register', { username, email, password });
        setUser(res.user);
    };

    const logout = async () => {
        try {
            await api.post('/auth/logout');
        } catch(e) { /* ignore */ }
        setUser(null);
        setSavedBuilds([]); // Clear local builds state
    };

    const fetchMyBuilds = async () => {
        try {
            const res = await api.get('/builds/me');
            setSavedBuilds(res.builds);
        } catch (error) {
            console.error(error);
        }
    };

    // Replace the old saveBuild that only used localStorage
    const saveBuildToBackend = async (buildName, buildData, totalPrice) => {
        if (!user) return alert("Please login to save builds");

        try {
            // Defaulting isPublic to the user's preference or true
            const isPublic = user.buildsDefaultToPublic ?? true;
            
            await api.post('/builds', {
                name: buildName,
                components: buildData,
                totalPrice,
                isPublic
            });
            
            alert("Build saved to your profile!");
            fetchMyBuilds(); // Refresh list
        } catch (error) {
            alert("Failed to save build: " + error.message);
        }
    };

    return (
        <AuthContext.Provider value={{ 
            user, 
            isLoading, 
            login, 
            register, 
            logout, 
            saveBuild: saveBuildToBackend, 
            savedBuilds, 
            fetchMyBuilds,
            fetchUser
        }}>
            {children}
        </AuthContext.Provider>
    );
};
