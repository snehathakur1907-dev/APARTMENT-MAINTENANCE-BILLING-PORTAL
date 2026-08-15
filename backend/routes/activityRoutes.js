const express = require('express');
const {
  listActivity,
  clearAllActivity,
  clearActivityEntry,
} = require('../controllers/activityController');
const { auth, isAdmin } = require('../middleware/auth');

const router = express.Router();

router.use(auth, isAdmin);
router.get('/', listActivity);
router.delete('/', clearAllActivity);
router.delete('/:index', clearActivityEntry);

module.exports = router;
