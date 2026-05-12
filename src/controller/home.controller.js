const homeModel = require('../models/home.model');

const createHome = async (req, res) => {
    try {
        const { name, address } = req.body;

        const home = new homeModel({
            owner: req.user._id,
            name,
            address,
        });

        await home.save();

        res.status(201).json({
            status: true,
            message: 'Home created successfully',
            data: { home },
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ status: false, message: 'Server error', data: null });
    }
};

const getMyHomes = async (req, res) => {
    try {
        const homes = await homeModel.find({ owner: req.user._id });

        res.status(200).json({
            status: true,
            message: 'Homes fetched successfully',
            data: { homes },
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ status: false, message: 'Server error', data: null });
    }
};

const getHome = async (req, res) => {
    try {
        const home = await homeModel.findOne({
            _id: req.params.id,
            owner: req.user._id,
        });

        if (!home) {
            return res.status(404).json({ status: false, message: 'Home not found', data: null });
        }

        res.status(200).json({
            status: true,
            message: 'Home fetched successfully',
            data: { home },
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ status: false, message: 'Server error', data: null });
    }
};

const updateHome = async (req, res) => {
    try {
        const { name, address } = req.body;

        const home = await homeModel.findOneAndUpdate(
            { _id: req.params.id, owner: req.user._id },
            { $set: { name, address } },
            { new: true, runValidators: true, omitUndefined: true }
        );

        if (!home) {
            return res.status(404).json({ status: false, message: 'Home not found', data: null });
        }

        res.status(200).json({
            status: true,
            message: 'Home updated successfully',
            data: { home },
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ status: false, message: 'Server error', data: null });
    }
};

const deleteHome = async (req, res) => {
    try {
        const home = await homeModel.findOneAndDelete({
            _id: req.params.id,
            owner: req.user._id,
        });

        if (!home) {
            return res.status(404).json({ status: false, message: 'Home not found', data: null });
        }

        res.status(200).json({
            status: true,
            message: 'Home deleted successfully',
            data: null,
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ status: false, message: 'Server error', data: null });
    }
};

module.exports = { createHome, getMyHomes, getHome, updateHome, deleteHome };
