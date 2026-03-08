// @desc    Process Dummy Payment
// @route   POST /api/payment/process
// @access  Private
const processPayment = async (req, res) => {
    const { amount, type, itemId } = req.body; // type: 'room' or 'mess'

    if (!amount || !type || !itemId) {
        return res.status(400).json({ message: 'Invalid payment details' });
    }

    // Simulate payment processing delay
    await new Promise(resolve => setTimeout(resolve, 1500));

    // Simulate success
    const transactionId = 'TXN_DUMMY_' + Math.floor(100000000 + Math.random() * 900000000);

    // In a real scenario, we might verify amount here against DB, but for dummy it's fine
    res.status(200).json({
        success: true,
        message: 'Payment successful',
        transactionId,
        amount
    });
};

module.exports = {
    processPayment
};
