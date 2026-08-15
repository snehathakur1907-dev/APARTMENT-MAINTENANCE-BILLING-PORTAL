const jwt = require('jsonwebtoken');
const Resident = require('../models/Resident');

const auth = async (req, res, next) => {
  try {
    const header = req.headers.authorization;

    if (!header || !header.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        data: {},
        message: 'Authorization token missing',
      });
    }

    const token = header.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await Resident.findById(decoded.id);

    if (!user) {
      return res.status(401).json({
        success: false,
        data: {},
        message: 'Invalid token',
      });
    }

    req.user = user.toSafeObject();
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      data: {},
      message: 'Unauthorized access',
    });
  }
};

const isAdmin = (req, res, next) => {
  if (req.user?.role !== 'admin') {
    return res.status(403).json({
      success: false,
      data: {},
      message: 'Admin access required',
    });
  }

  next();
};

const allowRoles = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user?.role)) {
    return res.status(403).json({
      success: false,
      data: {},
      message: 'You do not have permission to access this resource',
    });
  }

  next();
};

module.exports = {
  auth,
  isAdmin,
  allowRoles,
};
