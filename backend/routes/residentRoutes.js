const express = require('express');
const {
  getResidents,
  getResidentById,
  updateResident,
  deleteResident,
} = require('../controllers/residentController');
const { auth, isAdmin } = require('../middleware/auth');

const router = express.Router();

router.use(auth, isAdmin);
router.get('/', getResidents);
router.get('/:id', getResidentById);
router.put('/:id', updateResident);
router.delete('/:id', deleteResident);

module.exports = router;
