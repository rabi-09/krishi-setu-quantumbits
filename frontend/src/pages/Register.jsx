import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { FiMail, FiLock, FiUser, FiEye, FiEyeOff } from 'react-icons/fi';
import { FcGoogle } from 'react-icons/fc';

export default function Register() {
    const { register, loginWithGoogle } = useAuth();
    const navigate = useNavigate();
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirm, setConfirm] = useState('');
    const [showPass, setShowPass] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleRegister = async (e) => {
        e.preventDefault();
        if (password !== confirm) return toast.error('Passwords do not match');
        if (password.length < 6) return toast.error('Password must be at least 6 characters');
        setLoading(true);
        try {
            const data = await register(email, password, name);
            toast.success('Account created! Let\'s complete your profile 🌱');
            navigate('/profile-completion');
        } catch (err) {
            toast.error(err.response?.data?.message || err.message || 'Registration failed');
        } finally {
            setLoading(false);
        }
    };

    const handleGoogle = async () => {
        setLoading(true);
        try {
            const data = await loginWithGoogle();
            navigate(data.isProfileComplete ? '/dashboard' : '/profile-completion');
        } catch (err) {
            toast.error('Google sign-in failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center px-4 relative overflow-hidden bg-white py-12">
            <div className="bg-pattern" />


            <motion.div
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                className="w-full max-w-md relative z-10"
            >
                <div className="text-center mb-12">
                    <motion.div
                        initial={{ scale: 0.8, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ delay: 0.1, duration: 0.5 }}
                        className="text-6xl mb-6"
                    >
                        🌾
                    </motion.div>
                    <h1 className="text-4xl sm:text-5xl font-black text-slate-900 tracking-tighter uppercase mb-4">KrishiSetu</h1>
                    <div className="h-px w-12 bg-green-500 mx-auto mb-6" />
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">Join the Vanguard</p>
                </div>

                <div className="glass p-8 sm:p-12 border-slate-50 shadow-2xl shadow-green-900/5">
                    <h2 className="text-2xl font-black mb-10 text-center text-slate-900 tracking-tight">Create Identity</h2>

                    <form onSubmit={handleRegister} className="space-y-5">
                        <div>
                            <label className="text-[10px] font-black text-slate-300 uppercase tracking-[0.2em] mb-3 block">Citizen Name</label>
                            <div className="relative">
                                <FiUser className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                <input
                                    type="text"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    placeholder="Rajesh Kumar"
                                    className="input-field pl-12 bg-slate-50 border-slate-200"
                                    required
                                />
                            </div>
                        </div>

                        <div>
                            <label className="text-[10px] font-black text-slate-300 uppercase tracking-[0.2em] mb-3 block">Email Address</label>
                            <div className="relative">
                                <FiMail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="farmer@example.com"
                                    className="input-field pl-12 bg-slate-50 border-slate-200"
                                    required
                                />
                            </div>
                        </div>

                        <div>
                            <label className="text-[10px] font-black text-slate-300 uppercase tracking-[0.2em] mb-3 block">Security Pass</label>
                            <div className="relative">
                                <FiLock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                <input
                                    type={showPass ? 'text' : 'password'}
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="Min 6 characters"
                                    className="input-field pl-12 pr-12 bg-slate-50 border-slate-200"
                                    required
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPass(!showPass)}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-green-600 transition-colors"
                                >
                                    {showPass ? <FiEyeOff size={18} /> : <FiEye size={18} />}
                                </button>
                            </div>
                        </div>

                        <div>
                            <label className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 block">Confirm Password</label>
                            <div className="relative">
                                <FiLock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                <input
                                    type={showPass ? 'text' : 'password'}
                                    value={confirm}
                                    onChange={(e) => setConfirm(e.target.value)}
                                    placeholder="Re-enter password"
                                    className="input-field pl-12 bg-slate-50 border-slate-200"
                                    required
                                />
                            </div>
                        </div>

                        <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-4 text-lg mt-4">
                            {loading ? <><div className="spinner" style={{ width: 20, height: 20 }} /> Creating...</> : 'Create My Account 🌱'}
                        </button>
                    </form>

                    <div className="relative my-8">
                        <div className="absolute inset-0 flex items-center">
                            <div className="w-full border-t border-slate-100" />
                        </div>
                        <div className="relative flex justify-center">
                            <span className="bg-white px-4 text-xs font-semibold text-slate-400 uppercase tracking-widest">or register with</span>
                        </div>
                    </div>

                    <button
                        onClick={handleGoogle}
                        disabled={loading}
                        className="w-full flex items-center justify-center gap-3 py-4 px-4 rounded-2xl border border-slate-200 hover:border-green-300 hover:bg-green-50/50 transition-all font-semibold text-slate-700 disabled:opacity-60"
                    >
                        <FcGoogle size={22} /> Google Account
                    </button>

                    <p className="text-center text-sm text-slate-500 mt-8 font-medium">
                        Already have an account?{' '}
                        <Link to="/login" className="text-green-600 hover:text-green-700 font-bold underline decoration-2 underline-offset-4 decoration-green-200 hover:decoration-green-500 transition-all">
                            Sign in
                        </Link>
                    </p>
                </div>
            </motion.div>
        </div>
    );
}
