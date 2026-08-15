const Resident = require('../models/Resident');
const { addActivity } = require('../utils/activityLog');

const getResidents = async (req, res) => {
  try {
    const residents = await Resident.find()
      .select('-password')
      .populate('assignedFeeType', 'feeLabel amount')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      data: { residents },
      message: 'Residents fetched successfully',
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      data: {},
      message: error.message || 'Unable to fetch residents',
    });
  }
};

const getResidentById = async (req, res) => {
  try {
    const resident = await Resident.findById(req.params.id)
      .select('-password')
      .populate('assignedFeeType', 'feeLabel amount');
    if (!resident) {
      return res.status(404).json({
        success: false,
        data: {},
        message: 'Resident not found',
      });
    }

    return res.status(200).json({
      success: true,
      data: { resident },
      message: 'Resident fetched successfully',
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      data: {},
      message: error.message || 'Unable to fetch resident',
    });
  }
};

const updateResident = async (req, res) => {
  try {
    const { name, email, apartmentNumber, contactDetails, role, assignedFeeType } = req.body;
    const resident = await Resident.findById(req.params.id);

    if (!resident) {
      return res.status(404).json({
        success: false,
        data: {},
        message: 'Resident not found',
      });
    }

    resident.name = name ?? resident.name;
    resident.email = email ? email.toLowerCase() : resident.email;
    resident.apartmentNumber = apartmentNumber ?? resident.apartmentNumber;
    resident.contactDetails = contactDetails ?? resident.contactDetails;
    resident.role = role ?? resident.role;
    resident.assignedFeeType =
      assignedFeeType !== undefined ? assignedFeeType || null : resident.assignedFeeType;

    await resident.save();

    await resident.populate('assignedFeeType', 'feeLabel amount');

    return res.status(200).json({
      success: true,
      data: { resident: resident.toSafeObject() },
      message: 'Resident updated successfully',
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      data: {},
      message: error.message || 'Unable to update resident',
    });
  }
};

const deleteResident = async (req, res) => {
  try {
    const resident = await Resident.findByIdAndDelete(req.params.id);

    if (!resident) {
      return res.status(404).json({
        success: false,
        data: {},
        message: 'Resident not found',
      });
    }

    addActivity({
      type: 'resident',
      actor: req.user?.name || 'Admin',
      message: `Resident deleted: ${resident.name}`,
    });

    return res.status(200).json({
      success: true,
      data: {},
      message: 'Resident deleted successfully',
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      data: {},
      message: error.message || 'Unable to delete resident',
    });
  }
};

module.exports = {
  getResidents,
  getResidentById,
  updateResident,
  deleteResident,
};
