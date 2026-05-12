const billModel = require('../models/bill.model');
const tenantModel = require('../models/tenant.model');
const homeModel = require('../models/home.model');

// GET prepare — returns tenant charges pre-filled for bill form + previousBalance from last bill
const prepareBill = async (req, res) => {
    try {
        const tenant = await tenantModel.findById(req.params.tenantId).populate('home');
        if (!tenant) {
            return res.status(404).json({ status: false, message: 'Tenant not found', data: null });
        }
        if (String(tenant.home.owner) !== String(req.user._id)) {
            return res.status(403).json({ status: false, message: 'Forbidden', data: null });
        }

        // fixed → amount already set, variable → amount 0 (owner will fill)
        const charges = tenant.charges.map(c => ({
            label: c.label,
            chargeType: c.chargeType,
            amount: c.chargeType === 'fixed' ? c.amount : 0,
        }));

        // Find last bill's remainingBalance to carry forward as previousBalance
        const lastBill = await billModel
            .findOne({ tenant: req.params.tenantId })
            .sort({ month: -1 });

        const previousBalance = lastBill ? lastBill.remainingBalance : 0;

        res.status(200).json({
            status: true,
            message: 'Bill prepared successfully',
            data: {
                tenantId: tenant._id,
                charges,
                previousBalance,
            },
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ status: false, message: 'Server error', data: null });
    }
};

// POST — owner submits all charges (fixed + variable) after filling variable amounts
const createBill = async (req, res) => {
    try {
        const { tenantId, month, charges, previousBalance = 0, amountReceived = 0 } = req.body;

        const tenant = await tenantModel.findById(tenantId).populate('home');
        if (!tenant) {
            return res.status(404).json({ status: false, message: 'Tenant not found', data: null });
        }
        if (String(tenant.home.owner) !== String(req.user._id)) {
            return res.status(403).json({ status: false, message: 'Forbidden', data: null });
        }

        const existing = await billModel.findOne({ tenant: tenantId, month });
        if (existing) {
            return res.status(400).json({ status: false, message: `Bill for ${month} already exists`, data: null });
        }

        const totalAmount = charges.reduce((sum, c) => sum + c.amount, 0);
        const totalDue = totalAmount + previousBalance;
        const remainingBalance = totalDue - amountReceived;

        const bill = await billModel.create({
            home: tenant.home._id,
            tenant: tenantId,
            month,
            charges,
            totalAmount,
            previousBalance,
            totalDue,
            amountReceived,
            remainingBalance,
        });

        res.status(201).json({
            status: true,
            message: 'Bill created successfully',
            data: { bill },
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ status: false, message: 'Server error', data: null });
    }
};

const getBillsByHome = async (req, res) => {
    try {
        const home = await homeModel.findOne({ _id: req.params.homeId, owner: req.user._id });
        if (!home) {
            return res.status(404).json({ status: false, message: 'Home not found', data: null });
        }

        const filter = { home: home._id };
        if (req.query.month) filter.month = req.query.month;

        const bills = await billModel.find(filter).populate('tenant', 'name phone');

        res.status(200).json({
            status: true,
            message: 'Bills fetched successfully',
            data: { bills },
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ status: false, message: 'Server error', data: null });
    }
};

const getBillsByTenant = async (req, res) => {
    try {
        const tenant = await tenantModel.findById(req.params.tenantId).populate('home');
        if (!tenant) {
            return res.status(404).json({ status: false, message: 'Tenant not found', data: null });
        }
        if (String(tenant.home.owner) !== String(req.user._id)) {
            return res.status(403).json({ status: false, message: 'Forbidden', data: null });
        }

        const bills = await billModel.find({ tenant: req.params.tenantId }).sort({ month: -1 });

        res.status(200).json({
            status: true,
            message: 'Bills fetched successfully',
            data: { bills },
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ status: false, message: 'Server error', data: null });
    }
};

const updateBill = async (req, res) => {
    try {
        const { charges, amountReceived } = req.body;

        const bill = await billModel.findById(req.params.id).populate({ path: 'tenant', populate: 'home' });
        if (!bill) {
            return res.status(404).json({ status: false, message: 'Bill not found', data: null });
        }
        if (String(bill.tenant.home.owner) !== String(req.user._id)) {
            return res.status(403).json({ status: false, message: 'Forbidden', data: null });
        }

        if (charges) {
            bill.charges = charges;
            bill.totalAmount = charges.reduce((sum, c) => sum + c.amount, 0);
            bill.totalDue = bill.totalAmount + bill.previousBalance;
        }

        if (amountReceived !== undefined) {
            bill.amountReceived = amountReceived;
        }

        bill.remainingBalance = bill.totalDue - bill.amountReceived;

        await bill.save();

        res.status(200).json({
            status: true,
            message: 'Bill updated successfully',
            data: { bill },
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ status: false, message: 'Server error', data: null });
    }
};

module.exports = { prepareBill, createBill, getBillsByHome, getBillsByTenant, updateBill };
