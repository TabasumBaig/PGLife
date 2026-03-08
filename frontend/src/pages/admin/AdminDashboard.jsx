import { useState, useEffect } from 'react';
import axios from 'axios';
import { Home, Utensils, Ticket, Bell, Loader, Check, X, Trash2, Users, IndianRupee, Activity, LogOut, ChevronRight, LayoutDashboard, Sparkles, Plus, Info, Star, MapPin, TrendingUp, AlertTriangle, Clock, Send } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { LOCATIONS, ALL_AMENITIES, SERVICE_TYPES, GENDER_CONFIG, SimpleBarChart, GaugeChart } from './AdminHelpers';

const AdminDashboard = () => {
    const [activeTab, setActiveTab] = useState('overview');
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState(null);
    const [bookings, setBookings] = useState({ roomBookings: [], messBookings: [] });
    const [tickets, setTickets] = useState([]);
    const [announcements, setAnnouncements] = useState([]);
    const [replyText, setReplyText] = useState({});
    const [newAnnouncement, setNewAnnouncement] = useState({ title: '', description: '' });
    const [rooms, setRooms] = useState([]);
    const [messes, setMesses] = useState([]);
    const [reviews, setReviews] = useState([]);
    const [rentReminders, setRentReminders] = useState([]);
    const [dynamicPricing, setDynamicPricing] = useState([]);
    const [newRoom, setNewRoom] = useState({ name: '', size: '', attachedBathroom: false, status: 'Available', price: '', description: '', location: { area: '', city: '', state: '' }, sharing: 1, gender: 'coed', amenities: [], images: [''], videoUrl: '', nearbyServices: [{ name: '', type: 'hospital', distance: '' }], ownerName: '', ownerContact: '' });
    const [newMess, setNewMess] = useState({ name: '', description: '', status: 'Active', price: '', menu: '' });
    const [newReminder, setNewReminder] = useState({ userId: '', roomBookingId: '', amount: '', dueDate: '', month: '', penaltyRate: 2 });

    const gc = () => ({ headers: { Authorization: `Bearer ${JSON.parse(localStorage.getItem('userInfo')).token}` } });

    const fetchData = async () => {
        try {
            const c = gc();
            const [sR, bR, tR, aR, rmR, msR, rvR, rrR, dpR] = await Promise.all([
                axios.get('/api/admin/dashboard', c), axios.get('/api/admin/bookings', c),
                axios.get('/api/admin/tickets', c), axios.get('/api/announcements', c),
                axios.get('/api/rooms', c), axios.get('/api/messes', c),
                axios.get('/api/admin/reviews', c),
                axios.get('/api/admin/rent-reminders', c).catch(() => ({ data: [] })),
                axios.get('/api/admin/dynamic-pricing', c).catch(() => ({ data: [] }))
            ]);
            setStats(sR.data); setBookings(bR.data); setTickets(tR.data); setAnnouncements(aR.data);
            setRooms(rmR.data); setMesses(msR.data); setReviews(rvR.data);
            setRentReminders(rrR.data); setDynamicPricing(dpR.data); setLoading(false);
        } catch (e) { console.error(e); setLoading(false); }
    };
    useEffect(() => { fetchData(); }, []);

    const updateRoomStatus = async (id, status) => { try { await axios.put(`/api/admin/bookings/room/${id}`, { status }, gc()); fetchData(); } catch (e) { console.error(e); } };
    const updateMessStatus = async (id, status) => { try { await axios.put(`/api/admin/bookings/mess/${id}`, { status }, gc()); fetchData(); } catch (e) { console.error(e); } };
    const replyTicket = async (id) => { if (!replyText[id]?.trim()) return; try { await axios.post(`/api/admin/tickets/${id}/reply`, { description: replyText[id] }, gc()); setReplyText({ ...replyText, [id]: '' }); fetchData(); } catch (e) { console.error(e); } };
    const closeTicket = async (id) => { try { await axios.put(`/api/admin/tickets/${id}/close`, {}, gc()); fetchData(); } catch (e) { console.error(e); } };
    const createAnnouncement = async (e) => { e.preventDefault(); try { await axios.post('/api/admin/announcements', newAnnouncement, gc()); setNewAnnouncement({ title: '', description: '' }); fetchData(); } catch (e) { console.error(e); } };
    const deleteAnnouncement = async (id) => { try { await axios.delete(`/api/admin/announcements/${id}`, gc()); fetchData(); } catch (e) { console.error(e); } };
    const deleteRoom = async (id) => { if (window.confirm('Delete this room?')) { try { await axios.delete(`/api/admin/rooms/${id}`, gc()); fetchData(); } catch (e) { console.error(e); } } };
    const deleteMess = async (id) => { if (window.confirm('Delete this mess?')) { try { await axios.delete(`/api/admin/mess/${id}`, gc()); fetchData(); } catch (e) { console.error(e); } } };
    const deleteReview = async (id) => { if (window.confirm('Delete?')) { try { await axios.delete(`/api/admin/reviews/${id}`, gc()); fetchData(); } catch (e) { console.error(e); } } };

    const createRoom = async (e) => {
        e.preventDefault();
        try {
            const data = { ...newRoom, images: newRoom.images.filter(u => u.trim()), nearbyServices: newRoom.nearbyServices.filter(s => s.name.trim()) };
            await axios.post('/api/admin/rooms', data, gc());
            setNewRoom({ name: '', size: '', attachedBathroom: false, status: 'Available', price: '', description: '', location: { area: '', city: '', state: '' }, sharing: 1, gender: 'coed', amenities: [], images: [''], videoUrl: '', nearbyServices: [{ name: '', type: 'hospital', distance: '' }], ownerName: '', ownerContact: '' });
            fetchData(); alert('Room added!');
        } catch (e) { console.error(e); alert('Failed'); }
    };
    const createMess = async (e) => {
        e.preventDefault();
        try { const d = { ...newMess, menu: newMess.menu.split(',').map(i => i.trim()) }; await axios.post('/api/admin/mess', d, gc()); setNewMess({ name: '', description: '', status: 'Active', price: '', menu: '' }); fetchData(); alert('Mess added!'); } catch (e) { console.error(e); alert('Failed'); }
    };
    const createRentReminder = async (e) => {
        e.preventDefault();
        try { await axios.post('/api/admin/rent-reminders', newReminder, gc()); setNewReminder({ userId: '', roomBookingId: '', amount: '', dueDate: '', month: '', penaltyRate: 2 }); fetchData(); alert('Reminder created & email sent!'); } catch (e) { console.error(e); alert('Failed'); }
    };
    const sendNotification = async (id) => { try { await axios.post(`/api/admin/rent-reminders/${id}/notify`, {}, gc()); fetchData(); alert('Email notification sent!'); } catch (e) { console.error(e); } };
    const applyPrice = async (id, price) => { try { await axios.put(`/api/admin/dynamic-pricing/${id}/apply`, { suggestedPrice: price }, gc()); fetchData(); alert('Price updated!'); } catch (e) { console.error(e); } };

    if (loading) return (<div className="flex flex-col justify-center items-center h-screen bg-slate-50"><motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: "linear" }} className="mb-4"><Loader className="text-primary w-12 h-12" /></motion.div><p className="text-slate-500 font-medium animate-pulse">Loading Dashboard...</p></div>);

    const renderContent = () => {
        switch (activeTab) {
            case 'overview': return (
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-8 p-1">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        {[{ label: 'Total Users', value: stats?.totalUsers, icon: Users, gradient: 'from-indigo-500 to-blue-500' },
                        { label: 'Est. Revenue', value: `₹${stats?.totalRevenue}`, icon: IndianRupee, gradient: 'from-emerald-500 to-teal-500' },
                        { label: 'Total Bookings', value: stats?.totalBookings, icon: Activity, gradient: 'from-purple-500 to-pink-500' },
                        { label: 'Open Tickets', value: `${stats?.openTickets} (${stats?.urgentTickets || 0} urgent)`, icon: Ticket, gradient: 'from-rose-500 to-orange-500' }
                        ].map((s, i) => (
                            <motion.div key={i} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.1 }} whileHover={{ y: -5 }} className="bg-white p-6 rounded-3xl shadow-premium border border-slate-100 flex items-center space-x-5 overflow-hidden relative group">
                                <div className={`p-4 bg-gradient-to-br ${s.gradient} text-white rounded-2xl shadow-lg`}><s.icon size={24} /></div>
                                <div><p className="text-sm text-slate-500 font-semibold">{s.label}</p><h3 className="text-2xl font-black text-slate-900">{s.value}</h3></div>
                            </motion.div>
                        ))}
                    </div>
                    {/* Visualizations */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 lg:col-span-2">
                            <SimpleBarChart data={Object.entries(stats?.revenueByLocation || {}).map(([name, value]) => ({ name, value }))} label="Revenue by Location" color="#6366f1" />
                        </div>
                        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col items-center justify-center">
                            <GaugeChart value={stats?.occupancyRate || 0} label="Occupancy Rate" />
                        </div>
                        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 lg:col-span-2">
                            <SimpleBarChart data={(stats?.monthlyBookings || []).map(m => ({ name: m.month, value: m.count }))} label="Monthly Bookings Trend" color="#10b981" />
                        </div>
                        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                            <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-4">Gender Distribution</p>
                            {Object.entries(stats?.genderDistribution || {}).map(([g, count]) => {
                                const cfg = GENDER_CONFIG[g]; return (
                                    <div key={g} className="flex items-center justify-between py-2">
                                        <span className={`px-3 py-1 rounded-full text-xs font-black border ${cfg?.cls || ''}`}>{cfg?.icon} {cfg?.label}</span>
                                        <span className="text-lg font-black text-slate-800">{count} rooms</span>
                                    </div>
                                )
                            })}
                            <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-sm"><span className="text-slate-500 font-bold">Pending Rent</span><span className="font-black text-danger">{stats?.pendingRent || 0}</span></div>
                        </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100"><h3 className="text-lg font-bold text-gray-800 mb-4">Quick Actions</h3><div className="space-y-3">
                            <button onClick={() => setActiveTab('announcements')} className="w-full text-left p-3 hover:bg-gray-50 rounded-lg flex items-center transition"><Bell size={18} className="mr-3 text-yellow-500" />Post Announcement</button>
                            <button onClick={() => setActiveTab('bookings')} className="w-full text-left p-3 hover:bg-gray-50 rounded-lg flex items-center transition"><Check size={18} className="mr-3 text-green-500" />Approve Bookings</button>
                            <button onClick={() => setActiveTab('dynamicPricing')} className="w-full text-left p-3 hover:bg-gray-50 rounded-lg flex items-center transition"><TrendingUp size={18} className="mr-3 text-indigo-500" />Dynamic Pricing</button></div></div>
                        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100"><h3 className="text-lg font-bold text-gray-800 mb-4">System Status</h3><div className="flex items-center space-x-2 text-green-600 bg-green-50 px-4 py-2 rounded-lg inline-block"><div className="w-2 h-2 rounded-full bg-green-600 animate-pulse"></div><span className="font-medium text-sm">System Operational</span></div><p className="mt-4 text-sm text-gray-500">Database connected. All services running.</p></div>
                    </div>
                </motion.div>
            );
            case 'bookings': return (
                <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-8">
                    {[{ title: 'Room Bookings', data: bookings.roomBookings, icon: Home, color: 'primary', nameField: 'room', updateFn: updateRoomStatus },
                    { title: 'Mess Subscriptions', data: bookings.messBookings, icon: Utensils, color: 'secondary', nameField: 'mess', updateFn: updateMessStatus }
                    ].map(section => (
                        <div key={section.title} className="glass-card overflow-hidden">
                            <div className={`bg-gradient-to-r from-${section.color}/5 to-accent/5 p-6 border-b border-slate-100 flex items-center justify-between`}><h3 className="text-xl font-black text-slate-800 flex items-center"><div className={`p-2 bg-${section.color}/10 text-${section.color} rounded-lg mr-3`}><section.icon size={20} /></div>{section.title}</h3><span className="bg-white/50 px-3 py-1 rounded-full text-xs font-bold text-slate-500 border border-white">{section.data.length} Requests</span></div>
                            <div className="overflow-x-auto"><table className="min-w-full"><thead><tr className="text-slate-600 text-xs font-black uppercase tracking-wider text-left bg-slate-100/50"><th className="py-4 px-8">Resident</th><th className="py-4 px-8">{section.nameField === 'room' ? 'Room' : 'Plan'}</th><th className="py-4 px-8">Status</th><th className="py-4 px-8">Payment</th><th className="py-4 px-8 text-right">Actions</th></tr></thead>
                                <tbody className="divide-y divide-slate-100">{section.data.length === 0 ? <tr><td colSpan="5" className="text-center py-12 text-slate-400 italic">No bookings yet.</td></tr> : section.data.map(b => (
                                    <tr key={b._id} className="hover:bg-slate-50/50 transition-colors"><td className="py-5 px-8 font-bold text-slate-700">{b.user?.username}</td><td className="py-5 px-8 text-slate-500">{b[section.nameField]?.name}</td>
                                        <td className="py-5 px-8"><span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase border ${b.status === 'approved' ? 'bg-success/10 text-success border-success/20' : b.status === 'cancelled' ? 'bg-danger/10 text-danger border-danger/20' : 'bg-warning/10 text-warning border-warning/20'}`}>{b.status}</span></td>
                                        <td className="py-5 px-8"><span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase border ${b.paymentStatus === 'Paid' ? 'bg-success/10 text-success border-success/20' : 'bg-warning/10 text-warning border-warning/20'}`}>{b.paymentStatus || 'Pending'}</span></td>
                                        <td className="py-5 px-8 text-right">{b.status === 'pending' && <div className="flex justify-end space-x-2"><button onClick={() => section.updateFn(b._id, 'approved')} className="w-10 h-10 flex items-center justify-center bg-white text-success border border-slate-100 rounded-xl hover:bg-success hover:text-white shadow-sm transition-all"><Check size={18} /></button><button onClick={() => section.updateFn(b._id, 'cancelled')} className="w-10 h-10 flex items-center justify-center bg-white text-danger border border-slate-100 rounded-xl hover:bg-danger hover:text-white shadow-sm transition-all"><X size={18} /></button></div>}</td></tr>))}</tbody></table></div>
                        </div>
                    ))}
                </motion.div>
            );
            case 'tickets': return (
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
                    <div className="flex items-center justify-between mb-4"><h2 className="text-2xl font-black text-slate-800">Support Desk</h2><div className="px-4 py-2 bg-success/10 text-success rounded-xl text-xs font-bold border border-success/20 flex items-center"><div className="w-2 h-2 bg-success rounded-full mr-2 animate-pulse"></div>Live Queue</div></div>
                    {tickets.length === 0 ? <div className="text-center py-20 bg-white rounded-3xl border-2 border-dashed border-slate-200"><Ticket size={32} className="mx-auto mb-4 text-slate-300" /><p className="text-slate-400 font-bold">Inbox empty!</p></div>
                        : tickets.map((t, i) => (
                            <motion.div key={t._id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="glass-card p-8 group hover:border-primary/20 transition-all">
                                <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
                                    <div className="flex items-center space-x-4"><div className={`p-3 rounded-2xl ${t.priority === 'urgent' ? 'bg-danger/10 text-danger animate-pulse' : t.status === 'closed' ? 'bg-slate-100 text-slate-400' : 'bg-primary/10 text-primary'}`}><Ticket size={24} /></div>
                                        <div><h4 className="font-black text-slate-900 text-lg">{t.title}</h4><p className="text-xs text-slate-400 mt-1 font-bold uppercase tracking-widest">From: <span className="text-primary">{t.user?.username}</span> • {new Date(t.createdAt).toLocaleDateString()}</p></div></div>
                                    <div className="flex items-center space-x-2">
                                        <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase border ${t.priority === 'urgent' ? 'bg-danger/10 text-danger border-danger/20 animate-pulse' : 'bg-slate-100 text-slate-500 border-slate-200'}`}>{t.priority === 'urgent' ? '🔴 URGENT' : '🟢 Normal'}</span>
                                        <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase border ${t.status === 'closed' ? 'bg-slate-50 text-slate-400 border-slate-200' : 'bg-success/10 text-success border-success/20'}`}>{t.status}</span>
                                    </div>
                                </div>
                                <p className="text-slate-600 mb-6 bg-slate-50/80 p-5 rounded-2xl text-sm border border-slate-100">{t.description}</p>
                                {t.replies?.length > 0 && <div className="space-y-3 mb-6">{t.replies.map((r, idx) => { const isC = (typeof r.user === 'object' && r.user?._id === t.user?._id) || r.user === t.user?._id; return (<div key={idx} className={`flex space-x-3 items-start ${isC ? '' : 'flex-row-reverse space-x-reverse'}`}><div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-black ${isC ? 'bg-slate-200 text-slate-500' : 'bg-primary/20 text-primary'}`}>{isC ? 'C' : 'A'}</div><div className={`px-4 py-3 rounded-2xl text-sm ${isC ? 'bg-slate-50 border border-slate-100 rounded-tl-none' : 'bg-primary/10 border border-primary/20 rounded-tr-none'}`}><span className={`font-bold mr-2 ${isC ? 'text-slate-500' : 'text-primary'}`}>{isC ? t.user?.username + ':' : 'Admin:'}</span>{r.description}</div></div>); })}</div>}
                                {t.status !== 'closed' && <div className="flex flex-col sm:flex-row gap-3"><input type="text" placeholder="Type reply..." className="input-styled flex-1" value={replyText[t._id] || ''} onChange={e => setReplyText({ ...replyText, [t._id]: e.target.value })} /><button onClick={() => replyTicket(t._id)} className="btn-gradient px-6 shadow-lg shadow-primary/20 flex items-center justify-center shrink-0"><Sparkles className="w-4 h-4 mr-2" />Reply</button><button onClick={() => closeTicket(t._id)} className="px-6 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl shrink-0 flex items-center"><X className="w-4 h-4 mr-2" />Close</button></div>}
                            </motion.div>
                        ))}
                </motion.div>
            );
            case 'manageRooms': return (
                <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="space-y-8">
                    <h2 className="text-2xl font-black text-slate-800">Room Management</h2>
                    <div className="glass-card p-8">
                        <div className="flex items-center space-x-3 mb-8"><div className="p-2 bg-primary/10 text-primary rounded-xl"><Plus size={20} /></div><h3 className="text-lg font-black text-slate-800">Add New Room</h3></div>
                        <form onSubmit={createRoom} className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div className="space-y-1"><label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Room Name</label><input type="text" className="input-styled w-full" value={newRoom.name} onChange={e => setNewRoom({ ...newRoom, name: e.target.value })} required /></div>
                                <div className="space-y-1"><label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Size (sqft)</label><input type="number" className="input-styled w-full" value={newRoom.size} onChange={e => setNewRoom({ ...newRoom, size: e.target.value })} required /></div>
                                <div className="space-y-1"><label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Price ₹/mo</label><input type="number" className="input-styled w-full" value={newRoom.price} onChange={e => setNewRoom({ ...newRoom, price: e.target.value })} required /></div>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-1"><label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Owner Name</label><input type="text" placeholder="e.g. Ramesh Reddy" className="input-styled w-full" value={newRoom.ownerName} onChange={e => setNewRoom({ ...newRoom, ownerName: e.target.value })} required /></div>
                                <div className="space-y-1"><label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Owner Contact</label><input type="text" placeholder="e.g. +91 9876543210" className="input-styled w-full" value={newRoom.ownerContact} onChange={e => setNewRoom({ ...newRoom, ownerContact: e.target.value })} required /></div>
                            </div>
                            {/* Location */}
                            <div><p className="text-xs font-black text-slate-500 uppercase tracking-widest mb-2 flex items-center"><MapPin size={14} className="mr-1" />Location</p>
                                <div className="grid grid-cols-3 gap-4">
                                    <select className="input-styled" value={`${newRoom.location.area}|${newRoom.location.city}|${newRoom.location.state}`} onChange={e => { const [a, c, s] = e.target.value.split('|'); setNewRoom({ ...newRoom, location: { area: a, city: c, state: s } }); }}>
                                        <option value="||">Select Location</option>{LOCATIONS.map((l, i) => <option key={i} value={`${l.area}|${l.city}|${l.state}`}>{l.area}, {l.city}</option>)}</select>
                                    <select className="input-styled" value={newRoom.status} onChange={e => setNewRoom({ ...newRoom, status: e.target.value })}><option value="Available">Available</option><option value="Full">Full</option><option value="Maintenance">Maintenance</option></select>
                                    <label className="flex items-center space-x-2 cursor-pointer"><input type="checkbox" checked={newRoom.attachedBathroom} onChange={e => setNewRoom({ ...newRoom, attachedBathroom: e.target.checked })} className="w-5 h-5 rounded" /><span className="text-sm font-bold text-slate-600">Attached Bath</span></label>
                                </div></div>
                            {/* Sharing & Gender */}
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-1"><label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Sharing Type</label>
                                    <div className="flex space-x-2">{[1, 2, 3, 4].map(s => <button type="button" key={s} onClick={() => setNewRoom({ ...newRoom, sharing: s })} className={`flex-1 py-3 rounded-xl font-black text-sm border transition-all ${newRoom.sharing === s ? 'bg-primary text-white border-primary' : 'bg-white text-slate-400 border-slate-200'}`}>{s}-Share</button>)}</div></div>
                                <div className="space-y-1"><label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Gender</label>
                                    <div className="flex space-x-2">{Object.entries(GENDER_CONFIG).map(([k, v]) => <button type="button" key={k} onClick={() => setNewRoom({ ...newRoom, gender: k })} className={`flex-1 py-3 rounded-xl font-black text-sm border transition-all ${newRoom.gender === k ? v.cls + ' shadow-sm' : 'bg-white text-slate-400 border-slate-200'}`}>{v.icon} {v.label}</button>)}</div></div>
                            </div>
                            {/* Amenities */}
                            <div><label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Amenities</label>
                                <div className="flex flex-wrap gap-2 mt-2">{ALL_AMENITIES.map(a => <button type="button" key={a} onClick={() => { const am = newRoom.amenities.includes(a) ? newRoom.amenities.filter(x => x !== a) : [...newRoom.amenities, a]; setNewRoom({ ...newRoom, amenities: am }); }} className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all ${newRoom.amenities.includes(a) ? 'bg-primary/10 text-primary border-primary/20' : 'bg-white text-slate-400 border-slate-200'}`}>{a}</button>)}</div></div>
                            {/* Images */}
                            <div><label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Image URLs</label>
                                {newRoom.images.map((img, idx) => <div key={idx} className="flex gap-2 mt-2"><input type="url" placeholder="https://..." className="input-styled flex-1" value={img} onChange={e => { const imgs = [...newRoom.images]; imgs[idx] = e.target.value; setNewRoom({ ...newRoom, images: imgs }); }} />{idx === newRoom.images.length - 1 && <button type="button" onClick={() => setNewRoom({ ...newRoom, images: [...newRoom.images, ''] })} className="px-3 py-2 bg-primary/10 text-primary rounded-xl"><Plus size={16} /></button>}</div>)}
                                <div className="mt-2"><label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Video URL</label><input type="url" placeholder="https://youtube.com/..." className="input-styled w-full mt-1" value={newRoom.videoUrl} onChange={e => setNewRoom({ ...newRoom, videoUrl: e.target.value })} /></div></div>
                            {/* Nearby Services */}
                            <div><label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Nearby Services</label>
                                {newRoom.nearbyServices.map((s, idx) => <div key={idx} className="grid grid-cols-3 gap-2 mt-2"><input type="text" placeholder="Name" className="input-styled" value={s.name} onChange={e => { const ns = [...newRoom.nearbyServices]; ns[idx].name = e.target.value; setNewRoom({ ...newRoom, nearbyServices: ns }); }} />
                                    <select className="input-styled" value={s.type} onChange={e => { const ns = [...newRoom.nearbyServices]; ns[idx].type = e.target.value; setNewRoom({ ...newRoom, nearbyServices: ns }); }}>{SERVICE_TYPES.map(t => <option key={t} value={t}>{t.replace('_', ' ')}</option>)}</select>
                                    <input type="text" placeholder="Distance" className="input-styled" value={s.distance} onChange={e => { const ns = [...newRoom.nearbyServices]; ns[idx].distance = e.target.value; setNewRoom({ ...newRoom, nearbyServices: ns }); }} /></div>)}
                                <button type="button" onClick={() => setNewRoom({ ...newRoom, nearbyServices: [...newRoom.nearbyServices, { name: '', type: 'hospital', distance: '' }] })} className="mt-2 text-xs font-bold text-primary flex items-center"><Plus size={14} className="mr-1" />Add Service</button></div>
                            <div><label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Description</label><textarea rows="2" className="input-styled w-full mt-1" value={newRoom.description} onChange={e => setNewRoom({ ...newRoom, description: e.target.value })} required /></div>
                            <button type="submit" className="btn-gradient w-full md:w-auto px-12 py-4 shadow-xl shadow-primary/20 flex items-center"><Sparkles className="w-5 h-5 mr-2" />Create Room</button>
                        </form>
                    </div>
                    {/* Room List */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">{rooms.map((r, i) => {
                        const gc2 = GENDER_CONFIG[r.gender] || GENDER_CONFIG.coed;
                        return (<motion.div key={r._id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }} className="glass-card hover:border-primary/20 transition-all overflow-hidden group">
                            <div className="h-24 bg-gradient-to-br from-primary/70 via-accent/60 to-secondary/50 flex items-center justify-center"><Home size={32} className="text-white/30" /></div>
                            <div className="p-5"><div className="flex justify-between items-start mb-2"><div><h3 className="text-lg font-black text-slate-900">{r.name}</h3><div className="flex items-center flex-wrap gap-1 mt-1">
                                <span className={`px-2 py-0.5 rounded-full text-[10px] font-black border ${gc2.cls}`}>{gc2.icon} {gc2.label}</span>
                                <span className="px-2 py-0.5 bg-slate-100 text-[10px] font-black text-slate-500 rounded border border-slate-200">{r.sharing}-Share</span>
                                {r.location?.city && <span className="px-2 py-0.5 bg-indigo-50 text-[10px] font-black text-indigo-600 rounded border border-indigo-100 flex items-center"><MapPin size={8} className="mr-0.5" />{r.location.area}, {r.location.city}</span>}
                            </div></div><div className="text-right"><span className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase border ${r.status === 'Available' ? 'bg-success/10 text-success border-success/20' : 'bg-danger/10 text-danger border-danger/20'}`}>{r.status}</span><p className="text-xl font-black text-slate-900 mt-1">₹{r.price}<span className="text-xs text-slate-400">/mo</span></p></div></div>
                                {r.ownerName && <div className="mb-3 p-2 bg-slate-50 border border-slate-100 rounded-lg flex justify-between items-center text-xs">
                                    <div className="flex items-center text-black font-black"><User size={12} className="mr-1 text-slate-400" />{r.ownerName}</div>
                                    <span className="font-mono font-black text-black">{r.ownerContact}</span>
                                </div>}
                                {r.amenities?.length > 0 && <div className="flex flex-wrap gap-1 mb-3">{r.amenities.slice(0, 5).map((a, idx) => <span key={idx} className="text-[9px] font-bold bg-slate-50 text-slate-500 px-2 py-0.5 rounded border border-slate-100">{a}</span>)}{r.amenities.length > 5 && <span className="text-[9px] text-slate-400">+{r.amenities.length - 5}</span>}</div>}
                                <div className="flex justify-end pt-3 border-t border-slate-100"><button onClick={() => deleteRoom(r._id)} className="w-8 h-8 flex items-center justify-center text-slate-400 bg-slate-50 hover:bg-danger hover:text-white rounded-lg transition-all"><Trash2 size={14} /></button></div></div></motion.div>);
                    })}</div>
                </motion.div>
            );
            case 'manageMess': return (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
                    <h2 className="text-2xl font-black text-slate-800">Dietary Services</h2>
                    <div className="glass-card p-8 bg-gradient-to-br from-white to-secondary/5">
                        <div className="flex items-center space-x-3 mb-6"><div className="p-2 bg-secondary/10 text-secondary rounded-xl"><Utensils size={20} /></div><h3 className="text-lg font-black text-slate-800">Add Dining Plan</h3></div>
                        <form onSubmit={createMess} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                            <div className="lg:col-span-2 space-y-1"><label className="text-[10px] font-black text-slate-400 uppercase">Plan Name</label><input type="text" className="input-styled w-full" value={newMess.name} onChange={e => setNewMess({ ...newMess, name: e.target.value })} required /></div>
                            <div className="space-y-1"><label className="text-[10px] font-black text-slate-400 uppercase">Price ₹/mo</label><input type="number" className="input-styled w-full" value={newMess.price} onChange={e => setNewMess({ ...newMess, price: e.target.value })} required /></div>
                            <div className="space-y-1"><label className="text-[10px] font-black text-slate-400 uppercase">Status</label><select className="input-styled w-full" value={newMess.status} onChange={e => setNewMess({ ...newMess, status: e.target.value })}><option value="Active">Active</option><option value="Inactive">Inactive</option></select></div>
                            <div className="lg:col-span-4 space-y-1"><label className="text-[10px] font-black text-slate-400 uppercase">Menu (comma separated)</label><input type="text" className="input-styled w-full" value={newMess.menu} onChange={e => setNewMess({ ...newMess, menu: e.target.value })} /></div>
                            <div className="lg:col-span-4 space-y-1"><label className="text-[10px] font-black text-slate-400 uppercase">Description</label><textarea rows="2" className="input-styled w-full" value={newMess.description} onChange={e => setNewMess({ ...newMess, description: e.target.value })} required /></div>
                            <div className="lg:col-span-4 flex justify-end"><button type="submit" className="btn-gradient bg-gradient-to-r from-secondary to-accent px-10 py-3 shadow-xl shadow-secondary/20 flex items-center"><Plus className="w-4 h-4 mr-2" />Launch Plan</button></div>
                        </form>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">{messes.map((m, i) => (<motion.div key={m._id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.05 }} className="glass-card p-6 hover:border-secondary/20 transition-all">
                        <div className="flex justify-between items-start mb-3"><div><h3 className="text-xl font-black text-slate-900">{m.name}</h3><span className={`inline-block mt-1 px-2 py-0.5 rounded-full text-[10px] font-black uppercase border ${m.status === 'Active' ? 'bg-success/10 text-success border-success/20' : 'bg-danger/10 text-danger border-danger/20'}`}>{m.status}</span></div><p className="text-xl font-black text-slate-900">₹{m.price}<span className="text-xs text-slate-400">/mo</span></p></div>
                        <p className="text-slate-500 text-sm italic mb-4">"{m.description}"</p>
                        {m.menu?.length > 0 && <div className="flex flex-wrap gap-1.5 mb-4">{m.menu.map((item, idx) => <span key={idx} className="text-xs bg-white text-slate-700 font-bold px-2 py-1 rounded-lg border border-slate-100">{item}</span>)}</div>}
                        <div className="flex justify-end pt-3 border-t border-slate-100"><button onClick={() => deleteMess(m._id)} className="w-8 h-8 flex items-center justify-center text-slate-400 bg-slate-50 hover:bg-danger hover:text-white rounded-lg transition-all"><Trash2 size={14} /></button></div>
                    </motion.div>))}</div>
                </motion.div>
            );
            case 'announcements': return (
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
                    <h2 className="text-2xl font-black text-slate-800">Resident Communication</h2>
                    <div className="glass-card p-8 bg-gradient-to-br from-white to-warning/5">
                        <form onSubmit={createAnnouncement} className="space-y-4">
                            <div className="space-y-1"><label className="text-[10px] font-black text-slate-400 uppercase">Title</label><input type="text" className="input-styled w-full" value={newAnnouncement.title} onChange={e => setNewAnnouncement({ ...newAnnouncement, title: e.target.value })} required /></div>
                            <div className="space-y-1"><label className="text-[10px] font-black text-slate-400 uppercase">Message</label><textarea className="input-styled w-full" rows="3" value={newAnnouncement.description} onChange={e => setNewAnnouncement({ ...newAnnouncement, description: e.target.value })} required /></div>
                            <div className="flex justify-end"><button type="submit" className="btn-gradient bg-gradient-to-r from-warning to-orange-500 px-8 py-3 shadow-xl shadow-warning/20 flex items-center"><Bell size={16} className="mr-2" />Post</button></div>
                        </form>
                    </div>
                    <div className="space-y-4">{announcements.map(a => (<div key={a._id} className="glass-card p-6 flex justify-between items-start"><div><h3 className="font-black text-slate-900">{a.title}</h3><p className="text-sm text-slate-500 mt-1">{a.description}</p><p className="text-[10px] text-slate-400 uppercase tracking-widest mt-2">{new Date(a.createdAt).toLocaleDateString()}</p></div><button onClick={() => deleteAnnouncement(a._id)} className="text-slate-300 hover:text-danger"><Trash2 size={18} /></button></div>))}</div>
                </motion.div>
            );
            case 'reviews': return (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
                    <h2 className="text-2xl font-black text-slate-800">Review Management</h2>
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">{reviews.length === 0 ? <div className="col-span-2 text-center py-12 text-slate-400 italic glass-card">No reviews.</div> : reviews.map(r => (<div key={r._id} className="glass-card p-6">
                        <div className="flex justify-between items-start mb-3"><div className="flex space-x-0.5">{[...Array(5)].map((_, i) => <Star key={i} size={14} className={i < r.rating ? "text-warning fill-warning" : "text-slate-200"} />)}</div><span className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase border ${r.isPublic ? 'bg-success/10 text-success border-success/20' : 'bg-slate-100 text-slate-500'}`}>{r.isPublic ? 'Public' : 'Hidden'}</span></div>
                        <h4 className="font-black text-slate-900 mb-1">{r.title}</h4><p className="text-sm text-slate-600 italic mb-4">"{r.comment}"</p>
                        <div className="flex justify-between items-center pt-3 border-t border-slate-50"><span className="text-xs font-bold text-slate-800">{r.user?.username || 'Anon'}</span><button onClick={() => deleteReview(r._id)} className="text-slate-300 hover:text-danger"><Trash2 size={16} /></button></div>
                    </div>))}</div>
                </motion.div>
            );
            case 'dynamicPricing': return (
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
                    <div className="flex items-center justify-between"><h2 className="text-2xl font-black text-slate-800 flex items-center"><TrendingUp className="mr-3 text-primary" />Dynamic Pricing</h2></div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">{dynamicPricing.map((p, i) => (
                        <motion.div key={p._id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="glass-card p-6 hover:border-primary/20 transition-all">
                            <div className="flex justify-between items-start mb-4"><div><h3 className="text-lg font-black text-slate-900">{p.name}</h3>{p.location?.city && <p className="text-xs text-slate-500 flex items-center mt-1"><MapPin size={12} className="mr-1" />{p.location.area}, {p.location.city}</p>}</div>
                                <div className="flex items-center space-x-1">{[...Array(10)].map((_, i) => <div key={i} className={`w-2 h-4 rounded-sm ${i < p.demandScore ? 'bg-primary' : 'bg-slate-200'}`} />)}</div></div>
                            <div className="grid grid-cols-3 gap-3 mb-4">
                                <div className="bg-slate-50 p-3 rounded-xl text-center border border-slate-100"><p className="text-[9px] font-black text-slate-400 uppercase">Current</p><p className="text-lg font-black text-slate-900">₹{p.currentPrice}</p></div>
                                <div className="bg-slate-50 p-3 rounded-xl text-center border border-slate-100"><p className="text-[9px] font-black text-slate-400 uppercase">Base</p><p className="text-lg font-black text-slate-500">₹{p.basePrice}</p></div>
                                <div className={`p-3 rounded-xl text-center border ${p.priceDiff > 0 ? 'bg-success/10 border-success/20' : p.priceDiff < 0 ? 'bg-danger/10 border-danger/20' : 'bg-slate-50 border-slate-100'}`}><p className="text-[9px] font-black text-slate-400 uppercase">Suggested</p><p className={`text-lg font-black ${p.priceDiff > 0 ? 'text-success' : p.priceDiff < 0 ? 'text-danger' : 'text-slate-500'}`}>₹{p.suggestedPrice}</p></div>
                            </div>
                            <div className="flex justify-between items-center pt-3 border-t border-slate-100">
                                <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase border ${p.recommendation === 'Increase' ? 'bg-success/10 text-success border-success/20' : p.recommendation === 'Decrease' ? 'bg-danger/10 text-danger border-danger/20' : 'bg-slate-100 text-slate-500'}`}>{p.recommendation === 'Increase' ? '📈' : p.recommendation === 'Decrease' ? '📉' : '➡️'} {p.recommendation}</span>
                                {p.priceDiff !== 0 && <button onClick={() => applyPrice(p._id, p.suggestedPrice)} className="px-4 py-2 bg-primary text-white text-xs font-black uppercase rounded-xl hover:bg-primary-dark transition-colors shadow-sm">Apply ₹{p.suggestedPrice}</button>}
                            </div>
                        </motion.div>
                    ))}</div>
                </motion.div>
            );
            case 'rentManagement': return (
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
                    <h2 className="text-2xl font-black text-slate-800 flex items-center"><IndianRupee className="mr-3 text-success" />Rent Management</h2>
                    {/* Create Reminder Form */}
                    <div className="glass-card p-8">
                        <h3 className="text-lg font-black text-slate-800 mb-4">Create Rent Reminder</h3>
                        <form onSubmit={createRentReminder} className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div className="space-y-1"><label className="text-[10px] font-black text-slate-400 uppercase">User ID</label><select className="input-styled w-full" value={newReminder.userId} onChange={e => setNewReminder({ ...newReminder, userId: e.target.value })} required>
                                <option value="">Select Tenant</option>{bookings.roomBookings.filter(b => b.status === 'approved').map(b => <option key={b._id} value={b.user?._id}>{b.user?.username} — {b.room?.name}</option>)}</select></div>
                            <div className="space-y-1"><label className="text-[10px] font-black text-slate-400 uppercase">Booking ID</label><select className="input-styled w-full" value={newReminder.roomBookingId} onChange={e => setNewReminder({ ...newReminder, roomBookingId: e.target.value })} required>
                                <option value="">Select Booking</option>{bookings.roomBookings.filter(b => b.status === 'approved').map(b => <option key={b._id} value={b._id}>{b.user?.username} — {b.room?.name}</option>)}</select></div>
                            <div className="space-y-1"><label className="text-[10px] font-black text-slate-400 uppercase">Amount ₹</label><input type="number" className="input-styled w-full" value={newReminder.amount} onChange={e => setNewReminder({ ...newReminder, amount: e.target.value })} required /></div>
                            <div className="space-y-1"><label className="text-[10px] font-black text-slate-400 uppercase">Due Date</label><input type="date" className="input-styled w-full" value={newReminder.dueDate} onChange={e => setNewReminder({ ...newReminder, dueDate: e.target.value })} required /></div>
                            <div className="space-y-1"><label className="text-[10px] font-black text-slate-400 uppercase">Month Label</label><input type="text" placeholder="e.g. February 2026" className="input-styled w-full" value={newReminder.month} onChange={e => setNewReminder({ ...newReminder, month: e.target.value })} required /></div>
                            <div className="space-y-1"><label className="text-[10px] font-black text-slate-400 uppercase">Penalty Rate %/day</label><input type="number" className="input-styled w-full" value={newReminder.penaltyRate} onChange={e => setNewReminder({ ...newReminder, penaltyRate: e.target.value })} /></div>
                            <div className="md:col-span-3"><button type="submit" className="btn-gradient px-10 py-3 flex items-center"><Send className="w-4 h-4 mr-2" />Create & Send Email</button></div>
                        </form>
                    </div>
                    {/* Reminders List */}
                    <div className="space-y-4">{rentReminders.length === 0 ? <div className="py-12 text-center glass-card text-slate-400 italic">No rent records.</div>
                        : rentReminders.map(r => (
                            <div key={r._id} className={`glass-card p-6 border-l-4 ${r.isPaid ? 'border-success' : r.currentPenalty > 0 ? 'border-danger' : 'border-warning'}`}>
                                <div className="flex justify-between items-center">
                                    <div><h4 className="font-black text-slate-800">{r.user?.username}</h4><p className="text-sm text-slate-500">{r.month} — Due: {new Date(r.dueDate).toLocaleDateString('en-IN')}</p>{r.roomBooking?.room && <p className="text-xs text-slate-400">Room: {r.roomBooking.room.name}</p>}</div>
                                    <div className="flex items-center space-x-4">
                                        <div className="text-right"><p className="text-xl font-black text-slate-900">₹{r.amount}</p>{r.currentPenalty > 0 && <p className="text-sm font-bold text-danger">+ ₹{r.currentPenalty} penalty</p>}</div>
                                        <div className="flex flex-col space-y-2">
                                            <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase border ${r.isPaid ? 'bg-success/10 text-success border-success/20' : r.currentPenalty > 0 ? 'bg-danger/10 text-danger border-danger/20' : 'bg-warning/10 text-warning border-warning/20'}`}>{r.isPaid ? '✅ Paid' : r.currentPenalty > 0 ? '🚨 Overdue' : '⏳ Pending'}</span>
                                            {!r.isPaid && <button onClick={() => sendNotification(r._id)} className="px-3 py-1 bg-primary text-white text-[10px] font-black uppercase rounded-lg hover:bg-primary-dark transition-colors flex items-center justify-center"><Send size={10} className="mr-1" />Email</button>}
                                        </div>
                                    </div>
                                </div>
                                {r.emailSent && <p className="text-[10px] text-slate-400 mt-2">📧 {r.remindersSent} reminder(s) sent</p>}
                            </div>
                        ))}</div>
                </motion.div>
            );
            default: return null;
        }
    };

    const navItems = [
        { id: 'overview', label: 'Dashboard', icon: Activity }, { id: 'bookings', label: 'Bookings', icon: Home },
        { id: 'tickets', label: 'Tickets', icon: Ticket }, { id: 'manageRooms', label: 'Manage Rooms', icon: Home },
        { id: 'manageMess', label: 'Manage Mess', icon: Utensils }, { id: 'announcements', label: 'News Feed', icon: Bell },
        { id: 'reviews', label: 'Reviews', icon: Star }, { id: 'dynamicPricing', label: 'Dynamic Pricing', icon: TrendingUp },
        { id: 'rentManagement', label: 'Rent Manager', icon: IndianRupee }
    ];

    return (
        <div className="flex flex-col md:flex-row gap-8 min-h-screen bg-slate-50 p-4 md:p-8">
            <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="w-full md:w-80 flex-shrink-0">
                <div className="glass-card p-8 sticky top-8 flex flex-col h-fit">
                    <div className="mb-10 text-center"><div className="w-20 h-20 bg-gradient-to-tr from-primary to-accent rounded-3xl flex items-center justify-center mx-auto mb-4 shadow-xl shadow-primary/20 transform rotate-3"><LayoutDashboard className="text-white w-10 h-10" /></div><h3 className="font-black text-2xl text-slate-900">Admin Console</h3><p className="text-sm font-bold text-slate-400 mt-1 uppercase tracking-widest">PG Life v2.0</p></div>
                    <nav className="space-y-2 flex-grow">{navItems.map(item => (
                        <button key={item.id} onClick={() => setActiveTab(item.id)} className={`w-full flex items-center justify-between px-5 py-4 rounded-2xl transition-all duration-300 group ${activeTab === item.id ? 'bg-gradient-to-r from-primary to-accent text-white shadow-lg shadow-primary/25' : 'text-slate-500 hover:bg-white hover:text-primary hover:shadow-sm'}`}>
                            <div className="flex items-center space-x-4"><item.icon className="w-5 h-5 transition-transform group-hover:scale-110" /><span className="font-bold">{item.label}</span></div>
                            {activeTab === item.id && <motion.div layoutId="activeTabIndicator"><ChevronRight className="w-4 h-4 opacity-70" /></motion.div>}
                        </button>
                    ))}</nav>
                    <div className="mt-10 pt-8 border-t border-slate-100"><button onClick={() => { localStorage.removeItem('userInfo'); window.location.href = '/login'; }} className="w-full flex items-center space-x-4 px-5 py-4 rounded-2xl text-slate-400 hover:text-danger hover:bg-danger/5 transition-all group"><LogOut className="w-5 h-5 group-hover:-translate-x-1 transition-transform" /><span className="font-bold">Log Out</span></button></div>
                </div>
            </motion.div>
            <div className="flex-1 overflow-hidden"><AnimatePresence mode="wait"><motion.div key={activeTab} className="h-full">{renderContent()}</motion.div></AnimatePresence></div>
        </div>
    );
};

export default AdminDashboard;
