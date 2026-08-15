const Apartment = require('../models/Apartment');

const formatApartmentDisplay = (buildingBlock, apartmentNumber) =>
  [buildingBlock, apartmentNumber].filter(Boolean).join('-');

const getApartments = async (req, res) => {
  try {
    const apartments = await Apartment.find()
      .populate('ownerId', 'name email apartmentNumber')
      .sort({ buildingBlock: 1, apartmentNumber: 1 });

    const normalizedApartments = apartments.map((apartment) => ({
      ...apartment.toObject(),
      displayLabel: formatApartmentDisplay(apartment.buildingBlock, apartment.apartmentNumber),
    }));

    return res.status(200).json({
      success: true,
      data: { apartments: normalizedApartments },
      message: 'Apartments fetched successfully',
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      data: {},
      message: error.message || 'Unable to fetch apartments',
    });
  }
};

const getApartmentBlocks = async (_req, res) => {
  try {
    const blocks = await Apartment.distinct('buildingBlock', {
      buildingBlock: { $exists: true, $ne: '' },
    });

    return res.status(200).json({
      success: true,
      data: { blocks: blocks.sort() },
      message: 'Apartment blocks fetched successfully',
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      data: {},
      message: error.message || 'Unable to fetch apartment blocks',
    });
  }
};

const createApartment = async (req, res) => {
  try {
    const { buildingBlock, apartmentNumber, ownerId, apartmentFloor } = req.body;

    if (!buildingBlock || !apartmentNumber || !apartmentFloor) {
      return res.status(400).json({
        success: false,
        data: {},
        message: 'Building block, apartment number, and floor are required',
      });
    }

    const apartment = await Apartment.create({
      buildingBlock: String(buildingBlock).trim(),
      apartmentNumber: String(apartmentNumber).trim(),
      ownerId: ownerId || undefined,
      apartmentFloor: String(apartmentFloor).trim(),
    });

    return res.status(201).json({
      success: true,
      data: {
        apartment: {
          ...apartment.toObject(),
          displayLabel: formatApartmentDisplay(apartment.buildingBlock, apartment.apartmentNumber),
        },
      },
      message: 'Apartment created successfully',
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      data: {},
      message: error.message || 'Unable to create apartment',
    });
  }
};

const updateApartment = async (req, res) => {
  try {
    const apartment = await Apartment.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    }).populate('ownerId', 'name email apartmentNumber');

    if (!apartment) {
      return res.status(404).json({
        success: false,
        data: {},
        message: 'Apartment not found',
      });
    }

    return res.status(200).json({
      success: true,
      data: {
        apartment: {
          ...apartment.toObject(),
          displayLabel: formatApartmentDisplay(apartment.buildingBlock, apartment.apartmentNumber),
        },
      },
      message: 'Apartment updated successfully',
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      data: {},
      message: error.message || 'Unable to update apartment',
    });
  }
};

const deleteApartment = async (req, res) => {
  try {
    const apartment = await Apartment.findByIdAndDelete(req.params.id);

    if (!apartment) {
      return res.status(404).json({
        success: false,
        data: {},
        message: 'Apartment not found',
      });
    }

    return res.status(200).json({
      success: true,
      data: {},
      message: 'Apartment deleted successfully',
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      data: {},
      message: error.message || 'Unable to delete apartment',
    });
  }
};

module.exports = {
  getApartments,
  getApartmentBlocks,
  createApartment,
  updateApartment,
  deleteApartment,
};
