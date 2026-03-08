import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, CheckCircle, Home, LifeBuoy, Sparkles, Shield, Zap, Users, Star } from 'lucide-react';
import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import axios from 'axios';

const LandingPage = () => {
    const navigate = useNavigate();
    const [reviews, setReviews] = useState([]);

    useEffect(() => {
        const userInfo = JSON.parse(localStorage.getItem('userInfo'));
        if (userInfo) {
            if (userInfo.isAdmin) {
                navigate('/admin/dashboard');
            } else {
                navigate('/dashboard');
            }
        }

        const fetchReviews = async () => {
            try {
                const res = await axios.get('/api/reviews');
                setReviews(res.data);
            } catch (error) {
                console.error("Error fetching reviews", error);
            }
        };

        fetchReviews();
    }, [navigate]);

    return (
        <div className="space-y-32 pb-32">

            {/* Hero Section */}
            <section className="relative min-h-[85vh] flex items-center justify-center overflow-hidden rounded-[40px] bg-slate-900 mx-2 md:mx-6">
                {/* Dynamic Background */}
                <div className="absolute inset-0">
                    <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-primary/20 via-slate-900 to-indigo-900/40"></div>
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 0.4 }}
                        className="absolute -top-[20%] -left-[10%] w-[60%] h-[60%] bg-primary rounded-full blur-[120px]"
                    ></motion.div>
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 0.3 }}
                        className="absolute -bottom-[10%] -right-[5%] w-[50%] h-[50%] bg-indigo-500 rounded-full blur-[100px]"
                    ></motion.div>
                </div>

                <div className="container mx-auto px-8 relative z-10">
                    <div className="max-w-4xl mx-auto text-center space-y-10">
                        <motion.div
                            initial={{ opacity: 0, y: 30 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.8, ease: "easeOut" }}
                            className="inline-flex items-center space-x-2 px-4 py-2 bg-white/5 border border-white/10 rounded-full text-white/80"
                        >
                            <div className="p-1 bg-primary/20 rounded-full">
                                <Sparkles size={14} className="text-primary" />
                            </div>
                            <span className="text-[10px] font-black uppercase tracking-[0.2em]">Next-Gen Living Experience</span>
                        </motion.div>

                        <motion.h1
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ duration: 1, ease: "easeOut", delay: 0.2 }}
                            className="text-6xl md:text-8xl font-black text-white tracking-tighter leading-[0.9]"
                        >
                            Live Your Best <br />
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-indigo-400 to-white">Hostel Life.</span>
                        </motion.h1>

                        <motion.p
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ duration: 1, delay: 0.4 }}
                            className="text-xl md:text-2xl text-slate-400 font-medium max-w-2xl mx-auto leading-relaxed"
                        >
                            The ultimate ecosystem for modern residents. Book rooms, subscribe to gourmet dining, and get concierge support—all in one place.
                        </motion.p>

                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.8, delay: 0.6 }}
                            className="flex flex-col md:flex-row items-center justify-center gap-6 pt-4"
                        >
                            <Link to="/signup" className="group relative px-10 py-5 bg-white text-slate-900 rounded-2xl font-black uppercase tracking-widest text-xs flex items-center transition-all hover:scale-105 active:scale-95 shadow-2xl shadow-white/10">
                                Start Your Journey
                                <ArrowRight className="ml-3 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                            </Link>
                            <Link to="/login" className="px-10 py-5 bg-white/5 hover:bg-white/10 text-white rounded-2xl font-black uppercase tracking-widest text-xs border border-white/10 transition-all backdrop-blur-xl">
                                Access Portal
                            </Link>
                        </motion.div>
                    </div>
                </div>

                {/* Bottom Bar Stats */}
                <motion.div
                    initial={{ opacity: 0, y: 50 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 1 }}
                    className="absolute bottom-10 left-0 w-full hidden lg:block"
                >
                    <div className="container mx-auto px-12">
                        <div className="flex justify-between items-center py-8 border-t border-white/5 backdrop-blur-sm">
                            {[
                                { label: "Happy Residents", value: "2,500+" },
                                { label: "Premium Properties", value: "45+" },
                                { label: "Cities Covered", value: "12" },
                                { label: "Uptime Guaranteed", value: "99.9%" }
                            ].map((stat, i) => (
                                <div key={i} className="space-y-1">
                                    <p className="text-3xl font-black text-white">{stat.value}</p>
                                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{stat.label}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </motion.div>
            </section>

            {/* Features Section */}
            <section className="container mx-auto px-8">
                <div className="max-w-xl mx-auto text-center space-y-4 mb-20">
                    <h2 className="text-xs font-black text-primary uppercase tracking-[0.3em]">Core Amenities</h2>
                    <h3 className="text-4xl md:text-5xl font-black text-slate-900 tracking-tight leading-tight">Engineered for Your <span className="text-slate-300 italic font-medium">Comfort.</span></h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
                    {[
                        {
                            title: "Smart Living",
                            desc: "Fully automated room selection and maintenance tracking for a hassle-free stay.",
                            icon: Home,
                            color: "primary",
                            gradient: "from-primary/20 to-indigo-500/5"
                        },
                        {
                            title: "Gourmet Dining",
                            desc: "Nutritionist-curated menus served fresh twice a day. Eat like royalty every single day.",
                            icon: Zap,
                            color: "secondary",
                            gradient: "from-secondary/20 to-accent/5"
                        },
                        {
                            title: "24/7 Security",
                            desc: "High-grade security protocols and digital concierge for your peace of mind.",
                            icon: Shield,
                            color: "indigo-600",
                            gradient: "from-indigo-600/20 to-blue-500/5"
                        }
                    ].map((feature, i) => (
                        <motion.div
                            key={i}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: i * 0.2 }}
                            whileHover={{ y: -10 }}
                            className="relative group h-full"
                        >
                            <div className={`absolute inset-0 bg-gradient-to-br ${feature.gradient} rounded-[40px] opacity-0 group-hover:opacity-100 transition-opacity duration-500`}></div>
                            <div className="relative glass-card p-10 h-full flex flex-col items-start border-slate-100 group-hover:border-transparent transition-colors duration-500">
                                <div className={`p-5 bg-slate-50 text-slate-900 rounded-3xl mb-8 group-hover:bg-white group-hover:shadow-xl transition-all`}>
                                    <feature.icon className="w-8 h-8" />
                                </div>
                                <h3 className="text-2xl font-black text-slate-900 mb-4">{feature.title}</h3>
                                <p className="text-slate-500 font-medium leading-relaxed">{feature.desc}</p>
                                <div className="mt-8 pt-8 border-t border-slate-50 w-full">
                                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest group-hover:text-slate-900 transition-colors">Learn More</span>
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </section>

            {/* Reviews Section */}
            {reviews.length > 0 && (
                <section className="container mx-auto px-8">
                    <div className="max-w-xl mx-auto text-center space-y-4 mb-20">
                        <h2 className="text-xs font-black text-warning uppercase tracking-[0.3em]">Resident Stories</h2>
                        <h3 className="text-4xl md:text-5xl font-black text-slate-900 tracking-tight leading-tight">Hear from our <span className="text-slate-300 italic font-medium">Community.</span></h3>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {reviews.map((review, i) => (
                            <motion.div
                                key={review._id}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: i * 0.1 }}
                                className="glass-card p-10 flex flex-col justify-between"
                            >
                                <div>
                                    <div className="flex items-center space-x-1 mb-6">
                                        {[...Array(5)].map((_, idx) => (
                                            <Star key={idx} size={16} className={idx < review.rating ? "text-warning fill-warning" : "text-slate-200"} />
                                        ))}
                                    </div>
                                    <h4 className="text-xl font-black text-slate-900 mb-3">{review.title}</h4>
                                    <p className="text-slate-500 font-medium leading-relaxed italic mb-8">"{review.comment}"</p>
                                </div>
                                <div className="flex items-center space-x-4 border-t border-slate-50 pt-6">
                                    <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-slate-200 to-slate-100 flex items-center justify-center font-black text-slate-400">
                                        {review.user?.username?.charAt(0).toUpperCase()}
                                    </div>
                                    <div>
                                        <p className="font-black text-slate-900 text-sm">{review.user?.username}</p>
                                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-0.5">Verified Resident</p>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </section>
            )}

            {/* CTA Section */}
            <section className="container mx-auto px-8">
                <div className="relative rounded-[50px] bg-gradient-to-br from-primary to-indigo-700 p-12 md:p-24 overflow-hidden">
                    {/* Background Texture */}
                    <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)', backgroundSize: '40px 40px' }}></div>

                    <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-12">
                        <div className="max-w-xl space-y-6 text-center md:text-left">
                            <h2 className="text-4xl md:text-6xl font-black text-white leading-tight tracking-tighter">Ready to Upgrade Your Life?</h2>
                            <p className="text-white/60 font-medium text-lg leading-relaxed">Join thousands of happy residents today. Experience a hospitality-first approach to PG living.</p>
                        </div>
                        <Link to="/signup" className="flex-shrink-0 px-12 py-6 bg-white text-slate-900 rounded-3xl font-black uppercase tracking-widest text-xs shadow-2xl shadow-indigo-900/40 hover:scale-105 active:scale-95 transition-all">
                            Join the Community
                        </Link>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default LandingPage;
