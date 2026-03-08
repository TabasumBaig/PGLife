const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '..', '.env') });

const connectDB = require('../config/db');
const Room = require('../models/roomModel');

const locations = [
    { area: 'Uppal', city: 'Hyderabad', state: 'Telangana' },
    { area: 'LB Nagar', city: 'Hyderabad', state: 'Telangana' },
    { area: 'Koramangala', city: 'Bangalore', state: 'Karnataka' },
    { area: 'T Nagar', city: 'Chennai', state: 'Tamil Nadu' },
    { area: 'Surya Rao Peta', city: 'Kakinada', state: 'Andhra Pradesh' }
];

const amenitySets = [
    ['WiFi', 'AC', 'Power Backup', 'CCTV', 'Geyser'],
    ['WiFi', 'TV', 'Laundry', 'Parking', 'Cleaning'],
    ['WiFi', 'AC', 'Gym', 'Fridge', 'Cooking'],
    ['WiFi', 'Power Backup', 'Parking', 'CCTV', 'Cleaning'],
    ['WiFi', 'AC', 'TV', 'Geyser', 'Laundry']
];

const nearbyServicesData = [
    [
        { name: 'Uppal Government Hospital', type: 'hospital', distance: '800m' },
        { name: 'Uppal Bus Stop', type: 'bus_stop', distance: '200m' },
        { name: 'Uppal Metro Station', type: 'railway', distance: '500m' },
        { name: 'Ratnadeep Supermarket', type: 'mall', distance: '1km' }
    ],
    [
        { name: 'LB Nagar General Hospital', type: 'hospital', distance: '1.2km' },
        { name: 'LB Nagar Bus Terminal', type: 'bus_stop', distance: '300m' },
        { name: 'LB Nagar Metro', type: 'railway', distance: '400m' },
        { name: 'Spencer\'s Mall', type: 'mall', distance: '1.5km' }
    ],
    [
        { name: 'Manipal Hospital', type: 'hospital', distance: '1km' },
        { name: 'Koramangala Bus Stop', type: 'bus_stop', distance: '150m' },
        { name: 'Indiranagar Metro', type: 'railway', distance: '2km' },
        { name: 'Forum Mall', type: 'mall', distance: '800m' },
        { name: 'Decathlon Gym', type: 'gym', distance: '600m' }
    ],
    [
        { name: 'Apollo Hospital', type: 'hospital', distance: '1.5km' },
        { name: 'T Nagar Bus Stand', type: 'bus_stop', distance: '200m' },
        { name: 'T Nagar Railway Station', type: 'railway', distance: '1km' },
        { name: 'Pondy Bazaar', type: 'mall', distance: '500m' }
    ],
    [
        { name: 'Government General Hospital', type: 'hospital', distance: '600m' },
        { name: 'Kakinada Bus Station', type: 'bus_stop', distance: '400m' },
        { name: 'Kakinada Town Railway Station', type: 'railway', distance: '1.2km' },
        { name: 'Max Pharmacy', type: 'pharmacy', distance: '200m' }
    ]
];

