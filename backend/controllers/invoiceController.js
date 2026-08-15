const MaintenanceInvoice = require('../models/MaintenanceInvoice');
const Resident = require('../models/Resident');
const ApartmentFee = require('../models/ApartmentFee');
const { addActivity } = require('../utils/activityLog');

const getInvoices = async (req, res) => {
  try {
    const query = req.user.role === 'admin' ? {} : { residentId: req.user._id };
    const invoices = await MaintenanceInvoice.find(query)
      .populate('residentId', 'name email apartmentNumber')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      data: { invoices },
      message: 'Invoices fetched successfully',
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      data: {},
      message: error.message || 'Unable to fetch invoices',
    });
  }
};

const generateInvoices = async (req, res) => {
  try {
    const { month, residentId } = req.body;

    if (!month) {
      return res.status(400).json({
        success: false,
        data: {},
        message: 'Month is required',
      });
    }

    const residentQuery = residentId ? { _id: residentId, role: 'resident' } : { role: 'resident' };
    const residents = await Resident.find(residentQuery).populate('assignedFeeType');

    if (!residents.length) {
      return res.status(404).json({
        success: false,
        data: {},
        message: 'No residents found for invoice generation',
      });
    }

    const [year, monthPart] = month.split('-').map(Number);
    const dueDate = new Date(year, monthPart, 0);
    dueDate.setHours(0, 0, 0, 0);

    const createdInvoices = [];
    const skippedResidents = [];

    for (const resident of residents) {
      if (!resident.assignedFeeType) {
        skippedResidents.push({
          residentId: resident._id,
          residentName: resident.name,
          reason: 'No fee tier assigned',
        });
        continue;
      }

      const existingInvoice = await MaintenanceInvoice.findOne({
        residentId: resident._id,
        month,
      });

      if (existingInvoice) {
        skippedResidents.push({
          residentId: resident._id,
          residentName: resident.name,
          reason: 'Invoice already exists for this month',
        });
        continue;
      }

      const invoice = await MaintenanceInvoice.create({
        residentId: resident._id,
        amount: resident.assignedFeeType.amount,
        dueDate,
        paymentStatus: 'pending',
        createdAt: new Date(),
        month,
        feeType: resident.assignedFeeType.feeLabel,
      });

      createdInvoices.push(invoice);
      addActivity({
        type: 'invoice',
        actor: req.user?.name || 'Admin',
        message: `${req.user?.name || 'Admin'} generated ${resident.assignedFeeType.feeLabel} invoice for ${resident.name} (${month})`,
      });
    }

    return res.status(201).json({
      success: true,
      data: {
        invoices: createdInvoices,
        generatedCount: createdInvoices.length,
        skippedCount: skippedResidents.length,
        skippedResidents,
      },
      message:
        skippedResidents.length > 0
          ? 'Invoices generated with some duplicates skipped'
          : 'Monthly invoices generated successfully',
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      data: {},
      message: error.message || 'Unable to generate invoices',
    });
  }
};

const updateInvoiceStatus = async (req, res) => {
  try {
    const { paymentStatus } = req.body;

    const invoice = await MaintenanceInvoice.findByIdAndUpdate(
      req.params.id,
      { paymentStatus },
      { new: true, runValidators: true }
    ).populate('residentId', 'name email apartmentNumber');

    if (!invoice) {
      return res.status(404).json({
        success: false,
        data: {},
        message: 'Invoice not found',
      });
    }

    return res.status(200).json({
      success: true,
      data: { invoice },
      message: 'Invoice status updated successfully',
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      data: {},
      message: error.message || 'Unable to update invoice status',
    });
  }
};

const deleteInvoice = async (req, res) => {
  try {
    const invoice = await MaintenanceInvoice.findByIdAndDelete(req.params.id).populate(
      'residentId',
      'name apartmentNumber'
    );

    if (!invoice) {
      return res.status(404).json({
        success: false,
        data: {},
        message: 'Invoice not found',
      });
    }

    addActivity({
      type: 'invoice',
      actor: req.user?.name || 'Admin',
      message: `Invoice deleted for ${invoice.residentId?.name || 'resident'} (${invoice.month || 'N/A'})`,
    });

    return res.status(200).json({
      success: true,
      data: {},
      message: 'Invoice deleted successfully',
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      data: {},
      message: error.message || 'Unable to delete invoice',
    });
  }
};

module.exports = {
  getInvoices,
  generateInvoices,
  updateInvoiceStatus,
  deleteInvoice,
};
