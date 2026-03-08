const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('../models/userModel');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '../.env') });

const makeAdmin = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('MongoDB Connected');

        const email = 'imtiyaz@gmail.com';
        const user = await User.findOneAndUpdate(
            { email },
            { isAdmin: true },
            { new: true }
        );

        if (user) {
            console.log(`User ${user.username} (${user.email}) is now an Admin.`);
        } else {
            console.log(`User with email ${email} not found.`);
        }

        process.exit();
    } catch (error) {
        console.error(error);
        process.exit(1);
    }
};

makeAdmin();
