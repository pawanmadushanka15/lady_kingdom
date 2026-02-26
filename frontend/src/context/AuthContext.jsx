import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import API from '../services/api';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    // Load user from localStorage on mount
    useEffect(() => {
        const stored = localStorage.getItem('dnfactory_user');
        if (stored) {
            try {
                const parsed = JSON.parse(stored);
                setUser(parsed);
                // Try to refresh the token silently
                refreshUser().catch(() => {
                    // Token invalid, clear user
                    setUser(null);
                    localStorage.removeItem('dnfactory_user');
                });
            } catch {
                localStorage.removeItem('dnfactory_user');
            }
        }
        setLoading(false);
    }, []);

    // Helper to persist user
    const persistUser = useCallback((userData) => {
        setUser(userData);
        if (userData) {
            localStorage.setItem('dnfactory_user', JSON.stringify(userData));
        } else {
            localStorage.removeItem('dnfactory_user');
        }
    }, []);

    // Register
    const register = async (name, email, password) => {
        const { data } = await API.post('/auth/register', { name, email, password });
        persistUser(data);
        return data;
    };

    // Login
    const login = async (email, password, rememberMe = false) => {
        const { data } = await API.post('/auth/login', { email, password, rememberMe });
        persistUser(data);
        return data;
    };

    // Logout
    const logout = async () => {
        try {
            await API.post('/auth/logout');
        } catch {
            // Ignore errors on logout
        }
        persistUser(null);
    };

    // Refresh user data (silent token refresh)
    const refreshUser = async () => {
        try {
            const { data } = await API.post('/auth/refresh');
            persistUser(data);
            return data;
        } catch (error) {
            throw error;
        }
    };

    // Update profile
    const updateProfile = async (profileData) => {
        const { data } = await API.put('/auth/profile', profileData);
        // Merge updated data with current user (keep token)
        const updated = { ...user, ...data, token: user.token };
        persistUser(updated);
        return data;
    };

    const isAuthenticated = !!user;
    const isAdmin = user?.role === 'admin';

    return (
        <AuthContext.Provider value={{
            user,
            loading,
            isAuthenticated,
            isAdmin,
            register,
            login,
            logout,
            refreshUser,
            updateProfile,
            persistUser,
        }}>
            {children}
        </AuthContext.Provider>
    );
};
