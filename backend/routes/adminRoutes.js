const express = require('express');
const router = express.Router();
const { protect, admin } = require('../middleware/authMiddleware');
const upload = require('../middleware/upload');
const Room = require('../models/roomModel');
const {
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
} = require('../controllers/adminController');

router.get('/dashboard', protect, admin, getDashboardStats);
router.get('/bookings', protect, admin, getBookings);
router.put('/bookings/room/:id', protect, admin, updateRoomBookingStatus);
router.put('/bookings/mess/:id', protect, admin, updateMessBookingStatus);
router.get('/tickets', protect, admin, getTickets);
router.post('/tickets/:id/reply', protect, admin, replyTicket);
router.put('/tickets/:id/close', protect, admin, closeTicket);
router.post('/announcements', protect, admin, createAnnouncement);
router.delete('/announcements/:id', protect, admin, deleteAnnouncement);

router.post('/rooms', protect, admin, createRoom);
router.put('/rooms/:id', protect, admin, updateRoom);
router.delete('/rooms/:id', protect, admin, deleteRoom);

router.post('/mess', protect, admin, createMess);
router.put('/mess/:id', protect, admin, updateMess);
router.delete('/mess/:id', protect, admin, deleteMess);

router.get('/reviews', protect, admin, getAllReviews);
router.delete('/reviews/:id', protect, admin, deleteReview);

// NEW: Rent Reminders
router.get('/rent-reminders', protect, admin, getRentReminders);
router.post('/rent-reminders', protect, admin, createRentReminder);
router.post('/rent-reminders/:id/notify', protect, admin, sendRentNotification);

// NEW: Dynamic Pricing
router.get('/dynamic-pricing', protect, admin, getDynamicPricing);
router.put('/dynamic-pricing/:id/apply', protect, admin, applyDynamicPrice);

// Room Image Upload (max 5 images)
router.post('/rooms/:id/images', protect, admin, upload.array('images', 5), async (req, res) => {
    try {
        const room = await Room.findById(req.params.id);
        if (!room) return res.status(404).json({ message: 'Room not found' });

        const newImages = req.files.map(f => `/uploads/rooms/${f.filename}`);
        const existingImages = (room.images || []).filter(img => img && !img.startsWith('http'));
        const allImages = [...existingImages, ...newImages].slice(0, 5);

        room.images = allImages;
        await room.save();
        res.json({ message: 'Images uploaded', images: allImages });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Delete a specific room image
router.delete('/rooms/:id/images', protect, admin, async (req, res) => {
    try {
        const room = await Room.findById(req.params.id);
        if (!room) return res.status(404).json({ message: 'Room not found' });

        const { imageUrl } = req.body;
        room.images = (room.images || []).filter(img => img !== imageUrl);
        await room.save();

        // Delete file from disk
        const fs = require('fs');
        const path = require('path');
        const filePath = path.join(__dirname, '..', imageUrl);
        if (fs.existsSync(filePath)) fs.unlinkSync(filePath);

        res.json({ message: 'Image deleted', images: room.images });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
