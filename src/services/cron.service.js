const cron = require('node-cron');
const StatementConfig = require('../models/statementConfig.model');
const StatementLog = require('../models/statementLog.model');
const UserModel = require('../models/user.model');
const { sendStatementEmail } = require('./statement.service');

const TIMEZONE = 'Asia/Karachi';

// Today's year/month/day in Pakistan time, whatever timezone the server runs in.
const getTodayInTimezone = () => {
    const parts = new Intl.DateTimeFormat('en-CA', {
        timeZone: TIMEZONE,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
    }).formatToParts(new Date());
    const get = (type) => Number(parts.find(p => p.type === type).value);
    return { year: get('year'), month: get('month'), day: get('day') };
};

const formatMonth = (year, month) => `${year}-${String(month).padStart(2, '0')}`;

let isRunning = false;

// Sends today's auto statements. Safe to call more than once a day:
// an owner who already got a successful auto statement for that month is skipped.
const runStatementAutoSend = async () => {
    if (isRunning) {
        return { skipped: true, reason: 'Already running' };
    }
    isRunning = true;

    const summary = { day: null, checked: 0, sent: 0, alreadySent: 0, failed: 0 };

    try {
        const { year, month, day } = getTodayInTimezone();
        summary.day = day;
        const currentMonth = formatMonth(year, month);
        const previousMonth = month === 1 ? formatMonth(year - 1, 12) : formatMonth(year, month - 1);

        console.log(`[CRON] Running statement auto-send check for day ${day}`);

        const configs = await StatementConfig.find({ autoSend: true, dayOfMonth: day });
        summary.checked = configs.length;

        for (const config of configs) {
            try {
                const owner = await UserModel.findById(config.owner);
                if (!owner) continue;

                const statementMonth = config.statementMonth === 'previous' ? previousMonth : currentMonth;

                const alreadySent = await StatementLog.exists({
                    owner: owner._id,
                    month: statementMonth,
                    trigger: 'auto',
                    status: 'success',
                });
                if (alreadySent) {
                    summary.alreadySent++;
                    continue;
                }

                const targetEmail = config.sendToEmail || owner.email;
                console.log(`[CRON] Sending ${statementMonth} statement to ${targetEmail} for owner ${owner._id}`);

                const result = await sendStatementEmail({ owner, month: statementMonth, targetEmail, trigger: 'auto' });
                if (result.success) summary.sent++;
                else summary.failed++;
            } catch (err) {
                summary.failed++;
                console.error(`[CRON] Failed for config ${config._id}:`, err);
            }
        }

        console.log('[CRON] Done', summary);
        return summary;
    } finally {
        isRunning = false;
    }
};

const startCronJobs = () => {
    // Every day at 8:00 AM Pakistan time. On Render's free plan the server may be
    // asleep at that time; the GitHub Actions workflow calls /api/cron/statements as backup.
    cron.schedule('0 8 * * *', () => {
        runStatementAutoSend().catch(err => console.error('[CRON] Auto-send crashed:', err));
    }, { timezone: TIMEZONE });

    console.log('[CRON] Statement auto-send job scheduled');
};

module.exports = { startCronJobs, runStatementAutoSend };
