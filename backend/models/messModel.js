const mongoose = require('mongoose');

const messSchema = mongoose.Schema({
    name: {
        type: String,
        required: true,
        unique: true
    },
    description: {
        type: String,
        required: true
    },
    status: {
        type: String,
        required: true
    },
    menu: [{
        type: String
    }],
    price: {
        type: Number,
        required: true
    }
}, {
    timestamps: true
});

const Mess = mongoose.model('Mess', messSchema);

module.exports = Mess;
