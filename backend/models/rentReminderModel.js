const mongoose = require('mongoose');

const rentReminderSchema = mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: 'User'
    },
    roomBooking: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: 'RoomBooking'
    },
    amount: {
        type: Number,
        required: true
    },
    dueDate: {
        type: Date,
        required: true
    },
    isPaid: {
        type: Boolean,
        default: false
    },
    paidDate: {
        type: Date
    },
    penaltyRate: {
        type: Number,
        default: 2 // 2% per day after due date
    },
    penaltyAmount: {
        type: Number,
        default: 0
    },
    emailSent: {
        type: Boolean,
        default: false
    },
    remindersSent: {
        type: Number,
        default: 0
    },
    month: {
        type: String, // e.g. "February 2026"
        required: true
    }
}, {
    timestamps: true
});

// Virtual to calculate current penalty
rentReminderSchema.methods.calculatePenalty = function () {
    if (this.isPaid) return 0;
    const now = new Date();
    const due = new Date(this.dueDate);
    if (now <= due) return 0;

    const daysOverdue = Math.floor((now - due) / (1000 * 60 * 60 * 24));
    const penalty = Math.round(this.amount * (this.penaltyRate / 100) * daysOverdue);
    return penalty;
};

const RentReminder = mongoose.model('RentReminder', rentReminderSchema);

module.exports = RentReminder;
