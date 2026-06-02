const cron = require('node-cron');
const StatementConfig = require('../models/statementConfig.model');
const UserModel = require('../models/user.model');
const { sendStatementEmail } = require('./statement.service');

const startCronJobs = () => {
    // Runs every day at 8:00 AM
    cron.schedule('0 8 * * *', async () => {
        const today = new Date();
        const dayOfMonth = today.getDate();
        const getMonth = (usePrevious) => {
            const d = usePrevious
                ? new Date(today.getFullYear(), today.getMonth() - 1, 1)
                : today;
            return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
        };

        console.log(`[CRON] Running statement auto-send check for day ${dayOfMonth}`);

        const configs = await StatementConfig.find({ autoSend: true, dayOfMonth });
        if (!configs.length) return;

        for (const config of configs) {
            const owner = await UserModel.findById(config.owner);
            if (!owner) continue;

            const targetEmail = config.sendToEmail || owner.email;
            const month = getMonth(config.statementMonth === 'previous');

            console.log(`[CRON] Sending statement to ${targetEmail} for owner ${owner.name}`);

            await sendStatementEmail({ owner, month, targetEmail, trigger: 'auto' });
        }
    });

    console.log('[CRON] Statement auto-send job scheduled');
};

module.exports = { startCronJobs };
