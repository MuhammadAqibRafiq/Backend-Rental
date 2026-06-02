const express = require('express');
const authMiddleware = require('../middleware/auth.midldleware');
const {
    downloadMonthlyStatement,
    sendMonthlyStatement,
    getConfig,
    saveConfig,
    getHistory,
} = require('../controller/statement.controller');

const router = express.Router();

router.get('/monthly', authMiddleware, downloadMonthlyStatement);
router.post('/monthly/send', authMiddleware, sendMonthlyStatement);
router.get('/config', authMiddleware, getConfig);
router.put('/config', authMiddleware, saveConfig);
router.get('/history', authMiddleware, getHistory);

module.exports = router;
