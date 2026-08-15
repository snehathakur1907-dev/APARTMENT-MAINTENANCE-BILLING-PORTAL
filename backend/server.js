const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const morgan = require('morgan');
const connectDB = require('./config/db');

dotenv.config();

connectDB();

const app = express();

app.use(cors());
app.use(express.json());
app.use(morgan('dev'));
app.use('/uploads', express.static('uploads'));

app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/residents', require('./routes/residentRoutes'));
app.use('/api/apartments', require('./routes/apartmentRoutes'));
app.use('/api/invoices', require('./routes/invoiceRoutes'));
app.use('/api/payments', require('./routes/paymentRoutes'));
app.use('/api/complaints', require('./routes/complaintRoutes'));
app.use('/api/notices', require('./routes/noticeRoutes'));
app.use('/api/fees', require('./routes/apartmentFeeRoutes'));
app.use('/api/activity', require('./routes/activityRoutes'));
app.use('/api', require('./routes/healthRoutes'));

app.use((error, req, res, next) => {
  if (!error) {
    next();
    return;
  }

  return res.status(400).json({
    success: false,
    data: {},
    message: error.message || 'Request failed',
  });
});

app.use((req, res) => {
  res.status(404).json({
    success: false,
    data: {},
    message: 'Route not found',
  });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
