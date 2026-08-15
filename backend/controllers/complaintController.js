const Complaint = require('../models/Complaint');
const { addActivity } = require('../utils/activityLog');

const createComplaint = async (req, res) => {
  try {
    const { complaintDescription, subject = '', category = '', subcategory = '' } = req.body;

    if (!complaintDescription) {
      return res.status(400).json({
        success: false,
        data: {},
        message: 'Complaint description is required',
      });
    }

    const complaint = await Complaint.create({
      residentId: req.user._id,
      complaintDescription,
      subject,
      subcategory: category || subcategory,
      imageUrl: req.file ? req.file.filename : '',
    });

    return res.status(201).json({
      success: true,
      data: { complaint },
      message: 'Complaint submitted successfully',
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      data: {},
      message: error.message || 'Unable to submit complaint',
    });
  }
};

const getComplaints = async (req, res) => {
  try {
    const query = req.user.role === 'admin' || req.user.role === 'staff' ? {} : { residentId: req.user._id };

    const complaints = await Complaint.find(query)
      .populate('residentId', 'name email apartmentNumber')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      data: { complaints },
      message: 'Complaints fetched successfully',
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      data: {},
      message: error.message || 'Unable to fetch complaints',
    });
  }
};

const updateComplaintStatus = async (req, res) => {
  try {
    const { status } = req.body;

    const complaint = await Complaint.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    ).populate('residentId', 'name email apartmentNumber');

    if (!complaint) {
      return res.status(404).json({
        success: false,
        data: {},
        message: 'Complaint not found',
      });
    }

    addActivity({
      type: 'complaint',
      actor: req.user?.name || 'Staff',
      message: `Complaint for ${complaint.residentId?.name || 'resident'} moved to ${status}`,
    });

    return res.status(200).json({
      success: true,
      data: { complaint },
      message: 'Complaint status updated successfully',
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      data: {},
      message: error.message || 'Unable to update complaint status',
    });
  }
};

module.exports = {
  createComplaint,
  getComplaints,
  updateComplaintStatus,
};
