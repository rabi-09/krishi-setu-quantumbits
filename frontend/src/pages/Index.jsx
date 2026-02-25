import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import {
    Tractor,
    ShieldCheck,
    TrendingUp,
    Users,
    ArrowRight,
    Leaf,
    ShoppingBag,
    Globe
} from 'lucide-react';

const fadeUp = {
    hidden: { opacity: 0, y: 30 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: "easeOut" } },
};

export default function Index() {
    return (
        <div className="min-h-screen bg-slate-50 selection:bg-green-200 selection:text-green-900 font-sans">
            <div className="bg-pattern" />
            <Navbar />

            {/* Hero Section */}
            <section className="relative pt-12 sm:pt-20 pb-16 sm:pb-24 overflow-hidden animate-slide-up">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex flex-col lg:flex-row items-center gap-12 lg:gap-16">
                        <motion.div
                            initial="hidden"
                            animate="visible"
                            variants={fadeUp}
                            className="flex-1 text-center lg:text-left z-10"
                        >
                            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-green-100 border border-green-200 text-green-800 text-sm font-semibold mb-6 shadow-sm">
                                <Leaf size={16} />
                                Empowering Indian Agriculture
                            </div>
                            <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold text-slate-800 leading-tight mb-6 mt-2">
                                Direct From <span className="text-green-600">Farms</span> <br className="hidden sm:block" />
                                To Your <span className="text-amber-600">Doorstep</span>
                            </h1>
                            <p className="text-lg text-slate-600 mb-8 max-w-2xl mx-auto lg:mx-0 leading-relaxed font-medium">
                                KrishiSetu connects farmers and consumers through a trusted digital marketplace, ensuring fair prices and fresh organic produce for everyone.
                            </p>
                            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
                                <Link to="/register" className="btn-primary w-full sm:w-auto text-lg shadow-md no-underline">
                                    Get Started
                                    <ArrowRight size={20} />
                                </Link>
                                <a href="#marketplace" className="btn-secondary w-full sm:w-auto text-lg no-underline font-semibold shadow-sm">
                                    Browse Produce
                                </a>
                            </div>
                        </motion.div>

                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ duration: 0.8, ease: "easeOut", delay: 0.2 }}
                            className="flex-1 relative w-full lg:w-auto"
                        >
                            <div className="relative z-10 rounded-2xl overflow-hidden shadow-xl border-4 border-white">
                                <img
                                    src="https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&q=80&w=1000"
                                    alt="Sustainable Farming Field"
                                    className="w-full h-[400px] lg:h-[500px] object-cover"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-slate-900/40 to-transparent"></div>
                            </div>

                            {/* Floating Stats Card overlay on image */}
                            <div className="absolute -bottom-6 -left-4 sm:-left-8 bg-white p-5 rounded-xl shadow-lg z-20 w-[240px] border border-slate-100 hidden sm:block">
                                <div className="flex items-center gap-4 mb-3">
                                    <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center text-green-700">
                                        <TrendingUp size={24} />
                                    </div>
                                    <div>
                                        <p className="text-base font-bold text-slate-800">+45% Profit</p>
                                        <p className="text-sm text-slate-500">Yield Optimization</p>
                                    </div>
                                </div>
                                <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                                    <div className="h-full w-3/4 bg-green-500" />
                                </div>
                            </div>
                        </motion.div>
                    </div>
                </div>
            </section>

            {/* Stats Section */}
            <section className="py-16 bg-white border-y border-slate-200">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 md:gap-12">
                        {[
                            { label: "Active Farmers", value: "15,000+", icon: Tractor },
                            { label: "Village Hubs", value: "250+", icon: Globe },
                            { label: "Products Sold", value: "1.2M+", icon: ShoppingBag },
                            { label: "Happy Buyers", value: "50,000+", icon: Users },
                        ].map((stat, i) => (
                            <motion.div
                                key={i}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                transition={{ delay: i * 0.1 }}
                                viewport={{ once: true }}
                                className="text-center group flex flex-col items-center"
                            >
                                <div className="inline-flex items-center justify-center w-14 h-14 bg-green-50 rounded-full mb-4 shadow-sm border border-green-100">
                                    <stat.icon className="text-green-600" size={28} />
                                </div>
                                <h3 className="text-3xl sm:text-4xl font-bold text-slate-800 mb-1">{stat.value}</h3>
                                <p className="text-slate-500 font-semibold text-sm uppercase tracking-wide">{stat.label}</p>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Features/Services */}
            <section id="marketplace" className="py-20 sm:py-28 bg-slate-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center max-w-3xl mx-auto mb-16">
                        <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-slate-800 mb-6">
                            Digital Solutions for <span className="text-green-600">Modern Markets</span>
                        </h2>
                        <p className="text-slate-600 text-lg sm:text-xl font-medium">
                            We bridge the gap between rural production and urban consumption with transparent digital infrastructure.
                        </p>
                    </div>

                    <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-8">
                        {[
                            {
                                title: "Verified Produce",
                                text: "Every item on our marketplace is quality-checked and farmer-verified.",
                                icon: ShieldCheck,
                                colorClass: "text-green-600 bg-green-100"
                            },
                            {
                                title: "Smart Logistics",
                                text: "Real-time tracking and optimized routes for the freshest delivery possible.",
                                icon: Tractor,
                                colorClass: "text-amber-600 bg-amber-100"
                            },
                            {
                                title: "Farmer Portals",
                                text: "Dedicated dashboards for farmers to manage crops, prices, and growth.",
                                icon: TrendingUp,
                                colorClass: "text-green-600 bg-green-100"
                            }
                        ].map((item, i) => (
                            <motion.div
                                key={i}
                                whileHover={{ y: -4 }}
                                className="agri-card p-8 group flex flex-col items-start border-t-4 border-slate-200 hover:border-green-500"
                            >
                                <div className={`w-14 h-14 rounded-lg flex items-center justify-center mb-6 shadow-sm ${item.colorClass}`}>
                                    <item.icon size={28} />
                                </div>
                                <h4 className="text-2xl font-bold text-slate-800 mb-3">{item.title}</h4>
                                <p className="text-slate-600 leading-relaxed mb-6 font-medium flex-grow">
                                    {item.text}
                                </p>
                                <button className="text-green-700 font-semibold flex items-center gap-2 group-hover:text-green-800 transition-colors mt-auto">
                                    Learn More <ArrowRight size={18} />
                                </button>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section className="py-24 bg-green-800">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center max-w-3xl mx-auto">
                        <Leaf className="mx-auto text-green-300 mb-6" size={48} />
                        <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-white mb-6 leading-tight">
                            Ready to join the <span className="text-green-300">Agricultural</span> Revolution?
                        </h2>
                        <p className="text-green-100 text-lg sm:text-xl font-medium mb-10">
                            Join thousands of farmers and buyers who are already thriving on the KrishiSetu platform.
                        </p>
                        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                            <Link to="/register" className="btn-primary bg-amber-500 border-amber-500 hover:bg-amber-600 text-white shadow-lg text-lg py-3 px-8 w-full sm:w-auto">
                                Start Now
                            </Link>
                            <button className="bg-transparent border-2 border-green-400 text-white hover:bg-green-700 transition-colors font-semibold text-lg py-3 px-8 rounded-lg w-full sm:w-auto">
                                Contact Sales
                            </button>
                        </div>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="py-16 bg-slate-900 border-t border-slate-800">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row justify-between items-start gap-12">
                    <div className="max-w-sm">
                        <div className="flex items-center gap-2 mb-6 text-white">
                            <span className="text-3xl">🌾</span>
                            <span className="text-2xl font-bold tracking-tight">KrishiSetu</span>
                        </div>
                        <p className="text-slate-400 leading-relaxed mb-8 font-medium">
                            Transforming Indian agriculture through transparent, direct-to-consumer digital infrastructure and farmer empowerment.
                        </p>
                        <div className="flex gap-4">
                            {[1, 2, 3, 4].map(i => (
                                <div key={i} className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center text-slate-300 hover:text-white hover:bg-green-600 transition-colors cursor-pointer border border-slate-700">
                                    <Globe size={18} />
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-8 sm:gap-16 font-semibold text-slate-300">
                        <div className="flex flex-col gap-4">
                            <p className="text-white mb-2 uppercase tracking-wider text-sm font-bold">Platform</p>
                            <a href="#" className="no-underline text-slate-400 hover:text-green-400 transition-colors">Marketplace</a>
                            <a href="#" className="no-underline text-slate-400 hover:text-green-400 transition-colors">Farmer Hub</a>
                            <a href="#" className="no-underline text-slate-400 hover:text-green-400 transition-colors">Logistics</a>
                        </div>
                        <div className="flex flex-col gap-4">
                            <p className="text-white mb-2 uppercase tracking-wider text-sm font-bold">Company</p>
                            <a href="#" className="no-underline text-slate-400 hover:text-green-400 transition-colors">Our Mission</a>
                            <a href="#" className="no-underline text-slate-400 hover:text-green-400 transition-colors">Partners</a>
                            <a href="#" className="no-underline text-slate-400 hover:text-green-400 transition-colors">Contact</a>
                        </div>
                        <div className="flex flex-col gap-4">
                            <p className="text-white mb-2 uppercase tracking-wider text-sm font-bold">Legal</p>
                            <a href="#" className="no-underline text-slate-400 hover:text-green-400 transition-colors">Privacy</a>
                            <a href="#" className="no-underline text-slate-400 hover:text-green-400 transition-colors">Terms</a>
                        </div>
                    </div>
                </div>
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-16 pt-8 border-t border-slate-800 text-center">
                    <p className="text-slate-500 text-sm font-semibold tracking-wide">
                        © {new Date().getFullYear()} KrishiSetu Intelligence Engine • Made for Bharat
                    </p>
                </div>
            </footer>
        </div>
    );
}
