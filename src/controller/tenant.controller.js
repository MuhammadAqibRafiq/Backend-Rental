const tenantModel = require('../models/tenant.model');
const homeModel = require('../models/home.model');

const assertOwnedHome = async (homeId, ownerId) => {
    return homeModel.findOne({ _id: homeId, owner: ownerId });
};

const createTenant = async (req, res) => {
    try {
        const { homeId, name, phone, unit, charges = [] } = req.body;

        const home = await assertOwnedHome(homeId, req.user._id);
        if (!home) {
            return res.status(404).json({ status: false, message: 'Home not found', data: null });
        }

        const tenant = await tenantModel.create({
            home: home._id,
            name,
            phone,
            unit,
            charges,
        });

        res.status(201).json({
            status: true,
            message: 'Tenant created successfully',
            data: { tenant },
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ status: false, message: 'Server error', data: null });
    }
};

const getTenantsByHome = async (req, res) => {
    try {
        const home = await assertOwnedHome(req.params.homeId, req.user._id);
        if (!home) {
            return res.status(404).json({ status: false, message: 'Home not found', data: null });
        }

        const tenants = await tenantModel.find({ home: home._id });

        res.status(200).json({
            status: true,
            message: 'Tenants fetched successfully',
            data: { tenants },
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ status: false, message: 'Server error', data: null });
    }
};

const updateTenant = async (req, res) => {
    try {
        const { name, phone, unit, charges, active } = req.body;

        const tenant = await tenantModel.findById(req.params.id).populate('home');
        if (!tenant) {
            return res.status(404).json({ status: false, message: 'Tenant not found', data: null });
        }
        if (String(tenant.home.owner) !== String(req.user._id)) {
            return res.status(403).json({ status: false, message: 'Forbidden', data: null });
        }

        if (charges !== undefined) tenant.charges = charges;
        if (name !== undefined) tenant.name = name;
        if (phone !== undefined) tenant.phone = phone;
        if (unit !== undefined) tenant.unit = unit;
        if (active !== undefined) tenant.active = active;

        await tenant.save();

        res.status(200).json({
            status: true,
            message: 'Tenant updated successfully',
            data: { tenant },
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ status: false, message: 'Server error', data: null });
    }
};

const deleteTenant = async (req, res) => {
    try {
        const tenant = await tenantModel.findById(req.params.id).populate('home');
        if (!tenant) {
            return res.status(404).json({ status: false, message: 'Tenant not found', data: null });
        }
        if (String(tenant.home.owner) !== String(req.user._id)) {
            return res.status(403).json({ status: false, message: 'Forbidden', data: null });
        }

        await tenant.deleteOne();

        res.status(200).json({
            status: true,
            message: 'Tenant deleted successfully',
            data: null,
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ status: false, message: 'Server error', data: null });
    }
};

module.exports = { createTenant, getTenantsByHome, updateTenant, deleteTenant };
