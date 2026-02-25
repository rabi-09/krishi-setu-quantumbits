import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../api/axios';
import Navbar from '../components/Navbar';
import toast from 'react-hot-toast';
import { FiArrowLeft, FiArrowRight, FiCheck, FiCheckCircle, FiChevronRight, FiFileText, FiImage, FiLock, FiPlay, FiUpload, FiVideo, FiYoutube, FiAlertTriangle, FiAward } from 'react-icons/fi';

export default function ModuleDetail() {
    const { cropProgressId, moduleNumber } = useParams();
    const navigate = useNavigate();

    const [module, setModule] = useState(null);
    const [cropName, setCropName] = useState('');
    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState(false);
    const [updatingTask, setUpdatingTask] = useState(null);

    const fetchModule = async () => {
        try {
            const res = await api.get(`/crop/modules?cropProgressId=${cropProgressId}`);
            const cp = res.data.cropProgresses[0];
            setCropName(cp.cropName);
            const mod = cp.modules.find(m => m.moduleNumber === Number(moduleNumber));
            setModule(mod);
        } catch (err) {
            toast.error('Failed to load module');
            navigate('/subsidy');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchModule();
    }, [cropProgressId, moduleNumber]);

    const handleTaskToggle = async (taskId, taskIndex) => {
        // Sequential guard: can only check task N if task N-1 is done
        if (taskIndex > 0 && !module.tasks[taskIndex - 1].completed) {
            toast.error('Complete the previous task first! Tasks must be done in order.');
            return;
        }
        if (module.tasks[taskIndex].completed) return; // Already done

        setUpdatingTask(taskId);
        try {
            const res = await api.post('/module/complete', {
                cropProgressId,
                moduleNumber: Number(moduleNumber),
                taskId
            });
            setModule(res.data.module);
            toast.success('Task completed! 🌾');
        } catch (err) {
            toast.error(err.response?.data?.message || 'Update failed');
        } finally {
            setUpdatingTask(null);
        }
    };

    const handleFileUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        if (!module.tasks.every(t => t.completed)) {
            return toast.error('Please complete all tasks before uploading proof');
        }

        const formData = new FormData();
        formData.append('proof', file);
        formData.append('cropProgressId', cropProgressId);
        formData.append('moduleNumber', moduleNumber);

        setUploading(true);
        const id = toast.loading('Uploading proof to Cloudinary...');
        try {
            const res = await api.post('/module/upload-proof', formData);
            setModule(res.data.module);
            toast.dismiss(id);
            if (res.data.isAllCompleted) {
                toast.success('🎉 All modules done! View your certificate below.', { duration: 4000 });
            } else {
                toast.success('✅ Module complete! Click "Next Module" when ready.');
            }
        } catch (err) {
            toast.dismiss(id);
            toast.error(err.response?.data?.message || 'Upload failed');
        } finally {
            setUploading(false);
        }
    };

    if (loading) return <div className="min-h-screen bg-white"><Navbar /><div className="flex justify-center items-center h-[60vh]"><div className="spinner" /></div></div>;
    if (!module) return null;

    const allTasksCompleted = module.tasks.every(t => t.completed);
    const isCompleted = module.status === 'completed';

    return (
        <div className="min-h-screen bg-white pb-20">
            <div className="bg-pattern" />
            <Navbar />

            <main className="max-w-screen-xl mx-auto px-4 sm:px-6 md:px-12 py-8 sm:py-12 relative z-10 animate-slide-up">
                {/* Breadcrumb */}
                <div className="flex items-center gap-3 text-xs font-black text-slate-300 uppercase tracking-[0.2em] mb-12 px-2">
                    <Link to="/subsidy" className="hover:text-green-600 no-underline transition-colors">Curriculum</Link>
                    <FiChevronRight className="text-slate-200" />
                    <span className="text-slate-300">{cropName}</span>
                    <FiChevronRight className="text-slate-200" />
                    <span className="text-green-600">Module {moduleNumber}</span>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                    {/* Main Content */}
                    <div className="lg:col-span-2 space-y-10">
                        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass p-12 border-slate-50 shadow-2xl shadow-green-900/5">
                            <div className="flex items-center justify-between mb-10">
                                <div className="h-px w-16 bg-green-500" />
                                <div className="flex items-center gap-6">
                                    <span className="text-[10px] font-black text-slate-300 uppercase tracking-[0.3em]">Module {module.moduleNumber}</span>
                                    <span className="text-[10px] font-black text-slate-300 uppercase tracking-[0.3em]">• {module.duration}</span>
                                </div>
                            </div>
                            <h1 className="text-5xl lg:text-7xl font-black text-slate-900 mb-8 leading-[1.1] tracking-tighter uppercase">{module.title}</h1>

                            <div className="flex items-start gap-4 p-6 bg-green-50 rounded-2xl border border-green-100 mb-10">
                                <div className="w-10 h-10 rounded-xl bg-green-600 flex items-center justify-center text-white shrink-0 shadow-lg shadow-green-900/20">
                                    <FiCheckCircle size={20} strokeWidth={3} />
                                </div>
                                <div>
                                    <p className="text-xs font-bold text-green-700 uppercase tracking-widest mb-1">Learning Objective</p>
                                    <p className="text-sm text-green-800 font-medium leading-relaxed">{module.objective}</p>
                                </div>
                            </div>

                            <div className="space-y-8">
                                <div>
                                    <h3 className="text-2xl font-black text-slate-900 mb-6 tracking-tight">Phase Description</h3>
                                    <p className="text-lg text-slate-500 leading-relaxed whitespace-pre-wrap font-medium">{module.description}</p>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 p-8 bg-slate-50 rounded-[32px] border border-slate-100">
                                    <div>
                                        <h4 className="text-xs font-extrabold uppercase tracking-widest text-green-600 mb-6">Execution Strategy</h4>
                                        <div className="space-y-6">
                                            <div className="group">
                                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 group-hover:text-green-600 transition-colors">Irrigation</p>
                                                <p className="text-sm font-bold text-slate-700 leading-relaxed">{module.wateringInstructions}</p>
                                            </div>
                                            <div className="group">
                                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 group-hover:text-green-600 transition-colors">Soil Management</p>
                                                <p className="text-sm font-bold text-slate-700 leading-relaxed">{module.soilInstructions}</p>
                                            </div>
                                        </div>
                                    </div>
                                    <div>
                                        <h4 className="text-xs font-extrabold uppercase tracking-widest text-green-600 mb-6">Inventory Required</h4>
                                        <div className="flex flex-wrap gap-2">
                                            {module.materials.map((m, i) => (
                                                <span key={i} className="px-4 py-2 bg-white rounded-xl border border-slate-100 text-xs font-bold text-slate-600 shadow-sm flex items-center gap-2">
                                                    <div className="w-1.5 h-1.5 bg-green-500 rounded-full" /> {m}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                </div>

                                <div className="p-8 bg-red-50 border border-red-100 rounded-[32px] relative overflow-hidden group">
                                    <div className="absolute top-0 right-0 w-24 h-24 bg-red-100/50 rounded-full -mr-12 -mt-12 group-hover:scale-110 transition-transform" />
                                    <h3 className="text-sm font-black uppercase tracking-widest text-red-600 mb-4 flex items-center gap-2 relative z-10">
                                        <FiAlertTriangle strokeWidth={3} /> Critical Error Prevention
                                    </h3>
                                    <ul className="space-y-4 relative z-10">
                                        {module.commonMistakes.map((m, i) => (
                                            <li key={i} className="text-sm text-red-800/80 font-bold flex items-start gap-3">
                                                <div className="w-1.5 h-1.5 bg-red-400 rounded-full mt-1.5 shrink-0" /> {m}
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            </div>
                        </motion.div>

                        {/* Learning Resources */}
                        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="glass p-10 border-slate-100 shadow-xl shadow-green-900/5">
                            <div className="flex items-center justify-between mb-8">
                                <h3 className="text-2xl font-black text-slate-800 flex items-center gap-3">
                                    <FiYoutube className="text-red-600" /> Verified Tutorials
                                </h3>
                                <div className="text-[10px] font-black text-slate-300 uppercase tracking-widest">Recommended by Experts</div>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {module.youtubeLinks.map((link, i) => (
                                    <a key={i} href={link.url} target="_blank" rel="noreferrer" className="flex items-center gap-4 p-5 bg-slate-50 hover:bg-white border border-slate-100 hover:border-green-300 rounded-2xl transition-all no-underline group shadow-sm">
                                        <div className="w-14 h-14 bg-red-600 rounded-2xl flex items-center justify-center shrink-0 shadow-lg shadow-red-900/20 group-hover:scale-110 transition-transform">
                                            <FiPlay className="text-white" fill="currentColor" size={16} />
                                        </div>
                                        <div>
                                            <p className="text-sm font-black text-slate-800 line-clamp-1 mb-1">{link.title}</p>
                                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Watch Academy Video</p>
                                        </div>
                                    </a>
                                ))}
                            </div>
                        </motion.div>
                    </div>

                    {/* Sidebar - Tasks & Proof */}
                    <div className="space-y-10">
                        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="glass p-8 sticky top-28 border-slate-100 shadow-2xl shadow-green-900/5">
                            <h3 className="text-xl font-black text-slate-800 mb-8 flex items-center gap-3">
                                <FiCheckCircle className="text-green-600" /> Practical Tasks
                            </h3>

                            <div className="space-y-4 mb-10">
                                {module.tasks.map((task, taskIndex) => {
                                    const isPrevDone = taskIndex === 0 || module.tasks[taskIndex - 1].completed;
                                    const isLocked = !isPrevDone && !task.completed;
                                    return (
                                        <div
                                            key={task.id}
                                            onClick={() => !task.completed && !isLocked && handleTaskToggle(task.id, taskIndex)}
                                            className={`flex items-start gap-4 p-4 rounded-2xl border transition-all ${task.completed
                                                ? 'bg-green-50 border-green-200 cursor-default'
                                                : isLocked
                                                    ? 'bg-slate-50 border-slate-100 opacity-50 cursor-not-allowed'
                                                    : 'bg-white border-slate-200 hover:border-green-400 hover:shadow-lg shadow-sm cursor-pointer group'
                                                }`}
                                        >
                                            <div className={`w-7 h-7 rounded-lg border-2 flex items-center justify-center shrink-0 mt-0.5 transition-all ${task.completed
                                                ? 'bg-green-600 border-green-600 text-white shadow-md shadow-green-900/20'
                                                : isLocked
                                                    ? 'border-slate-200 bg-slate-100'
                                                    : 'border-green-400 group-hover:bg-green-50'
                                                }`}>
                                                {task.completed
                                                    ? <FiCheck strokeWidth={3} size={14} />
                                                    : isLocked
                                                        ? <FiLock className="text-slate-300" size={12} />
                                                        : updatingTask === task.id
                                                            ? <div className="spinner" style={{ width: 12, height: 12 }} />
                                                            : null
                                                }
                                            </div>
                                            <div className="flex-1">
                                                <span className={`text-[10px] font-black uppercase tracking-widest ${task.completed ? 'text-green-600' : 'text-slate-400'}`}>Step {taskIndex + 1}</span>
                                                <p className={`text-sm font-bold mt-1 leading-tight ${task.completed ? 'text-slate-400 line-through' : isLocked ? 'text-slate-300' : 'text-slate-700'
                                                    }`}>
                                                    {task.description}
                                                </p>
                                                {!task.completed && !isLocked && (
                                                    <p className="text-[10px] text-green-600 font-black uppercase tracking-widest mt-2 opacity-0 group-hover:opacity-100 transition-opacity">Confirm Completion</p>
                                                )}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>

                            {/* Proof of Work */}
                            <div className="pt-8 border-t border-slate-100">
                                <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-6">Evidence Verification</h4>

                                {!isCompleted ? (
                                    <div className="space-y-6">
                                        <p className={`text-xs font-bold leading-relaxed ${allTasksCompleted ? 'text-green-600' : 'text-slate-400'}`}>
                                            {allTasksCompleted
                                                ? 'All tasks verified! Please upload photographic or video evidence to conclude this module.'
                                                : 'Educational requirement: Finalize all practical tasks to unlock the evidence submission portal.'}
                                        </p>
                                        <label className={`w-full flex flex-col items-center justify-center p-10 rounded-[32px] border-2 border-dashed transition-all ${allTasksCompleted
                                            ? 'border-green-300 bg-green-50/50 cursor-pointer hover:bg-green-50 hover:border-green-500 shadow-inner'
                                            : 'border-slate-100 bg-slate-50/50 opacity-50 cursor-not-allowed'
                                            }`}>
                                            <input
                                                type="file"
                                                accept="image/*,video/*"
                                                className="hidden"
                                                disabled={!allTasksCompleted || uploading}
                                                onChange={handleFileUpload}
                                            />
                                            {uploading ? (
                                                <div className="flex flex-col items-center gap-4">
                                                    <div className="spinner" />
                                                    <span className="text-xs font-black text-green-700 uppercase tracking-widest">Uploading...</span>
                                                </div>
                                            ) : (
                                                <div className="text-center">
                                                    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4 ${allTasksCompleted ? 'bg-green-100 text-green-600' : 'bg-slate-200 text-slate-400'}`}>
                                                        <FiUpload size={24} strokeWidth={3} />
                                                    </div>
                                                    <span className="text-sm font-black text-slate-700 block">Submit Evidence</span>
                                                    <span className="text-[10px] text-slate-400 mt-2 block font-bold uppercase tracking-widest">Max 50MB per file</span>
                                                </div>
                                            )}
                                        </label>
                                    </div>
                                ) : (
                                    <div className="space-y-6">
                                        <div className="bg-green-50 p-6 rounded-[32px] border border-green-100 shadow-lg shadow-green-900/5">
                                            <div className="flex items-center gap-2 text-green-700 font-black text-xs uppercase tracking-widest mb-4">
                                                <FiCheckCircle strokeWidth={3} /> Verified Completion
                                            </div>
                                            <div className="aspect-video w-full rounded-2xl overflow-hidden bg-slate-200 border border-white shadow-inner relative group">
                                                {module.proofType === 'video' ? (
                                                    <video src={module.proof} className="w-full h-full object-cover" controls />
                                                ) : (
                                                    <img src={module.proof} alt="Proof" className="w-full h-full object-cover" />
                                                )}
                                                <div className="absolute top-4 right-4 bg-green-600 rounded-xl p-2 shadow-xl shadow-green-900/40">
                                                    <FiCheck className="text-white" size={20} strokeWidth={4} />
                                                </div>
                                            </div>
                                        </div>

                                        {Number(moduleNumber) < 8 ? (
                                            <button
                                                onClick={() => navigate(`/module/${cropProgressId}/${Number(moduleNumber) + 1}`)}
                                                className="btn-primary w-full justify-center py-5 text-lg shadow-xl shadow-green-900/10"
                                            >
                                                Next Module <FiArrowRight strokeWidth={3} />
                                            </button>
                                        ) : (
                                            <button
                                                onClick={() => navigate(`/certificate/${cropProgressId}`)}
                                                className="btn-primary w-full justify-center py-5 text-lg shadow-xl shadow-green-900/20"
                                            >
                                                Final Certification <FiAward strokeWidth={3} />
                                            </button>
                                        )}
                                        <button
                                            onClick={() => navigate(`/subsidy?cropProgressId=${cropProgressId}`)}
                                            className="w-full py-4 text-slate-400 font-bold hover:text-green-600 transition-colors flex items-center justify-center gap-2"
                                        >
                                            <FiArrowLeft /> Back to Course
                                        </button>
                                    </div>
                                )}
                            </div>
                        </motion.div>
                    </div>
                </div>
            </main>
        </div>
    );
}
