import { MapPin, Users, Hospital, Bus, Train, ShoppingBag, Building, Pill, CreditCard, Dumbbell, Utensils, Wifi, Snowflake, Car, Tv, Zap, Shield, Activity, Sparkles, Home } from 'lucide-react';

export const LOCATIONS = [
    { area: 'Uppal', city: 'Hyderabad', state: 'Telangana' },
    { area: 'LB Nagar', city: 'Hyderabad', state: 'Telangana' },
    { area: 'Koramangala', city: 'Bangalore', state: 'Karnataka' },
    { area: 'T Nagar', city: 'Chennai', state: 'Tamil Nadu' },
    { area: 'Surya Rao Peta', city: 'Kakinada', state: 'Andhra Pradesh' }
];

export const ALL_AMENITIES = ['WiFi', 'AC', 'Laundry', 'Parking', 'TV', 'Fridge', 'Gym', 'Power Backup', 'CCTV', 'Geyser', 'Cleaning', 'Cooking'];
export const SERVICE_TYPES = ['hospital', 'bus_stop', 'railway', 'airport', 'mall', 'school', 'pharmacy', 'atm', 'restaurant', 'gym'];
export const SERVICE_ICONS = { hospital: Hospital, bus_stop: Bus, railway: Train, mall: ShoppingBag, school: Building, pharmacy: Pill, atm: CreditCard, gym: Dumbbell, restaurant: Utensils, airport: Building };
export const AMENITY_ICONS = { WiFi: Wifi, AC: Snowflake, Parking: Car, TV: Tv, Gym: Dumbbell, 'Power Backup': Zap, CCTV: Shield, Laundry: Activity, Fridge: Home, Geyser: Zap, Cleaning: Sparkles, Cooking: Utensils };
export const GENDER_CONFIG = { male: { icon: '♂', label: 'Male', cls: 'bg-blue-100 text-blue-700 border-blue-200' }, female: { icon: '♀', label: 'Female', cls: 'bg-pink-100 text-pink-700 border-pink-200' }, coed: { icon: '⚥', label: 'Co-Ed', cls: 'bg-purple-100 text-purple-700 border-purple-200' } };

export const SimpleBarChart = ({ data, label, color = '#6366f1' }) => {
    const max = Math.max(...data.map(d => d.value), 1);
    return (
        <div className="space-y-3">
            <p className="text-xs font-black text-slate-400 uppercase tracking-widest">{label}</p>
            {data.map((d, i) => (
                <div key={i} className="flex items-center space-x-3">
                    <span className="text-xs font-bold text-slate-500 w-24 truncate">{d.name}</span>
                    <div className="flex-1 bg-slate-100 rounded-full h-6 overflow-hidden">
                        <div className="h-full rounded-full flex items-center justify-end px-2 transition-all duration-700" style={{ width: `${Math.max((d.value / max) * 100, 8)}%`, background: color }}>
                            <span className="text-[10px] font-black text-white">{d.value}</span>
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
};

export const GaugeChart = ({ value, label }) => {
    const rotation = (value / 100) * 180 - 90;
    return (
        <div className="flex flex-col items-center">
            <div className="relative w-32 h-16 overflow-hidden">
                <div className="absolute bottom-0 w-32 h-32 rounded-full border-8 border-slate-100" style={{ borderTopColor: value > 70 ? '#10b981' : value > 40 ? '#f59e0b' : '#ef4444', borderRightColor: value > 50 ? (value > 70 ? '#10b981' : '#f59e0b') : '#e2e8f0', transform: `rotate(${rotation}deg)`, transition: 'transform 1s ease' }}></div>
                <div className="absolute bottom-0 left-1/2 -translate-x-1/2 text-2xl font-black text-slate-900">{value}%</div>
            </div>
            <p className="text-xs font-black text-slate-400 uppercase tracking-widest mt-2">{label}</p>
        </div>
    );
};
