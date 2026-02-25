import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../api/axios';
import Navbar from '../components/Navbar';
import toast from 'react-hot-toast';
import { FiArrowRight, FiAward, FiCheck, FiClock, FiLock, FiPlus, FiRefreshCw, FiX, FiChevronRight, FiBook, FiAlertTriangle, FiTrash2 } from 'react-icons/fi';

const CROPS = ['Potato', 'Onion', 'Rice', 'Wheat', 'Maize', 'Cotton', 'Tomato', 'Sugarcane', 'Soybean', 'Chickpea', 'Groundnut', 'Mustard', 'Barley', 'Turmeric', 'Ginger'];

function CropStatusBadge({ crop }) {
    const pct = Math.round(
        ((crop.modules?.filter(m => m.status === 'completed').length || 0) / (crop.modules?.length || 1)) * 100
    );
    if (crop.isCompleted) return <span className="badge badge-green">✓ Completed</span>;
    if (crop.isCancelled) return <span className="badge badge-amber">✕ Cancelled</span>;
    if (pct === 0) return <span className="badge badge-slate">Not Started</span>;
    return <span className="badge badge-green">{pct}% Done</span>;
}

export default function Subsidy() {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();

    const [allCrops, setAllCrops] = useState([]);
    const [selected, setSelected] = useState(null);
    const [loading, setLoading] = useState(true);
    const [generating, setGenerating] = useState(false);
    const [cancelling, setCancelling] = useState(false);
    const [showAddModal, setShowAddModal] = useState(false);
    const [showCancelConfirm, setShowCancelConfirm] = useState(false);
    const [selectedCropName, setSelectedCropName] = useState('');

    const fetchAllCrops = async () => {
        setLoading(true);
        try {
            const res = await api.get('/crop/modules');
            const crops = res.data.cropProgresses || [];
            setAllCrops(crops);

            const paramId = searchParams.get('cropProgressId');
            if (paramId) {
                const match = crops.find(c => c._id === paramId);
                setSelected(match || crops[0] || null);
            } else {
                setSelected(crops[0] || null);
            }
        } catch (err) {
            console.error(err);
            toast.error('Failed to load your crops');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAllCrops();
    }, []);

    const handleGenerate = async () => {
        if (!selectedCropName) return toast.error('Please select a crop');

        const hasActive = allCrops.some(c => !c.isCompleted && !c.isCancelled);
        if (hasActive) {
            const activeOne = allCrops.find(c => !c.isCompleted && !c.isCancelled);
            toast.error(`Complete or cancel "${activeOne?.cropName}" before starting a new crop.`, { duration: 4000 });
            setShowAddModal(false);
            return;
        }

        setGenerating(true);
        const id = toast.loading('Generating AI curriculum...');
        try {
            const res = await api.post('/crop/generate', { cropName: selectedCropName });
            const newCrop = res.data.cropProgress;
            setAllCrops(prev => [newCrop, ...prev]);
            setSelected(newCrop);
            setShowAddModal(false);
            setSelectedCropName('');
            toast.success(`AI Modules generated! 🌾`, { id });
        } catch (err) {
            toast.error(err.response?.data?.message || 'Generation failed', { id });
            setShowAddModal(false);
        } finally {
            setGenerating(false);
        }
    };

    const handleCancel = async () => {
        if (!selected || selected.isCompleted || selected.isCancelled) return;
        setCancelling(true);
        try {
            const res = await api.patch(`/crop/${selected._id}/cancel`);
            const updated = res.data.cropProgress;
            setAllCrops(prev => prev.map(c => c._id === updated._id ? updated : c));
            setSelected(updated);
            setShowCancelConfirm(false);
            toast.success(`${updated.cropName} learning cancelled.`);
        } catch (err) {
            toast.error(err.response?.data?.message || 'Cancel failed');
        } finally {
            setCancelling(false);
        }
    };

    const getProgress = (crop) => {
        if (!crop?.modules?.length) return 0;
        const done = crop.modules.filter(m => m.status === 'completed').length;
        return Math.round((done / crop.modules.length) * 100);
    };

    const hasActiveCrop = allCrops.some(c => !c.isCompleted && !c.isCancelled);

    if (loading) return (
        <div className="min-h-screen bg-white">
            <Navbar />
            <div className="flex justify-center items-center h-[60vh]"><div className="spinner" /></div>
        </div>
    );

    return (
        <div className="min-h-screen bg-white pb-20">
            <div className="bg-pattern" />
            <Navbar />

            <main className="max-w-screen-2xl mx-auto px-4 sm:px-6 md:px-12 py-10 relative z-10 animate-slide-up">
                <div className="flex flex-col lg:flex-row gap-8 lg:gap-10">
                    {/* ── LEFT SIDEBAR: Crop List ── */}
                    <div className="w-full lg:w-80 shrink-0">
                        <div className="mb-10">
                            <h3 className="text-[10px] font-black text-slate-300 uppercase tracking-[0.3em] mb-4">Curriculum</h3>
                            <div className="h-px w-12 bg-green-500" />
                        </div>
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-xs font-bold text-slate-400 uppercase tracking-widest px-2">Tracks</h2>
                            <button
                                onClick={() => hasActiveCrop
                                    ? toast.error(`Finish your active crop first!`, { duration: 3000 })
                                    : setShowAddModal(true)
                                }
                                className={`flex items-center gap-2 text-xs font-bold px-4 py-2 rounded-xl border transition-all ${hasActiveCrop
                                    ? 'text-slate-300 bg-slate-50 border-slate-100 cursor-not-allowed'
                                    : 'text-green-600 hover:text-green-700 bg-green-50 hover:bg-green-100 border-green-200 shadow-sm'
                                    }`}
                            >
                                <FiPlus size={14} /> New Crop
                            </button>
                        </div>

                        {allCrops.length === 0 ? (
                            <div className="glass p-10 text-center border-dashed border-2 border-slate-200">
                                <div className="text-5xl mb-4">🌱</div>
                                <p className="text-sm font-medium text-slate-500 mb-6">No tracks started yet</p>
                                <button onClick={() => setShowAddModal(true)} className="btn-primary w-full shadow-lg shadow-green-900/10">
                                    Start Learning
                                </button>
                            </div>
                        ) : (
                            <div className="space-y-3">
                                {allCrops.map(crop => {
                                    const pct = getProgress(crop);
                                    const isActive = selected?._id === crop._id;
                                    return (
                                        <motion.button
                                            key={crop._id}
                                            onClick={() => setSelected(crop)}
                                            whileHover={{ x: 4 }}
                                            className={`w-full text-left p-5 rounded-2xl border transition-all relative overflow-hidden group ${isActive
                                                ? 'bg-green-600 border-green-600 text-white shadow-xl shadow-green-900/10'
                                                : 'bg-white border-slate-100 hover:border-green-300 hover:shadow-lg shadow-sm'
                                                }`}
                                        >
                                            <div className="flex items-center justify-between mb-3 relative z-10">
                                                <div className="flex items-center justify-between mb-3 relative z-10">
                                                    <div className="flex items-center gap-3">
                                                        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-xl shadow-sm transition-all group-hover:scale-110 ${isActive ? 'bg-white/20' : 'bg-green-50 text-green-600'}`}>
                                                            {crop.isCompleted ? '🏆' : crop.isCancelled ? '🚫' : '🌱'}
                                                        </div>
                                                        <span className={`font-black tracking-tight truncate ${isActive ? 'text-white' : 'text-slate-900 group-hover:text-green-600'}`}>
                                                            {crop.cropName}
                                                        </span>
                                                    </div>
                                                    {isActive && <FiChevronRight className="text-white/60" size={16} />}
                                                </div>
                                            </div>
                                            <div className="flex items-center justify-between relative z-10">
                                                <div className={isActive ? 'opacity-90' : ''}>
                                                    <CropStatusBadge crop={crop} />
                                                </div>
                                                <span className={`text-[10px] font-bold uppercase tracking-widest ${isActive ? 'text-white/40' : 'text-slate-400'}`}>
                                                    {crop.modules?.filter(m => m.status === 'completed').length}/{crop.modules?.length} Modules
                                                </span>
                                            </div>
                                            {!crop.isCompleted && !crop.isCancelled && pct > 0 && (
                                                <div className={`mt-3 h-1 rounded-full overflow-hidden ${isActive ? 'bg-white/10' : 'bg-slate-100'}`}>
                                                    <div className={`h-full rounded-full transition-all duration-500 ${isActive ? 'bg-white' : 'bg-green-500'}`} style={{ width: `${pct}%` }} />
                                                </div>
                                            )}
                                        </motion.button>
                                    );
                                })}
                            </div>
                        )}
                    </div>

                    {/* ── RIGHT PANEL: Crop Detail ── */}
                    <div className="flex-1 min-w-0">
                        <AnimatePresence mode="wait">
                            {!selected ? (
                                <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass p-20 text-center flex flex-col items-center gap-6 border-slate-100">
                                    <div className="w-20 h-20 rounded-3xl bg-slate-50 flex items-center justify-center">
                                        <FiBook className="text-slate-200" size={40} />
                                    </div>
                                    <div>
                                        <h3 className="text-2xl font-bold text-slate-800 mb-2">Select a Learning Track</h3>
                                        <p className="text-slate-500 max-w-sm mx-auto">Choose a crop from the sidebar to view your progress or start a new curriculum.</p>
                                    </div>
                                    <button onClick={() => setShowAddModal(true)} className="btn-primary py-4 px-10 shadow-lg shadow-green-900/10">
                                        <FiPlus strokeWidth={3} /> Start New Track
                                    </button>
                                </motion.div>
                            ) : (
                                <motion.div key={selected._id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
                                    {/* Header */}
                                    <div className="glass p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6 border-slate-100 shadow-xl shadow-green-900/5">
                                        <div>
                                            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-green-50 border border-green-100 mb-6">
                                                <span className="text-[10px] font-black text-green-700 uppercase tracking-widest">Active Curriculum</span>
                                            </div>
                                            <h1 className="text-5xl lg:text-7xl font-black text-slate-900 leading-[1.1] mb-6 tracking-tighter uppercase whitespace-pre-wrap">
                                                {selected.cropName} <br />
                                                <span className="text-green-600">Mastery</span>
                                            </h1>
                                            <p className="text-xl text-slate-500 max-w-2xl leading-relaxed">
                                                Advanced educational path generated for specialized cultivation protocols.
                                            </p>
                                        </div>
                                        <div className="flex items-center gap-6 shrink-0 flex-wrap justify-end">
                                            <div className="text-center px-4 py-2 bg-slate-50 rounded-2xl border border-slate-100">
                                                <p className="text-slate-400 text-[10px] uppercase font-bold tracking-widest mb-1">Total Mastery</p>
                                                <p className="text-2xl font-black text-green-600">{getProgress(selected)}%</p>
                                            </div>
                                            <div className="flex items-center gap-3">
                                                {selected.isCompleted && (
                                                    <button onClick={() => navigate(`/certificate/${selected._id}`)} className="btn-primary py-3 px-6 shadow-md shadow-green-900/10">
                                                        <FiAward /> My Certificate
                                                    </button>
                                                )}
                                                {!selected.isCompleted && !selected.isCancelled && (
                                                    <button
                                                        onClick={() => setShowCancelConfirm(true)}
                                                        className="flex items-center gap-2 text-xs font-bold text-slate-400 hover:text-red-500 bg-white hover:bg-red-50 px-4 py-3 rounded-xl border border-slate-100 hover:border-red-100 transition-all shadow-sm"
                                                    >
                                                        <FiTrash2 size={16} /> End Course
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Completed Banner */}
                                    {selected.isCompleted && (
                                        <motion.div initial={{ scale: 0.97 }} animate={{ scale: 1 }} className="glass p-8 text-center border-green-200 bg-green-50/50 shadow-lg shadow-green-900/5">
                                            <div className="text-5xl mb-4">🏆</div>
                                            <h2 className="text-2xl font-black text-slate-800 mb-2">Academic Achievement!</h2>
                                            <p className="text-slate-600 font-medium mb-6 max-w-md mx-auto">Outstanding progress! You've successfully mastered the advanced AI-guided {selected.cropName} curriculum.</p>
                                            <button onClick={() => navigate(`/certificate/${selected._id}`)} className="btn-primary py-4 px-10 shadow-xl shadow-green-900/20">
                                                Access Your Official Certificate <FiAward className="ml-2" />
                                            </button>
                                        </motion.div>
                                    )}

                                    {/* Modules Grid */}
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        {selected.modules.map((mod, idx) => {
                                            const isLocked = mod.status === 'locked';
                                            const isCompleted = mod.status === 'completed';
                                            return (
                                                <motion.div
                                                    key={mod.moduleNumber}
                                                    initial={{ opacity: 0, y: 16 }}
                                                    animate={{ opacity: 1, y: 0 }}
                                                    transition={{ delay: idx * 0.05 }}
                                                    onClick={() => !isLocked && navigate(`/module/${selected._id}/${mod.moduleNumber}`)}
                                                    className={`module-card relative p-1 rounded-[22px] transition-all group ${isLocked ? 'grayscale opacity-60' : 'cursor-pointer'}`}
                                                >
                                                    <div className={`p-6 rounded-2xl border transition-all h-full ${isCompleted
                                                        ? 'bg-green-50 border-green-200 shadow-green-900/5'
                                                        : isLocked
                                                            ? 'bg-slate-50 border-slate-100'
                                                            : 'bg-white border-slate-100 hover:border-green-400 hover:shadow-xl hover:shadow-green-900/5'
                                                        }`}>
                                                        <div className="flex items-start gap-4">
                                                            <div className={`w-12 h-12 rounded-xl flex items-center justify-center font-black text-lg shrink-0 transition-transform group-hover:scale-110 ${isCompleted ? 'bg-green-600 text-white' : isLocked ? 'bg-slate-200 text-slate-400' : 'bg-green-100 text-green-700'}`}>
                                                                {isCompleted ? <FiCheck strokeWidth={3} /> : mod.moduleNumber}
                                                            </div>
                                                            <div className="flex-1 min-w-0">
                                                                <div className="flex justify-between items-start gap-2 mb-2">
                                                                    <h3 className={`font-bold text-lg leading-tight ${isLocked ? 'text-slate-400' : 'text-slate-800'}`}>{mod.title}</h3>
                                                                    {isLocked && <FiLock className="text-slate-300 mt-1 shrink-0" size={16} />}
                                                                </div>
                                                                <p className={`text-sm mb-4 line-clamp-2 font-medium ${isLocked ? 'text-slate-300' : 'text-slate-500'}`}>{mod.objective}</p>
                                                                {!isLocked && (
                                                                    <div className="flex items-center justify-between mt-auto pt-2 border-t border-slate-50">
                                                                        <span className="text-[11px] font-bold text-green-600 uppercase tracking-widest flex items-center gap-1.5">
                                                                            <FiClock size={12} strokeWidth={3} /> {mod.duration}
                                                                        </span>
                                                                        <span className="text-xs font-bold text-green-600 flex items-center gap-1 group-hover:gap-2 transition-all">
                                                                            {isCompleted ? 'Review Theory' : 'Resume Learning'} <FiArrowRight strokeWidth={3} />
                                                                        </span>
                                                                    </div>
                                                                )}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </motion.div>
                                            );
                                        })}
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </div>
            </main>

            {/* ── ADD CROP MODAL ── */}
            <AnimatePresence>
                {showAddModal && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-md px-4"
                        onClick={(e) => e.target === e.currentTarget && setShowAddModal(false)}
                    >
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0, y: 20 }}
                            animate={{ scale: 1, opacity: 1, y: 0 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            className="bg-white rounded-[32px] w-full max-w-md p-10 relative shadow-2xl overflow-hidden"
                        >
                            <div className="absolute top-0 right-0 w-32 h-32 bg-green-50 rounded-full -mr-16 -mt-16 opacity-50" />
                            <button onClick={() => setShowAddModal(false)} className="absolute top-6 right-6 text-slate-300 hover:text-slate-600 transition-colors z-10">
                                <FiX size={24} />
                            </button>

                            <div className="relative z-10">
                                <div className="w-16 h-16 bg-green-100 rounded-2xl flex items-center justify-center text-3xl mb-6 shadow-sm">🌱</div>
                                <h2 className="text-2xl font-black text-slate-800 mb-2">New Mastery Track</h2>
                                <p className="text-slate-500 text-sm font-medium mb-8 leading-relaxed">Select a crop to generate an advanced AI-guided curriculum tailored for your success.</p>

                                <div className="space-y-6">
                                    <div>
                                        <label className="text-xs font-bold text-slate-400 uppercase tracking-widest block mb-3">Target Crop Species</label>
                                        <select
                                            value={selectedCropName}
                                            onChange={(e) => setSelectedCropName(e.target.value)}
                                            className="input-field bg-slate-50 border-slate-100 hover:border-green-300 focus:border-green-500 transition-all font-bold text-slate-700 h-14"
                                        >
                                            <option value="">-- Choose a Species --</option>
                                            {CROPS.map(c => <option key={c} value={c}>{c}</option>)}
                                        </select>
                                    </div>
                                    <button
                                        onClick={handleGenerate}
                                        disabled={generating || !selectedCropName}
                                        className="btn-primary w-full justify-center py-4 text-lg shadow-xl shadow-green-900/20"
                                    >
                                        {generating
                                            ? <><FiRefreshCw className="animate-spin" /> Initializing AI...</>
                                            : <>Generate Modules <FiArrowRight strokeWidth={3} /></>
                                        }
                                    </button>
                                    <p className="text-[10px] text-slate-400 text-center font-bold tracking-widest uppercase">
                                        Powered by Gemini Pro Vision
                                    </p>
                                </div>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* ── CANCEL CONFIRM MODAL ── */}
            <AnimatePresence>
                {showCancelConfirm && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/80 backdrop-blur-md px-4"
                        onClick={(e) => e.target === e.currentTarget && setShowCancelConfirm(false)}
                    >
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            className="bg-white rounded-[32px] w-full max-w-sm p-10 text-center shadow-2xl"
                        >
                            <div className="w-20 h-20 bg-red-50 rounded-full flex items-center justify-center text-4xl mb-6 mx-auto">⚠️</div>
                            <h2 className="text-2xl font-black text-slate-800 mb-3">Archive Track?</h2>
                            <p className="text-slate-500 text-sm font-medium mb-8 leading-relaxed">
                                Your progress on <strong className="text-slate-800">{selected?.cropName}</strong> will be moved to history. You cannot resume an archived track.
                            </p>
                            <div className="space-y-3">
                                <button
                                    onClick={handleCancel}
                                    disabled={cancelling}
                                    className="w-full flex items-center justify-center gap-3 py-4 rounded-2xl bg-red-600 hover:bg-red-700 text-white font-bold transition-all shadow-lg shadow-red-900/20"
                                >
                                    {cancelling ? <div className="spinner" style={{ width: 20, height: 20, borderColor: 'white' }} /> : <FiTrash2 size={18} />}
                                    Yes, Archive Track
                                </button>
                                <button
                                    onClick={() => setShowCancelConfirm(false)}
                                    className="w-full py-4 text-slate-400 font-bold hover:text-slate-600 transition-colors"
                                >
                                    Continue Learning
                                </button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
