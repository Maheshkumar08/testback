const express = require('express');
const cors = require('cors');
const helmet = require('helmet');

const businessRoutes = require('./routes/business');
const customerRoutes = require('./routes/customer');
const { errorHandler, notFoundHandler } = require('./middleware/errorHandler');

const app = express();

const CLIENT_URL = process.env.CLIENT_URL || '*';

app.use(helmet());
app.use(
  cors({
    origin: CLIENT_URL,
    credentials: true,
  })
);
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

app.get('/health', (req, res) => {
  res.status(200).json({ success: true, message: 'ReputeAI API is running' });
});

app.use('/business', businessRoutes);
app.use('/', customerRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
