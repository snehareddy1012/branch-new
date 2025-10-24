const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema({
    text: {
        type: String,
        required: true
    },
    category: {
        type: String,
        required: true,
        enum: ['technical', 'behavioral', 'system-design', 'problem-solving']
    },
    difficulty: {
        type: String,
        enum: ['easy', 'medium', 'hard'],
        default: 'medium'
    },
    tags: [String],
    expectedDuration: {
        type: Number,  // in seconds
        default: 180
    },
    rubric: {
        criteria: [{
            name: String,
            description: String,
            weight: Number,
            metrics: [{
                score: Number,
                description: String
            }]
        }]
    },
    sampleAnswer: {
        text: String,
        keywords: [String],
        starFormat: {
            situation: String,
            task: String,
            action: String,
            result: String
        }
    },
    usageCount: {
        type: Number,
        default: 0
    },
    averageScore: {
        type: Number,
        default: 0
    }
}, {
    timestamps: true
});

const Question = mongoose.model('Question', questionSchema);
module.exports = Question;