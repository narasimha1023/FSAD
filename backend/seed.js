require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');

const users = [
    { name: 'Sidhu',      userId: 'STU001', password: 'student123', role: 'student' },
    { name: 'John Doe',   userId: 'STU002', password: 'pass123',    role: 'student' },
    { name: 'Jane Smith', userId: 'STU003', password: 'demo123',    role: 'student' },
    { name: 'Admin User', userId: 'ADMIN001', password: 'admin123',   role: 'admin' },
    { name: 'Manager',    userId: 'ADMIN002', password: 'manager123', role: 'admin' }
];

async function seed() {
    await mongoose.connect(process.env.MONGO_URI);
    await User.deleteMany({});
    // Use save() on each so the bcrypt pre-save hook runs
    for (const u of users) {
        await new User(u).save();
    }
    console.log('✅ Users seeded successfully');
    console.log('Students : STU001/student123, STU002/pass123, STU003/demo123');
    console.log('Admins   : ADMIN001/admin123, ADMIN002/manager123');
    process.exit();
}

seed().catch(err => { console.error(err); process.exit(1); });
