const mongoose = require('mongoose');

const turnSchema = new mongoose.Schema({
    interviewId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Interview',
        required: true
    },
    questionId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Question',
        required: true
    },
    audioUrl: String,
    transcript: String,
    analysis: {
        star: {
            situation: String,
            task: String,
            action: String,
            result: String
        },
        sentiment: {
            confidence: Number,
            clarity: Number,
            relevance: Number
        },
        keywords: [String],
        feedback: String
    },
    duration: Number,
    scores: {
        technical: Number,
        communication: Number,
        structure: Number
    }
}, {
    timestamps: true
});

const Turn = mongoose.model('Turn', turnSchema);
module.exports = Turn;