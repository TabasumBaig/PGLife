const mongoose = require('mongoose');

const messBookingSchema = mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: 'User'
    },
    mess: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: 'Mess'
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

const MessBooking = mongoose.model('MessBooking', messBookingSchema);

module.exports = MessBooking;
