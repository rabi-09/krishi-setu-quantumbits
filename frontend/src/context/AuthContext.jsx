import React, { createContext, useContext, useEffect, useState } from 'react';
import {
    onAuthStateChanged,
    signInWithEmailAndPassword,
    createUserWithEmailAndPassword,
    signInWithPopup,
    getRedirectResult,
    signOut,
} from 'firebase/auth';
import { auth, googleProvider } from '../firebase';
import api from '../api/axios';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [currentUser, setCurrentUser] = useState(null);
    const [farmer, setFarmer] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isProfileComplete, setIsProfileComplete] = useState(false);

    const getJWT = async (firebaseUser) => {
        const idToken = await firebaseUser.getIdToken();
        return idToken;
    };


    const login = async (email, password) => {
        const result = await signInWithEmailAndPassword(auth, email, password);
        const idToken = await getJWT(result.user);
        const res = await api.post(
            '/auth/login',
            {},
            { headers: { Authorization: `Bearer ${idToken}` } }
        );
        localStorage.setItem('krishisetu_token', res.data.token);
        setFarmer(res.data.farmer);
        setIsProfileComplete(res.data.isProfileComplete);
        return res.data;
    };

    const register = async (email, password, name) => {
        const result = await createUserWithEmailAndPassword(auth, email, password);
        const idToken = await getJWT(result.user);
        const res = await api.post(
            '/auth/register',
            { name, email },
            { headers: { Authorization: `Bearer ${idToken}` } }
        );
        localStorage.setItem('krishisetu_token', res.data.token);
        setFarmer(res.data.farmer);
        setIsProfileComplete(res.data.isProfileComplete);
        return res.data;
    };

   
    const logout = async () => {
        await signOut(auth);
        // Clear all cached/session data completely
        localStorage.clear();
        sessionStorage.clear();
        setCurrentUser(null);
        setFarmer(null);
        setIsProfileComplete(false);
    };

    const refreshFarmer = async () => {
        try {
            const res = await api.get('/farmer/dashboard');
            setFarmer(res.data.farmer);
            setIsProfileComplete(res.data.farmer.isProfileComplete);
        } catch (err) {
            console.error('refreshFarmer error:', err);
        }
    };

    useEffect(() => {
        // Handle redirect result from Google sign-in (fires after page reload)
        getRedirectResult(auth)
            .then(async (result) => {
                if (result && result.user) {
                    await syncWithBackend(
                        result.user,
                        result.user.displayName,
                        result.user.email
                    );
                }
            })
            .catch((err) => {
                // Not a critical error — just means no redirect pending
                if (err.code !== 'auth/no-current-user') {
                    console.error('Redirect result error:', err.message);
                }
            });

        const unsubscribe = onAuthStateChanged(auth, async (user) => {
            setCurrentUser(user);
            if (!user) {
                setLoading(false);
                return;
            }
            // Validate existing JWT token
            const token = localStorage.getItem('krishisetu_token');
            if (token) {
                try {
                    const res = await api.get('/farmer/dashboard');
                    setFarmer(res.data.farmer);
                    setIsProfileComplete(res.data.farmer.isProfileComplete);
                } catch {
                    localStorage.removeItem('krishisetu_token');
                }
            }
            setLoading(false);
        });
        return unsubscribe;
    }, []);

    return (
        <AuthContext.Provider
            value={{
                currentUser,
                farmer,
                isProfileComplete,
                loading,
                login,
                register,
                loginWithGoogle,
                logout,
                refreshFarmer,
                setIsProfileComplete,
                setFarmer,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error('useAuth must be used within AuthProvider');
    return ctx;
};
