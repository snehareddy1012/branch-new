const express = require('express');
const router = express.Router();
const PDFDocument = require('pdfkit');
const Interview = require('../models/interview');
const Turn = require('../models/turn');
const auth = require('../middleware/auth');

// Generate interview report
router.get('/:interviewId', auth, async (req, res) => {
    try {
        const interview = await Interview.findById(req.params.interviewId)
            .populate('candidateId', 'firstName lastName email')
            .populate('interviewerId', 'firstName lastName')
            .populate('questions')
            .populate('turns');

        if (!interview) {
            return res.status(404).json({ message: 'Interview not found' });
        }

        // Create PDF document
        const doc = new PDFDocument();
        
        // Set response headers
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename=interview-${req.params.interviewId}.pdf`);
        
        // Pipe PDF to response
        doc.pipe(res);

        // Add content to PDF
        doc
            .fontSize(25)
            .text('Interview Report', { align: 'center' })
            .moveDown();

        // Add interview details
        doc
            .fontSize(14)
            .text(`Candidate: ${interview.candidateId.firstName} ${interview.candidateId.lastName}`)
            .text(`Interviewer: ${interview.interviewerId.firstName} ${interview.interviewerId.lastName}`)
            .text(`Position: ${interview.position}`)
            .text(`Date: ${interview.startTime.toLocaleDateString()}`)
            .moveDown();

        // Add scores
        doc
            .fontSize(16)
            .text('Scores', { underline: true })
            .moveDown()
            .fontSize(12)
            .text(`Technical: ${interview.finalScore.technical}/10`)
            .text(`Communication: ${interview.finalScore.communication}/10`)
            .text(`Problem Solving: ${interview.finalScore.problemSolving}/10`)
            .text(`Overall: ${interview.finalScore.overall}/10`)
            .moveDown();

        // Add detailed feedback for each turn
        doc
            .fontSize(16)
            .text('Detailed Feedback', { underline: true })
            .moveDown();

        interview.turns.forEach((turn, index) => {
            doc
                .fontSize(14)
                .text(`Question ${index + 1}:`)
                .fontSize(12)
                .text(turn.questionId.text)
                .moveDown()
                .text('Analysis:')
                .text(turn.analysis.feedback)
                .moveDown();
        });

        // Finalize PDF
        doc.end();

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Get interview analytics
router.get('/:interviewId/analytics', auth, async (req, res) => {
    try {
        const interview = await Interview.findById(req.params.interviewId)
            .populate('turns');

        if (!interview) {
            return res.status(404).json({ message: 'Interview not found' });
        }

        // Calculate analytics
        const analytics = {
            duration: 0,
            questionsAnswered: interview.turns.length,
            averageResponseTime: 0,
            sentimentAnalysis: {
                confidence: 0,
                clarity: 0,
                relevance: 0
            },
            keywordFrequency: {},
            starAnalysis: {
                situationCount: 0,
                taskCount: 0,
                actionCount: 0,
                resultCount: 0
            }
        };

        // Process turns
        interview.turns.forEach(turn => {
            // Add duration
            analytics.duration += turn.duration || 0;

            // Add sentiment scores
            analytics.sentimentAnalysis.confidence += turn.analysis.sentiment.confidence;
            analytics.sentimentAnalysis.clarity += turn.analysis.sentiment.clarity;
            analytics.sentimentAnalysis.relevance += turn.analysis.sentiment.relevance;

            // Process keywords
            turn.analysis.keywords.forEach(keyword => {
                analytics.keywordFrequency[keyword] = (analytics.keywordFrequency[keyword] || 0) + 1;
            });

            // Count STAR components
            if (turn.analysis.star.situation) analytics.starAnalysis.situationCount++;
            if (turn.analysis.star.task) analytics.starAnalysis.taskCount++;
            if (turn.analysis.star.action) analytics.starAnalysis.actionCount++;
            if (turn.analysis.star.result) analytics.starAnalysis.resultCount++;
        });

        // Calculate averages
        if (interview.turns.length > 0) {
            analytics.averageResponseTime = analytics.duration / interview.turns.length;
            analytics.sentimentAnalysis.confidence /= interview.turns.length;
            analytics.sentimentAnalysis.clarity /= interview.turns.length;
            analytics.sentimentAnalysis.relevance /= interview.turns.length;
        }

        res.json(analytics);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;