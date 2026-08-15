const jwt = require('jsonwebtoken');
const Resident = require('../models/Resident');
const { addActivity } = require('../utils/activityLog');

const generateToken = (user) =>
  jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: '7d',
  });

const register = async (req, res) => {
  try {
    const { name, email, password, apartmentNumber, contactDetails } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        data: {},
        message: 'Name, email, and password are required',
      });
    }

    const existingResident = await Resident.findOne({ email: email.toLowerCase() });
    if (existingResident) {
      return res.status(409).json({
        success: false,
        data: {},
        message: 'A resident with this email already exists',
      });
    }

    const resident = await Resident.create({
      name,
      email,
      password,
      apartmentNumber,
      contactDetails,
      role: 'resident',
    });

    addActivity({
      type: 'resident',
      actor: resident.name,
      message: `Resident account created for ${resident.name}`,
    });

    return res.status(201).json({
      success: true,
      data: { user: resident.toSafeObject() },
      message: 'Resident account created successfully',
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      data: {},
      message: error.message || 'Registration failed',
    });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        data: {},
        message: 'Email and password are required',
      });
    }

    const user = await Resident.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(401).json({
        success: false,
        data: {},
        message: 'Invalid credentials',
      });
    }

    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        data: {},
        message: 'Invalid credentials',
      });
    }

    const token = generateToken(user);

    return res.status(200).json({
      success: true,
      data: {
        token,
        user: user.toSafeObject(),
      },
      message: 'Login successful',
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      data: {},
      message: error.message || 'Login failed',
    });
  }
};

module.exports = {
  register,
  login,
};
