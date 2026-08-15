const mongoose = require('mongoose');

const getHealth = async (req, res) => {
  try {
    const states = {
      0: 'disconnected',
      1: 'connected',
      2: 'connecting',
      3: 'disconnecting',
    };

    return res.status(200).json({
      success: true,
      data: {
        status: 'ok',
        dbState: states[mongoose.connection.readyState] || 'unknown',
        timestamp: new Date().toISOString(),
      },
      message: 'Server health fetched successfully',
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      data: {},
      message: error.message || 'Unable to fetch health status',
    });
  }
};

module.exports = {
  getHealth,
};
