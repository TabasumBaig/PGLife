const User = require('../models/userModel');
const Room = require('../models/roomModel');
const Mess = require('../models/messModel');
const RoomBooking = require('../models/roomBookingModel');
const MessBooking = require('../models/messBookingModel');
const Ticket = require('../models/ticketModel');
const Announcement = require('../models/announcementModel');
const Review = require('../models/reviewModel');
const RentReminder = require('../models/rentReminderModel');
const { sendBookingConfirmation } = require('../utils/emailService');

// @desc    Get all public reviews
// @route   GET /api/reviews
// @access  Public
const getPublicReviews = async (req, res) => {
    const reviews = await Review.find({ isPublic: true })
        .populate('user', 'username')
        .sort({ createdAt: -1 });
    res.status(200).json(reviews);
};

// @desc    Add a Review
// @route   POST /api/reviews
// @access  Private
const addReview = async (req, res) => {
    const { title, rating, comment } = req.body;

    if (!title || !rating || !comment) {
        return res.status(400).json({ message: 'Please add all required fields' });
    }

    const review = await Review.create({
        user: req.user.id,
        title,
        rating,
        comment
    });

    res.status(201).json(review);
};


const getDashboard = async (req, res) => {
    const roomBooking = await RoomBooking.findOne({ user: req.user.id }).populate('room');
    const messBooking = await MessBooking.findOne({ user: req.user.id }).populate('mess');

    res.status(200).json({
        roomBooking,
        messBooking
    });
};

