import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';

// Pages
import Index from './pages/Index';
import Login from './pages/Login';
import Register from './pages/Register';
import ProfileCompletion from './pages/ProfileCompletion';
import Dashboard from './pages/Dashboard';
import Subsidy from './pages/Subsidy';
import ModuleDetail from './pages/ModuleDetail';
import Certificate from './pages/Certificate';

// Protected route wrappers
const ProtectedRoute = ({ children }) => {
    const { currentUser, loading } = useAuth();
    if (loading) return <div className="flex items-center justify-center min-h-screen"><div className="spinner" /></div>;
    return currentUser ? children : <Navigate to="/login" replace />;
};

const ProfileGuard = ({ children }) => {
    const { currentUser, isProfileComplete, loading } = useAuth();
    if (loading) return <div className="flex items-center justify-center min-h-screen"><div className="spinner" /></div>;
    if (!currentUser) return <Navigate to="/login" replace />;
    if (!isProfileComplete) return <Navigate to="/profile-completion" replace />;
    return children;
};

const PublicRoute = ({ children }) => {
    const { currentUser, isProfileComplete, loading } = useAuth();
    if (loading) return <div className="flex items-center justify-center min-h-screen"><div className="spinner" /></div>;
    if (currentUser) {
        return isProfileComplete ? <Navigate to="/dashboard" replace /> : <Navigate to="/profile-completion" replace />;
    }
    return children;
};

function AppRoutes() {
    return (
        <Routes>
            {/* Public */}
            <Route path="/" element={<Index />} />
            <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
            <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />

            {/* Needs auth but profile may be incomplete */}
            <Route path="/profile-completion" element={<ProtectedRoute><ProfileCompletion /></ProtectedRoute>} />

            {/* Fully protected – requires complete profile */}
            <Route path="/dashboard" element={<ProfileGuard><Dashboard /></ProfileGuard>} />
            <Route path="/subsidy" element={<ProfileGuard><Subsidy /></ProfileGuard>} />
            <Route path="/module/:cropProgressId/:moduleNumber" element={<ProfileGuard><ModuleDetail /></ProfileGuard>} />
            <Route path="/certificate/:cropProgressId" element={<ProfileGuard><Certificate /></ProfileGuard>} />

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
    );
}

export default function App() {
    return (
        <BrowserRouter>
            <AuthProvider>
                <AppRoutes />
            </AuthProvider>
        </BrowserRouter>
    );
}