const roomTemplates = [
    // Uppal, Hyderabad
    [
        { name: 'Uppal Elite Single', size: 150, sharing: 1, gender: 'male', price: 7500, basePrice: 7000, demandScore: 7, attachedBathroom: true, status: 'Available', description: 'Premium single occupancy room near Uppal metro station with modern amenities and great city views.', ownerName: 'Ramesh Reddy', ownerContact: '+91 9876543210' },
        { name: 'Uppal Twin Share', size: 200, sharing: 2, gender: 'coed', price: 5500, basePrice: 5000, demandScore: 8, attachedBathroom: false, status: 'Available', description: 'Spacious twin sharing room in the heart of Uppal, walking distance to metro and markets.', ownerName: 'Suresh Kumar', ownerContact: '+91 8765432109' },
        { name: 'Uppal Ladies Suite', size: 180, sharing: 2, gender: 'female', price: 6000, basePrice: 5500, demandScore: 6, attachedBathroom: true, status: 'Available', description: 'Exclusive ladies-only accommodation with enhanced security features and attached bathroom.', ownerName: 'Radha Rani', ownerContact: '+91 7654321098' }
    ],
    // LB Nagar, Hyderabad
    [
        { name: 'LB Nagar Premium', size: 170, sharing: 1, gender: 'male', price: 8000, basePrice: 7500, demandScore: 9, attachedBathroom: true, status: 'Available', description: 'High-demand single room at LB Nagar crossroads. Easy access to IT corridor and metro.', ownerName: 'Priya Verma', ownerContact: '+91 6543210987' },
        { name: 'LB Nagar Triple Eco', size: 280, sharing: 3, gender: 'male', price: 4500, basePrice: 4000, demandScore: 5, attachedBathroom: false, status: 'Available', description: 'Budget-friendly triple sharing room near LB Nagar bus terminal. Ideal for students.', ownerName: 'Vijay Singh', ownerContact: '+91 5432109876' },
        { name: 'LB Nagar Women\'s Deluxe', size: 200, sharing: 2, gender: 'female', price: 6500, basePrice: 6000, demandScore: 7, attachedBathroom: true, status: 'Available', description: 'Safe and comfortable women-only PG with 24/7 security and premium facilities.', ownerName: 'Kavitha Rao', ownerContact: '+91 4321098765' }
    ],
    // Bangalore
    [
        { name: 'Koramangala Tech Hub', size: 160, sharing: 1, gender: 'coed', price: 12000, basePrice: 11000, demandScore: 10, attachedBathroom: true, status: 'Available', description: 'Premium co-ed single room in Bangalore\'s tech hub. Steps away from startups and cafes.', ownerName: 'Amit Patel', ownerContact: '+91 9988776655' },
        { name: 'Koramangala Studio', size: 220, sharing: 2, gender: 'male', price: 8500, basePrice: 8000, demandScore: 8, attachedBathroom: true, status: 'Available', description: 'Modern studio-style sharing room with attached bathroom and high-speed internet.', ownerName: 'Neha Sharma', ownerContact: '+91 8877665544' },
        { name: 'Koramangala Women\'s Haven', size: 190, sharing: 2, gender: 'female', price: 9000, basePrice: 8500, demandScore: 9, attachedBathroom: true, status: 'Available', description: 'Exclusive women\'s PG in prime Koramangala location with gym and rooftop access.', ownerName: 'Sneha Gupta', ownerContact: '+91 7766554433' }
    ],
    // Chennai
    [
        { name: 'T Nagar Classic Room', size: 180, sharing: 1, gender: 'male', price: 9000, basePrice: 8500, demandScore: 7, attachedBathroom: true, status: 'Available', description: 'Well-furnished single room in the bustling T Nagar area. Close to shopping and transport.', ownerName: 'Mani Ratnam', ownerContact: '+91 6655443322' },
        { name: 'T Nagar Quad Share', size: 350, sharing: 4, gender: 'male', price: 3500, basePrice: 3200, demandScore: 4, attachedBathroom: false, status: 'Available', description: 'Most affordable option in Chennai. Four sharing with basic amenities for working professionals.', ownerName: 'Karthi Sivakumar', ownerContact: '+91 5544332211' },
        { name: 'T Nagar Ladies Comfort', size: 200, sharing: 2, gender: 'female', price: 7000, basePrice: 6500, demandScore: 6, attachedBathroom: true, status: 'Available', description: 'Comfortable women\'s accommodation with home-cooked meals option and laundry service.', ownerName: 'Arthi Ram', ownerContact: '+91 4433221100' }
    ],
    // Kakinada
    [
        { name: 'Kakinada Deluxe Single', size: 160, sharing: 1, gender: 'male', price: 5000, basePrice: 4500, demandScore: 5, attachedBathroom: true, status: 'Available', description: 'Affordable deluxe single room in Kakinada town center with all essential amenities.', ownerName: 'Srinivas Naidu', ownerContact: '+91 1122334455' },
        { name: 'Kakinada Student Share', size: 240, sharing: 3, gender: 'coed', price: 3000, basePrice: 2800, demandScore: 6, attachedBathroom: false, status: 'Available', description: 'Budget co-ed triple sharing ideal for JNTU Kakinada students. Just 10 mins from campus.', ownerName: 'Prakash Rao', ownerContact: '+91 2233445566' },
        { name: 'Kakinada Women\'s PG', size: 180, sharing: 2, gender: 'female', price: 4500, basePrice: 4000, demandScore: 5, attachedBathroom: true, status: 'Available', description: 'Safe and secure women-only PG near Surya Rao Peta with home-like environment.', ownerName: 'Laxmi Devi', ownerContact: '+91 3344556677' }
    ]
];

const seedLocations = async () => {
    try {
        await connectDB();
        console.log('🌱 Starting seed process...\n');

        // Don't delete existing — just add new if they don't exist
        let created = 0;
        let skipped = 0;

        for (let i = 0; i < locations.length; i++) {
            const loc = locations[i];
            const rooms = roomTemplates[i];
            const amenities = amenitySets[i];
            const nearbyServices = nearbyServicesData[i];

            console.log(`📍 ${loc.area}, ${loc.city}, ${loc.state}`);

            for (const room of rooms) {
                const exists = await Room.findOne({ name: room.name });
                if (exists) {
                    console.log(`   ⏭️  Skipped (exists): ${room.name}`);
                    skipped++;
                    continue;
                }

                await Room.create({
                    ...room,
                    location: loc,
                    amenities,
                    nearbyServices,
                    images: [
                        `https://images.unsplash.com/photo-1522771739-e3d3e24c2c79?w=600`,
                        `https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=600`,
                        `https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=600`
                    ],
                    videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ'
                });

                console.log(`   ✅ Created: ${room.name} (₹${room.price}/mo, ${room.sharing}-share, ${room.gender})`);
                created++;
            }
        }

        console.log(`\n═════════════════════════════════════`);
        console.log(`✅ Seed Complete: ${created} rooms created, ${skipped} skipped`);
        console.log(`═════════════════════════════════════\n`);

        process.exit(0);
    } catch (error) {
        console.error('❌ Seed Error:', error);
        process.exit(1);
    }
};

seedLocations();
