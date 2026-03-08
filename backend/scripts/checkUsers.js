const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('../models/userModel');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '../.env') });

const checkUsers = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('MongoDB Connected');

        const users = await User.find({}, 'username email isAdmin');
        console.log('Users in DB:');
        console.table(users.map(u => ({ username: u.username, email: u.email, isAdmin: u.isAdmin })));

        process.exit();
    } catch (error) {
        console.error(error);
        process.exit(1);
    }
};

checkUsers();
