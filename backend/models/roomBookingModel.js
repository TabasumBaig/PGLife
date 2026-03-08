const mongoose = require('mongoose');

const roomBookingSchema = mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: 'User'
    },
    room: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: 'Room'
    },
    status: {
        type: String,
        required: true,
        default: 'pending' // pending, approved, cancelled
    },
    paymentStatus: {
        type: String,
        required: true,
        default: 'Pending' // Pending, Paid, Failed
    },
    transactionId: {
        type: String
    },
    checkIn: {
        type: Date,
        default: Date.now
    },
    checkOut: {
        type: Date
    }
}, {
    timestamps: true
});

const RoomBooking = mongoose.model('RoomBooking', roomBookingSchema);

module.exports = RoomBooking;
