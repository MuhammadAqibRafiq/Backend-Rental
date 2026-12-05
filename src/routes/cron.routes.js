const crypto = require('crypto');
const express = require('express');
const { runStatementAutoSend } = require('../services/cron.service');

const router = express.Router();

// Only callers that know CRON_SECRET (the GitHub Actions workflow) may trigger jobs.
const cronAuth = (req, res, next) => {
    const secret = process.env.CRON_SECRET;
    if (!secret) {
        return res.status(503).json({ status: false, message: 'CRON_SECRET is not configured', data: null });
    }

    const given = Buffer.from(req.get('x-cron-secret') || '');
    const expected = Buffer.from(secret);
    if (given.length !== expected.length || !crypto.timingSafeEqual(given, expected)) {
        return res.status(401).json({ status: false, message: 'Unauthorized', data: null });
    }
    next();
};

// POST /api/cron/statements
router.post('/statements', cronAuth, async (req, res) => {
    try {
        const summary = await runStatementAutoSend();
        res.status(200).json({ status: true, message: 'Statement auto-send finished', data: summary });
    } catch (error) {
        console.error(error);
        res.status(500).json({ status: false, message: 'Server error', data: null });
    }
});

module.exports = router;
