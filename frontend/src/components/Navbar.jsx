import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { FiMenu, FiX, FiLogOut, FiHome, FiGift, FiHelpCircle, FiShoppingBag, FiTrendingUp } from 'react-icons/fi';

const navLinks = [
    { label: 'Home', to: '/', icon: <FiHome /> },
    { label: 'Dashboard', to: '/dashboard', icon: <FiTrendingUp /> },
    { label: 'Subsidy', to: '/subsidy', icon: <FiGift /> },
    { label: 'Marketplace', href: 'https://agrimarket.example.com', icon: <FiShoppingBag /> },
    { label: 'IVR System', href: 'https://2vncxjn2-4000.inc1.devtunnels.ms/', icon: <FiHelpCircle /> },
    { label: 'Chatbot', href: 'https://grw1b0x6-5000.inc1.devtunnels.ms/', icon: <FiHelpCircle /> },
];


export default function Navbar() {
    const { farmer, logout } = useAuth();
    const navigate = useNavigate();
    const [menuOpen, setMenuOpen] = useState(false);

    const handleLogout = async () => {
        await logout();
        navigate('/login');
    };

    return (
        <nav className="navbar px-4 sm:px-6 lg:px-8 py-4 bg-white border-b border-slate-200 sticky top-0 z-50">
            <div className="max-w-7xl mx-auto flex items-center justify-between">
                {/* Logo */}
                <Link to="/" className="flex items-center gap-2 no-underline group">
                    <span className="text-3xl transition-transform group-hover:scale-110">
                        🌾
                    </span>
                    <span className="font-bold text-2xl text-green-700 tracking-tight font-serif">KrishiSetu</span>
                </Link>

                {/* Desktop nav */}
                <div className="hidden lg:flex items-center gap-8">
                    {navLinks.map((link) =>
                        link.to ? (
                            <Link
                                key={link.label}
                                to={link.to}
                                className="flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-green-700 transition-colors no-underline relative group"
                            >
                                {link.icon} {link.label}
                                <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-green-600 transition-all group-hover:w-full" />
                            </Link>
                        ) : (
                            <a
                                key={link.label}
                                href={link.href}
                                target="_blank"
                                rel="noreferrer"
                                className="flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-green-700 transition-colors no-underline"
                            >
                                {link.icon} {link.label}
                            </a>
                        )
                    )}
                </div>

                {/* User info + logout */}
                <div className="hidden lg:flex items-center gap-6">
                    {farmer ? (
                        <>
                            <div className="flex items-center gap-3 bg-green-50 px-4 py-2 rounded-full border border-green-200">
                                <div className="w-8 h-8 rounded-full bg-green-600 flex items-center justify-center text-white font-bold text-xs uppercase shadow-sm">
                                    {farmer.name?.charAt(0)}
                                </div>
                                <div className="text-left">
                                    <p className="text-xs font-bold text-green-800 leading-none">{farmer.name}</p>
                                    <p className="text-[10px] text-green-600 font-medium">{farmer.email}</p>
                                </div>
                            </div>
                            <button
                                onClick={handleLogout}
                                className="flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-red-600 transition-colors"
                            >
                                <FiLogOut /> Logout
                            </button>
                        </>
                    ) : (
                        <Link to="/login" className="btn-primary py-2 px-6 text-sm shadow-sm">
                            Join Now
                        </Link>
                    )}
                </div>

                {/* Mobile hamburger */}
                <button
                    className="lg:hidden w-10 h-10 flex items-center justify-center rounded-lg bg-green-50 text-green-700 hover:bg-green-100 transition-colors"
                    onClick={() => setMenuOpen(!menuOpen)}
                    aria-label="Toggle menu"
                >
                    {menuOpen ? <FiX size={24} /> : <FiMenu size={24} />}
                </button>
            </div>

            {/* Mobile menu */}
            <AnimatePresence>
                {menuOpen && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="lg:hidden absolute top-full left-0 right-0 bg-white border-b border-slate-200 shadow-lg z-40 overflow-hidden"
                    >
                        <div className="flex flex-col gap-2 px-4 py-6">
                            {navLinks.map((link) =>
                                link.to ? (
                                    <Link
                                        key={link.label}
                                        to={link.to}
                                        className="flex items-center gap-3 p-3 text-base font-semibold text-slate-700 hover:bg-green-50 hover:text-green-700 rounded-lg transition-colors no-underline"
                                        onClick={() => setMenuOpen(false)}
                                    >
                                        <span className="text-green-600">{link.icon}</span>
                                        {link.label}
                                    </Link>
                                ) : (
                                    <a key={link.label} href={link.href} target="_blank" rel="noreferrer" className="flex items-center gap-3 p-3 text-base font-semibold text-slate-700 hover:bg-green-50 hover:text-green-700 rounded-lg transition-colors no-underline">
                                        <span className="text-green-600">{link.icon}</span>
                                        {link.label}
                                    </a>
                                )
                            )}
                            <div className="pt-4 mt-2 border-t border-slate-100">
                                {farmer ? (
                                    <button onClick={handleLogout} className="flex items-center gap-3 p-3 text-red-600 font-semibold text-base w-full hover:bg-red-50 rounded-lg transition-colors">
                                        <FiLogOut /> Logout
                                    </button>
                                ) : (
                                    <Link to="/login" className="btn-primary w-full justify-center py-3 mt-2 font-semibold" onClick={() => setMenuOpen(false)}>
                                        Farmer Login
                                    </Link>
                                )}
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </nav>
    );
}