// @desc    Get all rooms (with optional filters)
// @route   GET /api/rooms
// @access  Private
const getRooms = async (req, res) => {
    try {
        const filter = {};

        // Price range filter
        if (req.query.minPrice || req.query.maxPrice) {
            filter.price = {};
            if (req.query.minPrice) filter.price.$gte = Number(req.query.minPrice);
            if (req.query.maxPrice) filter.price.$lte = Number(req.query.maxPrice);
        }

        // Location filter
        if (req.query.city) {
            filter['location.city'] = { $regex: req.query.city, $options: 'i' };
        }

        // Sharing filter
        if (req.query.sharing) {
            filter.sharing = Number(req.query.sharing);
        }

        // Gender filter
        if (req.query.gender) {
            filter.gender = req.query.gender;
        }

        const rooms = await Room.find(filter);
        res.status(200).json(rooms);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Get all messes
// @route   GET /api/messes
// @access  Private
const getMesses = async (req, res) => {
    const messes = await Mess.find({});
    res.status(200).json(messes);
};

// @desc    Book a room (with email notification)
// @route   POST /api/bookings/room
// @access  Private
const bookRoom = async (req, res) => {
    const { roomId, transactionId } = req.body;

    const existingBooking = await RoomBooking.findOne({ user: req.user.id });
    if (existingBooking) {
        return res.status(400).json({ message: 'You have already booked a room' });
    }

    const booking = await RoomBooking.create({
        user: req.user.id,
        room: roomId,
        status: 'pending',
        paymentStatus: transactionId ? 'Paid' : 'Pending',
        transactionId
    });

    // Send dummy confirmation email
    try {
        const user = await User.findById(req.user.id);
        const room = await Room.findById(roomId);
        if (user && room) {
            const emailResult = await sendBookingConfirmation(user.email, user.username, room.name, room.price);
            return res.status(201).json({ ...booking.toObject(), emailSent: true, emailPreview: emailResult.previewUrl });
        }
    } catch (emailErr) {
        console.log('Email error (non-blocking):', emailErr.message);
    }

    res.status(201).json(booking);
};

// @desc    Book a mess
// @route   POST /api/bookings/mess
// @access  Private
const bookMess = async (req, res) => {
    const { messId, transactionId } = req.body;

    const existingBooking = await MessBooking.findOne({ user: req.user.id });
    if (existingBooking) {
        return res.status(400).json({ message: 'You have already booked a mess' });
    }

    const booking = await MessBooking.create({
        user: req.user.id,
        mess: messId,
        status: 'pending',
        paymentStatus: transactionId ? 'Paid' : 'Pending',
        transactionId
    });

    res.status(201).json(booking);
};

// @desc    Delete Room Booking
// @route   DELETE /api/bookings/room
// @access  Private
const deleteRoomBooking = async (req, res) => {
    const booking = await RoomBooking.findOne({ user: req.user.id });
    if (booking) {
        await booking.deleteOne();
        res.status(200).json({ message: 'Booking removed' });
    } else {
        res.status(404).json({ message: 'Booking not found' });
    }
};

// @desc    Delete Mess Booking
// @route   DELETE /api/bookings/mess
// @access  Private
const deleteMessBooking = async (req, res) => {
    const booking = await MessBooking.findOne({ user: req.user.id });
    if (booking) {
        await booking.deleteOne();
        res.status(200).json({ message: 'Booking removed' });
    } else {
        res.status(404).json({ message: 'Booking not found' });
    }
};

// @desc    Get all tickets for user
// @route   GET /api/tickets
// @access  Private
const getTickets = async (req, res) => {
    const tickets = await Ticket.find({ user: req.user.id }).sort({ priority: -1, createdAt: -1 });
    res.status(200).json(tickets);
};

// @desc    Create a ticket (with priority)
// @route   POST /api/tickets
// @access  Private
const createTicket = async (req, res) => {
    const { title, description, priority } = req.body;

    if (!title || !description) {
        return res.status(400).json({ message: 'Please add title and description' });
    }

    const ticket = await Ticket.create({
        user: req.user.id,
        title,
        description,
        status: 'pending',
        priority: priority || 'normal'
    });

    res.status(201).json(ticket);
};

// @desc    Delete a ticket
// @route   DELETE /api/tickets/:id
// @access  Private
const deleteTicket = async (req, res) => {
    const ticket = await Ticket.findById(req.params.id);

    if (!ticket) {
        return res.status(404).json({ message: 'Ticket not found' });
    }

    if (ticket.user.toString() !== req.user.id) {
        return res.status(401).json({ message: 'User not authorized' });
    }

    await ticket.deleteOne();
    res.status(200).json({ message: 'Ticket removed' });
};

// @desc    Reply to a ticket
// @route   POST /api/tickets/:id/reply
// @access  Private
const replyTicket = async (req, res) => {
    const { description } = req.body;
    const ticket = await Ticket.findById(req.params.id);

    if (!ticket) {
        return res.status(404).json({ message: 'Ticket not found' });
    }

    if (ticket.user.toString() !== req.user.id) {
        return res.status(401).json({ message: 'User not authorized' });
    }

    if (ticket.status === 'closed') {
        return res.status(400).json({ message: 'Cannot reply to a closed ticket' });
    }

    const reply = {
        user: req.user.id,
        description
    };

    ticket.replies.push(reply);
    await ticket.save();
    res.status(200).json(ticket);
};

// @desc    Get all announcements
// @route   GET /api/announcements
// @access  Private
const getAnnouncements = async (req, res) => {
    const announcements = await Announcement.find({});
    res.status(200).json(announcements);
};

// ═══════════════════════════════════════════
// NEW: Rent Status for Customer
// ═══════════════════════════════════════════

// @desc    Get user's rent status
// @route   GET /api/rent-status
// @access  Private
const getMyRentStatus = async (req, res) => {
    try {
        const reminders = await RentReminder.find({ user: req.user.id })
            .populate({
                path: 'roomBooking',
                populate: { path: 'room', select: 'name price' }
            })
            .sort({ dueDate: -1 });

        const withPenalties = reminders.map(r => {
            const obj = r.toObject();
            obj.currentPenalty = r.calculatePenalty();
            const now = new Date();
            const due = new Date(r.dueDate);
            obj.daysOverdue = now > due && !r.isPaid ? Math.floor((now - due) / (1000 * 60 * 60 * 24)) : 0;
            return obj;
        });

        res.status(200).json(withPenalties);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

module.exports = {
    getDashboard,
    getRooms,
    getMesses,
    bookRoom,
    bookMess,
    deleteRoomBooking,
    deleteMessBooking,
    getTickets,
    createTicket,
    deleteTicket,
    getAnnouncements,
    getPublicReviews,
    addReview,
    replyTicket,
    getMyRentStatus
};
