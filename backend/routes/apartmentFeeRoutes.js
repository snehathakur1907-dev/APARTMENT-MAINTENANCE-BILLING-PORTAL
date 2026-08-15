const express = require('express');
const {
  getFees,
  createFee,
  updateFee,
  deleteFee,
} = require('../controllers/apartmentFeeController');
const { auth, isAdmin } = require('../middleware/auth');

const router = express.Router();

router.use(auth, isAdmin);
router.get('/', getFees);
router.post('/', createFee);
router.put('/:id', updateFee);
router.delete('/:id', deleteFee);

module.exports = router;
