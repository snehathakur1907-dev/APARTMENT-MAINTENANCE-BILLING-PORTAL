const mongoose = require('mongoose');

const apartmentSchema = new mongoose.Schema(
  {
    apartmentNumber: {
      type: String,
      required: true,
      trim: true,
    },
    buildingBlock: {
      type: String,
      trim: true,
    },
    apartmentFloor: {
      type: String,
      required: true,
      trim: true,
    },
    ownerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Resident',
    },
  },
  {
    timestamps: true,
  }
);

apartmentSchema.index({ buildingBlock: 1, apartmentNumber: 1 }, { unique: true });

module.exports = mongoose.model('Apartment', apartmentSchema);
