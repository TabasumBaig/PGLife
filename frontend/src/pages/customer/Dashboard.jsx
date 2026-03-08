import { useState, useEffect } from 'react';
import axios from 'axios';
import { Home, Utensils, Ticket, Bell, Calendar, User, CheckCircle, XCircle, Loader, Trash2, Sparkles, ChevronRight, LayoutDashboard, Activity, IndianRupee, Info, LogOut, Plus, Star, MapPin, Users, Shield, Wifi, Car, Tv, Snowflake, Dumbbell, Zap, Video as VideoIcon, AlertTriangle, Clock, Hospital, Bus, Train, ShoppingBag, Building, Pill, CreditCard, Filter, X, Search } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import DummyPaymentModal from '../../components/DummyPaymentModal';

const GENDER_CONFIG = { male: { icon: '♂', label: 'Male Only', cls: 'bg-blue-100 text-blue-700 border-blue-200' }, female: { icon: '♀', label: 'Female Only', cls: 'bg-pink-100 text-pink-700 border-pink-200' }, coed: { icon: '⚥', label: 'Co-Ed', cls: 'bg-purple-100 text-purple-700 border-purple-200' } };
const SERVICE_ICONS = { hospital: Hospital, bus_stop: Bus, railway: Train, mall: ShoppingBag, school: Building, pharmacy: Pill, atm: CreditCard, gym: Dumbbell, restaurant: Utensils, airport: Building };
const AMENITY_ICONS = { WiFi: Wifi, AC: Snowflake, Parking: Car, TV: Tv, Gym: Dumbbell, 'Power Backup': Zap, CCTV: Shield, Laundry: Activity, Fridge: Home, Geyser: Zap, Cleaning: Sparkles, Cooking: Utensils };
const LOCATIONS = ['All', 'Hyderabad', 'Bangalore', 'Chennai', 'Kakinada'];
const LOCATION_SUGGESTIONS = [
    { area: 'Uppal', city: 'Hyderabad', state: 'Telangana', icon: '🏙️' },
    { area: 'LB Nagar', city: 'Hyderabad', state: 'Telangana', icon: '🏙️' },
    { area: 'Koramangala', city: 'Bangalore', state: 'Karnataka', icon: '🌳' },
    { area: 'T Nagar', city: 'Chennai', state: 'Tamil Nadu', icon: '🌊' },
    { area: 'Surya Rao Peta', city: 'Kakinada', state: 'Andhra Pradesh', icon: '🏖️' }
];

