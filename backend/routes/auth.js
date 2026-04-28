const router = require('express').Router();
const jwt = require('jsonwebtoken');
const User = require('../models/User');

// POST /api/auth/login
router.post('/login', async (req, res) => {
    const { userId, password } = req.body;
    try {
        const user = await User.findOne({ userId });
        if (!user || !(await user.matchPassword(password))) {
            res.status(401).json({ message: 'Invalid credentials' });
            return;
        }

        const mfaCode = Math.floor(100000 + Math.random() * 900000).toString();
        user.mfaCode   = mfaCode;
        user.mfaExpiry = new Date(Date.now() + 5 * 60 * 1000);
        await user.save();

        res.json({ message: 'MFA code sent', mfaCode, userId: user._id, role: user.role });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// POST /api/auth/verify-mfa
router.post('/verify-mfa', async (req, res) => {
    const { userId, mfaCode } = req.body;
    try {
        const user = await User.findById(userId);
        if (!user) {
            res.status(404).json({ message: 'User not found' });
            return;
        }
        if (user.mfaCode !== mfaCode || user.mfaExpiry < new Date()) {
            res.status(401).json({ message: 'Invalid or expired MFA code' });
            return;
        }

        user.mfaCode = null;
        user.mfaExpiry = null;
        await user.save();

        const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '1d' });
        res.json({ token, name: user.name, role: user.role, id: user._id });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
