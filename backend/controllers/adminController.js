const User = require('../models/userModel');
const Room = require('../models/roomModel');
const Mess = require('../models/messModel');
const RoomBooking = require('../models/roomBookingModel');
const MessBooking = require('../models/messBookingModel');
const Ticket = require('../models/ticketModel');
const Announcement = require('../models/announcementModel');
const Review = require('../models/reviewModel');
const RentReminder = require('../models/rentReminderModel');
const { sendRentReminder, sendPenaltyNotice } = require('../utils/emailService');

// @desc    Get admin dashboard stats (enhanced with analytics)
// @route   GET /api/admin/dashboard
// @access  Private/Admin
const getDashboardStats = async (req, res) => {
    try {
        const totalUsers = await User.countDocuments();
        const totalRooms = await Room.countDocuments();
        const roomBookings = await RoomBooking.countDocuments();
        const messBookings = await MessBooking.countDocuments();
        const openTickets = await Ticket.countDocuments({ status: 'open' });
        const urgentTickets = await Ticket.countDocuments({ status: 'open', priority: 'urgent' });

        // Calculate estimated revenue
        const bookings = await RoomBooking.find({ status: 'approved' }).populate('room');
        const totalRevenue = bookings.reduce((acc, booking) => acc + (booking.room ? booking.room.price : 0), 0);

        // Revenue by location
        const rooms = await Room.find({});
        const revenueByLocation = {};
        const genderDistribution = { male: 0, female: 0, coed: 0 };

        for (const room of rooms) {
            const city = room.location?.city || 'Unknown';
            const approved = await RoomBooking.countDocuments({ room: room._id, status: 'approved' });
            if (!revenueByLocation[city]) revenueByLocation[city] = 0;
            revenueByLocation[city] += room.price * approved;

            // Gender Distribution
            genderDistribution[room.gender || 'coed'] += 1;
        }

        // Occupancy Rate
        const occupiedRooms = await RoomBooking.countDocuments({ status: 'approved' });
        const occupancyRate = totalRooms > 0 ? Math.round((occupiedRooms / totalRooms) * 100) : 0;

        // Monthly booking trend (last 6 months)
        const monthlyBookings = [];
        for (let i = 5; i >= 0; i--) {
            const date = new Date();
            date.setMonth(date.getMonth() - i);
            const startOfMonth = new Date(date.getFullYear(), date.getMonth(), 1);
            const endOfMonth = new Date(date.getFullYear(), date.getMonth() + 1, 0, 23, 59, 59);
            const count = await RoomBooking.countDocuments({
                createdAt: { $gte: startOfMonth, $lte: endOfMonth }
            });
            monthlyBookings.push({
                month: startOfMonth.toLocaleDateString('en-US', { month: 'short' }),
                count
            });
        }

        // Pending rent
        const pendingRent = await RentReminder.countDocuments({ isPaid: false });

        res.status(200).json({
            totalUsers,
            totalRooms,
            totalBookings: roomBookings + messBookings,
            openTickets,
            urgentTickets,
            totalRevenue,
            occupancyRate,
            revenueByLocation,
            genderDistribution,
            monthlyBookings,
            pendingRent
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Get all bookings (Room & Mess)
// @route   GET /api/admin/bookings
// @access  Private/Admin
const getBookings = async (req, res) => {
    const roomBookings = await RoomBooking.find({})
        .populate('user', 'username email')
        .populate('room');

    const messBookings = await MessBooking.find({})
        .populate('user', 'username email')
        .populate('mess');

    res.status(200).json({ roomBookings, messBookings });
};

// @desc    Update Room Booking Status
// @route   PUT /api/admin/bookings/room/:id
// @access  Private/Admin
const updateRoomBookingStatus = async (req, res) => {
    const { status } = req.body;
    const booking = await RoomBooking.findById(req.params.id);

    if (booking) {
        booking.status = status;
        await booking.save();
        res.status(200).json(booking);
    } else {
        res.status(404).json({ message: 'Booking not found' });
    }
};

// @desc    Update Mess Booking Status
// @route   PUT /api/admin/bookings/mess/:id
// @access  Private/Admin
const updateMessBookingStatus = async (req, res) => {
    const { status } = req.body;
    const booking = await MessBooking.findById(req.params.id);

    if (booking) {
        booking.status = status;
        await booking.save();
        res.status(200).json(booking);
    } else {
        res.status(404).json({ message: 'Booking not found' });
    }
};

// @desc    Get all tickets
// @route   GET /api/admin/tickets
// @access  Private/Admin
const getTickets = async (req, res) => {
    // Sort urgent tickets first, then by date
    const tickets = await Ticket.find({})
        .populate('user', 'username email')
        .sort({ priority: -1, createdAt: -1 });
    res.status(200).json(tickets);
};

// @desc    Reply to a ticket
// @route   POST /api/admin/tickets/:id/reply
// @access  Private/Admin
const replyTicket = async (req, res) => {
    const { description } = req.body;
    const ticket = await Ticket.findById(req.params.id);

    if (ticket) {
        const reply = {
            user: req.user.id,
            description
        };

        ticket.replies.push(reply);
        await ticket.save();
        res.status(200).json(ticket);
    } else {
        res.status(404).json({ message: 'Ticket not found' });
    }
};

// @desc    Close a ticket
// @route   PUT /api/admin/tickets/:id/close
// @access  Private/Admin
const closeTicket = async (req, res) => {
    const ticket = await Ticket.findById(req.params.id);

    if (ticket) {
        ticket.status = 'closed';
        await ticket.save();
        res.status(200).json(ticket);
    } else {
        res.status(404).json({ message: 'Ticket not found' });
    }
};

// @desc    Create announcement
// @route   POST /api/admin/announcements
// @access  Private/Admin
const createAnnouncement = async (req, res) => {
    const { title, description } = req.body;

    if (!title) {
        return res.status(400).json({ message: 'Please add title' });
    }

    const announcement = await Announcement.create({
        title,
        description
    });

    res.status(201).json(announcement);
};

// @desc    Delete announcement
// @route   DELETE /api/admin/announcements/:id
// @access  Private/Admin
const deleteAnnouncement = async (req, res) => {
    const announcement = await Announcement.findById(req.params.id);

    if (announcement) {
        await announcement.deleteOne();
        res.status(200).json({ message: 'Announcement removed' });
    } else {
        res.status(404).json({ message: 'Announcement not found' });
    }
};

// @desc    Create a room (enhanced with new fields)
// @route   POST /api/admin/rooms
// @access  Private/Admin
const createRoom = async (req, res) => {
    const { name, size, attachedBathroom, status, price, description,
        location, sharing, gender, amenities, images, videoUrl, nearbyServices, basePrice, demandScore } = req.body;

    const room = await Room.create({
        name, size, attachedBathroom, status, price, description,
        location: location || {},
        sharing: sharing || 1,
        gender: gender || 'coed',
        amenities: amenities || [],
        images: images || [],
        videoUrl: videoUrl || '',
        nearbyServices: nearbyServices || [],
        basePrice: basePrice || price,
        demandScore: demandScore || 5
    });

    if (room) {
        res.status(201).json(room);
    } else {
        res.status(400).json({ message: 'Invalid room data' });
    }
};

// @desc    Update a room (enhanced with new fields)
// @route   PUT /api/admin/rooms/:id
// @access  Private/Admin
const updateRoom = async (req, res) => {
    const room = await Room.findById(req.params.id);

    if (room) {
        room.name = req.body.name || room.name;
        room.size = req.body.size || room.size;
        room.attachedBathroom = req.body.attachedBathroom !== undefined ? req.body.attachedBathroom : room.attachedBathroom;
        room.status = req.body.status || room.status;
        room.price = req.body.price || room.price;
        room.description = req.body.description || room.description;
        room.location = req.body.location || room.location;
        room.sharing = req.body.sharing || room.sharing;
        room.gender = req.body.gender || room.gender;
        room.amenities = req.body.amenities || room.amenities;
        room.images = req.body.images || room.images;
        room.videoUrl = req.body.videoUrl !== undefined ? req.body.videoUrl : room.videoUrl;
        room.nearbyServices = req.body.nearbyServices || room.nearbyServices;
        room.basePrice = req.body.basePrice || room.basePrice;
        room.demandScore = req.body.demandScore || room.demandScore;

        const updatedRoom = await room.save();
        res.status(200).json(updatedRoom);
    } else {
        res.status(404).json({ message: 'Room not found' });
    }
};

// @desc    Delete a room
// @route   DELETE /api/admin/rooms/:id
// @access  Private/Admin
const deleteRoom = async (req, res) => {
    const room = await Room.findById(req.params.id);

    if (room) {
        await room.deleteOne();
        res.status(200).json({ message: 'Room removed' });
    } else {
        res.status(404).json({ message: 'Room not found' });
    }
};

// @desc    Create a mess
// @route   POST /api/admin/mess
// @access  Private/Admin
const createMess = async (req, res) => {
    const { name, description, status, price, menu } = req.body;

    const mess = await Mess.create({
        name,
        description,
        status,
        price,
        menu
    });

    if (mess) {
        res.status(201).json(mess);
    } else {
        res.status(400).json({ message: 'Invalid mess data' });
    }
};

// @desc    Update a mess
// @route   PUT /api/admin/mess/:id
// @access  Private/Admin
const updateMess = async (req, res) => {
    const mess = await Mess.findById(req.params.id);

    if (mess) {
        mess.name = req.body.name || mess.name;
        mess.description = req.body.description || mess.description;
        mess.status = req.body.status || mess.status;
        mess.price = req.body.price || mess.price;
        mess.menu = req.body.menu || mess.menu;

        const updatedMess = await mess.save();
        res.status(200).json(updatedMess);
    } else {
        res.status(404).json({ message: 'Mess not found' });
    }
};

// @desc    Delete a mess
// @route   DELETE /api/admin/mess/:id
// @access  Private/Admin
const deleteMess = async (req, res) => {
    const mess = await Mess.findById(req.params.id);

    if (mess) {
        await mess.deleteOne();
        res.status(200).json({ message: 'Mess removed' });
    } else {
        res.status(404).json({ message: 'Mess not found' });
    }
};

// @desc    Get all reviews
// @route   GET /api/admin/reviews
// @access  Private/Admin
const getAllReviews = async (req, res) => {
    const reviews = await Review.find({}).populate('user', 'username email');
    res.status(200).json(reviews);
};

// @desc    Delete a review
// @route   DELETE /api/admin/reviews/:id
// @access  Private/Admin
const deleteReview = async (req, res) => {
    const review = await Review.findById(req.params.id);

    if (review) {
        await review.deleteOne();
        res.status(200).json({ message: 'Review removed' });
    } else {
        res.status(404).json({ message: 'Review not found' });
    }
};

// ═══════════════════════════════════════════
// NEW: Rent Reminder Management
// ═══════════════════════════════════════════

// @desc    Get all rent reminders
// @route   GET /api/admin/rent-reminders
// @access  Private/Admin
const getRentReminders = async (req, res) => {
    try {
        const reminders = await RentReminder.find({})
            .populate('user', 'username email')
            .populate({
                path: 'roomBooking',
                populate: { path: 'room', select: 'name price' }
            })
            .sort({ dueDate: 1 });

        // Calculate current penalties
        const withPenalties = reminders.map(r => {
            const obj = r.toObject();
            obj.currentPenalty = r.calculatePenalty();
            return obj;
        });

        res.status(200).json(withPenalties);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Create rent reminder
// @route   POST /api/admin/rent-reminders
// @access  Private/Admin
const createRentReminder = async (req, res) => {
    try {
        const { userId, roomBookingId, amount, dueDate, penaltyRate, month } = req.body;

        const reminder = await RentReminder.create({
            user: userId,
            roomBooking: roomBookingId,
            amount,
            dueDate,
            penaltyRate: penaltyRate || 2,
            month
        });

        // Send dummy email
        const user = await User.findById(userId);
        if (user) {
            await sendRentReminder(user.email, user.username, amount, dueDate, penaltyRate || 2);
        }

        res.status(201).json(reminder);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Send reminder email for a rent reminder
// @route   POST /api/admin/rent-reminders/:id/notify
// @access  Private/Admin
const sendRentNotification = async (req, res) => {
    try {
        const reminder = await RentReminder.findById(req.params.id).populate('user', 'username email');
        if (!reminder) return res.status(404).json({ message: 'Reminder not found' });

        const penalty = reminder.calculatePenalty();

        if (penalty > 0) {
            const daysOverdue = Math.floor((new Date() - new Date(reminder.dueDate)) / (1000 * 60 * 60 * 24));
            await sendPenaltyNotice(reminder.user.email, reminder.user.username, reminder.amount, penalty, daysOverdue);
        } else {
            await sendRentReminder(reminder.user.email, reminder.user.username, reminder.amount, reminder.dueDate, reminder.penaltyRate);
        }

        reminder.emailSent = true;
        reminder.remindersSent += 1;
        await reminder.save();

        res.status(200).json({ message: 'Email notification sent', penalty });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

// ═══════════════════════════════════════════
// NEW: Dynamic Pricing
// ═══════════════════════════════════════════

// @desc    Get dynamic pricing suggestions
// @route   GET /api/admin/dynamic-pricing
// @access  Private/Admin
const getDynamicPricing = async (req, res) => {
    try {
        const rooms = await Room.find({});
        const suggestions = [];

        for (const room of rooms) {
            const activeBookings = await RoomBooking.countDocuments({ room: room._id, status: 'approved' });
            const totalBookings = await RoomBooking.countDocuments({ room: room._id });

            // Calculate demand-based suggested price
            const base = room.basePrice || room.price;
            const demand = room.demandScore || 5;

            // Formula: basePrice * (1 + (demandScore - 5) * 0.05)
            // Demand 10 = +25%, Demand 1 = -20%
            const multiplier = 1 + (demand - 5) * 0.05;
            const suggestedPrice = Math.round(base * multiplier);
            const priceDiff = suggestedPrice - room.price;

            suggestions.push({
                _id: room._id,
                name: room.name,
                location: room.location,
                currentPrice: room.price,
                basePrice: base,
                demandScore: demand,
                suggestedPrice,
                priceDiff,
                activeBookings,
                totalBookings,
                recommendation: priceDiff > 0 ? 'Increase' : priceDiff < 0 ? 'Decrease' : 'Maintain'
            });
        }

        res.status(200).json(suggestions);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Apply dynamic price to room
// @route   PUT /api/admin/dynamic-pricing/:id/apply
// @access  Private/Admin
const applyDynamicPrice = async (req, res) => {
    try {
        const room = await Room.findById(req.params.id);
        if (!room) return res.status(404).json({ message: 'Room not found' });

        const { suggestedPrice } = req.body;
        room.price = suggestedPrice;
        await room.save();

        res.status(200).json({ message: 'Price updated', room });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

module.exports = {
    getDashboardStats,
    getBookings,
    updateRoomBookingStatus,
    updateMessBookingStatus,
    getTickets,
    replyTicket,
    closeTicket,
    createAnnouncement,
    deleteAnnouncement,
    createRoom,
    updateRoom,
    deleteRoom,
    createMess,
    updateMess,
    deleteMess,
    getAllReviews,
    deleteReview,
    getRentReminders,
    createRentReminder,
    sendRentNotification,
    getDynamicPricing,
    applyDynamicPrice
};
