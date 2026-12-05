require('dotenv').config();

const PORT = process.env.PORT || 8000;
const app = require('./src/app');
const connectDB = require('./src/config/db');
const { startCronJobs } = require('./src/services/cron.service');

connectDB();
startCronJobs();

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});