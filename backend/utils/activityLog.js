const activityLog = [];
const MAX_ENTRIES = 50;

const addActivity = ({ type = 'info', actor = '', message = '' }) => {
  const safeMessage = String(message || '').trim();
  if (!safeMessage) {
    return;
  }

  activityLog.unshift({
    type,
    actor,
    message: safeMessage,
    timestamp: new Date().toISOString(),
  });

  if (activityLog.length > MAX_ENTRIES) {
    activityLog.length = MAX_ENTRIES;
  }
};

const getActivityLog = () => activityLog;

const clearActivityLog = () => {
  activityLog.length = 0;
};

const removeActivityEntry = (index) => {
  if (index < 0 || index >= activityLog.length) {
    return null;
  }

  const [removed] = activityLog.splice(index, 1);
  return removed;
};

module.exports = {
  addActivity,
  getActivityLog,
  clearActivityLog,
  removeActivityEntry,
};
