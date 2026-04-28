const mongoose = require('mongoose');

const activitySchema = new mongoose.Schema({
    name:        { type: String, required: true },
    type:        { type: String, enum: ['club', 'sport', 'event'], required: true },
    description: { type: String, required: true },
    date:        { type: Date, required: true },
    capacity:    { type: Number, required: true },
    status:      { type: String, enum: ['upcoming', 'ongoing', 'completed'], default: 'upcoming' },
    createdBy:   { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true });

module.exports = mongoose.model('Activity', activitySchema);
