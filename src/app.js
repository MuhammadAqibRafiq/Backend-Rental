const express = require('express');

// Routes
const authRoutes = require('./routes/auth.routes');
const homeRoutes = require('./routes/home.routes');
const tenantRoutes = require('./routes/tenant.routes');
const billRoutes = require('./routes/bill.routes');
const statementRoutes = require('./routes/statement.routes');
const cronRoutes = require('./routes/cron.routes');

const app = express();

app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/homes', homeRoutes);
app.use('/api/tenants', tenantRoutes);
app.use('/api/bills', billRoutes);
app.use('/api/statement', statementRoutes);
app.use('/api/cron', cronRoutes);

module.exports = app;