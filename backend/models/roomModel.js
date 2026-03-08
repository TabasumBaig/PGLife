const mongoose = require('mongoose');

const nearbyServiceSchema = mongoose.Schema({
    name: { type: String, required: true },
    type: { type: String, required: true, enum: ['hospital', 'bus_stop', 'railway', 'airport', 'mall', 'school', 'pharmacy', 'atm', 'restaurant', 'gym'] },
    distance: { type: String, required: true } // e.g. "500m", "1.2km"
}, { _id: false });

const roomSchema = mongoose.Schema({
    name: {
        type: String,
        required: true,
        unique: true
    },
    size: {
        type: Number,
        required: true
    },
    attachedBathroom: {
        type: Boolean,
        required: true,
        default: false
    },
    status: {
        type: String,
        required: true,
    },
    price: {
        type: Number,
        required: true
    },
    description: {
        type: String,
        required: true
    },
    // --- NEW FIELDS ---
    location: {
        area: { type: String, default: '' },
        city: { type: String, default: '' },
        state: { type: String, default: '' }
    },
    sharing: {
        type: Number,
        default: 1, // 1 = single, 2 = double, 3 = triple, 4 = quad
        min: 1,
        max: 4
    },
    gender: {
        type: String,
        enum: ['male', 'female', 'coed'],
        default: 'coed'
    },
    amenities: [{
        type: String // 'WiFi', 'AC', 'Laundry', 'Parking', 'TV', 'Fridge', 'Gym', 'Power Backup', 'CCTV', 'Geyser', 'Cleaning', 'Cooking'
    }],
    images: [{
        type: String // URLs to images
    }],
    videoUrl: {
        type: String,
        default: ''
    },
    nearbyServices: [nearbyServiceSchema],
    basePrice: {
        type: Number,
        default: 0 // original price for dynamic pricing reference
    },
    demandScore: {
        type: Number,
        default: 5, // 1-10, used for dynamic pricing
        min: 1,
        max: 10
    }
}, {
    timestamps: true
});

const Room = mongoose.model('Room', roomSchema);

module.exports = Room;
