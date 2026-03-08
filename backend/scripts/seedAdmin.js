const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('../models/userModel');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '../.env') });

const seedAdmin = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('MongoDB Connected...');

        const adminExists = await User.findOne({ username: 'admin' });

        if (adminExists) {
            console.log('Admin already exists. Updating credentials...');
            adminExists.password = 'admin123';
            adminExists.email = 'admin@pglife.com';
            adminExists.isAdmin = true;
            await adminExists.save();
        } else {
            const admin = new User({
                username: 'admin',
                email: 'admin@pglife.com',
                password: 'admin123',
                isAdmin: true
            });
            await admin.save();
        }

        console.log('Admin User Seeded Successfully!');
        process.exit();
    } catch (error) {
        console.error(`Error: ${error.message}`);
        process.exit(1);
    }
};

seedAdmin();
