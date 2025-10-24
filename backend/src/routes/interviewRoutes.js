const express = require('express');
const router = express.Router();
const Interview = require('../models/interview');
const Turn = require('../models/turn');
const auth = require('../middleware/auth');
const { uploadAudio } = require('../utils/s3Upload');

// Get all interviews (filtered by role)
router.get('/', auth, async (req, res) => {
    try {
        let interviews;
        if (req.user.role === 'admin') {
            interviews = await Interview.find()
                .populate('candidateId', 'firstName lastName email')
                .populate('interviewerId', 'firstName lastName');
        } else if (req.user.role === 'interviewer') {
            interviews = await Interview.find({ interviewerId: req.user.userId })
                .populate('candidateId', 'firstName lastName email');
        } else {
            interviews = await Interview.find({ candidateId: req.user.userId })
                .populate('interviewerId', 'firstName lastName');
        }
        res.json(interviews);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Create new interview
router.post('/', auth, async (req, res) => {
    try {
        const { candidateId, position, startTime, questions } = req.body;
        
        const interview = new Interview({
            candidateId,
            interviewerId: req.user.userId,
            position,
            startTime,
            questions,
            status: 'scheduled'
        });

        await interview.save();
        res.status(201).json(interview);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Get interview by ID
router.get('/:id', auth, async (req, res) => {
    try {
        const interview = await Interview.findById(req.params.id)
            .populate('candidateId', 'firstName lastName email')
            .populate('interviewerId', 'firstName lastName')
            .populate('questions')
            .populate('turns');

        if (!interview) {
            return res.status(404).json({ message: 'Interview not found' });
        }

        res.json(interview);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Add turn to interview
router.post('/:id/turns', auth, async (req, res) => {
    try {
        const { questionId, transcript, analysis } = req.body;
        const audioFile = req.files?.audio;

        let audioUrl;
        if (audioFile) {
            audioUrl = await uploadAudio(audioFile);
        }

        const turn = new Turn({
            interviewId: req.params.id,
            questionId,
            transcript,
            analysis,
            audioUrl
        });

        await turn.save();

        // Update interview with new turn
        await Interview.findByIdAndUpdate(
            req.params.id,
            { $push: { turns: turn._id } }
        );

        res.status(201).json(turn);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Update interview status
router.patch('/:id/status', auth, async (req, res) => {
    try {
        const { status } = req.body;
        const interview = await Interview.findByIdAndUpdate(
            req.params.id,
            { status },
            { new: true }
        );

        if (!interview) {
            return res.status(404).json({ message: 'Interview not found' });
        }

        res.json(interview);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;