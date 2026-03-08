import { Link, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import axios from 'axios';
import { Menu, X, User, LogOut, LayoutDashboard, Settings, Bell, Home } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const Navbar = () => {
    const navigate = useNavigate();
    const [isOpen, setIsOpen] = useState(false);
    const [user, setUser] = useState(null);
    const [scrolled, setScrolled] = useState(false);

    useEffect(() => {
        const handleScroll = () => {
            setScrolled(window.scrollY > 20);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    useEffect(() => {
        const fetchUserData = async () => {
            const userInfo = JSON.parse(localStorage.getItem('userInfo'));
            if (userInfo && userInfo.token) {
                try {
                    const config = {
                        headers: {
                            Authorization: `Bearer ${userInfo.token}`,
                        },
                    };
                    const { data } = await axios.get('/api/auth/me', config);
                    const updatedUser = { ...userInfo, ...data };
                    if (JSON.stringify(userInfo) !== JSON.stringify(updatedUser)) {
                        localStorage.setItem('userInfo', JSON.stringify(updatedUser));
                    }
                    setUser(updatedUser);
                } catch (error) {
                    console.error("Failed to fetch user info", error);
                    if (error.response && error.response.status === 401) {
                        localStorage.removeItem('userInfo');
                        setUser(null);
                        navigate('/login');
                    } else {
                        setUser(userInfo);
                    }
                }
            } else {
                setUser(null);
            }
        };

        fetchUserData();
    }, [navigate]);

    const logoutHandler = () => {
        localStorage.removeItem('userInfo');
        setUser(null);
        navigate('/login');
    };

    return (
        <nav className={`fixed top-0 left-0 right-0 z-[100] transition-all duration-500 ${scrolled ? 'py-4' : 'py-6'}`}>
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className={`relative glass-card border-white/20 ${scrolled ? 'bg-white/95 shadow-2xl' : 'bg-white/70 shadow-lg'} backdrop-blur-2xl transition-all duration-500 rounded-[32px] px-6 py-2`}>
                    <div className="flex justify-between items-center h-14">
                        <div className="flex items-center">
                            <Link to="/" className="flex items-center space-x-3 group">
                                <div className="w-10 h-10 bg-slate-900 rounded-2xl flex items-center justify-center transition-transform group-hover:scale-110 shadow-lg">
                                    <span className="text-white font-black text-xl italic mt-0.5">PG</span>
                                </div>
                                <span className={`font-black text-xl tracking-tighter ${scrolled ? 'text-slate-900' : 'text-slate-900'}`}>
                                    Life<span className="text-primary italic">.</span>
                                </span>
                            </Link>
                        </div>

                        <div className="hidden md:flex items-center space-x-2">
                            <Link to="/" className="text-slate-900 hover:text-primary px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all hover:bg-slate-50">
                                Home
                            </Link>

                            {user ? (
                                <>
                                    <div className="h-4 w-[1px] bg-slate-200 mx-2"></div>
                                    <Link
                                        to={user.isAdmin ? "/admin/dashboard" : "/dashboard"}
                                        className="flex items-center space-x-2 bg-slate-900 text-white px-6 py-3 rounded-xl text-[10px] font-black uppercase tracking-[0.2em] transition-all hover:scale-105 active:scale-95 shadow-xl shadow-slate-900/20"
                                    >
                                        <LayoutDashboard size={14} />
                                        <span>DASHBOARD</span>
                                    </Link>

                                    <button
                                        onClick={logoutHandler}
                                        className="p-2.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
                                        title="Logout"
                                    >
                                        <LogOut size={18} />
                                    </button>
                                </>
                            ) : (
                                <>
                                    <Link to="/login" className="text-slate-900 hover:text-primary px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all">
                                        Login
                                    </Link>
                                    <Link to="/signup" className="bg-primary text-white px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all hover:scale-105 active:scale-95 shadow-xl shadow-primary/25">
                                        Join Now
                                    </Link>
                                </>
                            )}
                        </div>

                        <div className="flex items-center md:hidden">
                            <button
                                onClick={() => setIsOpen(!isOpen)}
                                className="p-2 text-slate-600 hover:bg-slate-50 rounded-xl transition-all"
                            >
                                {isOpen ? <X size={24} /> : <Menu size={24} />}
                            </button>
                        </div>
                    </div>

                    {/* Mobile Menu */}
                    <AnimatePresence>
                        {isOpen && (
                            <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                exit={{ opacity: 0, height: 0 }}
                                className="md:hidden overflow-hidden"
                            >
                                <div className="pt-4 pb-6 space-y-2 border-t border-slate-50 mt-2">
                                    <Link
                                        to="/"
                                        onClick={() => setIsOpen(false)}
                                        className="flex items-center space-x-3 text-slate-900 px-4 py-3 rounded-2xl text-sm font-black uppercase tracking-widest hover:bg-slate-50"
                                    >
                                        <Home size={18} />
                                        <span>Home</span>
                                    </Link>

                                    {user ? (
                                        <>
                                            <Link
                                                to={user.isAdmin ? "/admin/dashboard" : "/dashboard"}
                                                onClick={() => setIsOpen(false)}
                                                className="flex items-center space-x-3 bg-slate-900 text-white px-4 py-4 rounded-2xl text-sm font-black uppercase tracking-widest"
                                            >
                                                <LayoutDashboard size={18} />
                                                <span>My Dashboard</span>
                                            </Link>
                                            <button
                                                onClick={() => {
                                                    setIsOpen(false);
                                                    logoutHandler();
                                                }}
                                                className="flex items-center space-x-3 w-full text-red-500 px-4 py-3 rounded-2xl text-sm font-black uppercase tracking-widest hover:bg-red-50"
                                            >
                                                <LogOut size={18} />
                                                <span>Sign Out</span>
                                            </button>
                                        </>
                                    ) : (
                                        <div className="grid grid-cols-2 gap-3 pt-2">
                                            <Link
                                                to="/login"
                                                onClick={() => setIsOpen(false)}
                                                className="flex items-center justify-center text-slate-900 bg-slate-100 py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest"
                                            >
                                                Login
                                            </Link>
                                            <Link
                                                to="/signup"
                                                onClick={() => setIsOpen(false)}
                                                className="flex items-center justify-center bg-primary text-white py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-lg shadow-primary/20"
                                            >
                                                Join Now
                                            </Link>
                                        </div>
                                    )}
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div >
        </nav >
    );
};

export default Navbar;
