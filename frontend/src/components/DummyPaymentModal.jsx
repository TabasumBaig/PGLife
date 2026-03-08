import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { IndianRupee, CreditCard, Loader, CheckCircle, ShieldCheck } from 'lucide-react';
import axios from 'axios';

const DummyPaymentModal = ({ isOpen, onClose, amount, itemType, itemId, onSuccess }) => {
    const [processing, setProcessing] = useState(false);
    const [success, setSuccess] = useState(false);

    const handlePayment = async () => {
        setProcessing(true);
        try {
            const config = {
                headers: {
                    Authorization: `Bearer ${JSON.parse(localStorage.getItem('userInfo')).token}`,
                },
            };

            // Call the dummy backend endpoint
            const res = await axios.post('/api/payment/process', {
                amount,
                type: itemType,
                itemId
            }, config);

            setSuccess(true);
            setTimeout(() => {
                onSuccess(res.data.transactionId);
            }, 1500);

        } catch (error) {
            console.error('Payment Error', error);
            alert('Payment simulation failed');
            setProcessing(false);
        }
    };

    if (!isOpen) return null;

    return (
        <AnimatePresence>
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
                <motion.div
                    initial={{ opacity: 0, scale: 0.95, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: 20 }}
                    className="bg-white rounded-3xl w-full max-w-md overflow-hidden shadow-2xl shadow-indigo-500/10 border border-slate-100"
                >
                    <div className="bg-slate-50 p-6 text-center relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 rounded-full blur-3xl -mx-10 -my-10"></div>
                        <h2 className="text-xl font-black text-slate-800 tracking-tight">Complete Payment</h2>
                        <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mt-1">Simulated Gateway</p>
                    </div>

                    <div className="p-8">
                        {success ? (
                            <motion.div
                                initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                                className="flex flex-col items-center justify-center py-8 space-y-4"
                            >
                                <div className="w-20 h-20 bg-success/10 rounded-full flex items-center justify-center text-success">
                                    <CheckCircle size={40} />
                                </div>
                                <h3 className="text-2xl font-black text-slate-800">Payment Successful!</h3>
                                <p className="text-slate-500 font-medium">Redirecting to booking confirmation...</p>
                            </motion.div>
                        ) : (
                            <div className="space-y-8">
                                <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100 flex justify-between items-center">
                                    <div>
                                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Total Due</p>
                                        <p className="text-3xl font-black text-slate-900 tracking-tight flex items-center">
                                            <IndianRupee size={24} className="mr-1 text-slate-400" /> {amount}
                                        </p>
                                    </div>
                                    <div className="p-4 bg-indigo-50 text-indigo-600 rounded-2xl">
                                        <CreditCard size={28} />
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    <div className="flex items-center space-x-3 text-sm text-slate-600 font-medium p-3 bg-blue-50/50 rounded-xl border border-blue-100">
                                        <ShieldCheck size={18} className="text-blue-500" />
                                        <p>This is a simulated transaction. No real money will be deducted.</p>
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="space-y-2 col-span-2">
                                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Card Number (Dummy)</label>
                                            <input type="text" value="4111 1111 1111 1111" readOnly className="w-full bg-slate-50 border border-slate-200 text-slate-500 font-mono p-3 rounded-xl focus:outline-none" />
                                        </div>
                                    </div>
                                </div>

                                <div className="flex space-x-4 pt-4">
                                    <button
                                        onClick={onClose}
                                        disabled={processing}
                                        className="flex-1 py-4 font-black uppercase tracking-widest text-[10px] text-slate-500 hover:bg-slate-50 rounded-2xl transition-colors disabled:opacity-50"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        onClick={handlePayment}
                                        disabled={processing}
                                        className="flex-[2] py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-black uppercase tracking-widest text-[10px] rounded-2xl shadow-xl shadow-indigo-600/20 transition-all flex items-center justify-center disabled:opacity-80"
                                    >
                                        {processing ? (
                                            <Loader className="animate-spin" size={16} />
                                        ) : (
                                            `Pay ₹${amount}`
                                        )}
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </motion.div>
            </div>
        </AnimatePresence>
    );
};

export default DummyPaymentModal;
