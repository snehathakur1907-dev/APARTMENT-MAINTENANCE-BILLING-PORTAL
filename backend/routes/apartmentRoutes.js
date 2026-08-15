const express = require('express');
const {
  getApartments,
  getApartmentBlocks,
  createApartment,
  updateApartment,
  deleteApartment,
} = require('../controllers/apartmentController');
const { auth, isAdmin } = require('../middleware/auth');

const router = express.Router();

router.get('/blocks', getApartmentBlocks);
router.use(auth, isAdmin);
router.get('/', getApartments);
router.post('/', createApartment);
router.put('/:id', updateApartment);
router.delete('/:id', deleteApartment);

module.exports = router;
