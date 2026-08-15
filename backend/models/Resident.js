const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const residentSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: true,
    },
    apartmentNumber: {
      type: String,
      trim: true,
    },
    contactDetails: {
      type: String,
      trim: true,
    },
    assignedFeeType: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ApartmentFee',
      default: null,
    },
    role: {
      type: String,
      enum: ['resident', 'admin', 'staff'],
      default: 'resident',
    },
  },
  {
    timestamps: true,
  }
);

residentSchema.pre('save', async function hashPassword(next) {
  if (!this.isModified('password')) {
    next();
    return;
  }

  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

residentSchema.methods.comparePassword = async function comparePassword(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

residentSchema.methods.toSafeObject = function toSafeObject() {
  return {
    _id: this._id,
    name: this.name,
    email: this.email,
    apartmentNumber: this.apartmentNumber,
    contactDetails: this.contactDetails,
    assignedFeeType: this.assignedFeeType,
    role: this.role,
    createdAt: this.createdAt,
    updatedAt: this.updatedAt,
  };
};

module.exports = mongoose.model('Resident', residentSchema);
