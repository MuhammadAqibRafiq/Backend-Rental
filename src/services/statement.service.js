const ExcelJS = require('exceljs');
const billModel = require('../models/bill.model');
const StatementLog = require('../models/statementLog.model');
const { sendEmail } = require('./email.sevices');

const HEADER_COLOR = '2563EB';   // blue
const HOME_COLOR   = '1E40AF';   // dark blue
const ALT_ROW      = 'DBEAFE';   // light blue alternate row

const generateMonthlyStatementCSV = async (ownerId, month) => {
    const bills = await billModel
        .find({ month })
        .populate({
            path: 'tenant',
            populate: { path: 'home', match: { owner: ownerId } },
        });

    const ownerBills = bills.filter(b => b.tenant && b.tenant.home && String(b.tenant.home.owner) === String(ownerId));
    if (ownerBills.length === 0) return null;

    // Group by home
    const homes = {};
    for (const b of ownerBills) {
        const homeId = String(b.tenant.home._id);
        if (!homes[homeId]) homes[homeId] = { name: b.tenant.home.name, bills: [] };
        homes[homeId].bills.push(b);
    }

    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet('Statement');

    const COLS = 6;
    sheet.columns = [
        { width: 28 }, // Id
        { width: 22 }, // Unit
        { width: 18 }, // Name
        { width: 14 }, // Date
        { width: 14 }, // Total
        { width: 18 }, // Received Amount
    ];

    // ── Header row ──────────────────────────────────────────────
    const headerRow = sheet.addRow(['Id', 'Unit', 'Name', 'Date', 'Total', 'Received Amount']);
    headerRow.height = 22;
    headerRow.eachCell(cell => {
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: `FF${HEADER_COLOR}` } };
        cell.font = { bold: true, color: { argb: 'FFFFFFFF' }, size: 11 };
        cell.alignment = { vertical: 'middle', horizontal: 'center' };
        cell.border = { bottom: { style: 'thin', color: { argb: 'FFFFFFFF' } } };
    });

    for (const home of Object.values(homes)) {
        // ── Home name row (merged across all columns) ────────────
        sheet.addRow([]);  // blank spacer
        const homeRowNum = sheet.lastRow.number + 1;
        const homeRow = sheet.addRow([home.name]);
        homeRow.height = 20;
        sheet.mergeCells(homeRowNum, 1, homeRowNum, COLS);
        homeRow.getCell(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: `FF${ALT_ROW}` } };
        homeRow.getCell(1).font = { bold: true, color: { argb: 'FF1E40AF' }, size: 12 };
        homeRow.getCell(1).alignment = { vertical: 'middle', horizontal: 'center' };

        // ── Tenant rows ──────────────────────────────────────────
        home.bills.forEach((b, i) => {
            const row = sheet.addRow([
                String(b.tenant._id),
                b.tenant.unit || '',
                b.tenant.name || '',
                `${month}-07`,
                b.remainingBalance,
                '',
            ]);
            row.height = 18;
            row.eachCell(cell => {
                cell.alignment = { vertical: 'middle' };
            });
        });
    }

    return await workbook.xlsx.writeBuffer();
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
            [{ filename: `statement-${month}.xlsx`, content: Buffer.from(csv).toString('base64') }]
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
