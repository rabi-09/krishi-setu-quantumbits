import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { FiArrowRight, FiArrowLeft, FiCheck } from 'react-icons/fi';

const STEPS = ['Personal Info', 'Contact & Address', 'Farm Details'];

const STATES = ['Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal'];
const CROPS = ['Rice', 'Wheat', 'Maize', 'Potato', 'Onion', 'Tomato', 'Cotton', 'Sugarcane', 'Soybean', 'Chickpea', 'Mung Bean', 'Mustard', 'Groundnut', 'Sunflower', 'Bajra', 'Jowar', 'Turmeric', 'Ginger', 'Garlic', 'Pepper'];
const IRRIGATION = ['Drip Irrigation', 'Sprinkler', 'Canal/Flood', 'Borewell/Tubewell', 'Rainwater Harvesting', 'Manual/Bucket'];

// Phone: accepts 10 digits, or with country code (+91... / 0...)
const isValidPhone = (phone) => {
    const cleaned = phone.trim();
    // +91XXXXXXXXXX or 91XXXXXXXXXX (with country code, 12-13 chars)
    if (/^\+?91[6-9]\d{9}$/.test(cleaned)) return true;
    // 0XXXXXXXXXX (with leading 0, 11 digits)
    if (/^0[6-9]\d{9}$/.test(cleaned)) return true;
    // Plain 10-digit Indian mobile
    if (/^[6-9]\d{9}$/.test(cleaned)) return true;
    return false;
};

// Name: at least 2 words OR at least 3 chars (not just numbers/symbols)
const isValidName = (name) => {
    const trimmed = name.trim();
    if (trimmed.length < 3) return false;
    // Must contain only letters, spaces, dots, hyphens
    if (!/^[a-zA-Z.\- ]+$/.test(trimmed)) return false;
    return true;
};

