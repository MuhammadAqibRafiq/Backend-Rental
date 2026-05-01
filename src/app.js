const express = require('express');

// Routes
const authRoutes = require('./routes/auth.routes');

const app = express();

app.use(express.json());

app.use('/api/auth', authRoutes);

module.exports = app;