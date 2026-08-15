const ApartmentFee = require('../models/ApartmentFee');

const getFees = async (_req, res) => {
  try {
    const fees = await ApartmentFee.find().sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      data: { fees },
      message: 'Fee tiers fetched successfully',
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      data: {},
      message: error.message || 'Unable to fetch fee tiers',
    });
  }
};

const createFee = async (req, res) => {
  try {
    const { feeLabel, amount } = req.body;

    if (!feeLabel || amount === undefined) {
      return res.status(400).json({
        success: false,
        data: {},
        message: 'Fee label and amount are required',
      });
    }

    const fee = await ApartmentFee.create({
      feeLabel,
      amount,
    });

    return res.status(201).json({
      success: true,
      data: { fee },
      message: 'Fee tier created successfully',
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      data: {},
      message: error.message || 'Unable to create fee tier',
    });
  }
};

const updateFee = async (req, res) => {
  try {
    const fee = await ApartmentFee.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!fee) {
      return res.status(404).json({
        success: false,
        data: {},
        message: 'Fee tier not found',
      });
    }

    return res.status(200).json({
      success: true,
      data: { fee },
      message: 'Fee tier updated successfully',
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      data: {},
      message: error.message || 'Unable to update fee tier',
    });
  }
};

const deleteFee = async (req, res) => {
  try {
    const fee = await ApartmentFee.findByIdAndDelete(req.params.id);

    if (!fee) {
      return res.status(404).json({
        success: false,
        data: {},
        message: 'Fee tier not found',
      });
    }

    return res.status(200).json({
      success: true,
      data: {},
      message: 'Fee tier deleted successfully',
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      data: {},
      message: error.message || 'Unable to delete fee tier',
    });
  }
};

module.exports = {
  getFees,
  createFee,
  updateFee,
  deleteFee,
};