const Dashboard = () => {
    const [activeTab, setActiveTab] = useState('overview');
    const [loading, setLoading] = useState(true);
    const [dashboardData, setDashboardData] = useState(null);
    const [rooms, setRooms] = useState([]);
    const [messes, setMesses] = useState([]);
    const [tickets, setTickets] = useState([]);
    const [announcements, setAnnouncements] = useState([]);
    const [newTicket, setNewTicket] = useState({ title: '', description: '', priority: 'normal' });
    const [replyText, setReplyText] = useState({});
    const [newReview, setNewReview] = useState({ title: '', comment: '', rating: 5 });
    const [paymentModalOpen, setPaymentModalOpen] = useState(false);
    const [paymentDetails, setPaymentDetails] = useState({ amount: 0, type: '', itemId: '' });
    const [rentStatus, setRentStatus] = useState([]);
    const [filters, setFilters] = useState({ city: 'All', sharing: '', gender: '', minPrice: '', maxPrice: '' });
    const [showFilters, setShowFilters] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [showSuggestions, setShowSuggestions] = useState(false);

    const matchedSuggestions = LOCATION_SUGGESTIONS.filter(l =>
        searchQuery.trim() === '' || l.area.toLowerCase().includes(searchQuery.toLowerCase()) || l.city.toLowerCase().includes(searchQuery.toLowerCase()) || l.state.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const getConfig = () => ({ headers: { Authorization: `Bearer ${JSON.parse(localStorage.getItem('userInfo')).token}` } });

    const fetchDashboardData = async () => {
        try {
            const config = getConfig();
            const [dashRes, roomsRes, messRes, ticketsRes, announceRes, rentRes] = await Promise.all([
                axios.get('/api/dashboard', config), axios.get('/api/rooms', config),
                axios.get('/api/messes', config), axios.get('/api/tickets', config),
                axios.get('/api/announcements', config), axios.get('/api/rent-status', config).catch(() => ({ data: [] }))
            ]);
            setDashboardData(dashRes.data); setRooms(roomsRes.data); setMesses(messRes.data);
            setTickets(ticketsRes.data); setAnnouncements(announceRes.data); setRentStatus(rentRes.data);
            setLoading(false);
        } catch (error) { console.error(error); setLoading(false); }
    };

    useEffect(() => { fetchDashboardData(); }, []);

    const initiateRoomPayment = (room) => { setPaymentDetails({ amount: room.price, type: 'room', itemId: room._id }); setPaymentModalOpen(true); };
    const initiateMessPayment = (mess) => { setPaymentDetails({ amount: mess.price, type: 'mess', itemId: mess._id }); setPaymentModalOpen(true); };
    const handlePaymentSuccess = async (transactionId) => { setPaymentModalOpen(false); if (paymentDetails.type === 'room') await bookRoom(paymentDetails.itemId, transactionId); else if (paymentDetails.type === 'mess') await bookMess(paymentDetails.itemId, transactionId); };

    const bookRoom = async (roomId, transactionId) => {
        try { await axios.post('/api/bookings/room', { roomId, transactionId }, getConfig()); fetchDashboardData(); alert('Room booked! Confirmation email sent to your registered email.'); }
        catch (error) { alert(error.response.data.message); }
    };
    const bookMess = async (messId, transactionId) => {
        try { await axios.post('/api/bookings/mess', { messId, transactionId }, getConfig()); fetchDashboardData(); alert('Mess booking request sent!'); }
        catch (error) { alert(error.response.data.message); }
    };
    const createTicket = async (e) => {
        e.preventDefault();
        try { await axios.post('/api/tickets', newTicket, getConfig()); setNewTicket({ title: '', description: '', priority: 'normal' }); fetchDashboardData(); alert('Ticket created!'); }
        catch (error) { alert(error.response.data.message); }
    };
    const deleteTicket = async (id) => { try { await axios.delete(`/api/tickets/${id}`, getConfig()); fetchDashboardData(); } catch (error) { alert(error.response.data.message); } };
    const replyTicket = async (id) => {
        if (!replyText[id]?.trim()) return;
        try { await axios.post(`/api/tickets/${id}/reply`, { description: replyText[id] }, getConfig()); setReplyText({ ...replyText, [id]: '' }); fetchDashboardData(); }
        catch (error) { alert(error.response?.data?.message || 'Error'); }
    };
    const submitReview = async (e) => {
        e.preventDefault();
        try { await axios.post('/api/reviews', newReview, getConfig()); setNewReview({ title: '', comment: '', rating: 5 }); alert('Review submitted!'); setActiveTab('overview'); }
        catch (error) { alert(error.response?.data?.message || 'Error'); }
    };

    const filteredRooms = rooms.filter(r => {
        if (filters.city !== 'All' && r.location?.city !== filters.city) return false;
        if (filters.sharing && r.sharing !== Number(filters.sharing)) return false;
        if (filters.gender && r.gender !== filters.gender) return false;
        if (filters.minPrice && r.price < Number(filters.minPrice)) return false;
        if (filters.maxPrice && r.price > Number(filters.maxPrice)) return false;
        if (searchQuery.trim()) {
            const q = searchQuery.toLowerCase();
            const matchesSearch = (r.location?.area || '').toLowerCase().includes(q) || (r.location?.city || '').toLowerCase().includes(q) || (r.location?.state || '').toLowerCase().includes(q) || (r.name || '').toLowerCase().includes(q) || (r.ownerName || '').toLowerCase().includes(q);
            if (!matchesSearch) return false;
        }
        return true;
    });

    if (loading) return (
        <div className="flex flex-col justify-center items-center h-[80vh] space-y-4">
            <motion.div animate={{ rotate: 360, scale: [1, 1.2, 1] }} transition={{ rotate: { duration: 2, repeat: Infinity, ease: "linear" }, scale: { duration: 1, repeat: Infinity } }} className="p-4 bg-primary/10 rounded-full"><Loader className="text-primary w-12 h-12" /></motion.div>
            <p className="text-slate-400 font-black uppercase tracking-[0.2em] animate-pulse">Initializing Portal</p>
        </div>
    );

    const renderContent = () => {
        switch (activeTab) {
            case 'overview': return (
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-10">
                    <h2 className="text-3xl font-black text-slate-800 tracking-tight">Welcome Back, <span className="text-primary">{JSON.parse(localStorage.getItem('userInfo'))?.username}!</span></h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <motion.div whileHover={{ y: -5 }} className="glass-card p-8 bg-gradient-to-br from-white to-primary/5">
                            <div className="flex justify-between items-center mb-6"><h3 className="text-xs font-black text-slate-600 uppercase tracking-widest">Living Status</h3><div className="p-3 bg-primary/10 text-primary rounded-2xl"><Home size={24} /></div></div>
                            {dashboardData?.roomBooking ? (<div className="space-y-4"><p className="text-3xl font-black text-slate-900">{dashboardData.roomBooking.room?.name || 'Room'}</p><p className="text-xs font-bold text-slate-600 mt-1 uppercase">Allocated Accommodation</p>
                                {dashboardData.roomBooking.room?.location?.city && <p className="text-sm text-slate-500 flex items-center"><MapPin size={14} className="mr-1" />{dashboardData.roomBooking.room.location.area}, {dashboardData.roomBooking.room.location.city}</p>}
                                <div className={`inline-flex items-center px-4 py-2 rounded-full text-xs font-black uppercase tracking-widest border ${dashboardData.roomBooking.status === 'approved' ? 'bg-success/10 text-success border-success/20' : dashboardData.roomBooking.status === 'cancelled' ? 'bg-danger/10 text-danger border-danger/20' : 'bg-warning/10 text-warning border-warning/20'}`}><Activity size={12} className="mr-2" />{dashboardData.roomBooking.status}</div></div>
                            ) : (<div className="py-4"><p className="text-slate-400 font-bold italic">No active room subscription found.</p><button onClick={() => setActiveTab('rooms')} className="mt-4 text-xs font-black text-primary uppercase tracking-widest flex items-center hover:translate-x-1 transition-transform">Explore Rooms <ChevronRight size={14} className="ml-1" /></button></div>)}
                        </motion.div>
                        <motion.div whileHover={{ y: -5 }} className="glass-card p-8 bg-gradient-to-br from-white to-secondary/5">
                            <div className="flex justify-between items-center mb-6"><h3 className="text-xs font-black text-slate-600 uppercase tracking-widest">Dining Plan</h3><div className="p-3 bg-secondary/10 text-secondary rounded-2xl"><Utensils size={24} /></div></div>
                            {dashboardData?.messBooking ? (<div className="space-y-4"><p className="text-3xl font-black text-slate-900">{dashboardData.messBooking.mess?.name || 'Mess Plan'}</p><div className={`inline-flex items-center px-4 py-2 rounded-full text-xs font-black uppercase tracking-widest border ${dashboardData.messBooking.status === 'approved' ? 'bg-success/10 text-success border-success/20' : 'bg-warning/10 text-warning border-warning/20'}`}><Activity size={12} className="mr-2" />{dashboardData.messBooking.status}</div></div>
                            ) : (<div className="py-4"><p className="text-slate-400 font-bold italic">No active dining plan selected.</p><button onClick={() => setActiveTab('mess')} className="mt-4 text-xs font-black text-secondary uppercase tracking-widest flex items-center hover:translate-x-1 transition-transform">View Menu <ChevronRight size={14} className="ml-1" /></button></div>)}
                        </motion.div>
                    </div>
                    {/* Rent Alert */}
                    {rentStatus.filter(r => !r.isPaid).length > 0 && (
                        <div className="glass-card p-6 border-l-4 border-danger bg-gradient-to-r from-danger/5 to-white">
                            <div className="flex items-center space-x-3 mb-4"><AlertTriangle className="text-danger" size={24} /><h3 className="text-lg font-black text-danger">Rent Payment Due</h3></div>
                            {rentStatus.filter(r => !r.isPaid).map(r => (<div key={r._id} className="flex justify-between items-center bg-white p-4 rounded-xl border border-slate-100 mb-2">
                                <div><p className="font-bold text-slate-800">{r.month}</p><p className="text-sm text-slate-500">Due: {new Date(r.dueDate).toLocaleDateString('en-IN')}</p></div>
                                <div className="text-right"><p className="text-xl font-black text-slate-900">₹{r.amount}</p>{r.currentPenalty > 0 && <p className="text-sm font-bold text-danger">+ ₹{r.currentPenalty} penalty ({r.daysOverdue}d overdue)</p>}</div>
                            </div>))}
                        </div>
                    )}
                    {/* Announcements */}
                    <div className="glass-card p-8 overflow-hidden relative">
                        <div className="flex items-center space-x-3 mb-8"><div className="p-2 bg-warning/10 text-warning rounded-xl"><Bell size={20} /></div><h3 className="text-lg font-black text-slate-800">Recent Broadcasts</h3></div>
                        {announcements.length > 0 ? (<div className="space-y-6">{announcements.slice(0, 3).map((ann, i) => (<motion.div key={ann._id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.1 }} className="group flex space-x-4 border-l-2 border-slate-100 pl-6 pb-6 last:pb-0"><div className="flex-1 space-y-1"><h4 className="font-black text-slate-800 group-hover:text-warning transition-colors">{ann.title}</h4><p className="text-sm text-slate-500 font-medium">{ann.description}</p></div></motion.div>))}<button onClick={() => setActiveTab('announcements')} className="w-full py-4 mt-2 border-t border-slate-50 text-[10px] font-black text-slate-400 uppercase tracking-widest hover:text-warning transition-colors">View All</button></div>
                        ) : (<div className="py-12 flex flex-col items-center text-slate-300 space-y-4"><Activity size={48} className="opacity-20" /><p className="font-bold italic">No new announcements.</p></div>)}
                    </div>
                </motion.div>
            );
            case 'rooms': return (
                <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="space-y-8">
                    <div className="flex items-center justify-between"><h2 className="text-3xl font-black text-slate-800 tracking-tight">Luxury Spaces</h2>
                        <button onClick={() => setShowFilters(!showFilters)} className={`flex items-center space-x-2 px-5 py-3 rounded-2xl font-black text-xs uppercase tracking-widest transition-all ${showFilters ? 'bg-primary text-white shadow-lg shadow-primary/20' : 'bg-white text-slate-600 border border-slate-200 hover:border-primary'}`}><Filter size={16} /><span>Filters</span></button>
                    </div>
                    {/* Search Bar */}
                    <div className="relative">
                        <div className="glass-card flex items-center px-5 py-3 space-x-3">
                            <Search size={20} className="text-slate-400" />
                            <input type="text" placeholder="Search by location, area, room or owner name..." className="flex-1 bg-transparent outline-none text-slate-800 font-medium placeholder:text-slate-400" value={searchQuery}
                                onChange={e => { setSearchQuery(e.target.value); setShowSuggestions(true); }}
                                onFocus={() => setShowSuggestions(true)}
                                onBlur={() => setTimeout(() => setShowSuggestions(false), 200)} />
                            {searchQuery && <button onClick={() => { setSearchQuery(''); setFilters({ ...filters, city: 'All' }); }} className="text-slate-400 hover:text-danger transition-colors"><X size={18} /></button>}
                        </div>
                        {/* Suggestions Dropdown */}
                        <AnimatePresence>{showSuggestions && matchedSuggestions.length > 0 && (
                            <motion.div initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -5 }} className="absolute top-full left-0 right-0 mt-2 glass-card p-2 z-30 shadow-xl">
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-3 py-2">📍 Available Locations</p>
                                {matchedSuggestions.map((loc, i) => (
                                    <button key={i} onMouseDown={e => e.preventDefault()} onClick={() => { setSearchQuery(`${loc.area}, ${loc.city}`); setFilters({ ...filters, city: loc.city }); setShowSuggestions(false); }}
                                        className="w-full flex items-center space-x-3 px-3 py-3 rounded-xl hover:bg-primary/5 transition-colors text-left group">
                                        <span className="text-xl">{loc.icon}</span>
                                        <div className="flex-1">
                                            <p className="font-bold text-slate-800 group-hover:text-primary transition-colors">{loc.area}, <span className="text-slate-500">{loc.city}</span></p>
                                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{loc.state}</p>
                                        </div>
                                        <MapPin size={14} className="text-slate-300 group-hover:text-primary transition-colors" />
                                    </button>
                                ))}
                            </motion.div>
                        )}</AnimatePresence>
                    </div>
                    {/* Filter Bar */}
                    <AnimatePresence>{showFilters && (
                        <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="glass-card p-6 overflow-hidden">
                            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                                <div className="space-y-1"><label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Location</label>
                                    <select className="input-styled w-full text-sm" value={filters.city} onChange={e => setFilters({ ...filters, city: e.target.value })}>{LOCATIONS.map(l => <option key={l} value={l}>{l}</option>)}</select></div>
                                <div className="space-y-1"><label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Sharing</label>
                                    <select className="input-styled w-full text-sm" value={filters.sharing} onChange={e => setFilters({ ...filters, sharing: e.target.value })}><option value="">Any</option>{[1, 2, 3, 4].map(s => <option key={s} value={s}>{s}-Share</option>)}</select></div>
                                <div className="space-y-1"><label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Gender</label>
                                    <select className="input-styled w-full text-sm" value={filters.gender} onChange={e => setFilters({ ...filters, gender: e.target.value })}><option value="">Any</option><option value="male">♂ Male</option><option value="female">♀ Female</option><option value="coed">⚥ Co-Ed</option></select></div>
                                <div className="space-y-1"><label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Min ₹</label><input type="number" placeholder="3000" className="input-styled w-full text-sm" value={filters.minPrice} onChange={e => setFilters({ ...filters, minPrice: e.target.value })} /></div>
                                <div className="space-y-1"><label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Max ₹</label><input type="number" placeholder="15000" className="input-styled w-full text-sm" value={filters.maxPrice} onChange={e => setFilters({ ...filters, maxPrice: e.target.value })} /></div>
                            </div>
                            <div className="flex justify-between items-center mt-4 pt-4 border-t border-slate-100">
                                <p className="text-xs font-bold text-slate-500">{filteredRooms.length} rooms found</p>
                                <button onClick={() => setFilters({ city: 'All', sharing: '', gender: '', minPrice: '', maxPrice: '' })} className="text-xs font-black text-danger uppercase tracking-widest flex items-center"><X size={14} className="mr-1" />Clear</button>
                            </div>
                        </motion.div>
                    )}</AnimatePresence>
                    {/* Room Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        {filteredRooms.map((room, i) => (
                            <motion.div key={room._id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="glass-card hover:border-primary/20 transition-all duration-300 overflow-hidden group">
                                {/* Icon Header */}
                                <div className="h-36 overflow-hidden relative bg-gradient-to-br from-primary/80 via-accent/70 to-secondary/60 flex items-center justify-center">
                                    <Home size={48} className="text-white/30 group-hover:scale-110 transition-transform duration-500" />
                                    <div className="absolute top-3 left-3 flex space-x-2">{(() => { const gc = GENDER_CONFIG[room.gender] || GENDER_CONFIG.coed; return <span className={`px-3 py-1 rounded-full text-xs font-black border ${gc.cls}`}>{gc.icon} {gc.label}</span>; })()}
                                        {room.sharing && <span className="px-3 py-1 rounded-full text-xs font-black bg-white/90 text-slate-700 border border-slate-200"><Users size={12} className="inline mr-1" />{room.sharing}-Share</span>}</div>
                                    {room.videoUrl && <a href={room.videoUrl} target="_blank" rel="noreferrer" className="absolute bottom-3 right-3 px-3 py-1.5 rounded-full text-xs font-bold bg-black/60 text-white flex items-center hover:bg-black/80 transition-colors"><VideoIcon size={14} className="mr-1" />Video Tour</a>}
                                </div>
                                <div className="p-6">
                                    <div className="flex justify-between items-start mb-2"><h3 className="text-xl font-black text-slate-900 group-hover:text-primary transition-colors">{room.name}</h3>
                                        <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border ${room.status === 'Available' ? 'bg-success/10 text-success border-success/20' : 'bg-danger/10 text-danger border-danger/20'}`}>{room.status}</span></div>
                                    {room.location?.city && <p className="text-sm text-slate-500 flex items-center mb-3"><MapPin size={14} className="mr-1 text-primary" />{room.location.area}, {room.location.city}, {room.location.state}</p>}

                                    <p className="text-slate-500 font-medium mb-4 leading-relaxed italic line-clamp-2 text-sm">"{room.description}"</p>
                                    {room.ownerName && (
                                        <div className="mb-4 bg-slate-50 p-3 rounded-xl border border-slate-200 flex justify-between items-center">
                                            <div className="flex items-center text-xs font-black text-black">
                                                <div className="w-6 h-6 rounded-full bg-primary/10 text-primary flex items-center justify-center mr-2"><User size={12} /></div>
                                                {room.ownerName}
                                            </div>
                                            <span className="text-[11px] font-bold font-mono text-black bg-white px-2 py-1 rounded-lg border border-slate-200">{room.ownerContact}</span>
                                        </div>
                                    )}
                                    {/* Amenities */}
                                    {room.amenities?.length > 0 && (<div className="flex flex-wrap gap-1.5 mb-4">{room.amenities.map((a, idx) => { const Icon = AMENITY_ICONS[a] || Sparkles; return <span key={idx} className="flex items-center text-[10px] font-bold bg-slate-50 text-slate-600 px-2.5 py-1 rounded-lg border border-slate-100"><Icon size={10} className="mr-1" />{a}</span>; })}</div>)}
                                    {/* Nearby Services */}
                                    {room.nearbyServices?.length > 0 && (<div className="flex flex-wrap gap-1.5 mb-4">{room.nearbyServices.slice(0, 4).map((s, idx) => { const Icon = SERVICE_ICONS[s.type] || MapPin; return <span key={idx} className="flex items-center text-[10px] font-bold bg-emerald-50 text-emerald-700 px-2.5 py-1 rounded-lg border border-emerald-100"><Icon size={10} className="mr-1" />{s.name} ({s.distance})</span>; })}</div>)}
                                    <div className="flex items-center space-x-4 mb-4"><div className="flex-1 bg-slate-50 rounded-xl p-3 border border-slate-100"><p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-0.5">Size</p><p className="text-sm font-black text-slate-800">{room.size} SQFT</p></div>
                                        <div className="flex-1 bg-slate-50 rounded-xl p-3 border border-slate-100"><p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-0.5">Bathroom</p><p className="text-sm font-black text-slate-800">{room.attachedBathroom ? 'Attached' : 'Common'}</p></div></div>
                                    <div className="flex justify-between items-center pt-2">
                                        <div><p className="text-2xl font-black text-slate-900">₹{room.price}</p><p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">per month</p></div>
                                        <button onClick={() => initiateRoomPayment(room)} disabled={dashboardData?.roomBooking || room.status !== 'Available'} className={`px-6 py-3 rounded-2xl font-black uppercase tracking-widest text-[10px] transition-all ${dashboardData?.roomBooking || room.status !== 'Available' ? 'bg-slate-100 text-slate-400 cursor-not-allowed' : 'btn-gradient shadow-primary/20'}`}>
                                            {dashboardData?.roomBooking ? 'Active Booking' : room.status !== 'Available' ? 'Room Full' : <span className="flex items-center">Book Now <ChevronRight size={14} className="ml-1" /></span>}</button>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </motion.div>
            );
            case 'mess': return (
                <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-10">
                    <h2 className="text-3xl font-black text-slate-800 tracking-tight">Gourmet Dining</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        {messes.map((mess, i) => (
                            <motion.div key={mess._id} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.1 }} className="glass-card hover:border-secondary/20 transition-all duration-300 flex flex-col group">
                                <div className="p-8 flex-1"><div className="flex justify-between items-start mb-6"><h3 className="text-2xl font-black text-slate-900 group-hover:text-secondary transition-colors">{mess.name}</h3><div className="p-2 bg-secondary/10 text-secondary rounded-xl"><Utensils size={18} /></div></div>
                                    <p className="text-slate-500 font-medium mb-6 italic">"{mess.description}"</p>
                                    {mess.menu?.length > 0 && (<div className="bg-slate-50 p-5 rounded-2xl mb-8 border border-slate-100"><p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Chef's Special</p><div className="flex flex-wrap gap-2">{mess.menu.map((item, idx) => <span key={idx} className="text-[10px] font-bold bg-white text-slate-600 px-3 py-1 rounded-lg border border-slate-100 shadow-sm">{item}</span>)}</div></div>)}</div>
                                <div className="p-8 pt-0 flex justify-between items-center"><div><p className="text-2xl font-black text-slate-900">₹{mess.price}</p><p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">per month</p></div>
                                    <button onClick={() => initiateMessPayment(mess)} disabled={dashboardData?.messBooking || mess.status !== 'Active'} className={`px-6 py-3 rounded-2xl font-black uppercase tracking-widest text-[10px] transition-all ${dashboardData?.messBooking || mess.status !== 'Active' ? 'bg-slate-100 text-slate-400 cursor-not-allowed' : 'bg-gradient-to-r from-secondary to-accent text-white shadow-secondary/20 hover:scale-105 active:scale-95'}`}>
                                        {dashboardData?.messBooking ? 'Subscribed' : mess.status !== 'Active' ? 'Inactive' : <span className="flex items-center">Activate <Plus size={14} className="ml-1" /></span>}</button></div>
                            </motion.div>
                        ))}
                    </div>
                </motion.div>
            );
            case 'tickets': return (
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-10">
                    <h2 className="text-3xl font-black text-slate-800 tracking-tight">Help & Support</h2>
                    <div className="glass-card p-10 bg-gradient-to-br from-white to-indigo-50/30">
                        <div className="flex items-center space-x-3 mb-8"><div className="p-3 bg-indigo-100 text-indigo-600 rounded-2xl"><Info size={24} /></div><h3 className="text-xl font-black text-slate-800">Raise a Complaint</h3></div>
                        <form onSubmit={createTicket} className="space-y-6">
                            <div className="space-y-2"><label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Subject</label><input type="text" placeholder="What can we help you with?" className="input-styled w-full" value={newTicket.title} onChange={e => setNewTicket({ ...newTicket, title: e.target.value })} required /></div>
                            <div className="space-y-2"><label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Details</label><textarea placeholder="Provide more information..." className="input-styled w-full min-h-[100px]" rows="3" value={newTicket.description} onChange={e => setNewTicket({ ...newTicket, description: e.target.value })} required /></div>
                            {/* Priority Toggle */}
                            <div className="space-y-2">
                                <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Priority Level</label>
                                <div className="flex space-x-3">
                                    <button type="button" onClick={() => setNewTicket({ ...newTicket, priority: 'normal' })} className={`flex-1 py-3 rounded-xl font-black text-sm uppercase tracking-wider transition-all border ${newTicket.priority === 'normal' ? 'bg-success/10 text-success border-success/30 shadow-sm' : 'bg-white text-slate-400 border-slate-200 hover:border-success/30'}`}><Clock size={16} className="inline mr-2" />Normal</button>
                                    <button type="button" onClick={() => setNewTicket({ ...newTicket, priority: 'urgent' })} className={`flex-1 py-3 rounded-xl font-black text-sm uppercase tracking-wider transition-all border ${newTicket.priority === 'urgent' ? 'bg-danger/10 text-danger border-danger/30 shadow-sm animate-pulse' : 'bg-white text-slate-400 border-slate-200 hover:border-danger/30'}`}><AlertTriangle size={16} className="inline mr-2" />Urgent</button>
                                </div>
                            </div>
                            <div className="flex justify-end"><button type="submit" className="px-10 py-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl font-black uppercase tracking-widest text-[10px] shadow-xl shadow-indigo-200 flex items-center"><Sparkles size={16} className="mr-2" />Send Request</button></div>
                        </form>
                    </div>
                    <div className="space-y-6"><h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Request History</h3>
                        {tickets.length === 0 ? <div className="py-20 text-center border-2 border-dashed border-slate-100 rounded-3xl"><p className="text-slate-300 font-bold italic text-sm">No support logs found.</p></div>
                            : tickets.map((ticket, i) => (
                                <motion.div key={ticket._id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }} className="glass-card p-8 group hover:border-indigo-200 transition-all">
                                    <div className="flex justify-between items-start mb-6"><div className="space-y-1"><h4 className="text-xl font-black text-slate-900 group-hover:text-indigo-600 transition-colors">{ticket.title}</h4><div className="flex items-center space-x-2 text-[10px] font-black text-slate-400 uppercase tracking-widest"><span>#{ticket._id.slice(-6)}</span><span className="opacity-20">•</span><span>{new Date(ticket.createdAt).toLocaleDateString()}</span></div></div>
                                        <div className="flex items-center space-x-2">
                                            {/* Priority Badge */}
                                            <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border ${ticket.priority === 'urgent' ? 'bg-danger/10 text-danger border-danger/20 animate-pulse' : 'bg-slate-100 text-slate-500 border-slate-200'}`}>{ticket.priority === 'urgent' ? '🔴 URGENT' : '🟢 Normal'}</span>
                                            <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border ${ticket.status === 'closed' ? 'bg-slate-100 text-slate-500 border-slate-200' : 'bg-success/10 text-success border-success/20'}`}>{ticket.status}</span>
                                            <button onClick={() => deleteTicket(ticket._id)} className="w-10 h-10 flex items-center justify-center text-slate-300 hover:text-danger hover:bg-danger/5 rounded-xl transition-all"><Trash2 size={18} /></button>
                                        </div>
                                    </div>
                                    <p className="text-slate-600 font-medium bg-slate-50/50 p-6 rounded-2xl border border-slate-100 italic">"{ticket.description}"</p>
                                    {ticket.replies?.length > 0 && (<div className="mt-8 space-y-4"><p className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center mb-4"><Activity size={12} className="mr-2 text-indigo-500" />Resolution Trace</p>
                                        {ticket.replies.map((reply, idx) => {
                                            const isMe = (typeof reply.user === 'object' && reply.user?._id === ticket.user) || reply.user === ticket.user; return (
                                                <div key={idx} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}><div className={`p-4 rounded-2xl max-w-[85%] ${isMe ? 'bg-indigo-600 text-white rounded-tr-none' : 'bg-slate-100 text-slate-800 rounded-tl-none border border-slate-200'}`}><p className="text-sm font-bold">{reply.description}</p></div><p className={`text-[9px] font-black uppercase tracking-widest mt-1 ${isMe ? 'text-indigo-400' : 'text-slate-400'}`}>{isMe ? 'You' : 'Management'}</p></div>);
                                        })}</div>)}
                                    {ticket.status !== 'closed' && (<div className="mt-6 pt-6 border-t border-slate-100 flex flex-col sm:flex-row gap-3"><input type="text" placeholder="Add a reply..." className="input-styled flex-1" value={replyText[ticket._id] || ''} onChange={e => setReplyText({ ...replyText, [ticket._id]: e.target.value })} />
                                        <button onClick={() => replyTicket(ticket._id)} className="px-6 py-3 bg-gradient-to-r from-indigo-500 to-indigo-600 text-white rounded-xl font-black uppercase tracking-widest text-[10px] shadow-md shadow-indigo-500/20 shrink-0">Send Reply</button></div>)}
                                </motion.div>
                            ))}
                    </div>
                </motion.div>
            );
            case 'rentStatus': return (
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
                    <h2 className="text-3xl font-black text-slate-800 tracking-tight">Rent & Payments</h2>
                    {rentStatus.length === 0 ? <div className="py-20 text-center glass-card"><IndianRupee size={48} className="mx-auto mb-4 text-slate-200" /><p className="text-slate-400 font-bold italic">No rent records found.</p></div>
                        : <div className="space-y-4">{rentStatus.map((r, i) => (
                            <motion.div key={r._id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className={`glass-card p-6 border-l-4 ${r.isPaid ? 'border-success' : r.currentPenalty > 0 ? 'border-danger' : 'border-warning'}`}>
                                <div className="flex justify-between items-center">
                                    <div><h4 className="text-lg font-black text-slate-800">{r.month}</h4><p className="text-sm text-slate-500">Due: {new Date(r.dueDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</p>{r.roomBooking?.room && <p className="text-xs text-slate-400 mt-1">Room: {r.roomBooking.room.name}</p>}</div>
                                    <div className="text-right">
                                        <p className="text-2xl font-black text-slate-900">₹{r.amount}</p>
                                        {r.currentPenalty > 0 && <p className="text-sm font-bold text-danger">+ ₹{r.currentPenalty} penalty</p>}
                                        {r.currentPenalty > 0 && <p className="text-lg font-black text-danger mt-1">Total: ₹{r.amount + r.currentPenalty}</p>}
                                        <span className={`inline-block mt-2 px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border ${r.isPaid ? 'bg-success/10 text-success border-success/20' : r.currentPenalty > 0 ? 'bg-danger/10 text-danger border-danger/20 animate-pulse' : 'bg-warning/10 text-warning border-warning/20'}`}>{r.isPaid ? '✅ PAID' : r.currentPenalty > 0 ? `🚨 OVERDUE (${r.daysOverdue}d)` : '⏳ PENDING'}</span>
                                        {r.emailSent && <p className="text-[10px] text-slate-400 mt-1">📧 Reminder sent</p>}
                                    </div>
                                </div>
                            </motion.div>
                        ))}</div>}
                </motion.div>
            );
            case 'announcements': return (
                <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="space-y-10">
                    <h2 className="text-3xl font-black text-slate-800 tracking-tight">Announcements</h2>
                    <div className="space-y-6 relative before:absolute before:left-8 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-100">
                        {announcements.length === 0 ? <div className="ml-16 py-20 text-slate-300 font-bold italic">No broadcasts found.</div>
                            : announcements.map((ann, i) => (
                                <motion.div key={ann._id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.1 }} className="relative pl-16 group">
                                    <div className="absolute left-[30px] top-6 w-4 h-4 rounded-full bg-white border-4 border-warning shadow-sm z-10 group-hover:scale-125 transition-transform"></div>
                                    <div className="glass-card p-10 group-hover:border-warning/20 transition-all"><div className="flex items-center space-x-3 mb-4"><span className="bg-warning/10 text-warning text-[10px] font-black px-2 py-0.5 rounded border border-warning/20 uppercase tracking-widest">ALERT</span><h3 className="text-2xl font-black text-slate-900 group-hover:text-warning transition-colors">{ann.title}</h3></div>
                                        <p className="text-slate-500 font-medium text-lg mb-8">{ann.description}</p><div className="flex items-center space-x-3 pt-6 border-t border-slate-50 text-slate-400"><Calendar size={14} /><span className="text-[10px] font-black uppercase tracking-widest">{new Date(ann.createdAt).toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' })}</span></div></div>
                                </motion.div>
                            ))}
                    </div>
                </motion.div>
            );
            case 'reviews': return (
                <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="space-y-10">
                    <h2 className="text-3xl font-black text-slate-800 tracking-tight">Share Your Experience</h2>
                    <div className="glass-card p-10 bg-gradient-to-br from-white to-warning/5">
                        <div className="flex items-center space-x-3 mb-8"><div className="p-3 bg-warning/10 text-warning rounded-2xl"><Star size={24} className="fill-warning" /></div><h3 className="text-xl font-black text-slate-800">Write a Review</h3></div>
                        <form onSubmit={submitReview} className="space-y-6">
                            <div className="space-y-2"><label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Rating</label><div className="flex space-x-2">{[1, 2, 3, 4, 5].map(star => <button type="button" key={star} onClick={() => setNewReview({ ...newReview, rating: star })} className={`p-2 rounded-xl transition-all ${newReview.rating >= star ? 'bg-warning/10' : 'bg-slate-50 hover:bg-slate-100'}`}><Star size={24} className={newReview.rating >= star ? 'text-warning fill-warning' : 'text-slate-300'} /></button>)}</div></div>
                            <div className="space-y-2"><label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Title</label><input type="text" placeholder="Sum up your experience..." className="input-styled w-full" value={newReview.title} onChange={e => setNewReview({ ...newReview, title: e.target.value })} required /></div>
                            <div className="space-y-2"><label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Feedback</label><textarea placeholder="What did you like?" className="input-styled w-full min-h-[100px]" rows="3" value={newReview.comment} onChange={e => setNewReview({ ...newReview, comment: e.target.value })} required /></div>
                            <div className="flex justify-end"><button type="submit" className="px-10 py-4 bg-gradient-to-r from-warning to-orange-400 text-white rounded-2xl font-black uppercase tracking-widest text-[10px] shadow-xl shadow-warning/20 flex items-center hover:scale-105 active:scale-95"><Sparkles size={16} className="mr-2" />Submit Review</button></div>
                        </form>
                    </div>
                </motion.div>
            );
            default: return null;
        }
    };

    return (
        <div className="pb-20">
            <div className="flex flex-col lg:flex-row gap-10 items-start">
                <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="w-full lg:w-80 lg:sticky lg:top-24 z-20">
                    <div className="glass-card p-6 overflow-hidden relative group">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full -mr-16 -mt-16 blur-3xl group-hover:bg-primary/10 transition-colors duration-500"></div>
                        <div className="flex items-center space-x-4 mb-10 p-2">
                            <div className="relative"><div className="w-14 h-14 rounded-3xl bg-gradient-to-tr from-primary to-indigo-600 flex items-center justify-center text-white shadow-xl shadow-primary/20 transform rotate-3"><User size={28} /></div><div className="absolute -bottom-1 -right-1 w-5 h-5 bg-success rounded-full border-4 border-white"></div></div>
                            <div><h3 className="font-black text-slate-800 text-lg leading-tight">{JSON.parse(localStorage.getItem('userInfo'))?.username}</h3><p className="text-[10px] font-black text-primary uppercase tracking-[0.2em] mt-1">Platinum Resident</p></div>
                        </div>
                        <nav className="space-y-2">
                            {[{ id: 'overview', label: 'Dashboard', icon: LayoutDashboard, color: 'primary' }, { id: 'rooms', label: 'Living Spaces', icon: Home, color: 'indigo-500' }, { id: 'mess', label: 'Dining Hall', icon: Utensils, color: 'secondary' }, { id: 'tickets', label: 'Concierge', icon: Ticket, color: 'indigo-600' }, { id: 'rentStatus', label: 'Rent & Payments', icon: IndianRupee, color: 'success' }, { id: 'announcements', label: 'Announcements', icon: Bell, color: 'warning' }, { id: 'reviews', label: 'Rate Us', icon: Star, color: 'warning' }]
                                .map(item => (
                                    <button key={item.id} onClick={() => setActiveTab(item.id)} className={`w-full group flex items-center space-x-3 px-5 py-4 rounded-2xl transition-all duration-300 relative overflow-hidden ${activeTab === item.id ? 'bg-slate-900 text-white shadow-2xl shadow-slate-200' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'}`}>
                                        {activeTab === item.id && <motion.div layoutId="nav-bg-customer" className="absolute inset-0 bg-slate-900 -z-10" />}
                                        <item.icon size={20} className={`transition-colors duration-300 ${activeTab === item.id ? 'text-white' : `text-${item.color} group-hover:scale-110`}`} />
                                        <span className="text-xs font-black uppercase tracking-widest">{item.label}</span>
                                        {activeTab === item.id && <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="absolute right-4 w-1.5 h-1.5 bg-primary rounded-full" />}
                                    </button>
                                ))}
                        </nav>
                        <div className="mt-10 pt-8 border-t border-slate-50"><button onClick={() => { localStorage.removeItem('userInfo'); window.location.href = '/login'; }} className="w-full flex items-center space-x-4 px-5 py-4 rounded-2xl text-slate-400 hover:text-danger hover:bg-danger/5 transition-all duration-300 group"><LogOut className="w-5 h-5 group-hover:-translate-x-1 transition-transform" /><span className="font-bold text-xs uppercase tracking-widest">Sign Out</span></button></div>
                    </div>
                </motion.div>
                <main className="flex-1 w-full min-w-0">
                    <AnimatePresence mode="wait"><motion.div key={activeTab} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.2 }}>{renderContent()}</motion.div></AnimatePresence>
                </main>
            </div>
            <DummyPaymentModal isOpen={paymentModalOpen} onClose={() => setPaymentModalOpen(false)} amount={paymentDetails.amount} itemType={paymentDetails.type} itemId={paymentDetails.itemId} onSuccess={handlePaymentSuccess} />
        </div>
    );
};

export default Dashboard;
