const { Parser } = require('json2csv');
const billModel = require('../models/bill.model');
const StatementLog = require('../models/statementLog.model');
const { sendEmail } = require('./email.sevices');

const generateMonthlyStatementCSV = async (ownerId, month) => {
    const bills = await billModel
        .find({ month })
        .populate({
            path: 'tenant',
            populate: { path: 'home', match: { owner: ownerId } },
        });

    const ownerBills = bills.filter(b => b.tenant && b.tenant.home && String(b.tenant.home.owner) === String(ownerId));

    if (ownerBills.length === 0) return null;

    const rows = ownerBills.map(b => ({
        userId: b.tenant.unit || String(b.tenant._id),
        name: b.tenant.name,
        date: `${month}-07`,
        totalDue: b.totalDue,
        receivedAmount: '',
    }));

    const fields = [
        { label: 'userId', value: 'userId' },
        { label: 'name', value: 'name' },
        { label: 'date', value: 'date' },
        { label: 'total', value: 'totalDue' },
        { label: 'receivedAmount', value: 'receivedAmount' },
    ];

    const parser = new Parser({ fields });
    return parser.parse(rows);
};

const sendStatementEmail = async ({ owner, month, targetEmail, trigger = 'manual' }) => {
    const csv = await generateMonthlyStatementCSV(owner._id, month);

    if (!csv) {
        await StatementLog.create({
            owner: owner._id,
            month,
            sentTo: targetEmail,
            trigger,
            status: 'failed',
            error: 'No bills found for this month',
        });
        return { success: false, message: 'No bills found for this month' };
    }

    const html = `
        <h2>Monthly Statement — ${month}</h2>
        <p>Hi ${owner.name},</p>
        <p>Please find the attached rent statement for <strong>${month}</strong>.</p>
        <p>Fill in the <strong>receivedAmount</strong> column for each tenant and upload it back to the portal.</p>
        <br/>
        <p>— Rantal Team</p>
    `;

    try {
        await sendEmail(
            targetEmail,
            `Rent Statement — ${month}`,
            html,
            [{ filename: `statement-${month}.csv`, content: Buffer.from(csv).toString('base64') }]
        );

        await StatementLog.create({
            owner: owner._id,
            month,
            sentTo: targetEmail,
            trigger,
            status: 'success',
        });

        return { success: true };
    } catch (err) {
        await StatementLog.create({
            owner: owner._id,
            month,
            sentTo: targetEmail,
            trigger,
            status: 'failed',
            error: err.message,
        });
        return { success: false, message: err.message };
    }
};

module.exports = { generateMonthlyStatementCSV, sendStatementEmail };
