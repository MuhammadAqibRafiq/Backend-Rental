const { generateMonthlyStatementCSV, sendStatementEmail } = require('../services/statement.service');
const StatementConfig = require('../models/statementConfig.model');
const StatementLog = require('../models/statementLog.model');

const downloadMonthlyStatement = async (req, res) => {
    try {
        const month = req.query.month;
        if (!month || !/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) {
            return res.status(400).json({ status: false, message: 'month query param required in YYYY-MM format', data: null });
        }

        const csv = await generateMonthlyStatementCSV(req.user._id, month);
        if (!csv) {
            return res.status(404).json({ status: false, message: 'No bills found for this month', data: null });
        }

        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', `attachment; filename="statement-${month}.xlsx"`);
        res.status(200).send(csv);
    } catch (error) {
        console.error(error);
        res.status(500).json({ status: false, message: 'Server error', data: null });
    }
};

const sendMonthlyStatement = async (req, res) => {
    try {
        const month = req.query.month;
        if (!month || !/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) {
            return res.status(400).json({ status: false, message: 'month query param required in YYYY-MM format', data: null });
        }

        const config = await StatementConfig.findOne({ owner: req.user._id });
        const targetEmail = req.body.email || config?.sendToEmail || req.user.email;

        const result = await sendStatementEmail({ owner: req.user, month, targetEmail, trigger: 'manual' });

        if (!result.success) {
            return res.status(404).json({ status: false, message: result.message, data: null });
        }

        res.status(200).json({ status: true, message: `Statement sent to ${targetEmail}`, data: null });
    } catch (error) {
        console.error(error);
        res.status(500).json({ status: false, message: 'Server error', data: null });
    }
};

// GET /api/statement/config
const getConfig = async (req, res) => {
    try {
        const config = await StatementConfig.findOne({ owner: req.user._id });
        res.status(200).json({ status: true, message: 'Config fetched', data: { config } });
    } catch (error) {
        console.error(error);
        res.status(500).json({ status: false, message: 'Server error', data: null });
    }
};

// PUT /api/statement/config
const saveConfig = async (req, res) => {
    try {
        const { autoSend, dayOfMonth, sendToEmail, statementMonth } = req.body;

        const config = await StatementConfig.findOneAndUpdate(
            { owner: req.user._id },
            { autoSend, dayOfMonth, sendToEmail: sendToEmail || null, statementMonth },
            { upsert: true, returnDocument: 'after' }
        );

        res.status(200).json({ status: true, message: 'Config saved', data: { config } });
    } catch (error) {
        console.error(error);
        res.status(500).json({ status: false, message: 'Server error', data: null });
    }
};

// GET /api/statement/history
const getHistory = async (req, res) => {
    try {
        const logs = await StatementLog.find({ owner: req.user._id }).sort({ createdAt: -1 }).limit(50);
        res.status(200).json({ status: true, message: 'History fetched', data: { logs } });
    } catch (error) {
        console.error(error);
        res.status(500).json({ status: false, message: 'Server error', data: null });
    }
};

module.exports = { downloadMonthlyStatement, sendMonthlyStatement, getConfig, saveConfig, getHistory };
