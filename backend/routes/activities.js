const router = require('express').Router();
const Activity = require('../models/Activity');
const Notification = require('../models/Notification');
const { protect, adminOnly } = require('../middleware/auth');

// GET /api/activities — all users
router.get('/', protect, async (req, res) => {
    try {
        const activities = await Activity.find().sort({ date: 1 });
        res.json(activities);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// POST /api/activities — admin only
router.post('/', protect, adminOnly, async (req, res) => {
    try {
        const activity = await Activity.create({ ...req.body, createdBy: req.user._id });
        await Notification.create({ message: `New activity "${activity.name}" is now available!` });
        res.status(201).json(activity);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// PUT /api/activities/:id — admin only
router.put('/:id', protect, adminOnly, async (req, res) => {
    try {
        const activity = await Activity.findByIdAndUpdate(req.params.id, req.body, { new: true });
        if (!activity) {
            res.status(404).json({ message: 'Activity not found' });
            return;
        }
        await Notification.create({ message: `Activity "${activity.name}" has been updated` });
        res.json(activity);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// DELETE /api/activities/:id — admin only
router.delete('/:id', protect, adminOnly, async (req, res) => {
    try {
        const activity = await Activity.findByIdAndDelete(req.params.id);
        if (!activity) {
            res.status(404).json({ message: 'Activity not found' });
            return;
        }
        res.json({ message: 'Activity deleted' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