export default function ProfileCompletion() {
    const { setIsProfileComplete, setFarmer } = useAuth();
    const navigate = useNavigate();
    const [step, setStep] = useState(0);
    const [loading, setLoading] = useState(false);
    const [form, setForm] = useState({
        name: '', phone: '', aadhaar: '',
        address: '', state: '', district: '',
        landArea: '', cropTypes: [], irrigationType: '', yearsOfExperience: '',
    });

    const set = (key, val) => setForm((p) => ({ ...p, [key]: val }));
    const toggleCrop = (crop) => {
        setForm((p) => ({
            ...p,
            cropTypes: p.cropTypes.includes(crop)
                ? p.cropTypes.filter((c) => c !== crop)
                : [...p.cropTypes, crop],
        }));
    };

    // Returns true if valid, false (with toast) if not
    const validateStep = () => {
        if (step === 0) {
            if (!form.name.trim()) {
                toast.error('Please enter your full name');
                return false;
            }
            if (!isValidName(form.name)) {
                toast.error('Enter a valid name (letters only, min 3 characters)');
                return false;
            }
            if (!form.aadhaar.match(/^\d{12}$/)) {
                toast.error('Aadhaar must be exactly 12 digits');
                return false;
            }
            return true;
        }
        if (step === 1) {
            if (!form.phone.trim()) {
                toast.error('Please enter your phone number');
                return false;
            }
            if (!isValidPhone(form.phone)) {
                toast.error('Enter a valid 10-digit phone number (or with +91 / 0 prefix)');
                return false;
            }
            if (!form.address.trim()) {
                toast.error('Please enter your address');
                return false;
            }
            if (!form.state) {
                toast.error('Please select your state');
                return false;
            }
            if (!form.district.trim()) {
                toast.error('Please enter your district');
                return false;
            }
            return true;
        }
        if (step === 2) {
            if (!form.landArea || Number(form.landArea) <= 0) {
                toast.error('Please enter a valid land area');
                return false;
            }
            if (!form.irrigationType) {
                toast.error('Please select an irrigation type');
                return false;
            }
            // cropTypes is OPTIONAL — no validation required
            return true;
        }
        return true;
    };

    const handleNext = () => {
        if (!validateStep()) return;
        setStep((p) => p + 1);
    };

    const handleSubmit = async () => {
        if (!validateStep()) return;
        setLoading(true);
        try {
            const payload = {
                ...form,
                // Ensure cropTypes is always an array
                cropTypes: form.cropTypes.length > 0 ? form.cropTypes : [],
            };
            const res = await api.post('/farmer/profile', payload);
            const farmerData = res.data.farmer;

            // Update context state synchronously before navigating
            setFarmer(farmerData);
            setIsProfileComplete(true);

            toast.success('Profile completed! Welcome to KrishiSetu 🌾');

            // Small delay so React can flush state before the guard checks
            setTimeout(() => navigate('/dashboard', { replace: true }), 100);
        } catch (err) {
            const msg = err.response?.data?.message || 'Failed to save profile. Please try again.';
            toast.error(msg);
        } finally {
            setLoading(false);
        }
    };

    const slideVariants = {
        enter: { x: 60, opacity: 0 },
        center: { x: 0, opacity: 1 },
        exit: { x: -60, opacity: 0 },
    };

    return (
        <div className="min-h-screen flex items-center justify-center px-4 py-16 relative bg-white overflow-hidden">
            <div className="bg-pattern" />


            <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-full max-w-xl relative z-10"
            >
                {/* Header */}
                <div className="text-center mb-12">
                    <motion.div
                        initial={{ scale: 0.8, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ delay: 0.1, duration: 0.5 }}
                        className="text-6xl mb-6"
                    >
                        🌱
                    </motion.div>
                    <h1 className="text-4xl sm:text-5xl font-black text-slate-900 tracking-tighter uppercase mb-4">Complete Identity</h1>
                    <div className="h-px w-12 bg-green-500 mx-auto mb-6" />
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">Access the Agricultural Nexus</p>
                </div>

                {/* Stepper */}
                <div className="flex items-center justify-between mb-10 px-4">
                    {STEPS.map((s, i) => (
                        <React.Fragment key={s}>
                            <div className="flex flex-col items-center gap-2 group">
                                <motion.div
                                    animate={{
                                        scale: i === step ? 1.1 : 1,
                                        backgroundColor: i < step ? 'var(--green-600)' : i === step ? '#ffffff' : '#f8fafc'
                                    }}
                                    className={`w-12 h-12 rounded-2xl flex items-center justify-center text-sm font-black border-2 transition-all shadow-sm ${i < step ? 'border-green-600 text-white' :
                                        i === step ? 'border-green-500 text-green-600' :
                                            'border-slate-100 text-slate-200'
                                        }`}
                                >
                                    {i < step ? <FiCheck strokeWidth={3} /> : i + 1}
                                </motion.div>
                                <span className={`text-[10px] font-black uppercase tracking-[0.2em] ${i === step ? 'text-green-600' : 'text-slate-300'}`}>{s.split(' ')[0]}</span>
                            </div>
                            {i < STEPS.length - 1 && (
                                <div className="flex-1 px-2 mb-6">
                                    <div className={`h-1 rounded-full transition-all duration-500 ${i < step ? 'bg-green-500' : 'bg-slate-100'}`} />
                                </div>
                            )}
                        </React.Fragment>
                    ))}
                </div>

                <div className="glass p-6 sm:p-12 border-slate-50 shadow-2xl shadow-green-900/5 min-h-[500px] flex flex-col">
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={step}
                            variants={slideVariants}
                            initial="enter"
                            animate="center"
                            exit="exit"
                            transition={{ duration: 0.3 }}
                            className="flex-1"
                        >
                            {/* Step 0 – Personal Info */}
                            {step === 0 && (
                                <div className="space-y-6">
                                    <h3 className="font-black text-2xl text-slate-900 mb-10 tracking-tight">Personal Information</h3>
                                    <div>
                                        <label className="text-[10px] font-black text-slate-300 uppercase tracking-[0.2em] mb-3 block">Citizen Name</label>
                                        <input
                                            value={form.name}
                                            onChange={(e) => set('name', e.target.value)}
                                            placeholder="e.g. Ramesh Kumar"
                                            className="input-field bg-slate-50"
                                        />
                                        <p className="text-[10px] font-medium text-slate-400 mt-2 italic px-1">Letters only, minimum 3 characters</p>
                                    </div>
                                    <div>
                                        <label className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 block">Aadhaar Number * (12 digits)</label>
                                        <input
                                            value={form.aadhaar}
                                            onChange={(e) => set('aadhaar', e.target.value.replace(/\D/g, '').slice(0, 12))}
                                            placeholder="XXXX XXXX XXXX"
                                            className="input-field bg-slate-50"
                                            maxLength={12}
                                        />
                                    </div>
                                </div>
                            )}

                            {/* Step 1 – Contact & Address */}
                            {step === 1 && (
                                <div className="space-y-6">
                                    <h3 className="font-bold text-xl text-slate-800 mb-6 flex items-center gap-2">
                                        <div className="w-1.5 h-6 bg-green-500 rounded-full" />
                                        Contact & Address
                                    </h3>
                                    <div>
                                        <label className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 block">Phone Number *</label>
                                        <input
                                            value={form.phone}
                                            onChange={(e) => set('phone', e.target.value)}
                                            placeholder="9876543210"
                                            className="input-field bg-slate-50"
                                        />
                                        <p className="text-[10px] font-medium text-slate-400 mt-2 italic px-1">Active mobile number for important updates</p>
                                    </div>
                                    <div>
                                        <label className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 block">Full Address *</label>
                                        <input
                                            value={form.address}
                                            onChange={(e) => set('address', e.target.value)}
                                            placeholder="Village name, House No., Pin code"
                                            className="input-field bg-slate-50"
                                        />
                                    </div>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        <div>
                                            <label className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 block">State *</label>
                                            <select value={form.state} onChange={(e) => set('state', e.target.value)} className="input-field bg-slate-50">
                                                <option value="">Choose State</option>
                                                {STATES.map((s) => <option key={s} value={s}>{s}</option>)}
                                            </select>
                                        </div>
                                        <div>
                                            <label className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 block">District *</label>
                                            <input
                                                value={form.district}
                                                onChange={(e) => set('district', e.target.value)}
                                                placeholder="District"
                                                className="input-field bg-slate-50"
                                            />
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Step 2 – Farm Details */}
                            {step === 2 && (
                                <div className="space-y-6">
                                    <h3 className="font-bold text-xl text-slate-800 mb-6 flex items-center gap-2">
                                        <div className="w-1.5 h-6 bg-green-500 rounded-full" />
                                        Farm Specifics
                                    </h3>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        <div>
                                            <label className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 block">Land Area (acres) *</label>
                                            <input
                                                type="number"
                                                min="0.1"
                                                step="0.1"
                                                value={form.landArea}
                                                onChange={(e) => set('landArea', e.target.value)}
                                                placeholder="e.g. 5.0"
                                                className="input-field bg-slate-50"
                                            />
                                        </div>
                                        <div>
                                            <label className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 block">Experience (yrs)</label>
                                            <input
                                                type="number"
                                                min="0"
                                                value={form.yearsOfExperience}
                                                onChange={(e) => set('yearsOfExperience', e.target.value)}
                                                placeholder="e.g. 10"
                                                className="input-field bg-slate-50"
                                            />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 block">Irrigation Method *</label>
                                        <select value={form.irrigationType} onChange={(e) => set('irrigationType', e.target.value)} className="input-field bg-slate-50">
                                            <option value="">Select Method</option>
                                            {IRRIGATION.map((i) => <option key={i} value={i}>{i}</option>)}
                                        </select>
                                    </div>
                                    <div>
                                        <label className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3 block">
                                            Current Crops <span className="text-slate-300 normal-case font-medium">(optional)</span>
                                        </label>
                                        <div className="flex flex-wrap gap-2 mt-2 max-h-32 overflow-y-auto p-1">
                                            {CROPS.map((crop) => (
                                                <button
                                                    key={crop}
                                                    type="button"
                                                    onClick={() => toggleCrop(crop)}
                                                    className={`px-4 py-1.5 rounded-full text-xs font-bold border transition-all ${form.cropTypes.includes(crop)
                                                        ? 'bg-green-600 border-green-600 text-white shadow-md shadow-green-900/10'
                                                        : 'bg-white border-slate-200 text-slate-500 hover:border-green-300 hover:text-green-600'
                                                        }`}
                                                >
                                                    {crop}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            )}
                        </motion.div>
                    </AnimatePresence>

                    {/* Navigation */}
                    <div className="flex justify-between mt-10 pt-8 border-t border-slate-100">
                        <button
                            onClick={() => setStep((p) => p - 1)}
                            disabled={step === 0}
                            className="btn-secondary flex items-center gap-2 disabled:opacity-30 border-slate-200 text-slate-400 hover:text-slate-600 hover:bg-slate-50"
                        >
                            <FiArrowLeft /> Back
                        </button>
                        {step < STEPS.length - 1 ? (
                            <button onClick={handleNext} className="btn-primary flex items-center gap-2 py-3 px-6 sm:py-4 sm:px-10 shadow-lg shadow-green-900/10">
                                Next Step <FiArrowRight />
                            </button>
                        ) : (
                            <button onClick={handleSubmit} disabled={loading} className="btn-primary flex items-center gap-2 py-3 px-6 sm:py-4 sm:px-10 shadow-lg shadow-green-900/10">
                                {loading
                                    ? <><div className="spinner" style={{ width: 18, height: 18 }} /> Saving...</>
                                    : <>Finish Setup <FiCheck strokeWidth={3} /></>
                                }
                            </button>
                        )}
                    </div>
                </div>
            </motion.div>
        </div>
    );
}
