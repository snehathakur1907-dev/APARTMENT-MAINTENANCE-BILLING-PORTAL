const {
  clearActivityLog,
  getActivityLog,
  removeActivityEntry,
} = require('../utils/activityLog');

const listActivity = async (_req, res) => {
  try {
    return res.status(200).json({
      success: true,
      data: { activity: getActivityLog() },
      message: 'Activity log fetched successfully',
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      data: {},
      message: error.message || 'Unable to fetch activity log',
    });
  }
};

const clearAllActivity = async (_req, res) => {
  try {
    clearActivityLog();

    return res.status(200).json({
      success: true,
      data: { activity: [] },
      message: 'Activity log cleared successfully',
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      data: {},
      message: error.message || 'Unable to clear activity log',
    });
  }
};

const clearActivityEntry = async (req, res) => {
  try {
    const index = Number(req.params.index);
    const removed = removeActivityEntry(index);

    if (!removed) {
      return res.status(404).json({
        success: false,
        data: {},
        message: 'Activity entry not found',
      });
    }

    return res.status(200).json({
      success: true,
      data: { entry: removed, activity: getActivityLog() },
      message: 'Activity entry removed successfully',
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      data: {},
      message: error.message || 'Unable to remove activity entry',
    });
  }
};

module.exports = {
  listActivity,
  clearAllActivity,
  clearActivityEntry,
};
