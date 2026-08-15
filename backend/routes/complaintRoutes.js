const express = require('express');
const {
  createComplaint,
  getComplaints,
  updateComplaintStatus,
} = require('../controllers/complaintController');
const { auth, allowRoles } = require('../middleware/auth');
const { uploadComplaintImage } = require('../middleware/upload');

const router = express.Router();

router.use(auth);
router.post('/', allowRoles('resident'), uploadComplaintImage.single('image'), createComplaint);
router.get('/', allowRoles('resident', 'admin', 'staff'), getComplaints);
router.put('/:id/status', allowRoles('admin', 'staff'), updateComplaintStatus);

module.exports = router;
