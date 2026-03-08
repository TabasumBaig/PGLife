const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const {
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
    replyTicket,
    getAnnouncements,
    getPublicReviews,
    addReview,
    getMyRentStatus
} = require('../controllers/customerController');

router.get('/dashboard', protect, getDashboard);
router.get('/rooms', protect, getRooms);
router.get('/messes', protect, getMesses);
router.post('/bookings/room', protect, bookRoom);
router.post('/bookings/mess', protect, bookMess);
router.delete('/bookings/room', protect, deleteRoomBooking);
router.delete('/bookings/mess', protect, deleteMessBooking);
router.get('/tickets', protect, getTickets);
router.post('/tickets', protect, createTicket);
router.delete('/tickets/:id', protect, deleteTicket);
router.post('/tickets/:id/reply', protect, replyTicket);
router.get('/announcements', protect, getAnnouncements);
router.get('/reviews', getPublicReviews); // Public
router.post('/reviews', protect, addReview);

// NEW: Rent Status
router.get('/rent-status', protect, getMyRentStatus);

module.exports = router;
