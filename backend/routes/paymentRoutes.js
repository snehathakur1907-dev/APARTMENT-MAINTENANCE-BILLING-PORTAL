const express = require('express');
const { createPayment, getPaymentHistory } = require('../controllers/paymentController');
const { auth } = require('../middleware/auth');

const router = express.Router();

router.use(auth);
router.post('/', createPayment);
router.get('/history', getPaymentHistory);

module.exports = router;
