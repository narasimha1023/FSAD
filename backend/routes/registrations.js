const router = require('express').Router();
const Registration = require('../models/Registration');
const Activity = require('../models/Activity');
const { protect, adminOnly } = require('../middleware/auth');

// GET /api/registrations — admin sees all, student sees own
router.get('/', protect, async (req, res) => {
    try {
        const filter = req.user.role === 'admin' ? {} : { student: req.user._id };
        const regs = await Registration.find(filter)
            .populate('student', 'name userId')
            .populate('activity');
        res.json(regs);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// POST /api/registrations — student registers for activity
router.post('/', protect, async (req, res) => {
    try {
        const { activityId } = req.body;
        const activity = await Activity.findById(activityId);
        if (!activity) {
            res.status(404).json({ message: 'Activity not found' });
            return;
        }

        const count = await Registration.countDocuments({ activity: activityId });
        if (count >= activity.capacity) {
            res.status(400).json({ message: 'Activity is full' });
            return;
        }

        const reg = await Registration.create({ student: req.user._id, activity: activityId });
        res.status(201).json(reg);
    } catch (err) {
        if (err.code === 11000) {
            res.status(400).json({ message: 'Already registered' });
            return;
        }
        res.status(500).json({ message: err.message });
    }
});

// DELETE /api/registrations/:activityId — student unregisters
router.delete('/:activityId', protect, async (req, res) => {
    try {
        await Registration.findOneAndDelete({ student: req.user._id, activity: req.params.activityId });
        res.json({ message: 'Unregistered successfully' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// GET /api/registrations/activity/:id — admin sees participants of one activity
router.get('/activity/:id', protect, adminOnly, async (req, res) => {
    try {
        const regs = await Registration.find({ activity: req.params.id })
            .populate('student', 'name userId');
        res.json(regs);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
