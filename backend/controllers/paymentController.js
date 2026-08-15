const MaintenanceInvoice = require('../models/MaintenanceInvoice');
const Payment = require('../models/Payment');

const createPayment = async (req, res) => {
  try {
    const { invoiceId, amountPaid } = req.body;

    if (!invoiceId || !amountPaid) {
      return res.status(400).json({
        success: false,
        data: {},
        message: 'Invoice ID and amount are required',
      });
    }

    const invoice = await MaintenanceInvoice.findById(invoiceId).populate(
      'residentId',
      'name email apartmentNumber'
    );

    if (!invoice) {
      return res.status(404).json({
        success: false,
        data: {},
        message: 'Invoice not found',
      });
    }

    if (req.user.role === 'resident' && String(invoice.residentId._id) !== String(req.user._id)) {
      return res.status(403).json({
        success: false,
        data: {},
        message: 'You can only pay your own invoices',
      });
    }

    const payment = await Payment.create({
      invoiceId,
      amountPaid,
      paymentDate: new Date(),
    });

    invoice.paymentStatus = 'paid';
    await invoice.save();

    const populatedPayment = await Payment.findById(payment._id).populate({
      path: 'invoiceId',
      populate: {
        path: 'residentId',
        select: 'name email apartmentNumber',
      },
    });

    return res.status(201).json({
      success: true,
      data: { payment: populatedPayment },
      message: 'Payment recorded successfully',
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      data: {},
      message: error.message || 'Unable to record payment',
    });
  }
};

const getPaymentHistory = async (req, res) => {
  try {
    const populateConfig = {
      path: 'invoiceId',
      populate: {
        path: 'residentId',
        select: 'name email apartmentNumber',
      },
    };

    let payments;

    if (req.user.role === 'admin') {
      payments = await Payment.find().populate(populateConfig).sort({ paymentDate: -1 });
    } else {
      const invoices = await MaintenanceInvoice.find({ residentId: req.user._id }).select('_id');
      const invoiceIds = invoices.map((invoice) => invoice._id);
      payments = await Payment.find({ invoiceId: { $in: invoiceIds } })
        .populate(populateConfig)
        .sort({ paymentDate: -1 });
    }

    return res.status(200).json({
      success: true,
      data: { payments },
      message: 'Payment history fetched successfully',
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      data: {},
      message: error.message || 'Unable to fetch payment history',
    });
  }
};

module.exports = {
  createPayment,
  getPaymentHistory,
};
