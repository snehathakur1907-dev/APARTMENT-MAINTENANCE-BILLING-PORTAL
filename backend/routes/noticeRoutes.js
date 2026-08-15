const express = require('express');
const {
  getNotices,
  createNotice,
  updateNotice,
  togglePinNotice,
  deleteNotice,
} = require('../controllers/noticeController');
const { auth, isAdmin } = require('../middleware/auth');

const router = express.Router();

router.get('/', auth, getNotices);
router.post('/', auth, isAdmin, createNotice);
router.put('/:id', auth, isAdmin, updateNotice);
router.patch('/:id/pin', auth, isAdmin, togglePinNotice);
router.delete('/:id', auth, isAdmin, deleteNotice);

module.exports = router;
