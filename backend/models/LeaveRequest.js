// models/LeaveRequest.js

const mongoose = require('mongoose');

const LeaveRequestSchema = new mongoose.Schema({
    // Reference to the User who submitted the request
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User', // Assumes your user model is named 'User'
        required: true,
    },
    username: { // Storing username for easy lookups
        type: String,
        required: true,
    },
    startDate: {
        type: Date,
        required: true,
    },
    endDate: {
        type: Date,
        required: true,
    },
    reason: {
        type: String,
        required: true,
        trim: true,
    },
    status: {
        type: String,
        enum: ['Pending', 'Approved', 'Rejected'],
        default: 'Pending',
    },
    // Optional: Manager/Admin who processed the request
    processedBy: {
        type: String,
        default: null,
    },
    processedAt: {
        type: Date,
        default: null,
    }
}, { timestamps: true });

module.exports = mongoose.model('LeaveRequest', LeaveRequestSchema);