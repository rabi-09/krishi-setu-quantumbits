import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import Navbar from '../components/Navbar';
import { FiArrowRight, FiAward, FiCheckCircle, FiClock, FiStar, FiTrendingUp } from 'react-icons/fi';

export default function Dashboard() {
    const { farmer } = useAuth();
    const navigate = useNavigate();
    const [cropData, setCropData] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchDashboard = async () => {
            try {
                const res = await api.get('/farmer/dashboard');
                setCropData(res.data.cropProgress || []);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchDashboard();
    }, []);

    const totalCompleted = cropData.filter((c) => c.isCompleted).length;
    const totalModulesDone = cropData.reduce((acc, c) => acc + c.completedModules, 0);

    return (
        <div className="min-h-screen bg-white">
            <div className="bg-pattern" />

            <Navbar />

            <main className="max-w-screen-2xl mx-auto px-4 sm:px-6 md:px-12 py-8 sm:py-12 relative z-10 animate-slide-up">
                {/* Hero greeting */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-12"
                >
                    <div className="flex items-end justify-between flex-wrap gap-6">
                        <div>
                            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-green-50 border border-green-100 mb-4">
                                <span className="text-xs font-bold text-green-700 uppercase tracking-widest">Farmer Portal</span>
                            </div>
                            <h1 className="text-4xl sm:text-5xl lg:text-7xl font-black text-slate-900 leading-[1.1] tracking-tight">
                                Welcome back, <span className="text-green-600">{farmer?.name?.split(' ')[0]}</span> 👋
                            </h1>
                            <p className="text-slate-500 mt-3 font-medium flex items-center gap-2">
                                {farmer?.state && farmer?.district
                                    ? <><span className="w-2 h-2 rounded-full bg-green-500" /> Managing farm in {farmer.district}, {farmer.state}</>
                                    : 'Your agricultural journey continues here'}
                            </p>
                        </div>
                        <button onClick={() => navigate('/subsidy')} className="btn-primary py-4 px-8 shadow-lg shadow-green-900/10">
                            Start Learning <FiArrowRight />
                        </button>
                    </div>
                </motion.div>

                {/* Stats row */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12"
                >
                    {[
                        { label: 'Crops Learning', value: cropData.length, icon: <FiTrendingUp />, color: 'text-green-600', bg: 'bg-green-50' },
                        { label: 'Completed Courses', value: totalCompleted, icon: <FiCheckCircle />, color: 'text-emerald-600', bg: 'bg-emerald-50' },
                        { label: 'Modules Done', value: totalModulesDone, icon: <FiStar />, color: 'text-amber-600', bg: 'bg-amber-50' },
                        { label: 'Certificates', value: totalCompleted, icon: <FiAward />, color: 'text-teal-600', bg: 'bg-teal-50' },
                    ].map((stat) => (
                        <div key={stat.label} className="glass p-8 border border-slate-50 hover:border-green-100 transition-all group">
                            <div className={`w-14 h-14 rounded-3xl ${stat.bg} ${stat.color} flex items-center justify-center mb-6 text-2xl group-hover:scale-110 transition-transform`}>
                                {stat.icon}
                            </div>
                            <div className="text-4xl font-black text-slate-900 mb-2 tracking-tighter">{stat.value}</div>
                            <div className="text-[10px] font-black text-slate-300 uppercase tracking-[0.2em]">{stat.label}</div>
                        </div>
                    ))}
                </motion.div>

                {/* Profile Summary & Progress */}
                <div className="grid lg:grid-cols-3 gap-8">
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.2 }}
                        className="lg:col-span-1"
                    >
                        <div className="glass p-6 sm:p-8 border border-slate-100 h-full">
                            <h2 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2">
                                <span className="text-2xl">🧑‍🌾</span> Farm Profile
                            </h2>
                            <div className="space-y-6">
                                {[
                                    { label: 'Land Area', value: farmer?.farmDetails?.landArea ? `${farmer.farmDetails.landArea} acres` : 'N/A' },
                                    { label: 'Experience', value: farmer?.farmDetails?.yearsOfExperience ? `${farmer.farmDetails.yearsOfExperience} yrs` : 'N/A' },
                                    { label: 'Irrigation', value: farmer?.farmDetails?.irrigationType || 'N/A' },
                                    { label: 'Phone', value: farmer?.phone || 'N/A' },
                                ].map((item) => (
                                    <div key={item.label} className="border-b border-slate-50 pb-4 last:border-0 last:pb-0">
                                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">{item.label}</p>
                                        <p className="font-bold text-slate-700">{item.value}</p>
                                    </div>
                                ))}
                            </div>
                            {farmer?.farmDetails?.cropTypes?.length > 0 && (
                                <div className="mt-8 pt-8 border-t border-slate-100">
                                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">Primary Crops</p>
                                    <div className="flex flex-wrap gap-2">
                                        {farmer.farmDetails.cropTypes.map((c) => (
                                            <span key={c} className="badge badge-green font-bold">{c}</span>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.3 }}
                        className="lg:col-span-2"
                    >
                        <div className="flex flex-wrap items-center justify-between gap-4 mb-10">
                            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">🌱 Learning Track</h2>
                            <button onClick={() => navigate('/subsidy')} className="btn-secondary py-2 px-6 text-sm font-bold w-full sm:w-auto mt-2 sm:mt-0">
                                + Add Crop
                            </button>
                        </div>

                        {loading ? (
                            <div className="flex justify-center py-20"><div className="spinner" /></div>
                        ) : cropData.length === 0 ? (
                            <div className="glass p-8 sm:p-16 text-center border-dashed border-2 border-slate-200">
                                <div className="text-6xl mb-6">🌾</div>
                                <h3 className="text-xl sm:text-2xl font-bold text-slate-800 mb-2">No Active Courses</h3>
                                <p className="text-slate-500 mb-10 max-w-sm mx-auto">Start your first AI-guided farming module to boost your yield today.</p>
                                <button onClick={() => navigate('/subsidy')} className="btn-primary px-10">
                                    Browse Crops <FiArrowRight />
                                </button>
                            </div>
                        ) : (
                            <div className="space-y-6">
                                {cropData.map((crop, idx) => (
                                    <motion.div
                                        key={crop._id}
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: idx * 0.1 }}
                                        className={`glass p-6 sm:p-8 cursor-pointer hover:border-green-600 hover:shadow-2xl hover:shadow-green-900/5 transition-all group ${crop.isCompleted ? 'border-green-50 bg-green-50/10' : 'border-slate-50'}`}
                                        onClick={() => navigate(`/subsidy?cropProgressId=${crop._id}`)}
                                    >
                                        <div className="flex items-center justify-between flex-wrap gap-4">
                                            <div className="flex-1 min-w-[200px]">
                                                <div className="flex items-center gap-3 mb-4">
                                                    <div className="w-10 h-10 rounded-xl bg-green-600 flex items-center justify-center text-white text-lg">🌱</div>
                                                    <div>
                                                        <h3 className="font-bold text-lg text-slate-800">{crop.cropName}</h3>
                                                        <span className={`badge ${crop.isCompleted ? 'badge-green' : 'badge-amber'} h-6`}>
                                                            {crop.isCompleted ? '✓ Course Finished' : `Module ${crop.currentModule}/${crop.totalModules}`}
                                                        </span>
                                                    </div>
                                                </div>

                                                {crop.currentModuleTitle && !crop.isCompleted && (
                                                    <p className="text-sm font-bold text-slate-400 mb-4 flex items-center gap-2">
                                                        <FiClock className="text-green-500" /> Current Topic: <span className="text-slate-600">{crop.currentModuleTitle}</span>
                                                    </p>
                                                )}

                                                <div className="progress-bar mb-2">
                                                    <div className="progress-fill shadow-[0_0_10px_rgba(34,197,94,0.3)]" style={{ width: `${crop.percentComplete}%` }} />
                                                </div>
                                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{crop.percentComplete}% MASTERED</p>
                                            </div>

                                            <div className="flex gap-3">
                                                {crop.isCompleted ? (
                                                    <button
                                                        onClick={(e) => { e.stopPropagation(); navigate(`/certificate/${crop._id}`); }}
                                                        className="btn-primary py-3 px-6 text-sm whitespace-nowrap"
                                                    >
                                                        <FiAward /> View Certificate
                                                    </button>
                                                ) : (
                                                    <button
                                                        onClick={(e) => { e.stopPropagation(); navigate(`/subsidy?cropProgressId=${crop._id}`); }}
                                                        className="btn-primary py-3 px-6 text-sm whitespace-nowrap"
                                                    >
                                                        Resume <FiArrowRight />
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    </motion.div>
                                ))}
                            </div>
                        )}
                    </motion.div>
                </div>
            </main>
        </div>
    );
}
