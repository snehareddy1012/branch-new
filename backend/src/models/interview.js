const mongoose = require('mongoose');

const interviewSchema = new mongoose.Schema({
    candidateId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    interviewerId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    position: {
        type: String,
        required: true
    },
    status: {
        type: String,
        enum: ['scheduled', 'in-progress', 'completed', 'cancelled'],
        default: 'scheduled'
    },
    startTime: {
        type: Date,
        required: true
    },
    endTime: Date,
    questions: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Question'
    }],
    turns: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Turn'
    }],
    finalScore: {
        technical: Number,
        communication: Number,
        problemSolving: Number,
        overall: Number
    },
    feedback: String,
    audioUrl: String,
    reportUrl: String
}, {
    timestamps: true
});

const Interview = mongoose.model('Interview', interviewSchema);
module.exports = Interview;