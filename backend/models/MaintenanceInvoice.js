const mongoose = require('mongoose');

const maintenanceInvoiceSchema = new mongoose.Schema({
  residentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Resident',
    required: true,
  },
  amount: {
    type: Number,
    required: true,
    min: 0,
  },
  dueDate: {
    type: Date,
    required: true,
  },
  month: {
    type: String,
    default: '',
    trim: true,
  },
  feeType: {
    type: String,
    default: 'standard',
    trim: true,
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'paid', 'overdue'],
    default: 'pending',
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('MaintenanceInvoice', maintenanceInvoiceSchema);
